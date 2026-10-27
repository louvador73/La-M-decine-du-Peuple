import { NavLink } from "react-router-dom";

// Classement, rang et statistiques, regroupés sous un seul onglet « Communauté ».
export const STANDINGS_PATHS = ["/classement", "/rangs", "/progression"];

const TABS: [string, string, string][] = [
  ["/classement", "Classement", "Ta promo, saison en cours"],
  ["/rangs", "Mon rang", "Ton grade et ton XP"],
  ["/progression", "Statistiques", "Réussite par matière, ancrage"],
];

export function StandingsHeader() {
  return (
    <>
      <h1 className="page-title">Communauté</h1>
      <nav className="modes modes-3" aria-label="Classement, rang et statistiques">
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
