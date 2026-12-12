// « 📄 Revoir dans le cours » (12/12, demande de Lounis) : retrouver la fiche et la page du cours qui traitent d'un QCM.
// Tout se fait dans le navigateur : le texte des fiches candidates est extrait page par page (sheetText.ts), puis chaque
// page est notée en BM25 avec les mots du QCM (énoncé, propositions justes, explications). Fonctions pures, testées.
import type { CourseSheet, Question, Tag } from "../types";

/** UE pour lesquelles le bouton est proposé (dig et loco d'abord, à étendre). */
export const COURSE_LINK_UES = ["Appareil digestif", "Appareil locomoteur"];

const STOP = new Set((
  // français
  "les des une dans par pour sur avec sans sous entre vers chez aux est sont ete etre fait faire peut peuvent plus moins " +
  "tres tout tous toute toutes cette ces cet son ses leur leurs qui que quoi dont ainsi mais donc car comme aussi alors " +
  "lors elle elles ils nous vous pas non oui ont avoir avait sera seront meme autre autres souvent jamais toujours " +
  "propositions proposition exacte exactes inexacte vrai faux item items concernant parmi suivantes suivants suivante " +
  "laquelle lequel lesquelles lesquels quelle quel quels quelles cours fiche page figure voir selon notamment " +
  // anglais (cours en anglais du loco)
  "the and for with from that this these those are was were has have had not but into onto than then which what " +
  "who whom its their there here can may might also such other more most less"
).split(" "));

/** Mot → forme réduite : minuscules, sans accents, pluriels et « e » final retirés (« osseuses » → « osseu »). */
export function stem(word: string): string {
  let w = word.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae");
  if (w.length > 4 && /[sx]$/.test(w)) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("euse")) w = w.slice(0, -2); // osseuse(s) → osseu, comme osseux
  if (w.length > 4 && w.endsWith("e")) w = w.slice(0, -1);
  return w;
}

/** Mots utiles d'un texte (3 lettres et plus, ou sigles avec chiffres), réduits par `stem`. */
export function tokens(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.normalize("NFC").split(/[^\p{L}\p{N}]+/u)) {
    if (!raw) continue;
    const w = stem(raw);
    if (w.length < 3 && !(/\d/.test(w) && /\p{L}/u.test(w))) continue;
    if (/^\d+$/.test(w)) continue;
    if (STOP.has(w) || STOP.has(raw.toLowerCase())) continue;
    out.push(w);
  }
  return out;
}

/** Texte du QCM qui sert à chercher : l'énoncé, les propositions justes et toutes les explications. */
export function questionText(q: Question): string {
  const parts = [q.stem];
  for (const o of q.options ?? []) {
    if (o.correct) parts.push(o.text);
    if (o.explanation) parts.push(o.explanation.replace(/^(vrai|faux)\s*[.:,]?\s*/i, ""));
  }
  parts.push(...(q.accepted_answers ?? []));
  if (q.explanation) parts.push(q.explanation);
  return parts.join(" \n ");
}

const sepiNumber = (s: string | null | undefined) => {
  const m = /sepi\s*(\d+)/i.exec(s ?? "");
  return m ? Number(m[1]) : null;
};

/** Ressemblance entre deux titres (part des mots du plus court présents dans l'autre). */
export function titleSimilarity(a: string, b: string): number {
  const ta = new Set(tokens(a)), tb = new Set(tokens(b));
  if (!ta.size || !tb.size) return 0;
  let common = 0;
  for (const t of ta) if (tb.has(t)) common++;
  return common / Math.min(ta.size, tb.size);
}

export interface Candidate {
  sheet: CourseSheet;
  /** Ressemblance du titre de la fiche avec le chapitre du QCM (0 à 1). */
  titleScore: number;
}

/**
 * Fiches où chercher : celles de l'UE du QCM ; si le QCM a un SEPI, celles de ce SEPI (plus les fiches sans SEPI,
 * comme « Fiches récap »). Une fiche dont le titre ressemble nettement au chapitre du QCM passe devant et suffit.
 */
export function candidateSheets(q: Question, tags: Map<string, Tag>, sheets: CourseSheet[]): Candidate[] {
  const qTags = q.tag_ids.map((id) => tags.get(id)).filter(Boolean) as Tag[];
  const ue = qTags.find((t) => t.category === "UE" && COURSE_LINK_UES.includes(t.name));
  if (!ue) return [];
  const sepi = sepiNumber(qTags.find((t) => t.category === "SEPI")?.name);
  const chapters = qTags.filter((t) => t.category === "Chapitre").map((t) => t.name);
  const inUe = sheets.filter((s) => s.subject === ue.name);
  const pool = sepi == null ? inUe : inUe.filter((s) => sepiNumber(s.chapter) === sepi || sepiNumber(s.chapter) == null);
  const scored = pool.map((sheet) => ({
    sheet,
    titleScore: Math.max(0, ...chapters.map((c) => titleSimilarity(c, sheet.title))),
  })).sort((a, b) => b.titleScore - a.titleScore || (a.sheet.file_size ?? 0) - (b.sheet.file_size ?? 0));
  if (scored[0]?.titleScore >= 0.75) {
    // Le cours du chapitre, et la fiche récap du même SEPI (petite) en second choix.
    const recap = scored.filter((c) => c !== scored[0] && /r[ée]cap/i.test(c.sheet.title) && sepiNumber(c.sheet.chapter) === sepi);
    return [scored[0], ...recap];
  }
  // Sans SEPI ni chapitre reconnu : toute l'UE serait trop lourde à télécharger, on s'en tient aux fiches récap.
  if (sepi == null) return scored.filter((c) => /r[ée]cap/i.test(c.sheet.title) || /r[ée]cap/i.test(c.sheet.chapter ?? ""));
  return scored;
}

export interface PageText { sheetId: string; page: number; text: string }

export interface PageHit {
  sheetId: string;
  page: number;
  score: number;
  /** Mots du QCM trouvés sur la page (formes réduites). */
  matched: string[];
}

/**
 * Note chaque page (BM25) avec les mots du QCM. `bonus` multiplie le score des pages d'une fiche (fiche du chapitre).
 * Renvoie les pages de la meilleure à la moins bonne, sans les pages sans aucun mot en commun.
 */
export function rankPages(query: string, pages: PageText[], bonus: Map<string, number> = new Map()): PageHit[] {
  const qTerms = new Map<string, number>();
  for (const t of tokens(query)) qTerms.set(t, (qTerms.get(t) ?? 0) + 1);
  if (!qTerms.size || !pages.length) return [];
  const docs = pages.map((p) => {
    const tf = new Map<string, number>();
    const toks = tokens(p.text);
    for (const t of toks) if (qTerms.has(t)) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { p, tf, len: toks.length };
  });
  const N = docs.length;
  const avg = docs.reduce((s, d) => s + d.len, 0) / N || 1;
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const k1 = 1.2, b = 0.75;
  const hits: PageHit[] = [];
  for (const d of docs) {
    if (!d.tf.size) continue;
    let score = 0;
    for (const [t, f] of d.tf) {
      const n = df.get(t)!;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      // Un mot répété dans le QCM compte un peu plus, sans écraser les autres.
      const qw = 1 + Math.log(qTerms.get(t)!);
      score += qw * idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / avg));
    }
    score *= bonus.get(d.p.sheetId) ?? 1;
    hits.push({ sheetId: d.p.sheetId, page: d.p.page, score, matched: [...d.tf.keys()] });
  }
  return hits.sort((a, b2) => b2.score - a.score);
}

/** Le meilleur passage est-il assez sûr pour l'annoncer ? (assez de mots en commun, et devant les autres) */
export function confident(hits: PageHit[]): boolean {
  const [a, b] = hits;
  if (!a || a.matched.length < 4) return false;
  return !b || a.score >= b.score * 1.1 || a.matched.length >= 8;
}
