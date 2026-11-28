// Adhésion libre et Mode Hess (28/11) : pop-up à la connexion, pastille « Mode Hess » en haut de l'écran,
// pages réservées aux adhérents. Règles dans src/lib/access.ts.
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { HESS_DAILY, useAccess } from "../lib/access";
import { DONATE_URL } from "../lib/support";

export const HESS_LOCKED = "classement, outils, duels, dossiers progressifs, ancrage, flashcards, boutique et parcours";

function AdhereButton({ onClick }: { onClick?: () => void }) {
  return (
    <a className="btn primary chunky" href={DONATE_URL} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      💚 Adhérer au site
    </a>
  );
}

/** Pop-up « Adhésion libre » : à chaque connexion (une fois par session du navigateur) tant que le compte n'a pas adhéré. */
export function AdhesionNotice() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const { notMember, started } = useAccess();
  const [closed, setClosed] = useState(false);
  if (!profile || profile.must_change_password || closed || !notMember || pathname.startsWith("/soutenir")) return null;
  const key = `lmdp-adhesion-vue.${profile.id}`;
  try { if (sessionStorage.getItem(key) === "1") return null; } catch { /* navigateur sans stockage : on l'affiche */ }
  const close = () => {
    try { sessionStorage.setItem(key, "1"); } catch { /* rien */ }
    setClosed(true);
  };
  return (
    <div className="celebrate support-notice" role="dialog" aria-modal="true" aria-labelledby="adhesion-title" data-adhesion-notice>
      <div className="celebrate-card support-notice-card">
        <span className="celebrate-pill">Adhésion libre</span>
        <div className="support-notice-heart" aria-hidden="true">💚</div>
        <h2 id="adhesion-title" className="celebrate-title">La Médecine du Peuple</h2>
        <p>
          Le site fonctionne maintenant avec une <strong>adhésion libre, de 1 à 15 €</strong> : tu choisis la somme,
          même un euro symbolique, et tu as accès à <strong>tout le site jusqu'à la fin des partiels de février</strong>.
          Pour la pneumo-hémato, on va vous cook des dingueries 🔥
        </p>
        <p className="muted small">Au paiement, indique ton pseudo (<strong>{profile.username}</strong>) dans le champ « Pseudo sur le site » : c'est lui qui active ton accès.</p>
        <div className="hess-box">
          <p><span className="hess-pill static">🔒 Mode Hess</span> {started ? "Sans adhésion, tu es en Mode Hess :" : "Sans adhésion, à partir du lundi 30 novembre :"}</p>
          <ul>
            <li>{HESS_DAILY} QCM d'annales par jour ;</li>
            <li>la 1re fiche de chaque matière ;</li>
            <li>pas d'accès : {HESS_LOCKED}.</li>
          </ul>
        </div>
        <div className="celebrate-actions">
          <AdhereButton onClick={close} />
          <button type="button" className="btn adhesion-later" onClick={close}>{started ? "Continuer en Mode Hess" : "Plus tard"}</button>
        </div>
        <p className="muted small">Tu as déjà fait un don sans recevoir le cadre « Soutien » ? Écris-nous dans 💬 Avis : le site t'est offert à vie 🎁</p>
        <p className="muted small support-notice-sign">— La Médecine du Peuple</p>
      </div>
    </div>
  );
}

/** Pastille fixée en haut de l'écran pendant le Mode Hess. */
export function HessPill({ inline }: { inline?: boolean }) {
  const { hess } = useAccess();
  if (!hess) return null;
  // Sur téléphone, dans l'en-tête (inline) ; sur ordinateur, fixée en haut à droite.
  return <Link to="/soutenir" className={inline ? "hess-pill inline" : "hess-pill fixed"} data-hess-pill={inline ? "inline" : "fixed"}
    title="Mode Hess : adhère pour tout débloquer">🔒 Mode Hess</Link>;
}

/** Écran affiché à la place d'une page réservée aux adhérents. */
export function HessLock({ what }: { what?: string }) {
  return (
    <section className="card hess-lock" data-hess-lock>
      <div className="hess-lock-icon" aria-hidden="true">🔒</div>
      <h1>{what ? `${what} : réservé aux adhérents` : "Réservé aux adhérents"}</h1>
      <p>
        Tu es en <strong>Mode Hess</strong> : {HESS_DAILY} QCM d'annales par jour et la 1re fiche de chaque matière.
        Adhère au site (<strong>de 1 à 15 €</strong>, même un euro symbolique) pour tout débloquer jusqu'à la fin des partiels de février.
      </p>
      <p className="muted small">Au paiement, indique ton pseudo dans le champ « Pseudo sur le site » : c'est lui qui active ton accès.</p>
      <div className="row-gap"><AdhereButton /><Link className="btn" to="/soutenir">En savoir plus</Link></div>
    </section>
  );
}

/** Routes réservées aux adhérents. */
export function HessGate() {
  const { hess } = useAccess();
  return hess ? <HessLock /> : <Outlet />;
}
