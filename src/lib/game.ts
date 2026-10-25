// Côté « jeu » de l'accueil : expérience, niveau, grade et série de jours.
import type { Attempt } from "../types";
import { DAY, startOfDay } from "./srs";

// 10 XP par réponse, jusqu'à 10 de plus selon la note.
export function xpFor(attempts: Pick<Attempt, "score">[]): number {
  return attempts.reduce((xp, a) => xp + 10 + Math.round(10 * a.score), 0);
}

// Le niveau n demande 100 × n XP pour passer au suivant.
export function levelFor(xp: number) {
  let level = 1;
  let rest = xp;
  while (rest >= 100 * level) {
    rest -= 100 * level;
    level++;
  }
  return { level, into: rest, needed: 100 * level };
}

const RANKS: [number, string][] = [[20, "Professeur"], [10, "Chef de clinique"], [5, "Interne"], [1, "Externe"]];

export function rankFor(level: number): string {
  return RANKS.find(([min]) => level >= min)![1];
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
