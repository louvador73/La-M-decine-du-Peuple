// Contributions des étudiants (migration 20261215100000_contributions.sql, 15/12) : questions proposées puis relues,
// paquets de flashcards partagés avec la communauté, page « L'équipe ».
import { invalidate, LIBRARY, load } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";

/** Tag d'origine posé sur les questions publiées (filtre « Questions des étudiants » de S'entraîner). */
export const PROPOSED_SOURCE = "Proposé par les étudiants";

export type ProposalType = "single" | "multiple";
export type ProposalStatus = "pending" | "accepted" | "rejected";
export interface ProposalOption { text: string; correct: boolean; explanation?: string | null; key?: string }

export interface MyProposal {
  id: string; ue: string; sepi: string | null; type: ProposalType; stem: string; options: ProposalOption[];
  explanation: string | null; anonymous: boolean; status: ProposalStatus; review_note: string | null;
  question_id: string | null; created_at: string; reviewed_at: string | null;
}
export interface Proposal extends Omit<MyProposal, "reviewed_at"> {
  author: string; author_level: string | null; ue_tag_id: string; sepi_tag_id: string | null;
}

export async function submitProposal(p: { ue: string; sepi: string | null; type: ProposalType; stem: string; options: ProposalOption[]; explanation: string; anonymous: boolean }): Promise<string> {
  return must(await supabase.rpc("submit_proposal", {
    p_ue: p.ue, p_sepi: p.sepi, p_type: p.type, p_stem: p.stem, p_options: p.options, p_explanation: p.explanation, p_anonymous: p.anonymous,
  })) as string;
}

export async function myProposals(): Promise<MyProposal[]> {
  return (must(await supabase.rpc("my_proposals")) ?? []) as MyProposal[];
}

export async function listProposals(status: ProposalStatus): Promise<Proposal[]> {
  return (must(await supabase.rpc("list_proposals", { p_status: status })) ?? []) as Proposal[];
}

/** Valide (avec les retouches du relecteur) ou refuse une proposition. Validée : la question est publiée. */
export async function reviewProposal(id: string, accept: boolean, note: string, edit?: { stem: string; type: ProposalType; options: ProposalOption[]; explanation: string; sepi: string | null }) {
  const id_ = must(await supabase.rpc("review_proposal", {
    p_id: id, p_accept: accept, p_note: note,
    p_stem: edit?.stem ?? null, p_type: edit?.type ?? null, p_options: edit?.options ?? null,
    p_explanation: edit?.explanation ?? null, p_sepi: edit?.sepi ?? null,
  })) as string | null;
  if (accept) invalidate(LIBRARY);
  return id_;
}

export interface Credit { id: string; name: string; level: string | null }

/** « Proposée par … » d'une question publiée (null : auteur anonyme). Gardé en mémoire 30 minutes. */
export function questionCredit(questionId: string): Promise<Credit | null> {
  return load(`credit:${questionId}`, async () => must(await supabase.rpc("question_credit", { p_question: questionId })) as Credit | null, 30 * 60_000);
}

// Paquets de flashcards partagés ---------------------------------------------------------------

export interface CommunityDeck {
  id: string; title: string; description: string | null; ue_tag_id: string | null;
  author: string; author_id: string; author_level: string | null; cards: number; followers: number; shared_at: string | null;
}

export async function communityDecks(): Promise<CommunityDeck[]> {
  return (must(await supabase.rpc("community_decks")) ?? []) as CommunityDeck[];
}

/** Partager son paquet (10 cartes au moins, matière obligatoire) ou le retirer ; un rédacteur peut retirer un paquet (modération). */
export async function setDeckShared(deckId: string, shared: boolean, ueId: string | null = null) {
  must(await supabase.rpc("set_deck_shared", { p_deck: deckId, p_shared: shared, p_ue: ueId }));
}

// Équipe ---------------------------------------------------------------------------------------

export interface TeamMember { id: string; name: string; promo?: string | null; level: string | null; filiere?: string | null }
export interface Team {
  reviewers: TeamMember[];
  contributors: (TeamMember & { questions: number })[];
  sharers: (TeamMember & { decks: number; followers: number })[];
}

export async function teamPage(): Promise<Team> {
  return (must(await supabase.rpc("team_page")) ?? { reviewers: [], contributors: [], sharers: [] }) as Team;
}

/** « P2 » → « P2 », « PH-D1 » → « D1 pharma », « K3 » → « K3 kiné »… pour les crédits. */
export function levelLabel(level: string | null | undefined): string {
  if (!level) return "";
  if (level.startsWith("PH-")) return `${level.slice(3)} pharma`;
  if (level === "SF2") return "maïeutique";
  return level;
}
