// Flashcards (migration 20261119010000_flashcards.sql) : paquets officiels (owner null) et personnels,
// état de révision par joueur, historique des révisions (XP fixée par la base).
import { invalidate, ME } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";
import type { Schedule } from "../lib/srs";

export interface FlashDeck {
  id: string;
  owner: string | null;
  title: string;
  description: string | null;
  ue_tag_id: string | null;
  sepi_tag_id: string | null;
  source: string | null;
  created_at: string;
  /** Paquet personnel partagé avec la communauté (15/12). */
  shared?: boolean;
}
export interface DeckStats { deck_id: string; cards: number; seen: number; due: number }
export interface SubdeckStats extends DeckStats { subdeck: string }
export interface FlashCard { id: string; pos: number; front: string; back: string; schedule: Schedule | null; suspended: boolean; subdeck: string | null }

interface SessionRow {
  id: string; pos: number; front: string; back: string;
  stability: number | null; difficulty: number | null; due: string | null; last_review: string | null;
  ivl: number | null; reps: number | null; lapses: number | null; suspended?: boolean | null; subdeck?: string | null;
}

export async function listDecks(): Promise<FlashDeck[]> {
  return must(await supabase.from("flash_decks").select("*").order("title")) as FlashDeck[];
}

export async function deckStats(): Promise<DeckStats[]> {
  return (must(await supabase.rpc("flash_deck_stats")) ?? []) as DeckStats[];
}

// Compteurs par sous-paquet (migration 20261120020000_flash_subdecks.sql).
export async function subdeckStats(): Promise<SubdeckStats[]> {
  return (must(await supabase.rpc("flash_subdeck_stats")) ?? []) as SubdeckStats[];
}

export async function deckCards(deckId: string): Promise<FlashCard[]> {
  const rows = (must(await supabase.rpc("flash_session", { p_deck: deckId })) ?? []) as SessionRow[];
  return rows.map((r) => ({
    id: r.id, pos: r.pos, front: r.front, back: r.back,
    schedule: r.due ? {
      state: "ancrage", stability: r.stability, difficulty: r.difficulty, due: Date.parse(r.due),
      lastReview: r.last_review ? Date.parse(r.last_review) : null, interval: r.ivl, reps: r.reps ?? 0, lapses: r.lapses ?? 0, streak: 0,
    } : null,
    suspended: !!r.suspended,
    subdeck: r.subdeck ?? null,
  }));
}

// Une révision : état de la carte (pour la prochaine date) et ligne d'historique, dont la base fixe l'XP.
export async function recordFlash(cardId: string, grade: number, s: Schedule): Promise<number> {
  must(await supabase.from("flash_reviews").upsert({
    card_id: cardId, stability: s.stability, difficulty: s.difficulty, due: new Date(s.due).toISOString(),
    last_review: s.lastReview ? new Date(s.lastReview).toISOString() : null, interval: s.interval, reps: s.reps, lapses: s.lapses,
  }, { onConflict: "user_id,card_id" }));
  const row = must(await supabase.from("flash_logs").insert({ card_id: cardId, grade }).select("xp").single()) as { xp: number };
  invalidate(`${ME}streak`);
  invalidate(`${ME}quests`);
  return Number(row?.xp ?? 0);
}

export async function myFlashXp(): Promise<number> {
  return Number(must(await supabase.rpc("my_flash_xp")) ?? 0);
}

export async function createDeck(d: { title: string; description?: string | null; ue_tag_id?: string | null; sepi_tag_id?: string | null; source?: string | null; official: boolean; owner: string }): Promise<FlashDeck> {
  const { official, owner, ...rest } = d;
  return must(await supabase.from("flash_decks").insert({ ...rest, owner: official ? null : owner }).select("*").single()) as FlashDeck;
}

export async function updateDeck(id: string, patch: Partial<Pick<FlashDeck, "title" | "description" | "ue_tag_id" | "sepi_tag_id">>) {
  must(await supabase.from("flash_decks").update(patch).eq("id", id));
}

export async function addCards(deckId: string, cards: { front: string; back: string; subdeck?: string | null }[], onProgress?: (done: number) => void) {
  for (let i = 0; i < cards.length; i += 400) {
    const chunk = cards.slice(i, i + 400).map((c, k) => ({ deck_id: deckId, position: i + k, front: c.front, back: c.back, subdeck: c.subdeck ?? null }));
    must(await supabase.from("flash_cards").insert(chunk));
    onProgress?.(Math.min(cards.length, i + 400));
  }
}

export async function deleteDeck(id: string) {
  must(await supabase.from("flash_decks").delete().eq("id", id));
}

const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml" };
export const imageType = (name: string) => MIME[name.split(".").pop()?.toLowerCase() ?? ""] ?? null;

// Image d'une carte → espace public « flashcards » (dossier du joueur ou « officiel »). Renvoie son adresse.
export async function uploadFlashImage(folder: string, name: string, data: Uint8Array): Promise<string> {
  const type = imageType(name);
  if (!type) throw new Error(`Format d'image non pris en charge : ${name}`);
  const path = `${folder}/${crypto.randomUUID()}.${name.split(".").pop()!.toLowerCase()}`;
  const { error } = await supabase.storage.from("flashcards").upload(path, new Blob([data as BlobPart], { type }), { contentType: type, upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from("flashcards").getPublicUrl(path).data.publicUrl;
}

// Paquets officiels ajoutés à « Mes paquets » (migration 20261120000000_flash_follows.sql).
export async function listFollows(): Promise<Set<string>> {
  const rows = must(await supabase.from("flash_follows").select("deck_id")) as { deck_id: string }[];
  return new Set(rows.map((r) => r.deck_id));
}

export async function followDeck(deckId: string) {
  must(await supabase.from("flash_follows").upsert({ deck_id: deckId }, { onConflict: "user_id,deck_id", ignoreDuplicates: true }));
}

export async function unfollowDeck(deckId: string) {
  must(await supabase.from("flash_follows").delete().eq("deck_id", deckId));
}

// Modifier, supprimer, ajouter une carte (paquets qu'on peut écrire) ; suspendre une carte pour soi
// (migration 20261120010000_flash_edit.sql).
export async function updateCard(id: string, front: string, back: string) {
  must(await supabase.from("flash_cards").update({ front, back }).eq("id", id));
}

export async function deleteCard(id: string) {
  must(await supabase.from("flash_cards").delete().eq("id", id));
}

export async function addCard(deckId: string, position: number, front: string, back: string, subdeck: string | null = null): Promise<string> {
  const row = must(await supabase.from("flash_cards").insert({ deck_id: deckId, position, front, back, subdeck }).select("id").single()) as { id: string };
  return row.id;
}

export async function setSuspended(cardId: string, suspended: boolean) {
  if (suspended) must(await supabase.from("flash_suspended").upsert({ card_id: cardId }, { onConflict: "user_id,card_id", ignoreDuplicates: true }));
  else must(await supabase.from("flash_suspended").delete().eq("card_id", cardId));
}

// Écriture permise : son propre paquet, ou un paquet officiel pour les rédacteurs (comme la RLS).
export const deckWritable = (deck: FlashDeck, userId: string | undefined, canEdit: boolean) =>
  deck.owner === null ? canEdit : deck.owner === userId;
