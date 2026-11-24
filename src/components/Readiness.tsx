// « Prêt pour le partiel ? » : jauges de maîtrise par UE (accueil) et par SEPI (page /pret). Calcul : src/lib/readiness.ts.
import { Link } from "react-router-dom";
import { plural } from "../lib/format";
import type { ReadyPart, UeReadiness } from "../lib/readiness";
import { SubjectIcon } from "./SubjectIcon";

const pct = (m: number) => `${Math.round(100 * m)} %`;

export function countdown(days: number | null): string | null {
  if (days === null) return null;
  if (days === 0) return "partiel aujourd'hui";
  if (days === 1) return "partiel demain";
  return `partiel dans ${days} jours`;
}

/** Barre de maîtrise colorée (rouge / orange / vert). */
export function ReadyBar({ mastery, level, label }: { mastery: number; level: string; label: string }) {
  return (
    <div className={`ready-bar ready-${level}`} role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100 * mastery)}>
      <span style={{ width: `${Math.max(2, 100 * mastery)}%` }} />
    </div>
  );
}

/** Carte de l'accueil : une ligne par UE, et le point faible de l'UE la plus urgente. */
export function ReadinessCard({ list }: { list: UeReadiness[] }) {
  if (!list.length) return null;
  const first = list[0];
  return (
    <section className="card readiness" data-testid="readiness-card">
      <div className="readiness-head">
        <h2>🎯 Prêt pour le partiel ?</h2>
        <Link to="/pret" className="small">Détail par SEPI ▸</Link>
      </div>
      <ul className="ready-list">
        {list.map((u) => (
          <li key={u.ue.id}>
            <Link to={`/pret?ue=${u.ue.id}`} className="ready-row">
              <SubjectIcon name={u.ue.name} size={34} />
              <span className="ready-main">
                <span className="ready-title">
                  <strong>{u.ue.name}</strong>
                  <span className={`ready-pct ready-${u.level}`}>{pct(u.mastery)} maîtrisé</span>
                </span>
                <ReadyBar mastery={u.mastery} level={u.level} label={`${u.ue.name} : ${pct(u.mastery)} maîtrisé`} />
                <span className="ready-meta muted small">
                  {countdown(u.daysLeft) && <strong className="ready-countdown">{countdown(u.daysLeft)} · </strong>}
                  {u.done} / {plural(u.total, "QCM")} faits
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {first.weakest && (
        <Link className="btn primary chunky ready-go" to={`/pret?ue=${first.ue.id}&travailler=${first.weakest.key}`}>
          Travailler mon point faible : {first.ue.name} · {first.weakest.title}
        </Link>
      )}
    </section>
  );
}

/** Détail d'une UE : un SEPI par ligne, du plus faible au plus fort, avec « Travailler ». */
export function UeDetail({ u, onWork }: { u: UeReadiness; onWork: (part: ReadyPart) => void }) {
  return (
    <section className="card readiness" id={`ue-${u.ue.id}`} data-testid="readiness-ue">
      <div className="ready-row ready-ue">
        <SubjectIcon name={u.ue.name} size={44} />
        <span className="ready-main">
          <span className="ready-title">
            <strong>{u.ue.name}</strong>
            <span className={`ready-pct ready-${u.level}`}>{pct(u.mastery)} maîtrisé</span>
          </span>
          <ReadyBar mastery={u.mastery} level={u.level} label={`${u.ue.name} : ${pct(u.mastery)} maîtrisé`} />
          <span className="ready-meta muted small">
            {countdown(u.daysLeft) && <strong className="ready-countdown">{countdown(u.daysLeft)} · </strong>}
            {u.done} / {plural(u.total, "QCM")} faits
          </span>
        </span>
      </div>
      <ul className="ready-parts">
        {u.parts.map((p) => (
          <li key={p.key} className="ready-part">
            <span className="ready-main">
              <span className="ready-title">
                <span>{p.title}</span>
                <span className={`ready-pct ready-${p.level}`}>{pct(p.mastery)}</span>
              </span>
              <ReadyBar mastery={p.mastery} level={p.level} label={`${p.title} : ${pct(p.mastery)} maîtrisé`} />
              <span className="muted small">{p.done} / {plural(p.total, "QCM")} faits</span>
            </span>
            {p.mastery < 1 && (
              <button type="button" className={"btn" + (u.weakest?.key === p.key ? " primary" : "")} onClick={() => onWork(p)}>
                {u.weakest?.key === p.key ? "🎯 Point faible" : "Travailler"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
