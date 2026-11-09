import { NavLink } from "react-router-dom";

// Les façons de s'entraîner, regroupées sous un seul onglet « S'entraîner » (la colle est devenue le mode examen des QCM).
export const TRAINING_PATHS = ["/libre", "/colle", "/dossiers", "/ancrage"];

const MODES: [string, string, string][] = [
  ["/libre", "QCM", "Correction directe ou mode examen, chrono au choix"],
  ["/dossiers", "Dossiers", "Questions liées, à faire dans l'ordre"],
  ["/ancrage", "Ancrage", "Revoir tes erreurs au bon moment"],
  ["/duels", "⚔️ Duels", "Défie un ami sur 10 QCM"],
];

export function TrainingHeader() {
  return (
    <>
      <h1 className="page-title">S'entraîner</h1>
      <nav className="modes" aria-label="Mode d'entraînement">
        {MODES.map(([to, label, hint]) => (
          <NavLink key={to} to={to} className="mode-tab">
            <span className="mode-name">{label}</span>
            <span className="mode-hint">{hint}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
