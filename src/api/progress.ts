// Progression de l'utilisateur connecté : cartes d'ancrage et historique des réponses.
import { gradeFor, type Adjust, type AnswerValue, type Result } from "../lib/scoring";
import { review, startOfDay, DAY, type Schedule } from "../lib/srs";
import { must, supabase } from "../lib/supabase";
import { invalidate, load, ME, PROGRESS } from "../lib/dataCache";
import type { Attempt, Card, Question, StudyMode } from "../types";

export async function listCards(): Promise<Card[]> {
  const out: Card[] = [];
  for (let from = 0; ; from += 1000) {
    const rows = must(await supabase.from("cards").select("*").range(from, from + 999)) as Card[];
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

// Progression du joueur (cartes + historique), partagée par les pages et les séances grâce au cache en mémoire
// (src/lib/dataCache.ts). Toute réponse enregistrée ou changement d'ancrage ci-dessous l'invalide.
export const progressKey = (userId: string | undefined) => `${PROGRESS}${userId ?? "anon"}`;
export async function fetchProgress(): Promise<{ cards: Card[]; attempts: Attempt[] }> {
  const [cards, attempts] = await Promise.all([listCards(), listAttempts()]);
  return { cards, attempts };
}
export const loadProgress = (userId: string | undefined) => load(progressKey(userId), fetchProgress);

export async function listAttempts(): Promise<Attempt[]> {
  const out: Attempt[] = [];
  for (let from = 0; ; from += 1000) {
    const rows = must(await supabase.from("attempts")
      .select("question_id, mode, score, discordances, created_at")
      .order("created_at").range(from, from + 999)) as Attempt[];
    out.push(...rows.map((r) => ({ ...r, score: Number(r.score) })));
    if (rows.length < 1000) break;
  }
  return out;
}

// Réponses détaillées de l'utilisateur à une liste de QCM (correction d'une épreuve), de la plus ancienne à la plus récente.
export interface DetailedAttempt {
  question_id: string;
  mode: StudyMode;
  score: number;
  created_at: string;
  answer: AnswerValue & { overridden?: boolean };
}

export async function attemptsFor(questionIds: string[]): Promise<DetailedAttempt[]> {
  const rows = must(await supabase.from("attempts")
    .select("question_id, mode, score, created_at, answer")
    .in("question_id", questionIds).order("created_at")) as DetailedAttempt[];
  return rows.map((r) => ({ ...r, score: Number(r.score) }));
}

export async function dueCards(): Promise<Card[]> {
  const endOfToday = new Date(startOfDay(Date.now()) + DAY).toISOString();
  return must(await supabase.from("cards").select("*")
    .eq("state", "ancrage").lt("due", endOfToday).order("due")) as Card[];
}

export function toSchedule(c: Card): Schedule {
  return {
    state: c.state,
    stability: c.stability,
    difficulty: c.difficulty,
    due: new Date(c.due).getTime(),
    lastReview: c.last_review ? new Date(c.last_review).getTime() : null,
    interval: c.interval_days,
    reps: c.reps,
    lapses: c.lapses,
    streak: c.streak,
  };
}

function toRow(questionId: string, s: Schedule) {
  return {
    question_id: questionId,
    state: s.state,
    stability: s.stability,
    difficulty: s.difficulty,
    due: new Date(s.due).toISOString(),
    last_review: s.lastReview ? new Date(s.lastReview).toISOString() : null,
    interval_days: s.interval,
    reps: s.reps,
    lapses: s.lapses,
    streak: s.streak,
    updated_at: new Date().toISOString(),
  };
}

// Calcule le nouvel état d'ancrage d'un QCM après une réponse (null = inchangé).
export function nextSchedule(
  q: Question, prev: Schedule | null, result: Result, adjust: Adjust, _mode: StudyMode, now = Date.now(),
): Schedule | null {
  const grade = gradeFor(q, result, adjust);
  if (prev && prev.state === "ancrage") {
    // Un QCM en ancrage est replanifié à chaque réponse, dans tous les modes (30/11) : une bonne réponse en mode libre
    // ou en examen compte aussi pour l'ancrer (une fois par jour, voir `review`).
    return review(prev, grade, now);
  }
  // Pas en ancrage (ou déjà ancré) : il (r)entre en ancrage s'il est raté ou réussi en hésitant.
  return grade <= 2 ? review(prev && prev.state === "ancre" ? prev : null, grade, now) : null;
}

export async function recordAnswer(
  q: Question, prev: Schedule | null, answer: AnswerValue, result: Result, adjust: Adjust, mode: StudyMode,
  elapsedMs?: number, noAnchor = false,
): Promise<Schedule | null> {
  // « Pas besoin d'ancrage » : la réponse compte (XP, statistiques) mais le QCM ne part pas (ou plus) en ancrage.
  // Un QCM déjà ancré le reste ; un QCM en ancrage en sort.
  const next = noAnchor ? null : nextSchedule(q, prev, result, adjust, mode);
  must(await supabase.from("attempts").insert({
    question_id: q.id, mode, score: result.score, discordances: result.discordances,
    // elapsed_ms : temps écoulé depuis le début de la session au moment de la réponse. En mode examen, toutes les
    // réponses sont enregistrées d'un coup à la fin : c'est la seule mesure fiable du temps (classement des épreuves).
    answer: { ...answer, adjust, overridden: result.overridden ?? false, ...(elapsedMs != null ? { elapsed_ms: Math.round(elapsedMs) } : {}) },
  }));
  invalidate(PROGRESS);
  invalidate(`${ME}streak`);
  invalidate(`${ME}quests`);
  invalidate(`${ME}chests`);
  if (next) must(await supabase.from("cards").upsert(toRow(q.id, next)));
  invalidate(PROGRESS);
  if (noAnchor) {
    if (prev?.state === "ancrage") await removeFromAncrage(q.id);
    return prev?.state === "ancre" ? prev : null;
  }
  return next;
}

export async function addToAncrage(questionIds: string[]) {
  const now = startOfDay(Date.now());
  const existing = new Map((await listCards()).map((c) => [c.question_id, c]));
  const rows = questionIds
    .filter((id) => existing.get(id)?.state !== "ancrage")
    .map((id) => {
      const prev = existing.get(id);
      const base: Schedule = prev ? toSchedule(prev) : {
        state: "ancrage", stability: null, difficulty: null, due: now, lastReview: null,
        interval: null, reps: 0, lapses: 0, streak: 0,
      };
      return toRow(id, { ...base, state: "ancrage", due: now, streak: 0 });
    });
  if (rows.length) must(await supabase.from("cards").upsert(rows));
  invalidate(PROGRESS);
}

export async function removeFromAncrage(questionId: string) {
  must(await supabase.from("cards").delete().eq("question_id", questionId));
  invalidate(PROGRESS);
}

/** Retire d'un coup plusieurs QCM de l'ancrage (30/11 : vider une matière ou un SEPI passé). Par paquets de 200. */
// Tout l'ancrage du joueur d'un coup (02/12) : toutes ses cartes « en ancrage », même celles de QCM qu'il ne voit plus
// (supprimés, autre année). Les QCM ancrés restent. La RLS de cards limite la suppression aux siennes.
export async function removeAllAncrage() {
  try { must(await supabase.from("cards").delete().eq("state", "ancrage")); } finally { invalidate(PROGRESS); }
}

export async function removeManyFromAncrage(questionIds: string[]) {
  try {
    for (let i = 0; i < questionIds.length; i += 200) {
      must(await supabase.from("cards").delete().in("question_id", questionIds.slice(i, i + 200)));
    }
  } finally { invalidate(PROGRESS); }
}
