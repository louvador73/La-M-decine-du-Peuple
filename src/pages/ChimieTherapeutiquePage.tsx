import { Link } from "react-router-dom";

// Catégorie « Chimie thérapeutique » : on choisit d'abord un chapitre (19/12, demande de Rayan).
const CHAPITRES = [
  {
    to: "/outils/chimie-therapeutique/antibiotiques",
    titre: "Antibiotiques",
    sous: "β-lactamines, céphalosporines, quinolones",
    texte: "Construis la molécule substituant par substituant et regarde le spectre, la stabilité et l'absorption bouger. Puis joue à « Quelle famille ? ».",
    emoji: "💊",
  },
];

export function ChimieTherapeutiquePage() {
  return (
    <>
      <p><Link to="/outils">← Outils</Link></p>
      <h1 className="page-title">Chimie thérapeutique</h1>
      <p className="muted">
        Les relations structure-activité à manipuler plutôt qu'à apprendre par cœur. Choisis un chapitre.
      </p>
      <div className="tools-grid">
        {CHAPITRES.map((c) => (
          <Link key={c.to} to={c.to} className="tool-card">
            <div className="tool-visual chem-chapter-visual" aria-hidden="true">{c.emoji}</div>
            <h2>{c.titre}</h2>
            <p className="muted small">{c.sous}</p>
            <p className="small">{c.texte}</p>
          </Link>
        ))}
      </div>
      <p className="muted small" style={{ marginTop: 18 }}>
        D'autres chapitres s'ajouteront au fil des cours.
      </p>
    </>
  );
}
