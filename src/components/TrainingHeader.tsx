import { NavLink } from "react-router-dom";

// Les trois façons de s'entraîner, regroupées sous un seul onglet « S'entraîner ».
export const TRAINING_PATHS = ["/libre", "/colle", "/ancrage"];

const MODES: [string, string, string][] = [
  ["/libre", "Mode libre", "À ton rythme, corrigé à chaque question"],
  ["/colle", "Colle", "Chronométrée, corrigée à la fin"],
  ["/ancrage", "Ancrage", "Revoir tes erreurs au bon moment"],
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
