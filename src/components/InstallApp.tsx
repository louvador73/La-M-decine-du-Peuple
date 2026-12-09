import { useEffect, useState } from "react";
import { useFiliere } from "../lib/filiere";
import { canPromptInstall, isIos, isStandalone, onInstallChange, promptInstall } from "../lib/pwa";

const KEY = "appli-masquee";

// Encart « Installe l'appli » sur l'accueil (téléphone, hors appli déjà installée), jusqu'à ce qu'on le ferme.
export function InstallApp() {
  const [, refresh] = useState(0);
  const filiere = useFiliere();
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
  });
  useEffect(() => onInstallChange(() => refresh((n) => n + 1)), []);
  const mobile = typeof window !== "undefined" && window.matchMedia?.("(max-width: 820px)").matches;
  if (hidden || isStandalone() || (!canPromptInstall() && !(isIos() || mobile))) return null;
  function close() {
    try { localStorage.setItem(KEY, "1"); } catch { /* stockage indisponible */ }
    setHidden(true);
  }
  return (
    <section className="card install-app">
      <img src={filiere.id === "medecine" ? "/icons/icon-192.png" : filiere.logo} alt="" className="install-icon" />
      <div className="install-text">
        <strong>📱 Installe l'appli</strong>
        <span className="muted small">
          {canPromptInstall() ? `${filiere.brand} sur ton écran d'accueil, en plein écran, en un clic.`
            : isIos() ? <>Dans Safari : touche <b className="ink">Partager</b> (le carré avec la flèche), puis <b className="ink">« Sur l'écran d'accueil »</b>.</>
            : <>Dans le menu du navigateur (⋮) : <b className="ink">« Installer l'application »</b> ou <b className="ink">« Ajouter à l'écran d'accueil »</b>.</>}
        </span>
      </div>
      <div className="install-actions">
        {canPromptInstall() && <button type="button" className="btn primary small-btn" onClick={() => promptInstall()}>Installer</button>}
        <button type="button" className="link small" onClick={close}>Plus tard</button>
      </div>
    </section>
  );
}
