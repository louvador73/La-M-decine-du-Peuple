import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { deckCards, recordFlash, type FlashCard, type FlashDeck } from "../api/flash";
import { claimLevelRewards, loadWallet } from "../api/shop";
import { loadProgress } from "../api/progress";
import { useAuth } from "../auth/AuthProvider";
import { Celebration, XpPop } from "../components/Celebrate";
import { ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { COMBO_STEPS, comboLabel, play, setSoundOn, soundOn } from "../lib/fx";
import { levelCoins, levelFor, rankFor, xpFor } from "../lib/game";
import { sanitizeHtml } from "../lib/sanitize";
import { DAY, review, startOfDay, type Grade, type Schedule } from "../lib/srs";

// Nouvelles cartes par séance (comme Anki : 20 par défaut), puis « Encore 20 nouvelles ».
export const NEW_PER_SESSION = 20;

const GRADES: { g: Grade; label: string; cls: string; key: string }[] = [
  { g: 1, label: "À revoir", cls: "again", key: "1" },
  { g: 2, label: "Difficile", cls: "hard", key: "2" },
  { g: 3, label: "Bien", cls: "good", key: "3" },
  { g: 4, label: "Facile", cls: "easy", key: "4" },
];

const isDueToday = (s: Schedule | null, now: number) => !!s && s.due < startOfDay(now) + DAY;

// File de la séance : cartes dues (les plus en retard d'abord), puis des nouvelles dans l'ordre du paquet.
export function buildQueue(cards: FlashCard[], now: number, newCount = NEW_PER_SESSION): FlashCard[] {
  const due = cards.filter((c) => isDueToday(c.schedule, now)).sort((a, b) => a.schedule!.due - b.schedule!.due);
  const fresh = cards.filter((c) => !c.schedule).slice(0, newCount);
  return [...due, ...fresh];
}

export function intervalLabel(s: Schedule, grade: Grade): string {
  if (grade === 1) return "< 10 min";
  const d = s.interval ?? 1;
  return d < 30 ? `${d} j` : d < 365 ? `${Math.round(d / 30)} mois` : "1 an";
}

export function FlashReview({ deck, onExit }: { deck: FlashDeck; onExit: () => void }) {
  const [cards, setCards] = useState<FlashCard[] | null>(null);
  const [queue, setQueue] = useState<FlashCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ reviewed: 0, again: 0, xp: 0, bestCombo: 0, startedAt: Date.now() });
  const [combo, setCombo] = useState(0);
  const [pop, setPop] = useState<{ amount: number; good: boolean; k: number } | null>(null);
  const [flash, setFlash] = useState<{ n: number; k: number } | null>(null);
  const [sound, setSound] = useState(soundOn);
  const [baseXp, setBaseXp] = useState<number | null>(null);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const shownLevel = useRef(0);
  const again = useRef(new Map<string, number>());
  const { profile } = useAuth();

  const start = useCallback(async (newCount = NEW_PER_SESSION) => {
    const list = await deckCards(deck.id);
    setCards(list);
    setQueue(buildQueue(list, Date.now(), newCount));
    setFlipped(false);
  }, [deck.id]);

  useEffect(() => { start().catch((e: Error) => setError(e.message)); }, [start]);
  useEffect(() => {
    Promise.all([loadProgress(profile?.id), loadWallet()]).then(([{ attempts: a }, w]) => {
      const xp = xpFor(a) + w.earnedXp;
      shownLevel.current = levelFor(xp).level;
      setBaseXp(xp);
    }).catch(() => undefined);
  }, []);

  const card = queue[0];
  const now = Date.now();
  const previews = useMemo(() => card ? GRADES.map(({ g }) => review(card.schedule, g, now)) : [], [card, now]);

  async function grade(g: Grade) {
    if (!card || saving) return;
    setSaving(true);
    setError(null);
    try {
      const next = review(card.schedule, g, Date.now());
      const xp = await recordFlash(card.id, g, next);
      const ok = g >= 3;
      play(ok ? "good" : "bad");
      if (xp > 0) setPop({ amount: xp, good: ok, k: Date.now() });
      const c = ok ? combo + 1 : 0;
      setCombo(c);
      if (ok && COMBO_STEPS.includes(c)) { setFlash({ n: c, k: Date.now() }); play("combo"); }
      setStats((s) => ({ ...s, reviewed: s.reviewed + 1, again: s.again + (g === 1 ? 1 : 0), xp: s.xp + xp, bestCombo: Math.max(s.bestCombo, c) }));
      if (baseXp !== null) {
        const total = baseXp + stats.xp + xp;
        const lvl = levelFor(total).level;
        if (lvl > shownLevel.current) {
          shownLevel.current = lvl;
          setLevelUp(lvl);
          play("level");
          claimLevelRewards().catch(() => undefined);
        }
      }
      // « À revoir » : la carte revient en fin de séance (3 fois au plus), comme les étapes d'apprentissage d'Anki.
      const updated = { ...card, schedule: next };
      setCards((list) => list?.map((x) => (x.id === card.id ? updated : x)) ?? null);
      const times = again.current.get(card.id) ?? 0;
      setQueue((q) => {
        const rest = q.slice(1);
        if (g === 1 && times < 3) { again.current.set(card.id, times + 1); return [...rest, updated]; }
        return rest;
      });
      setFlipped(false);
    } catch (e) {
      setError(`Révision non enregistrée : ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  // Clavier : espace / Entrée pour retourner, 1 à 4 pour noter.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (levelUp !== null || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if ((e.key === " " || e.key === "Enter") && !flipped) { e.preventDefault(); setFlipped(true); }
      else if (flipped && ["1", "2", "3", "4"].includes(e.key)) grade(Number(e.key) as Grade);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (error && !cards) return <ErrorBox message={error} />;
  if (!cards) return <Spinner />;

  const name = profile?.display_name || profile?.username || "Je";
  const levelUpView = levelUp !== null && (
    <Celebration
      pill="Niveau supérieur"
      big={<span className="celebrate-level">{levelUp}</span>}
      title={rankFor(levelUp) !== rankFor(levelUp - 1) ? `Nouveau grade : ${rankFor(levelUp)} !` : `Niveau ${levelUp} !`}
      text={<>Tes flashcards paient : tu es <strong>{rankFor(levelUp)}</strong> 💪</>}
      reward={<>+{levelCoins(levelUp)} pièces 🪙</>}
      share={{ pill: "NIVEAU SUPÉRIEUR", big: String(levelUp), title: rankFor(levelUp), subtitle: `${name} vient de passer niveau ${levelUp} sur La Médecine du Peuple 🔥` }}
      message={`🔥 Je viens de passer niveau ${levelUp} (${rankFor(levelUp)}) sur La Médecine du Peuple ! Viens réviser avec moi ⚔️`}
      fileName={`niveau-${levelUp}.png`}
      onClose={() => setLevelUp(null)}
    />
  );

  if (!card) {
    const remainingNew = cards.filter((c) => !c.schedule).length;
    const tomorrow = cards.filter((c) => c.schedule && c.schedule.due < startOfDay(Date.now()) + 2 * DAY).length;
    const minutes = Math.max(1, Math.round((Date.now() - stats.startedAt) / 60000));
    return (
      <section className="card flash-done">
        {levelUpView}
        <div className="flash-done-icon" aria-hidden>{stats.reviewed ? "🎉" : "✅"}</div>
        <h2>{stats.reviewed ? "Séance terminée !" : "Rien à revoir pour l'instant"}</h2>
        {stats.reviewed > 0 && (
          <div className="flash-done-stats">
            <div><strong>{stats.reviewed}</strong><span>{stats.reviewed > 1 ? "cartes revues" : "carte revue"}</span></div>
            <div><strong>+{stats.xp}</strong><span>XP</span></div>
            <div><strong>{stats.bestCombo}</strong><span>meilleur combo</span></div>
            <div><strong>{minutes} min</strong><span>de révision</span></div>
          </div>
        )}
        <p className="muted">{tomorrow ? `${plural(tomorrow, "carte")} à revoir demain.` : "Aucune carte prévue demain."}
          {stats.xp === 0 && stats.reviewed > 0 && " (XP déjà gagnée aujourd'hui sur ces cartes, ou plafond du jour atteint.)"}</p>
        <div className="actions center">
          {remainingNew > 0 && (
            <button type="button" className="btn" onClick={() => start(NEW_PER_SESSION).catch((e: Error) => setError(e.message))}>
              Encore {Math.min(NEW_PER_SESSION, remainingNew)} nouvelles cartes
            </button>
          )}
          <button type="button" className="btn primary chunky" onClick={onExit}>Retour aux paquets</button>
        </div>
      </section>
    );
  }

  const done = stats.reviewed;
  const total = done + queue.length;
  const html = (s: string) => ({ __html: sanitizeHtml(s) });
  return (
    <section className="flash-session">
      {levelUpView}
      <div className="session-head">
        <button type="button" className="link" onClick={onExit}>✕ Quitter</button>
        <span className="flash-deck-name">{deck.title}</span>
        {combo >= 2 && <span key={combo} className={"combo-pill" + (combo >= 5 ? " hot" : "")}>🔥 x{combo}</span>}
        <span className="muted">{queue.length} restante{queue.length > 1 ? "s" : ""}</span>
        <button type="button" className="link sound-btn" onClick={() => { setSoundOn(!sound); setSound(!sound); }}
          aria-label={sound ? "Couper les sons" : "Activer les sons"}>{sound ? "🔊" : "🔇"}</button>
      </div>
      <div className="progress"><span style={{ width: `${(100 * done) / Math.max(1, total)}%` }} /></div>
      {flash && (
        <div key={flash.k} className="combo-flash" aria-live="polite">
          <span className="combo-n">x{flash.n}</span><span className="combo-word">{comboLabel(flash.n)}</span>
        </div>
      )}

      <div className={"flash-card" + (flipped ? " flipped" : "")} onClick={() => !flipped && setFlipped(true)}
        role="button" tabIndex={0} aria-label={flipped ? "Verso de la carte" : "Retourner la carte"}>
        {pop && <XpPop key={pop.k} amount={pop.amount} good={pop.good} />}
        <div className="flash-face flash-front">
          {!card.schedule && <span className="flash-new">Nouvelle</span>}
          <div className="flash-content" dangerouslySetInnerHTML={html(card.front)} />
          {!flipped && <span className="flash-hint">Touche la carte pour voir la réponse</span>}
        </div>
        {flipped && (
          <div className="flash-face flash-back">
            <div className="flash-content" dangerouslySetInnerHTML={html(card.back || card.front)} />
          </div>
        )}
      </div>

      {error && <div className="alert bad">{error}</div>}
      <div className="flash-actions">
        {!flipped ? (
          <button type="button" className="btn primary chunky flash-show" onClick={() => setFlipped(true)}>Voir la réponse</button>
        ) : (
          <div className="flash-grades">
            {GRADES.map(({ g, label, cls }, i) => (
              <button key={g} type="button" className={`flash-grade ${cls}`} disabled={saving} onClick={() => grade(g)}>
                <span className="flash-grade-label">{label}</span>
                <span className="flash-grade-when">{intervalLabel(previews[i], g)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="muted small center flash-keys">Clavier : espace pour retourner, 1 à 4 pour noter.</p>
    </section>
  );
}
