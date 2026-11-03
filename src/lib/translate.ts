// Traduction d'un mot anglais : glossaire du site d'abord, puis traduction automatique (MyMemory),
// gardée en mémoire dans le navigateur pour ne pas redemander le même mot.
import { glossary, normalizeWord } from "./glossary";

export interface Translation { word: string; fr: string; from: "glossaire" | "auto" }

const CACHE = "lmdp-traductions";
const LOOKUPS = "lmdp-mots-cherches";

function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) ?? "") as T; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* navigation privée : pas de cache */ }
}

export async function translateWord(raw: string): Promise<Translation> {
  const word = normalizeWord(raw);
  if (!word) throw new Error("Mot vide");
  const g = glossary(word);
  if (g) return { word, fr: g, from: "glossaire" };
  const cache = read<Record<string, string>>(CACHE, {});
  if (cache[word]) return { word, fr: cache[word], from: "auto" };
  const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|fr`);
  const data = await res.json().catch(() => null);
  let fr: string = data?.responseData?.translatedText ?? "";
  if (!res.ok || Number(data?.responseStatus) !== 200 || !fr || /MYMEMORY|QUERY LENGTH|INVALID/i.test(fr)) {
    throw new Error("Traduction indisponible pour le moment");
  }
  fr = fr.trim();
  if (fr === fr.toUpperCase() || /^[A-ZÀ-Ý][a-zà-ÿ]/.test(fr)) fr = fr.toLowerCase();
  write(CACHE, { ...cache, [word]: fr });
  return { word, fr, from: "auto" };
}

// Compte les recherches d'un mot (une seule par minute) ; renvoie le total.
export function countLookup(word: string): number {
  const all = read<Record<string, { n: number; t: number }>>(LOOKUPS, {});
  const now = Date.now();
  const cur = all[word] ?? { n: 0, t: 0 };
  if (now - cur.t > 60_000) { cur.n += 1; cur.t = now; }
  write(LOOKUPS, { ...all, [word]: cur });
  return cur.n;
}

// Réglage « ajouter tout seul les mots cherchés plusieurs fois ».
export const AUTO_ADD_AFTER = 2;
export function autoAddEnabled(): boolean { return read<boolean>("lmdp-ajout-auto", true); }
export function setAutoAdd(on: boolean) { write("lmdp-ajout-auto", on); }
