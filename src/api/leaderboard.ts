// Classement par promo (migration 20261025060000_leaderboard.sql). Les profils des autres joueurs
// ne sont pas lisibles : tout passe par la fonction leaderboard(), qui ne renvoie que le nécessaire.
import { must, supabase } from "../lib/supabase";
import type { LeaderboardPeriod, LeaderboardRow, LeaderboardScope, Prize, Promo } from "../types";

export async function listPromos(): Promise<Promo[]> {
  return must(await supabase.from("promos").select("id, name").order("name")) as Promo[];
}

export async function savePromo(name: string): Promise<void> {
  must(await supabase.from("promos").insert({ name }));
}

export async function deletePromo(id: string): Promise<void> {
  must(await supabase.from("promos").delete().eq("id", id));
}

export async function getMySettings(userId: string): Promise<{ promo_id: string | null; leaderboard_visible: boolean }> {
  const rows = must(await supabase.from("profiles").select("promo_id, leaderboard_visible").eq("id", userId)) as
    { promo_id: string | null; leaderboard_visible: boolean }[];
  return rows[0] ?? { promo_id: null, leaderboard_visible: true };
}

export async function setMyPromo(promoId: string | null): Promise<void> {
  must(await supabase.rpc("set_my_promo", { p_promo: promoId }));
}

export async function setLeaderboardVisible(visible: boolean): Promise<void> {
  must(await supabase.rpc("set_leaderboard_visible", { p_visible: visible }));
}

export async function leaderboard(scope: LeaderboardScope, period: LeaderboardPeriod): Promise<LeaderboardRow[]> {
  const rows = must(await supabase.rpc("leaderboard", { p_scope: scope, p_period: period })) as LeaderboardRow[];
  return rows.map((r) => ({ ...r, rank: Number(r.rank), xp: Number(r.xp), answers: Number(r.answers) }));
}

// Lots du classement mensuel (rangs 1 à 3).
export async function listPrizes(): Promise<Prize[]> {
  return must(await supabase.from("leaderboard_prizes").select("rank, label").order("rank")) as Prize[];
}

export async function savePrize(rank: number, label: string): Promise<void> {
  must(await supabase.from("leaderboard_prizes").upsert({ rank, label }));
}
