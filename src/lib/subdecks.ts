// Sous-paquets des flashcards : chemin « Partie::Chapitre » (null = racine du paquet).
// Réviser un sous-paquet prend aussi ses propres sous-paquets, comme dans Anki.
export const inSubdeck = (subdeck: string | null, path: string) => !!subdeck && (subdeck === path || subdeck.startsWith(path + "::"));
export const inSubdecks = (subdeck: string | null, paths: string[]) => !paths.length || paths.some((p) => inSubdeck(subdeck, p));

export interface SubdeckRow { path: string; name: string; depth: number; cards: number; seen: number; due: number }

// Arbre des sous-paquets d'un paquet (chaque niveau avec les compteurs de ses descendants), dans l'ordre naturel
// (« 2. … » avant « 10. … »).
export function subdeckTree(stats: { subdeck: string; cards: number; seen: number; due: number }[]): SubdeckRow[] {
  const rows = new Map<string, SubdeckRow>();
  for (const s of stats) {
    const parts = s.subdeck.split("::");
    for (let i = 1; i <= parts.length; i++) {
      const path = parts.slice(0, i).join("::");
      const row = rows.get(path) ?? { path, name: parts[i - 1], depth: i - 1, cards: 0, seen: 0, due: 0 };
      row.cards += s.cards; row.seen += s.seen; row.due += s.due;
      rows.set(path, row);
    }
  }
  const cmp = new Intl.Collator("fr", { numeric: true, sensitivity: "base" }).compare;
  return [...rows.values()].sort((a, b) => {
    const pa = a.path.split("::"), pb = b.path.split("::");
    for (let i = 0; i < Math.min(pa.length, pb.length); i++) { const c = cmp(pa[i], pb[i]); if (c) return c; }
    return pa.length - pb.length;
  });
}

// Nom lisible d'une sélection de sous-paquets.
export function selectionLabel(paths: string[]): string {
  if (!paths.length) return "";
  const last = (p: string) => p.split("::").at(-1)!;
  return paths.length === 1 ? last(paths[0]) : `${paths.length} sous-paquets`;
}
