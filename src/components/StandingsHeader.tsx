import { NavLink } from "react-router-dom";
import { teamScores } from "../api/leaderboard";
import { useAsync } from "../lib/useAsync";

// Classement, duels, rang et statistiques, regroupés sous un seul onglet « Communauté ».
export const STANDINGS_PATHS = ["/classement", "/duels", "/rangs", "/succes", "/progression"];

const TABS: [string, string, string][] = [
  ["/classement", "Classement", "Ta promo, saison en cours"],
  ["/duels", "Duels", "Tes amis, tes défis"],
  ["/rangs", "Mon rang", "Ton grade et ton XP"],
  ["/succes", "Succès", "Tes badges à collectionner"],
  ["/progression", "Statistiques", "Réussite par matière, ancrage"],
];

export function StandingsHeader() {
  return (
    <>
      <h1 className="page-title">Communauté</h1>
      <TeamScoreBar />
      <nav className="modes" aria-label="Classement, duels, rang, succès et statistiques">
        {TABS.map(([to, label, hint]) => (
          <NavLink key={to} to={to} className="mode-tab">
            <span className="mode-name">{label}</span>
            <span className="mode-hint">{hint}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}

// Saison 2 « Hémato vs Pneumo » (01/12, demande de Lounis) : cumul d'XP de chaque équipe depuis l'ouverture de la saison,
// en haut de toutes les pages de Communauté. Rien pour qui n'a pas la saison (P2) ou tant qu'aucun camp n'est choisi.
const fmt = (n: number) => n.toLocaleString("fr-FR");
function TeamScoreBar() {
  const { data } = useAsync(() => teamScores().catch(() => null), []);
  if (!data || data.hemato.players + data.pneumo.players === 0) return null;
  const h = data.hemato.xp, p = data.pneumo.xp;
  const pct = h + p > 0 ? Math.round((100 * h) / (h + p)) : 50;
  const lead = h === p ? null : h > p ? "hemato" : "pneumo";
  return (
    <section className="card team-score" aria-label="Score des équipes" data-team-score>
      <div className="team-score-head">
        <div className={`team-score-side hemato${lead === "hemato" ? " lead" : ""}`}>
          <span className="team-score-name">🩸 Team Hémato</span>
          <strong data-team-xp="hemato">{fmt(h)} XP</strong>
          <span className="muted small">{data.hemato.players} joueur{data.hemato.players > 1 ? "s" : ""}</span>
        </div>
        <span className="team-score-vs" aria-hidden="true">VS</span>
        <div className={`team-score-side pneumo${lead === "pneumo" ? " lead" : ""}`}>
          <span className="team-score-name">Team Pneumo 🫁</span>
          <strong data-team-xp="pneumo">{fmt(p)} XP</strong>
          <span className="muted small">{data.pneumo.players} joueur{data.pneumo.players > 1 ? "s" : ""}</span>
        </div>
      </div>
      <div className="team-score-bar" role="img" aria-label={`Hémato ${pct} %, Pneumo ${100 - pct} %`}>
        <span className="hemato" style={{ width: `${pct}%` }} /><span className="pneumo" style={{ width: `${100 - pct}%` }} />
      </div>
      <p className="muted small">XP cumulée de chaque camp depuis l'ouverture de la saison 2 (mise à jour toutes les 10 minutes).</p>
    </section>
  );
}
