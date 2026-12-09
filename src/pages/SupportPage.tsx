import { Link } from "react-router-dom";
import { LevelBadge } from "../components/Cosmetics";
import { useAuth } from "../auth/AuthProvider";
import { SUPPORT_FRAME } from "../lib/support";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AdhesionSlider } from "../components/Hess";
import { ACCESS, isBeta, useAccess } from "../lib/access";
import { invalidate } from "../lib/dataCache";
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

const BETA_TEXT = "Le site pour ta promo est en version bêta de test : il est gratuit 🧪";

const STATUS: Record<string, string> = {
  staff: "Tu fais partie de l'équipe : accès complet.",
  soutien: "Tu as fait un don : le site t'est offert à vie 🎁",
  // Version bêta gratuite (09/12) : toutes les promos sauf les D1 de médecine.
  p2: BETA_TEXT,
  k3: BETA_TEXT,
  beta: BETA_TEXT,
};

function MemberStatus({ exempt, until }: { exempt: string; until: string | null }) {
  return (
    <p className="card adhesion-ok" data-member-status={exempt}>
      ✅ {exempt === "adherent" && until
        ? `Tu es adhérent : accès complet jusqu'au ${new Date(until).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}. Merci 💚`
        : STATUS[exempt]}
    </p>
  );
}

// P2 : le site leur est gratuit, mais ils peuvent faire un don (même paiement Stripe que l'adhésion),
// et en refaire un après un premier don (05/12).
function P2Support({ donated, exempt }: { donated: boolean; exempt: string }) {
  return (
    <>
      <MemberStatus exempt={exempt} until={null} />
      {donated && <p className="card adhesion-ok" data-p2-donated>💚 Merci pour ton don ! Tu fais vivre le site.</p>}
      <div data-p2-don>
        <p className="small">{donated
          ? <>Envie de remettre une pièce dans la machine ? Tu peux refaire un don quand tu veux.</>
          : <>Tu veux quand même nous soutenir ? Chacun selon ses moyens : <strong>un don de 5 à 15 €</strong> nous aide à payer l'hébergement et l'IA.</>}</p>
        <AdhesionSlider don />
      </div>
    </>
  );
}

// Retour de la page de paiement Stripe (?paiement=ok ou annule) : l'adhésion est enregistrée par le webhook en
// quelques secondes ; on redemande l'accès jusqu'à ce qu'elle apparaisse.
function PaymentReturn() {
  const [params] = useSearchParams();
  const state = params.get("paiement");
  const { info } = useAccess();
  const [tries, setTries] = useState(0);
  // Un P2 garde l'accès « p2 » : son don se voit à l'adhésion enregistrée (member_until).
  const p2 = info?.exempt === "p2";
  const active = info?.exempt === "adherent" || (p2 && !!info?.member_until);
  useEffect(() => {
    if (state !== "ok" || active || tries >= 15) return;
    const t = setTimeout(() => { invalidate(ACCESS); setTries((n) => n + 1); }, 2000);
    return () => clearTimeout(t);
  }, [state, active, tries]);
  if (state === "annule") return <p className="card muted" data-payment="annule">Paiement annulé : rien n'a été débité.</p>;
  if (state !== "ok" || info?.exempt && info.exempt !== "adherent" && !p2) return null;
  if (p2 && active) return <p className="card adhesion-ok" data-payment="active">🎉 Merci pour ton don ! Il nous aide à faire vivre le site 💚</p>;
  return (
    <p className="card adhesion-ok" data-payment={active ? "active" : "pending"}>
      {active ? "🎉 Merci pour ton adhésion ! Tout le site est débloqué." : tries >= 15
        ? "Paiement reçu 💚 L'activation prend un peu plus de temps que prévu : recharge la page dans quelques minutes, ou écris-nous dans 💬 Avis."
        : "Paiement reçu 💚 Activation de ton adhésion…"}
    </p>
  );
}

// « Supportez-nous » : adhésion libre par Stripe, cadre « Soutien » offert en remerciement.
export function SupportPage() {
  const { profile } = useAuth();
  const access = useAccess();
  return (
    <>
      <h1 className="page-title">Supportez-nous</h1>
      <section className="card support-hero">
        <span className="support-heart" aria-hidden="true">💚</span>
        <div>
          {isBeta(access.info?.exempt) ? (
            <p className="support-lead" data-p2-lead>
              Le site pour ta promo est en <strong>version bêta de test</strong> : il est <strong>gratuit</strong>. Si tu veux nous aider à le faire vivre,
              tu peux faire <strong>un don libre, de 5 à 15 €</strong> : c'est toi qui choisis, et ce n'est jamais obligatoire 💚
            </p>
          ) : (
            <p className="support-lead">
              La Médecine du Peuple fonctionne avec une <strong>adhésion libre, de 5 à 15 €</strong> : tu choisis la somme que tu veux donner,
              et tu as accès au site <strong>jusqu'à la fin des partiels de février</strong>.
            </p>
          )}
          <PaymentReturn />
          {isBeta(access.info?.exempt) ? <P2Support exempt={access.info!.exempt!} donated={!!access.info.member_until} />
            : access.info?.exempt ? <MemberStatus exempt={access.info.exempt} until={access.info.member_until} /> : <AdhesionSlider />}
          <p className="support-joke small">🪙 Soutenir le projet aujourd'hui, c'est comme investir dans le bitcoin en 2009… sauf qu'ici, le seul rendement garanti, c'est notre reconnaissance éternelle (et un cadre stylé).</p>
          <p className="muted small">Tu as déjà fait un don ? Le site t'est offert à vie 🎁</p>
        </div>
      </section>

      <section className="card hess-box" data-hess-explain>
        <p><span className="hess-pill static">🔒 Mode Hess</span> <strong>Sans adhésion, à partir du lundi 30 novembre</strong> :</p>
        <ul>
          <li>{HESS_DAILY} QCM d'annales par jour ;</li>
          <li>la 1re fiche de chaque matière ;</li>
          <li>pas d'accès : {HESS_LOCKED}.</li>
        </ul>
        <p className="muted small">Accès complet sans payer : les donateurs (à vie) et les promos en version bêta de test (toutes sauf les D1).</p>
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
