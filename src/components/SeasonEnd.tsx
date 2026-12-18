import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listPrizes, listPromos } from "../api/leaderboard";
import { listItems } from "../api/shop";
import { play } from "../lib/fx";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import type { SeasonEnd, SeasonResult, ShopItem } from "../types";
import { Confetti, ShareButton } from "./Celebrate";
import { LevelBadge } from "./Cosmetics";

// Écran plein de fin de saison (28/11, demande de Lounis) : 4 étapes à toucher.
// 1. « Saison terminée » 2. podium qui monte (3e, 2e puis 1er) avec les lots 3. ma place et mon XP 4. la saison en chiffres.
const STEPS = 4;
const MEDALS = ["", "or", "argent", "bronze"];
const fmt = (n: number) => n.toLocaleString("fr-FR");

const KEY = (season: number, uid: string) => `lmdp-fin-saison-${season}.${uid}`;
export function seasonEndSeen(season: number, uid: string): boolean {
  try { return localStorage.getItem(KEY(season, uid)) === "1"; } catch { return true; }
}
function markSeen(season: number, uid: string) {
  try { localStorage.setItem(KEY(season, uid), "1"); } catch { /* navigation privée */ }
}

// La cérémonie s'affiche d'elle-même sur l'accueil jusqu'à 7 jours après le début de la saison suivante.
export function seasonEndFresh(end: SeasonEnd, now = new Date()): boolean {
  return now.getTime() < new Date(end.next_start).getTime() + 7 * 86_400_000;
}
// Entre la clôture et le début de la saison suivante, le classement du mois affiche les résultats figés.
export function inIntersaison(end: SeasonEnd | null, now = new Date()): end is SeasonEnd {
  return !!end && now.getTime() >= new Date(end.ended_at).getTime() && now.getTime() < new Date(end.next_start).getTime();
}

// Nombre qui défile jusqu'à sa valeur.
function CountUp({ to, ms = 1200 }: { to: number; ms?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(to); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{fmt(n)}</>;
}

function Avatar({ row, items, size }: { row: SeasonResult; items: Map<string, ShopItem>; size: number }) {
  return <LevelBadge level={row.name.charAt(0).toUpperCase()} size={size}
    frame={row.frame ? items.get(row.frame) : undefined} color={row.color ? items.get(row.color) : undefined} />;
}

export function SeasonEndScreen({ end, userId, onClose }: { end: SeasonEnd; userId: string; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const extra = useAsync(async () => {
    const [items, promos, common] = await Promise.all([listItems(), listPromos(), listPrizes()]);
    const promo = promos.find((p) => p.id === end.promo_id);
    const prizes = end.prizes?.length ? end.prizes : promo?.prizes?.length ? promo.prizes : common;
    return { items: new Map(items.map((i) => [i.id, i])), prizes, promo: promo?.name ?? "ta promo" };
  }, [end.promo_id, end.prizes]);
  const items = extra.data?.items ?? new Map<string, ShopItem>();
  const prizeOf = (rank: number) => extra.data?.prizes.find((p) => p.rank === rank);
  const prizeFor = (rank: number) => prizeOf(rank)?.label;

  const podium = end.results.filter((r) => r.rank <= 3).slice(0, 3);
  const me = end.results.find((r) => r.player_id === userId);
  const next = new Date(end.next_start).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  const close = () => { markSeen(end.season, userId); onClose(); };
  const advance = () => (step < STEPS - 1 ? setStep(step + 1) : close());

  useEffect(() => {
    if (step === 1 || (step === 2 && me && me.rank <= 3)) play("level");
    else if (step > 0) play("badge");
  }, [step, me]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); advance(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const message = me
    ? `🏁 Fin de la saison ${end.season} sur La Médecine du Peuple : je termine ${me.rank === 1 ? "1er" : `${me.rank}e`} sur ${end.players} avec ${fmt(me.xp)} XP ! La saison ${end.season + 1} commence ${next}, viens me battre 😏`
    : `🏁 La saison ${end.season} de La Médecine du Peuple est terminée ! La saison ${end.season + 1} commence ${next} : on s'y retrouve ?`;

  return (
    <div className="season-end" role="dialog" aria-modal="true" aria-label={`Fin de la saison ${end.season}`} onClick={advance}>
      {(step === 1 || (step === 2 && me && me.rank <= 3)) && <Confetti count={90} />}
      <div className="season-dots" aria-hidden="true">
        {Array.from({ length: STEPS }, (_, i) => <span key={i} className={i <= step ? "on" : ""} />)}
      </div>
      <button type="button" className="season-skip" onClick={(e) => { e.stopPropagation(); close(); }}>Fermer ✕</button>

      <div className="season-slide" key={step}>
        {step === 0 && (
          <>
            <span className="season-pill">Partiels terminés</span>
            <div className="season-trophy" aria-hidden="true">🏆</div>
            <h2 className="season-title">Fin de la saison {end.season} !</h2>
            <p className="season-text">Le classement de la promo {extra.data?.promo ?? ""} est figé. Qui monte sur le podium ?</p>
            <p className="season-tap">Touche l'écran pour continuer</p>
          </>
        )}

        {step === 1 && (
          <>
            <span className="season-pill">Le podium</span>
            <div className="season-podium">
              {[podium[1], podium[0], podium[2]].filter(Boolean).map((r) => (
                <div key={r.player_id} className={`season-step medal-${MEDALS[r.rank]}${r.player_id === userId ? " me" : ""}`}
                  style={{ animationDelay: `${r.rank === 1 ? 1.1 : r.rank === 2 ? 0.6 : 0.1}s` }}>
                  {r.rank === 1 && <span className="season-crown" aria-hidden="true">👑</span>}
                  <Avatar row={r} items={items} size={r.rank === 1 ? 72 : 58} />
                  <strong className="season-name">{r.name}</strong>
                  <span className="season-xp">{fmt(r.xp)} XP</span>
                  {prizeOf(r.rank)?.image && <img className="season-prize-img" src={prizeOf(r.rank)!.image!} alt="" />}
                  {prizeFor(r.rank) && <span className="season-prize">🎁 {prizeFor(r.rank)}</span>}
                  <div className="season-block"><span>{r.rank}</span></div>
                </div>
              ))}
            </div>
            <p className="season-text small">Bravo à eux ! Les gagnants seront contactés pour leurs lots.</p>
          </>
        )}

        {step === 2 && (
          <>
            <span className="season-pill">Ta saison</span>
            {me ? (
              <>
                <div className="season-rank">
                  <small>Tu termines</small>
                  <strong>#<CountUp to={me.rank} ms={900} /></strong>
                  <small>sur {plural(end.players, "joueur")}</small>
                </div>
                <div className="season-stats">
                  <div><strong><CountUp to={me.xp} /></strong><span>XP gagnée</span></div>
                  <div><strong><CountUp to={me.answers} /></strong><span>{me.answers > 1 ? "réponses" : "réponse"}</span></div>
                </div>
                <p className="season-text">
                  {me.rank <= 3 ? `Sur le podium ! 🎉 ${prizeFor(me.rank) ? `Ton lot : ${prizeFor(me.rank)}.` : ""}`
                    : me.rank <= 10 ? "Dans le top 10 de la promo, énorme 💪"
                    : me.rank <= Math.ceil(end.players / 2) ? "Dans la première moitié du classement, bien joué !"
                    : `Chaque QCM compte : la saison ${end.season + 1}, c'est la tienne 🔥`}
                </p>
              </>
            ) : (
              <p className="season-text">Tu n'as pas gagné d'XP pendant cette saison. La saison {end.season + 1} repart de zéro pour tout le monde : c'est le moment !</p>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <span className="season-pill">Saison {end.season} en chiffres</span>
            <div className="season-stats big">
              <div><strong><CountUp to={end.players} /></strong><span>joueurs classés</span></div>
              <div><strong><CountUp to={end.answers} ms={1600} /></strong><span>réponses à des QCM</span></div>
            </div>
            <h2 className="season-title">Saison {end.season + 1} : départ {next}</h2>
            <p className="season-text">Le classement repart de zéro. Ton niveau, ton XP totale, tes pièces et tes skins, eux, restent.</p>
            <div className="season-actions" onClick={(e) => e.stopPropagation()}>
              <ShareButton message={message} onDone={setMsg} className="btn" />
              <Link className="btn" to="/classement" onClick={close}>Classement final</Link>
              <button type="button" className="btn primary" onClick={close} autoFocus>Terminer</button>
            </div>
            {msg && <p className="season-text small">{msg}</p>}
          </>
        )}
      </div>
    </div>
  );
}
