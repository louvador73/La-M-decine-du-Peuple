// Écran de chargement (12/12, demande de Lounis) : nom du site, accroche et, en médecine, la promesse P2-D1 → EDN.
// Même contenu que l'écran statique de index.html (affiché avant que le JavaScript ne soit chargé) :
// modifier les deux ensemble. Styles dans index.html (classes .splash…), disponibles dès le premier affichage.
import { useFiliere } from "../lib/filiere";

export function Splash() {
  const f = useFiliere();
  return (
    <div className="splash" role="status" aria-live="polite">
      <img className="splash-logo" src={f.logo} alt="" />
      <div className="splash-brand">{f.brand}</div>
      <p className="splash-tagline">L'entraîneur officiel des études de santé de la fac de Grenoble</p>
      {f.id === "medecine" && (
        <p className="splash-med">
          <strong>En médecine</strong> : pour exceller pendant ta P2-D1 et arriver confiant aux EDN.
        </p>
      )}
      <span className="splash-spin" aria-label="Chargement" />
    </div>
  );
}
