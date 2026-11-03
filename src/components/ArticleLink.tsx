// Bouton « Lire l'article » d'un dossier de TD : ouvre le lecteur (traduction au survol) dans un nouvel onglet,
// pour ne pas quitter le dossier en cours.
export function ArticleLink({ caseId }: { caseId: string }) {
  return (
    <a className="btn article-link" href={`/lecture/${caseId}`} target="_blank" rel="noreferrer">
      📖 Lire l'article <span className="muted small">(traduction au survol)</span>
    </a>
  );
}
