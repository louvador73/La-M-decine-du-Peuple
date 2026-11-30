// Moteur d'ancrage : répétition espacée FSRS-4.5 (l'algorithme d'Anki), poids par défaut.
// Notes : 1 = raté, 2 = difficile, 3 = bien, 4 = facile.

export type Grade = 1 | 2 | 3 | 4;

export interface Schedule {
  state: "ancrage" | "ancre";
  stability: number | null;
  difficulty: number | null;
  due: number; // ms
  lastReview: number | null; // ms
  interval: number | null; // jours
  reps: number;
  lapses: number;
  streak: number;
}

const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031,
  1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5;
const FACTOR = 19 / 81;
const RETENTION = 0.9;
const MAX_INTERVAL = 365;
export const DAY = 86_400_000;

// Un QCM est « ancré » après 4 réussites sans faute d'affilée, comptées une fois par jour (30/11, remarque d'un
// inscrit relayée par Lounis : « aucun QCM ancré alors que je les revois souvent ». Avant : 3 réussites d'affilée avec
// un intervalle d'au moins 21 jours, soit 1 à 2 mois au minimum ; 214 QCM ancrés sur 45 000).
export const ANCHOR_STREAK = 4;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function retrievability(elapsedDays: number, stability: number) {
  return Math.pow(1 + FACTOR * elapsedDays / stability, DECAY);
}

function intervalFor(stability: number) {
  const days = stability / FACTOR * (Math.pow(RETENTION, 1 / DECAY) - 1);
  return clamp(Math.round(days), 1, MAX_INTERVAL);
}

const initDifficulty = (g: Grade) => clamp(W[4] - (g - 3) * W[5], 1, 10);

function nextDifficulty(d: number, g: Grade) {
  const next = d - W[6] * (g - 3);
  return clamp(W[7] * initDifficulty(3) + (1 - W[7]) * next, 1, 10);
}

function recallStability(d: number, s: number, r: number, g: Grade) {
  const hard = g === 2 ? W[15] : 1;
  const easy = g === 4 ? W[16] : 1;
  return s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) *
    (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
}

function forgetStability(d: number, s: number, r: number) {
  const sf = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r));
  return Math.min(sf, s);
}

export function emptySchedule(now: number): Schedule {
  return {
    state: "ancrage", stability: null, difficulty: null, due: startOfDay(now),
    lastReview: null, interval: null, reps: 0, lapses: 0, streak: 0,
  };
}

// Applique une note et renvoie le nouvel état (sans modifier l'ancien).
export function review(prev: Schedule | null, grade: Grade, now: number): Schedule {
  const c: Schedule = prev ? { ...prev } : emptySchedule(now);
  const today = startOfDay(now);

  if (!c.stability || !c.difficulty || !c.lastReview) {
    c.stability = W[grade - 1];
    c.difficulty = initDifficulty(grade);
  } else {
    const elapsed = Math.max(0, (today - startOfDay(c.lastReview)) / DAY);
    const r = retrievability(elapsed, c.stability);
    c.difficulty = nextDifficulty(c.difficulty, grade);
    c.stability = grade === 1
      ? forgetStability(c.difficulty, c.stability, r)
      : recallStability(c.difficulty, c.stability, r, grade);
  }

  // Raté → on le revoit le lendemain, quelle que soit la stabilité.
  const interval = grade === 1 ? 1 : intervalFor(c.stability);
  c.lastReview = now;
  c.due = today + interval * DAY;
  c.interval = interval;
  c.reps += 1;
  if (grade === 1) c.lapses += 1;
  // Une réussite compte une fois par jour : refaire le même QCM plusieurs fois dans la journée n'avance pas la série.
  const sameDay = !!prev?.lastReview && startOfDay(prev.lastReview) === today;
  c.streak = grade >= 3 ? (sameDay ? c.streak : c.streak + 1) : 0;
  c.state = c.streak >= ANCHOR_STREAK ? "ancre" : "ancrage";
  return c;
}

export function isDue(s: Pick<Schedule, "state" | "due">, now: number): boolean {
  return s.state === "ancrage" && s.due < startOfDay(now) + DAY;
}

export function daysFromToday(t: number, now = Date.now()): number {
  return Math.round((startOfDay(t) - startOfDay(now)) / DAY);
}
