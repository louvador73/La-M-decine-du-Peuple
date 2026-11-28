import { Link } from "react-router-dom";
import { LevelBadge } from "../components/Cosmetics";
import { useAuth } from "../auth/AuthProvider";
import { DONATE_URL, SUPPORT_FRAME } from "../lib/support";
import type { ShopItem } from "../types";
import { HESS_DAILY } from "../lib/access";
import { HESS_LOCKED } from "../components/Hess";

// Cadre offert aux personnes qui font un don (même style que la ligne `cadre-soutien` de shop_items).
const FRAME: ShopItem = {
  id: SUPPORT_FRAME, kind: "frame", name: "Soutien", description: "", price: 0,
  style: { a: "#0f766e", b: "#5eead4", emblem: "soutien", exclusive: true }, available: false, position: 0,
};

const COSTS: [string, string, string][] = [
  ["🖥️", "L'hébergement", "Le site, la base de données et les images des annales tournent sur des serveurs payants dès qu'on grandit."],
  ["🤖", "L'IA", "Chaque banque de QCM générés (avec une explication par proposition) demande des heures de calcul."],
  ["⏳", "Le temps", "Convertir une annale, vérifier le corrigé, dessiner un ECG : ce sont des soirées entières."],
];

// « Supportez-nous » : adhésion libre par Stripe, cadre « Soutien » offert en remerciement.
export function SupportPage() {
  const { profile } = useAuth();
  const pseudo = profile?.username ?? "ton pseudo";
  return (
    <>
      <h1 className="page-title">Supportez-nous</h1>
      <section className="card support-hero">
        <span className="support-heart" aria-hidden="true">💚</span>
        <div>
          <p className="support-lead">
            La Médecine du Peuple fonctionne avec une <strong>adhésion libre, de 1 à 15 €</strong> : tu choisis la somme que tu veux donner,
            même un euro symbolique, et tu as accès au site <strong>jusqu'à la fin des partiels de février</strong>. Au paiement, indique ton pseudo
            (<strong>{pseudo}</strong>) dans le champ « Pseudo sur le site » : c'est lui qui active ton accès.
          </p>
          {DONATE_URL ? (
            <a className="btn primary support-btn" href={DONATE_URL} target="_blank" rel="noopener noreferrer">💚 Adhérer au site</a>
          ) : (
            <span className="btn support-btn" aria-disabled="true">☕ Page de dons bientôt en ligne</span>
          )}
          <p className="support-joke small">🪙 Soutenir le projet aujourd'hui, c'est comme investir dans le bitcoin en 2009… sauf qu'ici, le seul rendement garanti, c'est notre reconnaissance éternelle (et un cadre stylé).</p>
          <p className="muted small">Paiement sécurisé par Stripe (carte bancaire, Apple Pay ou Google Pay). Tu as déjà fait un don ? Le site t'est offert à vie 🎁</p>
        </div>
      </section>

      <section className="card hess-box" data-hess-explain>
        <p><span className="hess-pill static">🔒 Mode Hess</span> <strong>Sans adhésion, à partir du lundi 30 novembre</strong> :</p>
        <ul>
          <li>{HESS_DAILY} QCM d'annales par jour ;</li>
          <li>la 1re fiche de chaque matière ;</li>
          <li>pas d'accès : {HESS_LOCKED}.</li>
        </ul>
        <p className="muted small">Accès complet sans payer : les donateurs (à vie) et les P2 (jusqu'à la fin de l'année).</p>
      </section>

      <h2 className="support-h2">À quoi sert ton don ?</h2>
      <div className="support-costs">
        {COSTS.map(([icon, title, text]) => (
          <article key={title} className="card support-cost">
            <span className="support-icon" aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            <p className="muted small">{text}</p>
          </article>
        ))}
      </div>

      <section className="card support-reward">
        <LevelBadge level={profile ? "♥" : 1} frame={FRAME} size={72} />
        <div>
          <h2>Le cadre exclusif « Soutien »</h2>
          <p className="muted small">
            En remerciement, ton badge reçoit le cadre <strong className="ink">Soutien</strong>, visible au classement et en duel.
            Il ne s'achète pas avec des pièces.
          </p>
          <p className="small">
            👉 Offert aux personnes qui ont fait un don avant le passage à l'adhésion : pour elles, le site est gratuit à vie.
            Tu l'équipes dans la <Link to="/boutique">boutique</Link>.
          </p>
        </div>
      </section>

      <section className="card support-free">
        <h2>Pas de budget ? Tu peux quand même aider</h2>
        <ul className="small">
          <li>📤 Parle du site à ta promo et partage nos posts Instagram <strong>@la.medecine.du.peuple</strong>.</li>
          <li>🚩 Signale les erreurs avec le bouton « Signaler ce QCM » après la correction.</li>
          <li>⚔️ Défie tes amis en <Link to="/duels">duel</Link> : plus on est, plus c'est drôle.</li>
        </ul>
      </section>
    </>
  );
}
