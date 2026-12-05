import { NavLink } from "react-router-dom";

// Onglet « Cours » (05/12) : fiches de cours et outils (atlas, vocabulaire…) réunis sous un même onglet.
export const COURS_PATHS = ["/fiches", "/outils", "/lecture"];

export function CoursHeader() {
  return (
    <div className="train-head">
      <h1 className="page-title">Cours</h1>
      <nav className="train-tabs" aria-label="Cours">
        <NavLink to="/fiches" className={({ isActive }) => "train-tab" + (isActive ? " active" : "")}>Fiches</NavLink>
        <NavLink to="/outils" end className={({ isActive }) => "train-tab" + (isActive ? " active" : "")}>Outils</NavLink>
      </nav>
    </div>
  );
}
