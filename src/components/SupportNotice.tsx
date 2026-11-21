// Message de retour après la coupure du 20-21/11 (quota de l'hébergement dépassé) : une fois par compte,
// appel aux dons. Gardé dans le navigateur ; changer NOTICE_ID pour le réafficher à tout le monde.
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { DONATE_URL } from "../lib/support";

const NOTICE_ID = "dons-2026-11";

function seenKey(userId: string) { return `lmdp-annonce.${NOTICE_ID}.${userId}`; }

export function SupportNotice() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const [closed, setClosed] = useState(false);
  // Pas avant d'avoir choisi son mot de passe (première connexion).
  if (!profile || profile.must_change_password || closed || !DONATE_URL || pathname.startsWith("/soutenir")) return null;
  let seen = false;
  try { seen = localStorage.getItem(seenKey(profile.id)) === "1"; } catch { /* navigateur sans stockage : on l'affiche */ }
  if (seen) return null;

  const close = () => {
    try { localStorage.setItem(seenKey(profile.id), "1"); } catch { /* rien */ }
    setClosed(true);
  };
  return (
    <div className="celebrate support-notice" role="dialog" aria-modal="true" aria-labelledby="support-notice-title">
      <div className="celebrate-card support-notice-card">
        <span className="celebrate-pill">Le site est de retour</span>
        <div className="support-notice-heart" aria-hidden="true">💚</div>
        <h2 id="support-notice-title" className="celebrate-title">Merci de ta patience !</h2>
        <p>
          La Médecine du Peuple a pris de l'ampleur : vous êtes <strong>plus de 200</strong> à réviser ici, et les données
          à stocker et à envoyer sont devenues si importantes que le site a été coupé quelques heures.
        </p>
        <p>
          Pour qu'il tienne le coup, il passe sur un hébergement payant : <strong>environ 30 € par mois</strong>,
          sans compter l'abonnement à l'IA (Claude) qui aide à préparer les QCM, et le temps passé chaque soir à convertir les annales.
        </p>
        <p>
          Le site restera <strong>gratuit et sans pub</strong>. Si tu peux, fais un petit don, <strong>même 2 €</strong> :
          c'est ce qui lui permet de continuer à vivre. 🙏
        </p>
        <p className="muted small">Écris ton pseudo <code>{profile.username}</code> dans le message du don : tu recevras le cadre exclusif « Soutien ».</p>
        <div className="celebrate-actions">
          <a className="btn primary support-notice-give" href={DONATE_URL} target="_blank" rel="noopener noreferrer" onClick={close}>💚 Faire un don</a>
          <button type="button" className="btn support-notice-later" onClick={close}>Plus tard</button>
        </div>
        <p className="muted small support-notice-sign">— La Médecine du Peuple</p>
      </div>
    </div>
  );
}
