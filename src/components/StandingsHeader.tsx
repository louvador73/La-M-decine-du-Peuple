import { NavLink } from "react-router-dom";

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
