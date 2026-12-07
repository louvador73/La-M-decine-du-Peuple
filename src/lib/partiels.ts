// Partiels de novembre 2026 (D1) : sujets et corrections des profs, d'après les photos de la séance de correction.
// Données générées par seed/partiels-2026/build.py (src/data/partiels2026.json).
import data from "../data/partiels2026.json";

export type PartielType = "QRM" | "QRU" | "QRP2" | "QRP3" | "QROC";

export interface PartielOption {
  key: string;
  text: string;
  /** null : la correction de cette proposition n'a pas été montrée (ou pas photographiée). */
  correct: boolean | null;
  expl?: string;
}

export type PartielBlock = { text: string } | { table: string[][] };

export interface PartielQuestion {
  id: string;
  num: string;
  part: number;
  type: PartielType;
  stem: string;
  photos: string[];
  figs?: { photo: string; box: number[] }[];
  blocks: PartielBlock[];
  options: PartielOption[];
  answers?: string[];
  comments?: string[];
  promo?: string;
  neutralized?: boolean;
}

export interface PartielPart { title: string; intro?: string; authors?: string }
export interface PartielTheme { label: string; photos: string[]; title: string; points: string[] }

export interface Partiel {
  id: string;
  title: string;
  subtitle: string;
  stats?: string;
  /** Diapo de la répartition des notes de la promo (public/partiels-2026/). */
  statsImg?: string;
  note?: string;
  article?: string;
  parts: PartielPart[];
  questions: PartielQuestion[];
  themes: PartielTheme[];
}

export const PARTIELS = data as Partiel[];

/** UE de chaque épreuve : un étudiant ne voit que les épreuves des UE de son année. */
export const PARTIEL_UE: Record<string, string> = {
  cardio: "Cardiologie",
  infectio: "Infectiologie",
  lca: "LCA",
  "sante-publique": "Santé publique",
  "medecine-legale": "Médecine légale",
};

export const PHOTO_BASE = "/partiels-2026/";
export const photoUrl = (p: string) => `${PHOTO_BASE}${p}.jpg`;
export const figUrl = (p: string) => `${PHOTO_BASE}fig-${p}.jpg`;

/** Barème de la fac : 1 point sans discordance, 0,5 avec 1, 0,2 avec 2, 0 au-delà. */
export const GRADES = [1, 0.5, 0.2, 0] as const;
export type Grade = (typeof GRADES)[number];

export const TYPE_LABEL: Record<PartielType, string> = {
  QRM: "QRM", QRU: "QRU · une seule réponse", QRP2: "QRP · 2 réponses", QRP3: "QRP · 3 réponses", QROC: "QROC · réponse courte",
};

/** Questions qui comptent dans la note (les questions neutralisées sont retirées). */
export const scored = (p: Partiel) => p.questions.filter((q) => !q.neutralized);

/** Nombre de discordances entre les cases cochées et la correction (propositions sans correction ignorées). */
export function discordances(q: PartielQuestion, selected: string[]): number {
  const sel = new Set(selected);
  return q.options.reduce((n, o) => (o.correct === null ? n : n + (o.correct !== sel.has(o.key) ? 1 : 0)), 0);
}

export function normalizeAnswer(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/,/g, ".").replace(/[«»"'’]/g, "").replace(/\s+/g, " ").trim().replace(/\.$/, "");
}

export function qrocCorrect(q: PartielQuestion, text: string): boolean {
  const t = normalizeAnswer(text);
  return t !== "" && (q.answers ?? []).some((a) => normalizeAnswer(a) === t);
}

export interface PartielAnswer { selected: string[]; text?: string }

/** Note d'une question : QRU et QROC tout ou rien, QRM et QRP selon les discordances. */
export function gradeQuestion(q: PartielQuestion, a: PartielAnswer | undefined): Grade {
  if (!a) return 0;
  if (q.type === "QROC") return qrocCorrect(q, a.text ?? "") ? 1 : 0;
  if (a.selected.length === 0) return 0;
  const d = discordances(q, a.selected);
  if (q.type === "QRU") return d === 0 ? 1 : 0;
  return GRADES[Math.min(d, 3)];
}

/** Total arrondi au centième, et sa conversion sur 20. */
export function total(points: number[], count: number): { points: number; on20: number } {
  const sum = Math.round(points.reduce((s, x) => s + x, 0) * 100) / 100;
  return { points: sum, on20: count ? Math.round((sum / count) * 2000) / 100 : 0 };
}

export const fmt = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 2 });

/** « Dossier progressif 1 · Douleur thoracique au SAMU » → surtitre « Dossier progressif 1 », nom « Douleur thoracique au SAMU ». */
export function partLabel(title: string): { kicker: string; name: string } {
  const [k, ...rest] = title.split(" · ");
  return rest.length ? { kicker: k.trim(), name: rest.join(" · ").trim() } : { kicker: "", name: title.trim() };
}

/** Questions d'une partie de l'épreuve. */
export const partQuestions = (p: Partiel, i: number) => p.questions.filter((q) => q.part === i);

/** « Q1 à Q7 » d'après la numérotation de l'épreuve (elle repart à 1 dans chaque dossier). */
export function qRange(qs: PartielQuestion[]): string {
  if (!qs.length) return "";
  const a = qs[0].num, b = qs[qs.length - 1].num;
  return a === b ? `Q${a}` : `Q${a} à Q${b}`;
}

/** Chiffres de la promo lus dans la ligne STATS (« 225 copies · note minimale 6,71 · … »). */
export function promoFigures(stats: string | undefined): { label: string; value: string }[] {
  if (!stats) return [];
  const get = (re: RegExp) => stats.match(re)?.[1];
  const out: { label: string; value: string }[] = [];
  const add = (label: string, v: string | undefined) => { if (v) out.push({ label, value: v }); };
  add("Moyenne", get(/moyenne ([\d,]+)/));
  add("Médiane", get(/médiane ([\d,]+)/));
  add("Min", get(/minimale ([\d,]+)/));
  add("Max", get(/maximale ([\d,]+)/));
  add("Copies", get(/(\d+) copies/));
  return out;
}
