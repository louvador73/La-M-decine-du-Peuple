import { useEffect, useRef, type CSSProperties } from "react";
import { StandingsHeader } from "../components/StandingsHeader";
import { loadWallet } from "../api/shop";
import { RankIcon } from "../components/RankIcon";
import { ErrorBox, Spinner } from "../components/ui";
import { levelFor, rankIndexFor, ranksFor, xpFor } from "../lib/game";
import { useFiliere } from "../lib/filiere";
import { startOfDay } from "../lib/srs";
import { useAsync } from "../lib/useAsync";
import { useProgress } from "../lib/useLibrary";

const fmt = (n: number) => n.toLocaleString("fr-FR");

// Mon grade, le niveau en cours et tous les grades à débloquer, avec l'XP qu'il faut pour chacun.
export function RanksPage() {
  const { progress, error } = useProgress();
  const filiere = useFiliere().id;
  const RANKS = ranksFor(filiere);
  const wallet = useAsync(loadWallet, []);
  const track = useRef<HTMLDivElement>(null);
  // Sur mobile, la frise défile : on la centre sur le curseur.
  useEffect(() => {
    const el = track.current;
    const knob = el?.querySelector<HTMLElement>(".rank-track-knob");
    if (el && knob) el.scrollLeft = knob.offsetLeft + 44 - el.clientWidth / 2;
  });
  if (error || wallet.error) return <ErrorBox message={(error || wallet.error)!} />;
  if (!progress || !wallet.data) return <Spinner />;

  const xp = xpFor(progress.attempts) + wallet.data.earnedXp;
  const { level, into, needed } = levelFor(xp);
  const idx = rankIndexFor(level, filiere);
  const rank = RANKS[idx];
  const next = RANKS[idx + 1];

  const answers = progress.attempts.length;
  const good = progress.attempts.filter((a) => a.score === 1).length;
  const days = new Set(progress.attempts.map((a) => startOfDay(Date.parse(a.created_at)))).size;

  // Curseur sur la frise : chaque grade occupe un segment de même largeur.
  const span = next ? (xp - rank.minXp) / (next.minXp - rank.minXp) : 0;
  const pos = Math.min(100, ((idx + span) / (RANKS.length - 1)) * 100);

  return (
    <>
      <StandingsHeader />

      <section className="card my-rank" style={{ "--rank": rank.color } as CSSProperties}>
        <div className="my-rank-head">
          <RankIcon rank={rank} size={104} glow />
          <div className="my-rank-main">
            <div className="my-rank-name">{rank.name}</div>
            <div className="muted"><strong className="ink">{fmt(xp)}</strong> XP au total · niveau {level}</div>
            <div className="lp-labels muted small"><span>{fmt(into)} XP</span><span>{fmt(needed)} XP</span></div>
            <div className="lp-bar"><span style={{ width: `${(into / needed) * 100}%` }} /></div>
            <div className="muted small">
              Plus que <strong className="ink">{fmt(needed - into)} XP</strong> pour le niveau {level + 1}
              {next && <> · <strong className="ink">{fmt(next.minXp - xp)} XP</strong> avant {next.name}</>}
            </div>
          </div>
        </div>
        <div className="rank-stats">
          <div className="rank-stat"><strong>{fmt(answers)}</strong><span>{answers > 1 ? "Réponses" : "Réponse"}</span></div>
          <div className="rank-stat"><strong>{fmt(good)}</strong><span>Sans faute</span></div>
          <div className="rank-stat"><strong>{answers ? Math.round((100 * good) / answers) : 0} %</strong><span>Précision</span></div>
          <div className="rank-stat"><strong>{days}</strong><span>{days > 1 ? "Jours actifs" : "Jour actif"}</span></div>
        </div>
      </section>

      <h2 className="section-title">Les rangs</h2>
      <div className="rank-grid">
        {RANKS.map((r, i) => (
          <div key={r.name} className={"rank-tile" + (i === idx ? " current" : "") + (i > idx ? " locked" : "")}
            style={{ "--rank": r.color } as CSSProperties}>
            <RankIcon rank={r} size={52} glow={i === idx} locked={i > idx} />
            <span className="rank-tile-name">{r.name}</span>
            <span className="muted small">niv. {r.level}</span>
          </div>
        ))}
      </div>

      <section className="card rank-track-card">
        <div className="rank-track-head">
          <span className="muted">Ta progression</span>
          <strong className="rank-track-xp">{fmt(xp)} XP</strong>
        </div>
        <div className="rank-track-scroll" ref={track}>
          <div className="rank-track">
            <div className="rank-track-bar">
              <span className="rank-track-fill" style={{ width: `${pos}%` }} />
              {RANKS.map((r, i) => <span key={r.name} className="rank-track-tick" style={{ left: `${(i / (RANKS.length - 1)) * 100}%` }} />)}
              <span className="rank-track-knob" style={{ left: `${pos}%` }} />
            </div>
            <div className="rank-track-labels">
              {RANKS.map((r, i) => (
                <span key={r.name} style={{ left: `${(i / (RANKS.length - 1)) * 100}%` }} className={i === idx ? "on" : ""}>
                  {r.name}<br /><span className="muted">{fmt(r.minXp)}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
