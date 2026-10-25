// Quêtes quotidiennes et porte-monnaie : la sélection du jour, la progression et les récompenses
// sont gérées côté serveur (migration 20261025040000_daily_quests.sql).
import { must, supabase } from "../lib/supabase";
import type { DailyQuest, QuestClaim } from "../types";

export async function dailyQuests(): Promise<DailyQuest[]> {
  return must(await supabase.rpc("daily_quests")) as DailyQuest[];
}

export async function claimQuest(id: string): Promise<QuestClaim> {
  return must(await supabase.rpc("claim_quest", { p_quest: id })) as QuestClaim;
}

export async function listClaims(): Promise<QuestClaim[]> {
  return must(await supabase.from("quest_claims").select("*").order("created_at")) as QuestClaim[];
}

// Ouverture d'une fiche, comptée pour les quêtes de lecture. Un échec ne doit pas gêner la lecture.
export async function recordSheetRead(sheetId: string): Promise<void> {
  await supabase.from("sheet_reads").insert({ sheet_id: sheetId });
}
