export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Trie selon `cmp`, puis mélange seulement les ex aequo (cmp = 0) entre eux : la priorité est gardée,
// mais l'ordre à l'intérieur d'un même niveau change à chaque session.
export function shuffleTies<T>(items: T[], cmp: (a: T, b: T) => number): T[] {
  const sorted = items.slice().sort(cmp);
  const out: T[] = [];
  let i = 0;
  while (i < sorted.length) {
    let j = i + 1;
    while (j < sorted.length && cmp(sorted[i], sorted[j]) === 0) j++;
    out.push(...shuffle(sorted.slice(i, j)));
    i = j;
  }
  return out;
}

// Ordre aléatoire, à refaire à chaque session, avec d'abord les QCM jamais faits.
export function unseenFirst<T extends { id: string }>(items: T[], seen: (id: string) => boolean): T[] {
  const mixed = shuffle(items);
  return [...mixed.filter((q) => !seen(q.id)), ...mixed.filter((q) => seen(q.id))];
}
