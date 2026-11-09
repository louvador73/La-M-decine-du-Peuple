// Récap du mois façon « Wrapped » : calculé dans le navigateur à partir des réponses du joueur.
import type { Attempt } from "../types";

export interface RecapInput {
  attempts: Pick<Attempt, "question_id" | "score" | "created_at">[];
  questionInfo: Map<string, { ue: string | null }>;
  duels: { won: boolean | null; finished: boolean; created_at: string }[];
}

export interface Recap {
  month: string;          // AAAA-MM
  label: string;          // « novembre 2026 »
  answers: number;
  prevAnswers: number;
  activeDays: number;
  perfect: number;
  rate: number;           // % sans faute
  xp: number;
  ues: { name: string; n: number; rate: number }[];
  bestDay: { day: string; n: number } | null;
  moment: { key: "matin" | "aprem" | "soir" | "nuit"; label: string; emoji: string; share: number } | null;
  bestRun: number;
  duelsPlayed: number;
  duelsWon: number;
}

const FMT = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });

function paris(iso: string) {
  const p = Object.fromEntries(FMT.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { month: `${p.year}-${p.month}`, day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function prevMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

export function currentMonth(now = new Date()): string {
  return paris(now.toISOString()).month;
}

// Mois où le joueur a répondu à au moins un QCM, du plus récent au plus ancien.
export function recapMonths(attempts: Pick<Attempt, "created_at">[]): string[] {
  return [...new Set(attempts.map((a) => paris(a.created_at).month))].sort().reverse();
}

const MOMENTS = {
  matin: { label: "du matin", emoji: "☀️" },
  aprem: { label: "de l'après-midi", emoji: "🌤️" },
  soir: { label: "du soir", emoji: "🌙" },
  nuit: { label: "de la nuit", emoji: "🦉" },
} as const;

export function recapFor(month: string, input: RecapInput): Recap {
  const all = [...input.attempts].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const inMonth = all.filter((a) => paris(a.created_at).month === month);
  const prev = prevMonth(month);
  const perDay = new Map<string, number>();
  const perUe = new Map<string, { n: number; ok: number }>();
  const moments = { matin: 0, aprem: 0, soir: 0, nuit: 0 };
  let perfect = 0, run = 0, bestRun = 0, xp = 0;
  for (const a of inMonth) {
    const { day, hour } = paris(a.created_at);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
    const ok = a.score >= 1;
    if (ok) { perfect++; run++; bestRun = Math.max(bestRun, run); } else run = 0;
    xp += 10 + Math.round(10 * a.score);
    const ue = input.questionInfo.get(a.question_id)?.ue;
    if (ue) {
      const u = perUe.get(ue) ?? { n: 0, ok: 0 };
      u.n++; if (ok) u.ok++;
      perUe.set(ue, u);
    }
    moments[hour >= 5 && hour < 12 ? "matin" : hour >= 12 && hour < 18 ? "aprem" : hour >= 18 ? "soir" : "nuit"]++;
  }
  const best = [...perDay.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  const topMoment = (Object.entries(moments) as [keyof typeof MOMENTS, number][]).sort((a, b) => b[1] - a[1])[0];
  const duels = input.duels.filter((d) => d.finished && paris(d.created_at).month === month);
  return {
    month,
    label: monthLabel(month),
    answers: inMonth.length,
    prevAnswers: all.filter((a) => paris(a.created_at).month === prev).length,
    activeDays: perDay.size,
    perfect,
    rate: inMonth.length ? Math.round((100 * perfect) / inMonth.length) : 0,
    xp,
    ues: [...perUe.entries()].map(([name, u]) => ({ name, n: u.n, rate: Math.round((100 * u.ok) / u.n) }))
      .sort((a, b) => b.n - a.n).slice(0, 3),
    bestDay: best ? { day: best[0], n: best[1] } : null,
    moment: inMonth.length ? { key: topMoment[0], ...MOMENTS[topMoment[0]], share: Math.round((100 * topMoment[1]) / inMonth.length) } : null,
    bestRun,
    duelsPlayed: duels.length,
    duelsWon: duels.filter((d) => d.won).length,
  };
}
