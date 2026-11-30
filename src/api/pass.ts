// Pass de combat (30/11, migration 20261130000000_battle_pass.sql) : paliers débloqués par l'XP de la saison,
// récompenses à réclamer une à une (pièces, coffres, gels de série, skin exclusif au dernier palier).
import { must, supabase } from "../lib/supabase";
import { invalidate, ME } from "../lib/dataCache";

export type PassReward =
  | { type: "coins"; amount: number }
  | { type: "chest" }
  | { type: "freeze" }
  | { type: "skin"; item: string };

export interface PassTier { tier: number; xp: number; reward: PassReward; claimed: boolean }
export interface PassSeason {
  id: string; title: string; starts_at: string; ends_at: string; claim_until: string; xp: number; tiers: PassTier[];
}

export async function myPass(): Promise<PassSeason | null> {
  return (must(await supabase.rpc("my_pass")) ?? null) as PassSeason | null;
}

/** Réclame un palier atteint ; renvoie la récompense versée (coins_instead si le stock de gels était plein). */
export async function claimPass(tier: number): Promise<PassReward & { already?: boolean; coins_instead?: number }> {
  try {
    return must(await supabase.rpc("claim_pass", { p_tier: tier })) as PassReward;
  } finally {
    invalidate(ME); // pièces, coffres et gels ont changé
  }
}
