// Signalements de QCM : envoyés par les joueurs, traités par les rédacteurs.
import { must, supabase } from "../lib/supabase";
import { invalidate, LIBRARY } from "../lib/dataCache";

export type ReportReason = "correction" | "inexact" | "hors_cours" | "ambigu" | "inutile" | "autre";
export type ReportStatus = "ouvert" | "corrige" | "rejete";

export const REPORT_REASONS: [ReportReason, string][] = [
  ["correction", "Erreur dans la correction"],
  ["inexact", "Information inexacte"],
  ["hors_cours", "Pas dans le cours"],
  ["ambigu", "Question ambiguë ou mal formulée"],
  ["inutile", "Pas utile"],
  ["autre", "Autre"],
];

export interface QuestionReport {
  id: string;
  question_id: string;
  user_id: string;
  reason: ReportReason;
  comment: string | null;
  status: ReportStatus;
  created_at: string;
}

export async function reportQuestion(questionId: string, reason: ReportReason, comment: string): Promise<void> {
  const { error } = await supabase.from("question_reports").insert({ question_id: questionId, reason, comment: comment.trim() || null });
  // Déjà signalé par ce joueur et pas encore traité : on considère que c'est noté.
  invalidate(LIBRARY); // le QCM signalé sort de la bibliothèque du joueur
  if (error && error.code !== "23505") throw new Error(error.message);
}

// QCM signalés par ce joueur et pas encore traités (les rédacteurs voient tous les signalements : on filtre sur l'auteur).
export async function myOpenReports(userId: string): Promise<Set<string>> {
  const rows = must(await supabase.from("question_reports").select("question_id").eq("user_id", userId).eq("status", "ouvert")) as { question_id: string }[];
  return new Set(rows.map((r) => r.question_id));
}

export async function listReports(status: ReportStatus = "ouvert"): Promise<QuestionReport[]> {
  return must(await supabase.from("question_reports").select("id, question_id, user_id, reason, comment, status, created_at")
    .eq("status", status).order("created_at", { ascending: false })) as QuestionReport[];
}

export async function resolveReports(ids: string[], status: Exclude<ReportStatus, "ouvert">): Promise<void> {
  must(await supabase.from("question_reports").update({ status, resolved_at: new Date().toISOString() }).in("id", ids));
  invalidate(LIBRARY);
}

// Suivi de mes signalements (migration 20261215110000_report_thanks.sql) : un signalement corrigé rapporte 10 pièces.
export interface MyReport {
  id: string; question_id: string; reason: ReportReason; comment: string | null; status: ReportStatus;
  created_at: string; resolved_at: string | null; stem: string; ue: string | null; coins: number | null;
}

export async function myReports(): Promise<MyReport[]> {
  return (must(await supabase.rpc("my_reports")) ?? []) as MyReport[];
}

/** Dernier signalement corrigé déjà « remercié » sur cet appareil (date de correction, en ms). */
const thanksKey = (userId: string) => `lmdp-signalements-merci.${userId}`;
export function thanksSeenAt(userId: string): number {
  try { return Number(localStorage.getItem(thanksKey(userId)) || 0); } catch { return 0; }
}
export function markThanksSeen(userId: string, at: number): void {
  try { localStorage.setItem(thanksKey(userId), String(at)); } catch { /* stockage indisponible */ }
}
