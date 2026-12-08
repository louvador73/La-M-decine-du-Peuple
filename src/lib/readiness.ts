// « Prêt pour le partiel ? » (25/11, demande de Lounis) : une jauge de maîtrise par UE et par SEPI, et un bouton
// « Travailler mon point faible ». Tout est calculé dans le navigateur à partir de la bibliothèque et des réponses
// du joueur (aucune table) ; seule la date du partiel vient de la base (tags.exam_at, sur les tags d'UE).
//
// Maîtrise d'un QCM : la note de la dernière réponse (0 à 1) ; jamais fait = 0 ; ancré = 1.
// Maîtrise d'un SEPI ou d'une UE : moyenne sur ses QCM isolés (les questions de dossiers progressifs n'y entrent pas,
// elles n'ont de sens que dans leur dossier). Chaque QCM répondu fait donc monter la jauge, juste ou non : faire
// un QCM jamais vu compte, le réussir compte plus.
import type { Attempt, Card, Question, Tag } from "../types";
import { ueLevels } from "./levels";

export type ReadyLevel = "red" | "orange" | "green";

export interface ReadyPart {
  key: string;            // id du tag SEPI, ou « autres »
  title: string;          // « SEPI 4 », « Poly des profs », « Autres QCM »
  total: number;          // QCM isolés
  done: number;           // QCM déjà répondus
  mastery: number;        // 0 à 1
  level: ReadyLevel;
  questions: Question[];
}

export interface UeReadiness {
  ue: Tag;
  total: number;
  done: number;
  mastery: number;
  level: ReadyLevel;
  examAt: number | null;   // heure du partiel (ms), null si pas de date ou partiel passé
  parts: ReadyPart[];      // du plus faible au plus fort
  weakest: ReadyPart | null;
}

/** Seuils des couleurs : rouge sous 40 %, orange jusqu'à 70 %, vert au-dessus. */
export function readyLevel(mastery: number): ReadyLevel {
  return mastery < 0.4 ? "red" : mastery < 0.7 ? "orange" : "green";
}

/** Une UE n'a sa jauge qu'à partir de ce nombre de QCM isolés. */
export const MIN_UE_QCM = 20;
/** Un SEPI n'est proposé comme point faible qu'à partir de ce nombre de QCM. */
export const MIN_PART_QCM = 5;
/** Taille d'une session « point faible ». */
export const WEAK_SESSION = 20;

export function questionMastery(last: Attempt | undefined, card: Card | undefined): number {
  if (card?.state === "ancre") return 1;
  if (!last) return 0;
  return Math.max(0, Math.min(1, Number(last.score)));
}

// « Cardio · SEPI 4 » → « SEPI 4 » ; « Infectio · Poly des profs » → « Poly des profs ».
function partTitle(name: string): string {
  const i = name.indexOf(" · ");
  return i >= 0 ? name.slice(i + 3) : name;
}

const byName = (a: string, b: string) => a.localeCompare(b, "fr", { numeric: true, sensitivity: "base" });

/** Partiel passé depuis moins de `days` jours (et aucun à venir) : heure (ms) du plus récent, sinon null. Sert au message « Bravo ». */
export function recentExam(tags: Tag[], now = Date.now(), days = 21): number | null {
  const times = tags.filter((t) => t.category === "UE" && t.exam_at).map((t) => Date.parse(t.exam_at!)).filter(Number.isFinite);
  if (times.some((t) => t > now)) return null;
  const past = times.filter((t) => t <= now && now - t < days * 86_400_000);
  return past.length ? Math.max(...past) : null;
}

/** Heure du partiel (ms) si elle est à venir, sinon null. */
export function examTime(examAt: string | null | undefined, now = Date.now()): number | null {
  const t = examAt ? Date.parse(examAt) : NaN;
  return Number.isFinite(t) && t > now ? t : null;
}

function summarize(questions: Question[], last: Map<string, Attempt>, cards: Map<string, Card>) {
  let sum = 0;
  let done = 0;
  for (const q of questions) {
    const a = last.get(q.id);
    if (a) done++;
    sum += questionMastery(a, cards.get(q.id));
  }
  const mastery = questions.length ? sum / questions.length : 0;
  return { total: questions.length, done, mastery, level: readyLevel(mastery) };
}

export function buildReadiness(questions: Question[], tags: Tag[], attempts: Attempt[], cardList: Card[],
  now = new Date()): UeReadiness[] {
  const last = new Map<string, Attempt>();
  for (const a of attempts) last.set(a.question_id, a); // les réponses arrivent dans l'ordre chronologique
  const cards = new Map(cardList.map((c) => [c.question_id, c]));
  const tagById = new Map(tags.map((t) => [t.id, t]));
  const isolated = questions.filter((q) => !q.case_id);

  const out: UeReadiness[] = [];
  for (const ue of tags.filter((t) => t.category === "UE")) {
    const qs = isolated.filter((q) => q.tag_ids.includes(ue.id));
    if (qs.length < MIN_UE_QCM) continue;
    const groups = new Map<string, { tag: Tag | null; qs: Question[] }>();
    for (const q of qs) {
      const sepi = q.tag_ids.map((id) => tagById.get(id)).find((t) => t?.category === "SEPI") ?? null;
      const key = sepi?.id ?? "autres";
      if (!groups.has(key)) groups.set(key, { tag: sepi, qs: [] });
      groups.get(key)!.qs.push(q);
    }
    const parts: ReadyPart[] = [...groups.entries()]
      .map(([key, g]) => ({ key, title: g.tag ? partTitle(g.tag.name) : "Autres QCM", questions: g.qs, ...summarize(g.qs, last, cards) }))
      .sort((a, b) => a.mastery - b.mastery || byName(a.title, b.title));
    const s = summarize(qs, last, cards);
    const weakest = parts.find((p) => p.total >= MIN_PART_QCM && p.mastery < 1) ?? null;
    out.push({ ue, ...s, examAt: examTime(ue.exam_at, now.getTime()), parts, weakest });
  }
  // Partiel le plus proche d'abord, puis l'UE la moins maîtrisée.
  return out.sort((a, b) => (a.examAt ?? Infinity) - (b.examAt ?? Infinity) || a.mastery - b.mastery || byName(a.ue.name, b.ue.name));
}

/**
 * QCM d'une session « point faible » : d'abord les ratés (note < 1, les plus mauvais d'abord), puis les jamais faits,
 * puis les réussis les plus anciens ; mélangés au sein de chaque groupe pour varier d'une session à l'autre.
 */
export function weakSession(part: ReadyPart, attempts: Attempt[], cardList: Card[], size = WEAK_SESSION,
  random: () => number = Math.random): Question[] {
  const last = new Map<string, Attempt>();
  for (const a of attempts) last.set(a.question_id, a);
  const cards = new Map(cardList.map((c) => [c.question_id, c]));
  const shuffle = <T,>(xs: T[]) => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const failed: Question[] = [];
  const fresh: Question[] = [];
  const good: Question[] = [];
  for (const q of part.questions) {
    const a = last.get(q.id);
    if (cards.get(q.id)?.state === "ancre") good.push(q);
    else if (!a) fresh.push(q);
    else if (Number(a.score) < 1) failed.push(q);
    else good.push(q);
  }
  const at = (q: Question) => Date.parse(last.get(q.id)?.created_at ?? "") || 0;
  return [
    ...shuffle(failed).sort((x, y) => Number(last.get(x.id)!.score) - Number(last.get(y.id)!.score)),
    ...shuffle(fresh),
    ...good.sort((x, y) => at(x) - at(y)),
  ].slice(0, size);
}

// « Prêt pour le partiel ? » est réservé aux P2 (07/12, demande de Lounis) : seules les UE de P2 y figurent,
// même pour un P2 qui a des années en plus ou pour l'admin (une UE sans année reste, comme dans les tests).
export function p2Ue(u: UeReadiness): boolean {
  return !u.ue.level || ueLevels(u.ue.level).includes("P2");
}
