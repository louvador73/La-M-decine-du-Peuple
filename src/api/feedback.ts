// Retours des inscrits (idées, remarques, corrections, bugs) : envoyés par les joueurs, traités par les rédacteurs.
import { must, supabase } from "../lib/supabase";

export type FeedbackKind = "idee" | "remarque" | "correction" | "bug";
export type FeedbackStatus = "nouveau" | "en_cours" | "traite" | "rejete";

export const FEEDBACK_KINDS: [FeedbackKind, string, string][] = [
  ["idee", "💡 Une idée", "Une fonctionnalité, une matière, un outil à ajouter"],
  ["remarque", "💬 Une remarque", "Un avis, une suggestion, un ressenti"],
  ["correction", "✏️ Une correction", "Une erreur de texte, de cours ou d'affichage"],
  ["bug", "🐞 Un problème", "Quelque chose ne marche pas"],
];
export const FEEDBACK_STATUSES: [FeedbackStatus, string][] = [
  ["nouveau", "Nouveaux"], ["en_cours", "En cours"], ["traite", "Traités"], ["rejete", "Rejetés"],
];

export interface Feedback {
  id: string;
  user_id: string;
  kind: FeedbackKind;
  message: string;
  page: string | null;
  contact_email: string | null;
  status: FeedbackStatus;
  created_at: string;
}

export async function sendFeedback(kind: FeedbackKind, message: string, page: string, contactEmail: string): Promise<void> {
  const { error } = await supabase.from("feedback").insert({
    kind, message: message.trim(), page: page.trim() || null, contact_email: contactEmail.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function myFeedback(userId: string): Promise<Feedback[]> {
  return must(await supabase.from("feedback").select("id, user_id, kind, message, page, contact_email, status, created_at")
    .eq("user_id", userId).order("created_at", { ascending: false }).limit(20)) as Feedback[];
}

export async function listFeedback(status: FeedbackStatus): Promise<Feedback[]> {
  return must(await supabase.from("feedback").select("id, user_id, kind, message, page, contact_email, status, created_at")
    .eq("status", status).order("created_at", { ascending: false })) as Feedback[];
}

export async function setFeedbackStatus(id: string, status: FeedbackStatus): Promise<void> {
  must(await supabase.from("feedback").update({ status, resolved_at: status === "nouveau" || status === "en_cours" ? null : new Date().toISOString() }).eq("id", id));
}
