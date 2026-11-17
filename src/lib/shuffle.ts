export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Ordre aléatoire, à refaire à chaque session, avec d'abord les QCM jamais faits.
export function unseenFirst<T extends { id: string }>(items: T[], seen: (id: string) => boolean): T[] {
  const mixed = shuffle(items);
  return [...mixed.filter((q) => !seen(q.id)), ...mixed.filter((q) => seen(q.id))];
}

// Propositions qui renvoient à d'autres propositions ou à leur place (« A et B », « toutes les propositions
// précédentes sont fausses », « l'item C »…) : mélanger les changerait de sens, on garde l'ordre d'origine.
const POSITIONAL = /\b(?:items?|propositions?|réponses?|choix)\s+[A-E]\b|\b[A-E]\s*(?:,|\+|et|ou|à)\s*[A-E]\b|précédent|suivant|ci-dessus|ci-dessous|toutes les|tous les items|aucune des|aucun des|\bA\s*,?\s*B\s*,?\s*C\b/i;

export function canShuffleOptions(q: { type: string; options: { text: string; explanation?: string }[]; explanation: string | null }): boolean {
  if (q.type === "qroc" || q.options.length < 2) return false;
  if (q.explanation && POSITIONAL.test(q.explanation)) return false;
  return !q.options.some((o) => POSITIONAL.test(o.text) || (o.explanation ? POSITIONAL.test(o.explanation) : false));
}

// Ordre d'affichage des propositions (liste de clés), nouveau tirage à chaque appel.
// Les lettres affichées (A, B, C…) suivent la nouvelle position ; les réponses restent enregistrées par clé d'origine.
export function optionOrder(q: { type: string; options: { key: string; text: string; explanation?: string }[]; explanation: string | null }): string[] | undefined {
  if (!canShuffleOptions(q)) return undefined;
  return shuffle(q.options.map((o) => o.key));
}
