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
  /** Réponse de l'équipe, affichée à l'inscrit dans « Mes retours ». */
  reply: string | null;
  replied_at: string | null;
}

const COLUMNS = "id, user_id, kind, message, page, contact_email, status, created_at, reply, replied_at";

export async function sendFeedback(kind: FeedbackKind, message: string, page: string, contactEmail: string): Promise<void> {
  const { error } = await supabase.from("feedback").insert({
    kind, message: message.trim(), page: page.trim() || null, contact_email: contactEmail.trim() || null,
  });
  if (error) throw new Error(error.message);
}

export async function myFeedback(userId: string): Promise<Feedback[]> {
  return must(await supabase.from("feedback").select(COLUMNS)
    .eq("user_id", userId).order("created_at", { ascending: false }).limit(20)) as Feedback[];
}

export async function listFeedback(status: FeedbackStatus): Promise<Feedback[]> {
  return must(await supabase.from("feedback").select(COLUMNS)
    .eq("status", status).order("created_at", { ascending: false })) as Feedback[];
}

/** Un rédacteur répond à un retour ; la réponse s'affiche chez l'inscrit (RLS : réservé aux rédacteurs). */
export async function setFeedbackReply(id: string, reply: string): Promise<void> {
  must(await supabase.from("feedback").update({ reply: reply.trim(), replied_at: new Date().toISOString() }).eq("id", id));
}

// Réponses non lues : on garde dans le navigateur la date de la dernière réponse vue.
const seenKey = (userId: string) => `lmdp-avis-reponses-vues.${userId}`;
export const REPLIES_SEEN_EVENT = "lmdp-avis-reponses-vues";

export function repliesSeenAt(userId: string): number {
  try { return Number(localStorage.getItem(seenKey(userId))) || 0; } catch { return 0; }
}

export function markRepliesSeen(userId: string, at: number): void {
  try { localStorage.setItem(seenKey(userId), String(at)); } catch { /* stockage indisponible */ }
  window.dispatchEvent(new Event(REPLIES_SEEN_EVENT));
}

export const replyTime = (f: Pick<Feedback, "replied_at">): number => (f.replied_at ? Date.parse(f.replied_at) : 0);

/** Nombre de réponses de l'équipe que l'inscrit n'a pas encore vues. */
export async function unreadReplies(userId: string): Promise<number> {
  const seen = repliesSeenAt(userId);
  const rows = must(await supabase.from("feedback").select("id, replied_at").eq("user_id", userId)) as Pick<Feedback, "replied_at">[];
  return rows.filter((f) => replyTime(f) > seen).length;
}

export async function setFeedbackStatus(id: string, status: FeedbackStatus): Promise<void> {
  must(await supabase.from("feedback").update({ status, resolved_at: status === "nouveau" || status === "en_cours" ? null : new Date().toISOString() }).eq("id", id));
}
