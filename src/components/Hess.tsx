// Adhésion libre et Mode Hess (28/11) : pop-up à la connexion, pastille « Mode Hess » en haut de l'écran,
// pages réservées aux adhérents. Règles dans src/lib/access.ts.
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { HESS_DAILY, isBeta, useAccess } from "../lib/access";
import { startCheckout } from "../api/payment";
import { useFiliere } from "../lib/filiere";

export const HESS_LOCKED = "classement, outils, duels, dossiers progressifs, ancrage, flashcards, boutique et voie Légendaire du pass de combat";

const amountLabel = (n: number) =>
  n < 8 ? "Le prix d'un grec 🥙" : n < 12
    ? "Un verre en moins à la fumerie 🍻" : n < 15 ? "Un resto entre potes 🍕" : "Légende du site 👑";

/** Jauge de 5 à 15 € puis paiement Stripe au montant choisi, rattaché au compte (pas de pseudo à saisir). */
export function AdhesionSlider({ onGo, don }: { onGo?: () => void; don?: boolean }) {
  const [amount, setAmount] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    setBusy(true); setError(null);
    try {
      const url = await startCheckout(amount);
      onGo?.();
      window.location.assign(url);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <div className="adhesion-slider" data-adhesion-slider>
      <div className="adhesion-amount"><strong data-amount={amount}>{amount} €</strong><span className="muted small">{amountLabel(amount)}</span></div>
      <input type="range" min={5} max={15} step={1} value={amount} aria-label={don ? "Montant du don, de 5 à 15 €" : "Montant de l'adhésion, de 5 à 15 €"}
        style={{ "--fill": `${((amount - 5) / 10) * 100}%` } as React.CSSProperties}
        onChange={(e) => setAmount(Number(e.target.value))} />
      <div className="adhesion-scale muted small"><span>5 €</span><span>15 €</span></div>
      <button type="button" className="btn primary chunky block adhesion-go" disabled={busy} onClick={go}>
        {busy ? "Ouverture du paiement…" : don ? `💚 Faire un don de ${amount} €` : `💚 Adhérer pour ${amount} €`}
      </button>
      {error && <p className="error small">{error}</p>}
      <p className="muted small">Paiement sécurisé par Stripe (carte, Apple Pay, Google Pay).{don ? "" : " Ton accès s'active tout seul après le paiement."}</p>
    </div>
  );
}

/** Pop-up « Adhésion libre » : à chaque connexion (une fois par session du navigateur) tant que le compte n'a pas adhéré. */
export function AdhesionNotice() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const { notMember, started } = useAccess();
  const [closed, setClosed] = useState(false);
  const brand = useFiliere().brand;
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
        <h2 id="adhesion-title" className="celebrate-title">{brand}</h2>
        <p>
          Le site fonctionne maintenant avec une <strong>adhésion libre, de 5 à 15 €</strong> : tu choisis la somme,
          et tu as accès à <strong>tout le site jusqu'à la fin des partiels de février</strong>.
          Pour la pneumo-hémato, on va vous cook des dingueries 🔥
        </p>
        <div className="hess-box">
          <p><span className="hess-pill static">🔒 Mode Hess</span> {started ? "Sans adhésion, tu es en Mode Hess :" : "Sans adhésion, à partir du lundi 30 novembre :"}</p>
          <ul>
            <li>{HESS_DAILY} QCM d'annales par jour ;</li>
            <li>la 1re fiche de chaque matière ;</li>
            <li>pas d'accès : {HESS_LOCKED}.</li>
          </ul>
        </div>
        <AdhesionSlider onGo={() => { try { sessionStorage.setItem(key, "1"); } catch { /* rien */ } }} />
        <button type="button" className="btn adhesion-later" onClick={close}>{started ? "Continuer en Mode Hess" : "Plus tard"}</button>
        <p className="muted small">Tu as déjà fait un don sans recevoir le cadre « Soutien » ? Écris-nous dans 💬 Avis : le site t'est offert à vie 🎁</p>
        <p className="muted small support-notice-sign">— La Médecine du Peuple</p>
      </div>
    </div>
  );
}

/** Version bêta gratuite (09/12, demande de Lounis) : l'adhésion libre ne vaut que pour les D1 de médecine ;
 * les autres promos (P2, K3, pharma…) voient une fois ce message à la place. */
export function BetaNotice() {
  const { profile } = useAuth();
  const { info } = useAccess();
  const [closed, setClosed] = useState(false);
  const brand = useFiliere().brand;
  if (!profile || profile.must_change_password || closed || !isBeta(info?.exempt)) return null;
  const key = `lmdp-beta-vu.${profile.id}`;
  try { if (localStorage.getItem(key) === "1") return null; } catch { /* navigateur sans stockage : on l'affiche */ }
  const close = () => {
    try { localStorage.setItem(key, "1"); } catch { /* rien */ }
    setClosed(true);
  };
  return (
    <div className="celebrate support-notice beta-notice" role="dialog" aria-modal="true" aria-labelledby="beta-title" data-beta-notice>
      <div className="celebrate-card support-notice-card">
        <span className="celebrate-pill">Version bêta</span>
        <div className="support-notice-heart" aria-hidden="true">🧪</div>
        <h2 id="beta-title" className="celebrate-title">{brand}</h2>
        <p>
          Le site pour ta promo est en <strong>version bêta de test</strong> : du coup, <strong>c'est gratuit</strong> 🎁
        </p>
        <p className="muted">
          Tu as accès à tout le site. Un QCM faux, une idée, un bug ? Dis-le-nous dans 💬 Avis : c'est comme ça qu'on
          l'améliore pour ta promo.
        </p>
        <button type="button" className="btn primary block chunky beta-ok" onClick={close}>C'est parti</button>
        <p className="muted small support-notice-sign">— {brand}</p>
      </div>
    </div>
  );
}

/** Pastille « Mode Hess » pour tout compte qui n'a pas adhéré (dès maintenant, même avant le début des blocages) :
 * dans l'en-tête sur téléphone, à côté de la cloche des duels sur ordinateur ; elle mène à la page d'adhésion. */
export function HessPill({ inline, beside }: { inline?: boolean; beside?: boolean }) {
  const { notMember } = useAccess();
  if (!notMember) return null;
  const cls = inline ? "hess-pill inline" : beside ? "hess-pill fixed beside" : "hess-pill fixed";
  return <Link to="/soutenir" className={cls} data-hess-pill={inline ? "inline" : "fixed"}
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
        Adhère au site (<strong>de 5 à 15 €</strong>, tu choisis la somme) pour tout débloquer jusqu'à la fin des partiels de février.
      </p>
      <AdhesionSlider />
      <p><Link to="/soutenir">En savoir plus</Link></p>
    </section>
  );
}

/** Routes réservées aux adhérents. */
export function HessGate() {
  const { hess } = useAccess();
  return hess ? <HessLock /> : <Outlet />;
}
