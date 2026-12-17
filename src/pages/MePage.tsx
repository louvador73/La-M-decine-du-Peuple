import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { useAccess } from "../lib/access";

// Onglet « Moi » (05/12) : tout ce qui concerne l'élève, rangé au même endroit
// (progression, communauté, boutique, compte) au lieu de 4 onglets et d'un en-tête chargé.
type Row = [to: string, label: string, hint: string];

export default function MePage() {
  const { profile, signOut } = useAuth();
  const { info } = useAccess();
  const navigate = useNavigate();
  const p2 = info?.exempt === "p2";
  const groups: [string, Row[]][] = [
    ["Mon organisation", [
      ["/agenda", "Agenda", "Planning de la fac et tes sessions de travail"],
    ]],
    ["Ma progression", [
      ["/progression", "Statistiques", "Réussite par matière, ancrage"],
      ["/succes", "Succès", "Tes badges à collectionner"],
      ["/rangs", "Mon rang", "Ton grade et ton XP"],
    ]],
    ["Communauté", [
      ["/classement", "Classement", "Ta promo, saison en cours"],
      ["/duels", "Duels et amis", "Tes amis, tes défis"],
    ]],
    ["Construire le site", [
      ["/proposer", "Proposer une question", "Écris un QCM, publié avec ton pseudo"],
      ["/flashcards", "Partager mes flashcards", "Tes paquets pour toute ta promo"],
      ["/equipe", "L'équipe", "Les relecteurs et les contributeurs"],
    ]],
    ["Boutique", [
      ["/boutique", "Boutique", "Cadres, couleurs, gels de série"],
    ]],
    ["Mon compte", [
      ["/soutenir", p2 ? "Faire un don" : "Soutenir le site", "Adhésion et dons"],
      ["/retours", "Donner mon avis", "Une idée, un bug, une remarque"],
      ["/mot-de-passe", "Mot de passe", "Changer mon mot de passe"],
    ]],
  ];
  return (
    <>
      <h1 className="page-title">{profile?.display_name || profile?.username}</h1>
      {groups.map(([title, rows]) => (
        <section key={title} className="card me-group">
          <h2 className="me-title">{title}</h2>
          {rows.map(([to, label, hint]) => (
            <Link key={to} to={to} className="me-row">
              <span className="me-main"><span className="me-label">{label}</span><span className="me-hint">{hint}</span></span>
              <span className="me-chevron" aria-hidden="true">›</span>
            </Link>
          ))}
        </section>
      ))}
      <p className="center">
        <button type="button" className="btn" onClick={() => signOut().then(() => navigate("/"))}>Déconnexion</button>
      </p>
    </>
  );
}
