// Étapes d'apprentissage des flashcards, comme Anki (réglages par défaut) :
// - nouvelle carte (étapes 1 min puis 10 min) : À revoir < 1 min, Difficile < 6 min, Bien < 10 min
//   (puis, à la dernière étape, « Bien » la fait passer en révision à 1 jour), Facile = 5 jours ;
// - carte oubliée (« À revoir » sur une carte en révision, étape 10 min) : À revoir < 10 min, Difficile < 15 min,
//   Bien = 1 jour, Facile = 2 jours ;
// - carte en révision : intervalles en jours du moteur FSRS (`review`).
// Une carte en cours d'apprentissage est enregistrée avec `interval = 0` et une échéance dans quelques minutes :
// elle revient dans la séance (ou à la suivante), à son étape d'apprentissage.
import { DAY, review, startOfDay, type Grade, type Schedule } from "./srs";

export const LEARN_STEPS = [1, 10]; // minutes
export const RELEARN_STEPS = [10];
export const GRADUATE_DAYS = 1;
export const EASY_DAYS = 5;
const MIN = 60_000;

export interface Learning { phase: "learn" | "relearn"; step: number }

// Carte reprise de la base : en apprentissage si interval = 0 (sans stabilité = nouvelle, sinon oubliée).
export function learningOf(s: Schedule | null): Learning | null {
  if (!s) return { phase: "learn", step: 0 };
  return s.interval === 0 ? { phase: s.stability ? "relearn" : "learn", step: 0 } : null;
}

function inMinutes(base: Schedule | null, minutes: number, now: number): Schedule {
  const b: Schedule = base ?? { state: "ancrage", stability: null, difficulty: null, due: now, lastReview: null, interval: null, reps: 0, lapses: 0, streak: 0 };
  return { ...b, due: now + Math.round(minutes * MIN), interval: 0 };
}

function inDays(s: Schedule, days: number, now: number): Schedule {
  return { ...s, due: startOfDay(now) + days * DAY, interval: days };
}

export interface Answer { schedule: Schedule; learning: Learning | null }

// Applique une note à une carte (état enregistré + étape d'apprentissage en cours).
export function answer(s: Schedule | null, learning: Learning | null, g: Grade, now: number): Answer {
  const l = learning ?? (s ? null : { phase: "learn", step: 0 } as Learning);
  if (!l) {
    // Carte en révision : « À revoir » la renvoie en réapprentissage (10 min), sinon intervalle FSRS en jours.
    if (g === 1) return { schedule: inMinutes(review(s, 1, now), RELEARN_STEPS[0], now), learning: { phase: "relearn", step: 0 } };
    return { schedule: review(s, g, now), learning: null };
  }
  const steps = l.phase === "learn" ? LEARN_STEPS : RELEARN_STEPS;
  const step = Math.min(l.step, steps.length - 1);
  if (g === 1) return { schedule: inMinutes(s, steps[0], now), learning: { ...l, step: 0 } };
  if (g === 2) {
    // Comme Anki : à la première étape, moyenne des deux premières ; sinon l'étape × 1,5.
    const minutes = step === 0 && steps.length > 1 ? (steps[0] + steps[1]) / 2 : steps[step] * 1.5;
    return { schedule: inMinutes(s, minutes, now), learning: { ...l, step } };
  }
  if (g === 3 && step + 1 < steps.length) {
    return { schedule: inMinutes(s, steps[step + 1], now), learning: { ...l, step: step + 1 } };
  }
  // Fin de l'apprentissage : la carte passe en révision.
  if (l.phase === "learn") {
    const base = review(null, g, now);
    return { schedule: inDays(base, g === 4 ? EASY_DAYS : GRADUATE_DAYS, now), learning: null };
  }
  const base = s && s.stability ? { ...s, lastReview: s.lastReview ?? now } : review(null, g, now);
  return { schedule: inDays(base, g === 4 ? GRADUATE_DAYS + 1 : GRADUATE_DAYS, now), learning: null };
}

// Libellé sous chaque bouton : « < 6 min », « 1 j », « 2 mois »…
export function answerLabel(a: Answer, now: number): string {
  if (a.learning) return `< ${Math.max(1, Math.ceil((a.schedule.due - now) / MIN))} min`;
  const d = a.schedule.interval ?? 1;
  return d < 30 ? `${d} j` : d < 365 ? `${Math.round(d / 30)} mois` : "1 an";
}
