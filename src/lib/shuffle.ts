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
