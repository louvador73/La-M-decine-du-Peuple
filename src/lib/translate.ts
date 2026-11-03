// Traduction d'un mot anglais : glossaire du site d'abord, puis traduction automatique (MyMemory),
// gardée en mémoire dans le navigateur pour ne pas redemander le même mot.
import { glossary, normalizeWord } from "./glossary";

export interface Translation { word: string; fr: string; from: "glossaire" | "dictionnaire" | "auto" }

// Dictionnaire relu des mots des articles de TD (sens scientifique), dans src/lib/dico/*.txt : « mot=traduction ».
// À compléter quand un nouvel article est ajouté.
const DICO: Record<string, string> = {};
for (const text of Object.values(import.meta.glob<string>("./dico/*.txt", { query: "?raw", import: "default", eager: true }))) {
  for (const line of text.split("\n")) {
    const i = line.indexOf("=");
    if (i > 0) DICO[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
}

export function dictionary(word: string): string | null {
  for (const w of [word, ...simpleForms(word)]) if (DICO[w]) return DICO[w];
  return null;
}

const CACHE = "lmdp-traductions-v2"; // v2 : choix de la traduction revu (les anciennes, parfois fausses, sont oubliées)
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
  const d = dictionary(word);
  if (d) return { word, fr: d, from: "dictionnaire" };
  const cache = read<Record<string, string>>(CACHE, {});
  if (cache[word]) return { word, fr: cache[word], from: "auto" };
  // Le mot tel quel, puis sa forme simple (pluriel, -ed, -ing) si aucune proposition n'est fiable.
  let fr: string | null = null;
  for (const q of [word, ...simpleForms(word)]) {
    fr = pickTranslation(q, await fetchMatches(q));
    if (fr) break;
  }
  if (!fr) throw new Error("Pas de traduction fiable pour ce mot");
  write(CACHE, { ...cache, [word]: fr });
  return { word, fr, from: "auto" };
}

interface Match { segment?: string; translation?: string; quality?: number | string; match?: number; "created-by"?: string }

async function fetchMatches(q: string): Promise<{ top: string; matches: Match[] }> {
  const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=en|fr&mt=1`);
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || Number(data.responseStatus) !== 200) throw new Error("Traduction indisponible pour le moment");
  return { top: data.responseData?.translatedText ?? "", matches: Array.isArray(data.matches) ? data.matches : [] };
}

// MyMemory mélange traduction automatique et « mémoires » collectées sur le web, parfois fausses
// (« cornerstones » → « Cornerstones Kumasi », tiré de Wikipédia). On garde la traduction automatique
// si elle existe, sinon la meilleure mémoire plausible : courte, sans « / », sans le mot anglais recopié.
export function pickTranslation(word: string, data: { top: string; matches: Match[] }): string | null {
  const clean = (t: string) => t.replace(/^[\s\-–—•*"«]+|[\s.,;:!?"»]+$/g, "").trim();
  const ok = (m: Match) => {
    const t = clean(m.translation ?? "");
    if (!t || t.length < 2 || t.length > 40 || /[\/|<>]|MYMEMORY|QUERY LENGTH/i.test(t)) return false;
    if (m["created-by"] === "Wikipedia") return false;
    if ((m.segment ?? word).toLowerCase().replace(/[^a-z' -]/g, "").trim() !== word) return false;
    // Mot anglais recopié tel quel, sauf mot transparent proposé par la traduction automatique.
    if (new RegExp(`\\b${word.replace(/[^a-z]/g, "")}\\b`, "i").test(t) && !(m["created-by"] === "MT!" && t.toLowerCase() === word)) return false;
    return true;
  };
  const candidates = data.matches.filter(ok);
  const mt = candidates.find((m) => m["created-by"] === "MT!");
  const best = mt ?? candidates.sort((a, b) => Number(b.quality ?? 0) - Number(a.quality ?? 0) || (b.match ?? 0) - (a.match ?? 0))[0];
  const t = best ? clean(best.translation!) : null;
  if (!t) return null;
  return t === t.toUpperCase() || /^[A-ZÀ-Ý][a-zà-ÿ]/.test(t) ? t.toLowerCase() : t;
}

function simpleForms(w: string): string[] {
  const out: string[] = [];
  if (w.endsWith("ies")) out.push(w.slice(0, -3) + "y");
  else if (w.endsWith("s") && !w.endsWith("ss")) out.push(w.slice(0, -1));
  if (w.endsWith("ed")) out.push(w.slice(0, -1), w.slice(0, -2));
  if (w.endsWith("ing")) out.push(w.slice(0, -3) + "e", w.slice(0, -3));
  return out;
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
