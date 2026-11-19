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

// Pièces gagnées en atteignant le niveau n : 5, +1 tous les 2 niveaux, 10 au plus (même règle que level_coins() en base).
export function levelCoins(n: number): number {
  return Math.min(10, 5 + Math.floor(Math.max(0, n - 1) / 2));
}

// XP totale à atteindre pour arriver au niveau n.
export function xpForLevel(n: number): number {
  let xp = 0;
  for (let l = 0; l < n; l++) xp += 100 * Math.max(1, l);
  return xp;
}

// Grades par ordre croissant : niveau à partir duquel on les obtient, icône et couleur (page Rangs).
export interface Rank { level: number; name: string; icon: string; color: string; minXp: number }

export const RANKS: Rank[] = ([
  [0, "Tahane", "sprout", "#8b8f98"],
  [1, "P1 fébrile en pré-rentrée", "coffee", "#b7794a"],
  [3, "P1 aguerri", "book", "#94a3b8"],
  [5, "P2-D1", "stethoscope", "#d4a017"],
  [8, "Externe", "clipboard", "#14b8a6"],
  [12, "Interne", "syringe", "#3b82f6"],
  [16, "Docteur", "pulse", "#6366f1"],
  [20, "Chef de clinique", "shield", "#a855f7"],
  [25, "Professeur", "cap", "#e11d48"],
  [30, "PU-PH", "crown", "#06b6d4"],
] as const).map(([level, name, icon, color]) => ({ level, name, icon, color, minXp: xpForLevel(level) }));

export function rankIndexFor(level: number): number {
  return RANKS.reduce((found, r, i) => (level >= r.level ? i : found), 0);
}

export function rankFor(level: number): string {
  return RANKS[rankIndexFor(level)].name;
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
