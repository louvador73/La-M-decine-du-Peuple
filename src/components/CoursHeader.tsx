// Onglet « Cours » : fiches de cours et lecture d'article. Les outils (atlas, quiz, vocabulaire…) ont
// leur propre onglet « Outils » depuis le 12/12 (demande de Lounis : accès plus direct).
export const COURS_PATHS = ["/fiches", "/lecture"];

export function CoursHeader({ title = "Cours" }: { title?: string }) {
  return (
    <div className="train-head">
      <h1 className="page-title">{title}</h1>
    </div>
  );
}
