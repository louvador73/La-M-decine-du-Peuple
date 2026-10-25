import type { Question } from "../types";
import type { Grade } from "./srs";

export interface AnswerValue {
  selected: string[]; // QCM : lettres cochées
  text: string;       // QROC : réponse tapée
}

export interface Result {
  score: number;         // 0 à 1
  discordances: number;  // QCM multiples ; 0 ou 1 pour unique/QROC
  correct: boolean;      // sans faute
  overridden?: boolean;  // QROC validée manuellement (« ma réponse était juste »)
}

export type Adjust = "hesitated" | "easy" | null;

export const emptyAnswer = (): AnswerValue => ({ selected: [], text: "" });

// Barème classique des QCM de médecine : 0 discordance → 1, 1 → 0,5, 2 → 0,2, 3 et plus → 0.
const MULTIPLE_POINTS = [1, 0.5, 0.2];

// Minuscules, sans accents, sans ponctuation ni espaces superflus.
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function correctKeys(q: Question): string[] {
  return q.options.filter((o) => o.correct).map((o) => o.key);
}

export function scoreAnswer(q: Question, a: AnswerValue): Result {
  if (q.type === "qroc") {
    const given = normalize(a.text);
    const ok = given.length > 0 && q.accepted_answers.some((x) => normalize(x) === given);
    return { score: ok ? 1 : 0, discordances: ok ? 0 : 1, correct: ok };
  }

  const discordances = q.options.filter((o) => o.correct !== a.selected.includes(o.key)).length;
  if (q.type === "single") {
    const ok = discordances === 0;
    return { score: ok ? 1 : 0, discordances: ok ? 0 : 1, correct: ok };
  }
  return { score: MULTIPLE_POINTS[discordances] ?? 0, discordances, correct: discordances === 0 };
}

export function overrideCorrect(): Result {
  return { score: 1, discordances: 0, correct: true, overridden: true };
}

// Note d'ancrage : raté → 1 ; une seule discordance sur un QCM multiple → 2 ;
// sans faute → 3, ajustable en 2 (« j'ai hésité ») ou 4 (« trop facile »).
export function gradeFor(q: Question, r: Result, adjust: Adjust): Grade {
  if (r.correct) return adjust === "hesitated" ? 2 : adjust === "easy" ? 4 : 3;
  if (q.type === "multiple" && r.discordances === 1) return 2;
  return 1;
}

export function isAnswered(q: Question, a: AnswerValue): boolean {
  return q.type === "qroc" ? a.text.trim().length > 0 : a.selected.length > 0;
}
