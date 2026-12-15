// Carte joueur (migration 20261109020000_player_card.sql) : profil public d'un joueur de sa promo ou d'un ami.
import { must, supabase } from "../lib/supabase";

export interface PlayerCard {
  id: string;
  name: string;
  promo: string | null;
  is_me: boolean;
  friend: "ami" | "envoyée" | "reçue" | null;
  since: string;
  xp: number;
  answers: number;
  perfect: number;
  month_answers: number;
  active_days: number;
  favorite_ue: string | null;
  duels_played: number;
  duels_won: number;
  frame: string | null;
  skin?: string | null;
  title: string | null;
  color: string | null;
  achievements: string[];
  /** Rédacteur : badge « Relecteur » (15/12). */
  reviewer?: boolean;
  /** Questions proposées et publiées, paquets de flashcards partagés. */
  proposed?: number;
  shared_decks?: number;
}

// null : joueur introuvable ou hors de sa promo (et pas ami).
export async function playerCard(id: string): Promise<PlayerCard | null> {
  return must(await supabase.rpc("player_card", { p_user: id })) as PlayerCard | null;
}

// Enregistre les succès débloqués (pour les montrer sur la carte) ; ceux déjà connus sont ignorés.
export async function syncAchievements(ids: string[]): Promise<void> {
  if (!ids.length) return;
  must(await supabase.from("user_achievements").upsert(ids.map((id) => ({ id })), { onConflict: "user_id,id", ignoreDuplicates: true }));
}
