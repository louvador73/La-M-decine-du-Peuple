// « Prêt pour le partiel ? » : jauges de maîtrise par UE (accueil) et par SEPI (page /pret). Calcul : src/lib/readiness.ts.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { plural } from "../lib/format";
import type { ReadyPart, UeReadiness } from "../lib/readiness";
import { SubjectIcon } from "./SubjectIcon";

const pct = (m: number) => `${Math.round(100 * m)} %`;

/** Verdict en clair (07/12, demande de Lounis : « chaque matière, maîtrisée ou non ») : mêmes seuils que les couleurs. */
export const VERDICT: Record<string, string> = { green: "✅ Maîtrisée", orange: "🟠 À consolider", red: "❌ Pas maîtrisée" };

function Verdict({ level }: { level: string }) {
  return <span className={`ready-verdict ready-${level}`} data-testid="ready-verdict">{VERDICT[level]}</span>;
}

const two = (n: number) => String(n).padStart(2, "0");

/** « jeudi 26/11 à 9 h » : date du partiel en heure de Paris. */
export function examLabel(at: number): string {
  const d = new Date(at);
  const day = d.toLocaleDateString("fr-FR", { weekday: "long", day: "2-digit", month: "2-digit", timeZone: "Europe/Paris" });
  const [h, m] = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).split(":");
  return `${day} à ${Number(h)} h${m !== "00" ? ` ${m}` : ""}`;
}

/**
 * Grand compte à rebours jusqu'au partiel (jours, heures, minutes, secondes), mis à jour chaque seconde.
 * Il a son propre état : seul ce bloc se redessine chaque seconde, pas l'accueil entier.
 */
export function ExamCountdown({ at, ues }: { at: number; ues: string[] }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, at - now);
  const s = Math.floor(left / 1000);
  const parts: [number, string][] = [[Math.floor(s / 86400), "jours"], [Math.floor(s / 3600) % 24, "heures"], [Math.floor(s / 60) % 60, "min"], [s % 60, "s"]];
  return (
    <div className="exam-countdown" data-testid="exam-countdown" role="timer" aria-label={`Partiel ${examLabel(at)}`}>
      <div className="exam-cd-title">{left ? "⏳ Partiel dans" : "🍀 C'est l'heure, bon courage !"}</div>
      {left > 0 && (
        <div className="exam-cd-digits">
          {parts.map(([n, unit]) => (
            <span key={unit} className="exam-cd-cell"><strong>{unit === "jours" ? n : two(n)}</strong><small>{unit}</small></span>
          ))}
        </div>
      )}
      <div className="exam-cd-when muted small">{examLabel(at)} · {ues.join(", ")}</div>
    </div>
  );
}

/** Le partiel le plus proche et les UE concernées. */
function nextExam(list: UeReadiness[]): { at: number; ues: string[] } | null {
  const at = list.reduce<number | null>((m, u) => (u.examAt !== null && (m === null || u.examAt < m) ? u.examAt : m), null);
  return at === null ? null : { at, ues: list.filter((u) => u.examAt === at).map((u) => u.ue.name) };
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
export function ReadinessCard({ list, hideGo = false }: { list: UeReadiness[]; hideGo?: boolean }) {
  if (!list.length) return null;
  const first = list[0];
  const next = nextExam(list);
  return (
    <section className="card readiness" data-testid="readiness-card">
      <div className="readiness-head">
        <h2>🎯 Prêt pour le partiel ?</h2>
        <Link to="/pret" className="small">Détail par SEPI ▸</Link>
      </div>
      {next && <ExamCountdown at={next.at} ues={next.ues} />}
      <ul className="ready-list">
        {list.map((u) => (
          <li key={u.ue.id}>
            <Link to={`/pret?ue=${u.ue.id}`} className="ready-row">
              <SubjectIcon name={u.ue.name} size={34} />
              <span className="ready-main">
                <span className="ready-title">
                  <strong>{u.ue.name}</strong>
                  <span className="ready-tail"><Verdict level={u.level} /><span className={`ready-pct ready-${u.level}`}>{pct(u.mastery)}</span></span>
                </span>
                <ReadyBar mastery={u.mastery} level={u.level} label={`${u.ue.name} : ${pct(u.mastery)} maîtrisé`} />
                <span className="ready-meta muted small">
                  {u.examAt !== null && u.examAt !== next?.at && <strong className="ready-countdown">partiel {examLabel(u.examAt)} · </strong>}
                  {u.done} / {plural(u.total, "QCM")} faits
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {first.weakest && !hideGo && (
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
            <span className="ready-tail"><Verdict level={u.level} /><span className={`ready-pct ready-${u.level}`}>{pct(u.mastery)}</span></span>
          </span>
          <ReadyBar mastery={u.mastery} level={u.level} label={`${u.ue.name} : ${pct(u.mastery)} maîtrisé`} />
          <span className="ready-meta muted small">
            {u.examAt !== null && <strong className="ready-countdown">partiel {examLabel(u.examAt)} · </strong>}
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
                <span className="ready-tail"><Verdict level={p.level} /><span className={`ready-pct ready-${p.level}`}>{pct(p.mastery)}</span></span>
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

/**
 * Après le partiel (27/11, demande de Lounis) : « Changement du site » à la place de « Prêt pour le partiel ? » :
 * adhésion libre de 5 à 15 € pour avoir accès au site jusqu'à la fin des partiels de février. Masquable ; le choix est gardé dans le navigateur.
 */
export function AfterExamCard({ examAt }: { examAt: number }) {
  const key = `lmdp-changement-site.${examAt}`;
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(key) === "1"; } catch { return false; } });
  if (hidden) return null;
  const hide = () => { try { localStorage.setItem(key, "1"); } catch { /* sans importance */ } setHidden(true); };
  return (
    <section className="card after-exam" data-testid="after-exam">
      <button type="button" className="link after-exam-close" aria-label="Masquer" onClick={hide}>✕</button>
      <h2>📣 Changement du site</h2>
      <p>
        Merci pour vos retours au questionnaire 💚 Le site fonctionne désormais avec une <strong>adhésion libre, de 5 à 15 €</strong> :
        tu choisis la somme que tu veux donner et tu as accès au site <strong>jusqu'à la fin des partiels de février</strong>.
      </p>
      <p>🫁 Et pour la pneumo-hémato, on va vous cook des dingueries 🔥</p>
      <Link className="btn primary chunky" to="/soutenir">💚 Adhérer au site</Link>
      <p className="muted small">Tu as déjà fait un don ? Le site t'est offert à vie 🎁</p>
      <p className="muted small after-exam-sign">— La Médecine du Peuple</p>
    </section>
  );
}
