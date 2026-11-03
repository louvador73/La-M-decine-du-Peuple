import type { Attempt, Question } from "../types";

// Un essai de dossier progressif : les réponses aux questions d'un même dossier, enchaînées dans l'ordre.
export interface CaseRun {
  start: string;      // date de la première réponse
  answered: number;   // questions répondues
  total: number;      // questions du dossier
  score: number;      // somme des notes (0 à 1 par question)
  exam: boolean;      // fait en mode examen (correction à la fin)
}

const GAP_MS = 3 * 3600 * 1000;

// Reconstitue les essais à partir des réponses : un nouvel essai commence quand on revient à une étape
// déjà passée (le dossier est repris depuis le début) ou après une longue pause.
export function caseRuns(questions: Question[], attempts: Attempt[]): CaseRun[] {
  const step = new Map(questions.map((q, i) => [q.id, q.case_step ?? i + 1]));
  const mine = attempts.filter((a) => step.has(a.question_id))
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const runs: (CaseRun & { last: number; lastAt: number; seen: Set<string> })[] = [];
  for (const a of mine) {
    const s = step.get(a.question_id)!;
    const t = Date.parse(a.created_at);
    let run = runs[runs.length - 1];
    if (!run || s <= run.last || run.seen.has(a.question_id) || t - run.lastAt > GAP_MS) {
      run = { start: a.created_at, answered: 0, total: questions.length, score: 0, exam: a.mode === "colle", last: 0, lastAt: t, seen: new Set() };
      runs.push(run);
    }
    run.answered += 1;
    run.score += a.score;
    run.last = s;
    run.lastAt = t;
    run.seen.add(a.question_id);
  }
  return runs.map(({ start, answered, total, score, exam }) => ({ start, answered, total, score, exam }));
}
