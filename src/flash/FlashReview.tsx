import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { deckCards, deckWritable, deleteCard, recordFlash, setSuspended, updateCard, type FlashCard, type FlashDeck } from "../api/flash";
import { claimLevelRewards, loadWallet } from "../api/shop";
import { loadProgress } from "../api/progress";
import { useAuth } from "../auth/AuthProvider";
import { Celebration, XpPop } from "../components/Celebrate";
import { ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { COMBO_STEPS, comboLabel, play, setSoundOn, soundOn } from "../lib/fx";
import { levelFor, rankFor, xpFor } from "../lib/game";
import { sanitizeHtml } from "../lib/sanitize";
import { answer, answerLabel, learningOf, type Learning } from "../lib/flashSteps";
import { DAY, startOfDay, type Grade, type Schedule } from "../lib/srs";
import { CardEditor } from "./CardEditor";
import { CardMenu } from "./CardMenu";
import { inSubdecks, selectionLabel } from "../lib/subdecks";
import { useFiliere, useSiteName } from "../lib/filiere";

// Nouvelles cartes par séance (comme Anki : 20 par défaut), puis « Encore 20 nouvelles ».
export const NEW_PER_SESSION = 20;

const GRADES: { g: Grade; label: string; cls: string; key: string }[] = [
  { g: 1, label: "À revoir", cls: "again", key: "1" },
  { g: 2, label: "Difficile", cls: "hard", key: "2" },
  { g: 3, label: "Bien", cls: "good", key: "3" },
  { g: 4, label: "Facile", cls: "easy", key: "4" },
];

// Touches de notation : 1-4, U I O P (même ordre), espace et Entrée = « Bien ».
const KEY_GRADE: Record<string, Grade> = { "1": 1, "2": 2, "3": 3, "4": 4, u: 1, i: 2, o: 3, p: 4, " ": 3, enter: 3 };

const isDueToday = (s: Schedule | null, now: number) => !!s && s.due < startOfDay(now) + DAY;

// File de la séance : cartes dues (les plus en retard d'abord), puis des nouvelles dans l'ordre du paquet.
export function buildQueue(cards: FlashCard[], now: number, newCount = NEW_PER_SESSION): FlashCard[] {
  cards = cards.filter((c) => !c.suspended);
  const due = cards.filter((c) => isDueToday(c.schedule, now)).sort((a, b) => a.schedule!.due - b.schedule!.due);
  const fresh = cards.filter((c) => !c.schedule).slice(0, newCount);
  return [...due, ...fresh];
}

// Ordre de la séance, comme Anki : d'abord les cartes en apprentissage dont l'étape est échue, puis les autres
// (révisions et nouvelles), et en dernier les cartes en apprentissage pas encore échues (montrées en avance
// quand il ne reste qu'elles).
export function orderQueue(cards: FlashCard[], isLearning: (c: FlashCard) => boolean, now: number): FlashCard[] {
  const learn = cards.filter(isLearning).sort((a, b) => (a.schedule?.due ?? 0) - (b.schedule?.due ?? 0));
  const ready = learn.filter((c) => (c.schedule?.due ?? 0) <= now);
  const later = learn.filter((c) => (c.schedule?.due ?? 0) > now);
  return [...ready, ...cards.filter((c) => !isLearning(c)), ...later];
}

// Compteurs du bas, comme Anki : nouvelles (jamais vues), en cours (ratées dans la séance, elles reviennent),
// à revoir (dues aujourd'hui), et cartes déjà faites dans la séance.
export function queueCounts(queue: FlashCard[], relearning: Set<string>) {
  let fresh = 0, learning = 0, due = 0;
  for (const c of queue) {
    if (relearning.has(c.id)) learning++;
    else if (!c.schedule) fresh++;
    else due++;
  }
  return { fresh, learning, due };
}

// `subdecks` : sous-paquets à réviser (vide = tout le paquet).
export function FlashReview({ deck, subdecks = [], onExit, onBrowse }: { deck: FlashDeck; subdecks?: string[]; onExit: () => void; onBrowse?: () => void }) {
  const filiere = useFiliere().id;
  const site = useSiteName();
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
  // Étape d'apprentissage des cartes de la séance (nouvelles ou oubliées), comme Anki.
  const steps = useRef(new Map<string, Learning | null>());
  const learningFor = (c: FlashCard): Learning | null =>
    steps.current.has(c.id) ? steps.current.get(c.id)! : c.schedule ? learningOf(c.schedule) : null;
  const inLearning = (c: FlashCard) => !!c.schedule && !!learningFor(c);
  const { profile } = useAuth();
  const writable = deckWritable(deck, profile?.id, profile?.role === "admin" || profile?.role === "editor");
  const [editing, setEditing] = useState(false);
  const [cardBusy, setCardBusy] = useState(false);

  const start = useCallback(async (newCount = NEW_PER_SESSION) => {
    const list = (await deckCards(deck.id)).filter((c) => inSubdecks(c.subdeck, subdecks));
    setCards(list);
    steps.current.clear();
    setQueue(orderQueue(buildQueue(list, Date.now(), newCount), (c) => !!c.schedule && !!learningOf(c.schedule), Date.now()));
    setFlipped(false);
  }, [deck.id, subdecks.join("\n")]);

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
  const previews = useMemo(() => card ? GRADES.map(({ g }) => answer(card.schedule, learningFor(card), g, now)) : [], [card, now]);

  async function grade(g: Grade) {
    if (!card || saving) return;
    setSaving(true);
    setError(null);
    try {
      const at = Date.now();
      const res = answer(card.schedule, learningFor(card), g, at);
      const next = res.schedule;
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
      // Carte en apprentissage (étapes en minutes) : elle revient dans la séance à son échéance, comme dans Anki.
      const updated = { ...card, schedule: next };
      steps.current.set(card.id, res.learning);
      setCards((list) => list?.map((x) => (x.id === card.id ? updated : x)) ?? null);
      setQueue((q) => orderQueue(res.learning ? [...q.slice(1), updated] : q.slice(1), inLearning, Date.now()));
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
      const el = e.target as HTMLElement | null;
      if (levelUp !== null || editing || el?.tagName === "INPUT" || el?.tagName === "TEXTAREA" || el?.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (!flipped) {
        if (k === " " || k === "enter") { e.preventDefault(); setFlipped(true); }
        return;
      }
      // Verso : 1-4 ou U I O P pour noter, espace (ou Entrée) = « Bien », comme dans Anki.
      const g = KEY_GRADE[k];
      if (g) { e.preventDefault(); if (!e.repeat) grade(g); }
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
      title={rankFor(levelUp, filiere) !== rankFor(levelUp - 1, filiere) ? `Nouveau grade : ${rankFor(levelUp, filiere)} !` : `Niveau ${levelUp} !`}
      text={<>Tes flashcards paient : tu es <strong>{rankFor(levelUp, filiere)}</strong> 💪</>}
      reward={<>🎁 Un coffre t'attend sur l'accueil</>}
      share={{ pill: "NIVEAU SUPÉRIEUR", big: String(levelUp), title: rankFor(levelUp, filiere), subtitle: `${name} vient de passer niveau ${levelUp} sur ${site} 🔥` }}
      message={`🔥 Je viens de passer niveau ${levelUp} (${rankFor(levelUp, filiere)}) sur ${site} ! Viens réviser avec moi ⚔️`}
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
        <p className="muted flash-done-deck">{deck.title}{subdecks.length ? ` › ${selectionLabel(subdecks)}` : ""}</p>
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

  // Carte retirée de la séance (suspendue ou supprimée).
  const drop = (id: string) => { setQueue((q) => q.filter((x) => x.id !== id)); setFlipped(false); };
  async function cardAction(fn: () => Promise<void>) {
    setCardBusy(true);
    setError(null);
    try { await fn(); } catch (e) { setError((e as Error).message); } finally { setCardBusy(false); }
  }
  const suspend = () => cardAction(async () => {
    await setSuspended(card.id, true);
    setCards((l) => l?.map((x) => (x.id === card.id ? { ...x, suspended: true } : x)) ?? null);
    drop(card.id);
  });
  const remove = () => {
    if (!confirm(`Supprimer cette carte du paquet${deck.owner === null ? " pour tous les inscrits" : ""} ? Cette action est définitive.`)) return;
    cardAction(async () => {
      await deleteCard(card.id);
      setCards((l) => l?.filter((x) => x.id !== card.id) ?? null);
      drop(card.id);
    });
  };

  const done = stats.reviewed;
  const total = done + queue.length;
  const counts = queueCounts(queue, new Set(queue.filter(inLearning).map((c) => c.id)));
  const html = (s: string) => ({ __html: sanitizeHtml(s) });
  return (
    <section className="flash-session">
      {levelUpView}
      <div className="session-head">
        <button type="button" className="link" onClick={onExit}>✕ Quitter</button>
        <span className="flash-deck-name">{deck.title}{subdecks.length ? <span className="flash-sub-name"> › {selectionLabel(subdecks)}</span> : null}</span>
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

      {editing ? (
        <CardEditor title="Modifier la carte" front={card.front} back={card.back} onCancel={() => setEditing(false)}
          onSave={async (front, back) => {
            await updateCard(card.id, front, back);
            const patch = (x: FlashCard) => (x.id === card.id ? { ...x, front, back } : x);
            setCards((l) => l?.map(patch) ?? null);
            setQueue((q) => q.map(patch));
            setEditing(false);
          }} />
      ) : <>
      <div className={"flash-card" + (flipped ? " flipped" : "")} onClick={() => !flipped && setFlipped(true)}
        role="button" tabIndex={0} aria-label={flipped ? "Verso de la carte" : "Retourner la carte"}>
        {pop && <XpPop key={pop.k} amount={pop.amount} good={pop.good} />}
        <CardMenu disabled={cardBusy} items={[
          ...(writable ? [{ label: "✏️ Modifier", onClick: () => setEditing(true) }] : []),
          { label: "⏸ Suspendre", onClick: suspend, title: "Ne plus revoir cette carte (réactivable dans la liste des cartes)" },
          ...(writable ? [{ label: "🗑 Supprimer", onClick: remove, danger: true }] : []),
          ...(onBrowse ? [{ label: "📋 Toutes les cartes", onClick: onBrowse }] : []),
        ]} />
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
                <span className="flash-grade-when">{answerLabel(previews[i], now)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      </>}

      <div className="flash-counts" aria-label="Cartes de la séance">
        <span className="flash-count new" title="Nouvelles cartes"><strong>{counts.fresh}</strong> nouvelle{counts.fresh > 1 ? "s" : ""}</span>
        <span className="flash-count learning" title="En cours d'apprentissage : elles reviennent dans quelques minutes"><strong>{counts.learning}</strong> en cours</span>
        <span className="flash-count due" title="Cartes déjà vues, à revoir aujourd'hui"><strong>{counts.due}</strong> à revoir</span>
        <span className="flash-count done" title="Cartes déjà faites dans cette séance"><strong>{done}</strong> faite{done > 1 ? "s" : ""}</span>
      </div>
      <p className="muted small center flash-keys">Clavier : espace pour retourner, puis espace = Bien ; 1 à 4 pour noter.</p>
    </section>
  );
}
