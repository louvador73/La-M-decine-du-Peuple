import { NavLink, useLocation } from "react-router-dom";

// Les façons de s'entraîner, regroupées sous un seul onglet « S'entraîner » (sous-menu de la navigation).
// Les dossiers progressifs se choisissent dans les QCM (étape « Format »).
export const TRAINING_PATHS = ["/libre", "/colle", "/dossiers", "/ancrage", "/flashcards", "/partiels"];

export const TRAINING_MENU: [string, string, string][] = [
  ["/libre", "QCM", "QCM et dossiers, par matière et par SEPI"],
  ["/flashcards", "Flashcards", "Tes paquets Anki, en plus fun"],
  ["/ancrage", "Ancrage", "Revoir tes erreurs au bon moment"],
  ["/partiels", "Partiels", "Refais tes partiels, correction des profs"],
  ["/duels", "Duels", "Défie un ami sur 10 QCM"],
];

export function TrainingHeader() {
  const { pathname } = useLocation();
  return (
    <div className="train-head">
      <h1 className="page-title">S'entraîner</h1>
      <nav className="train-tabs" aria-label="Mode d'entraînement">
        {TRAINING_MENU.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => "train-tab" + (isActive || (to === "/libre" && pathname === "/dossiers") ? " active" : "")}>{label}</NavLink>
        ))}
      </nav>
    </div>
  );
}
