import type { Adjust, AnswerValue, Result } from "./scoring";

// Session de QCM en cours, gardée dans le navigateur : quitter la page (ou fermer l'onglet) ne la perd pas,
// S'entraîner propose de la reprendre là où on en était. Les réponses déjà enregistrées en base restent marquées
// « committed » pour ne pas être comptées deux fois.
export interface SavedSlot {
  answer: AnswerValue;
  result: Result | null;
  adjust: Adjust;
  committed: boolean;
  locked?: boolean;
  skipped?: boolean;
  noAnchor?: boolean;
}

export interface SavedSession {
  v: 1;
  exam: boolean;
  timed: boolean;
  questionIds: string[];
  slots: SavedSlot[];
  idx: number;
  startedAt: number;
  savedAt: number;
}

const MAX_AGE = 14 * 86400000; // au-delà de 2 semaines, la session est oubliée

export const sessionKey = (userId: string) => `lmdp-session.${userId}`;

export function loadSession(key: string): SavedSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? "null") as SavedSession | null;
    if (!s || s.v !== 1 || !Array.isArray(s.questionIds) || s.questionIds.length !== s.slots?.length) return null;
    if (Date.now() - s.savedAt > MAX_AGE) { localStorage.removeItem(key); return null; }
    return s;
  } catch {
    return null;
  }
}

export function saveSession(key: string, s: SavedSession) {
  try { localStorage.setItem(key, JSON.stringify(s)); } catch { /* stockage indisponible : pas de reprise possible */ }
}

export function clearSession(key: string) {
  try { localStorage.removeItem(key); } catch { /* rien à effacer */ }
}

// Garde seulement les questions qui existent encore (une question supprimée entre-temps est retirée).
export function restorable<Q extends { id: string }>(s: SavedSession, byId: Map<string, Q>) {
  const keep = s.questionIds.map((id, i) => ({ q: byId.get(id), slot: s.slots[i], i })).filter((x) => x.q);
  if (!keep.length) return null;
  const idx = Math.max(0, keep.findIndex((x) => x.i >= s.idx));
  return { ...s, questions: keep.map((x) => x.q!), slots: keep.map((x) => x.slot), idx: idx === -1 ? 0 : idx };
}

// Avancée affichée sur la carte « Reprendre » : QCM traités (corrigés, validés ou passés) sur le total.
export const sessionDone = (slots: SavedSlot[]) => slots.filter((s) => s.result || s.locked || s.skipped).length;

// Réponse enregistrée en base : marquée tout de suite dans la sauvegarde (même si on vient de quitter la page),
// pour qu'une reprise ne l'enregistre pas une seconde fois.
export function markCommitted(key: string, questionId: string) {
  const s = loadSession(key);
  const i = s ? s.questionIds.indexOf(questionId) : -1;
  if (!s || i < 0) return;
  s.slots[i] = { ...s.slots[i], committed: true };
  saveSession(key, s);
}
