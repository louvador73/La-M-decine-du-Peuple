// Quêtes quotidiennes et porte-monnaie : la sélection du jour, la progression et les récompenses
// sont gérées côté serveur (migration 20261025040000_daily_quests.sql).
import { invalidate, load, ME, ME_TTL } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";
import type { DailyQuest, QuestClaim } from "../types";

export function dailyQuests(): Promise<DailyQuest[]> {
  return load(`${ME}quests`, async () => must(await supabase.rpc("daily_quests")) as DailyQuest[], ME_TTL);
}

export async function claimQuest(id: string): Promise<QuestClaim> {
  try { return must(await supabase.rpc("claim_quest", { p_quest: id })) as QuestClaim; } finally { invalidate(ME); }
}

export async function listClaims(): Promise<QuestClaim[]> {
  return must(await supabase.from("quest_claims").select("*").order("created_at")) as QuestClaim[];
}

// Ouverture d'une fiche, comptée pour les quêtes de lecture. Un échec ne doit pas gêner la lecture.
export async function recordSheetRead(sheetId: string): Promise<void> {
  await supabase.from("sheet_reads").insert({ sheet_id: sheetId });
  invalidate(`${ME}quests`);
}
