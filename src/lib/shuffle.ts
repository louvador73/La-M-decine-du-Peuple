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

// Mélange des propositions d'un QCM (pas dans les dossiers progressifs).
// Les clés (A, B…) restent celles de la base : la correction et les réponses enregistrées ne changent pas,
// seule la lettre affichée suit la nouvelle position. Le tirage dépend de la graine (début de la session) :
// une session reprise retrouve le même ordre.
const FIXED = /toutes les (autres )?(propositions|réponses|items)|autres (propositions|réponses|items)|aucune (des |de ces )?(autres )?(propositions|réponses)|(propositions|réponses|items) (précédentes|ci-dessus)|aucune n'est|all (the )?others? (propositions|answers)|none of the (others? )?(answers|propositions|above)/i;
const CITES_LETTER = /\b(items?|propositions?|réponses?)\s+[A-E]\b|(^|[^A-Za-zÀ-ÿ'’])[A-E]\s*(,|et|ou)\s*[A-E]\b/;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed || 1;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function shuffleOptions<Q extends { id: string; case_id?: string | null; options: { key: string; text: string }[] }>(q: Q, seed: number | string): Q {
  if (q.case_id || q.options.length < 2) return q;
  if (q.options.some((o) => CITES_LETTER.test(o.text))) return q;
  const movable = q.options.map((o, i) => (FIXED.test(o.text) ? -1 : i)).filter((i) => i >= 0);
  if (movable.length < 2) return q;
  const rand = rng(hash(`${seed}:${q.id}`));
  const order = movable.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const options = q.options.slice();
  movable.forEach((pos, k) => { options[pos] = q.options[order[k]]; });
  return { ...q, options };
}
