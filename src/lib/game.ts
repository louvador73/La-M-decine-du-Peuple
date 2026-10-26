// Côté « jeu » de l'accueil : expérience, niveau, grade et série de jours.
import type { Attempt } from "../types";
import { DAY, startOfDay } from "./srs";

// 10 XP par réponse, jusqu'à 10 de plus selon la note.
export function xpFor(attempts: Pick<Attempt, "score">[]): number {
  return attempts.reduce((xp, a) => xp + 10 + Math.round(10 * a.score), 0);
}

// On démarre au niveau 0 ; le niveau n demande 100 × n XP (100 pour le niveau 0) pour passer au suivant.
export function levelFor(xp: number) {
  let level = 0;
  let rest = xp;
  const cost = (n: number) => 100 * Math.max(1, n);
  while (rest >= cost(level)) {
    rest -= cost(level);
    level++;
  }
  return { level, into: rest, needed: cost(level) };
}

// Grades par ordre croissant, avec le niveau à partir duquel on les obtient.
const RANKS: [number, string][] = [
  [0, "Tahane"],
  [1, "P1 fébrile en pré-rentrée"],
  [3, "P1 aguerri"],
  [5, "P2-D1"],
  [8, "Externe"],
  [12, "Interne"],
  [16, "Docteur"],
  [20, "Chef de clinique"],
  [25, "Professeur"],
  [30, "PU-PH"],
];

export function rankFor(level: number): string {
  return [...RANKS].reverse().find(([min]) => level >= min)![1];
}

// Jours consécutifs avec au moins une réponse, jusqu'à aujourd'hui (ou hier si rien encore aujourd'hui).
export function streakFor(attempts: Pick<Attempt, "created_at">[], now = Date.now()): number {
  const days = new Set(attempts.map((a) => startOfDay(Date.parse(a.created_at))));
  let day = startOfDay(now);
  if (!days.has(day)) day = startOfDay(day - DAY / 2);
  let n = 0;
  while (days.has(day)) {
    n++;
    day = startOfDay(day - DAY / 2);
  }
  return n;
}

// Saisons du classement : une par mois, la saison 1 étant novembre 2026. Avant, c'est l'échauffement (saison 0).
const SEASON_ONE = { year: 2026, month: 10 };

export function seasonOf(date: Date): number {
  return Math.max(0, (date.getFullYear() - SEASON_ONE.year) * 12 + date.getMonth() - SEASON_ONE.month + 1);
}

export const SEASON_ONE_START = new Date(SEASON_ONE.year, SEASON_ONE.month, 1);
