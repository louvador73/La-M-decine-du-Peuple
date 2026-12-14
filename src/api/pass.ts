// Pass de combat de la saison 2 « Hémato vs Pneumo » (migrations 20261130000000_battle_pass.sql et 20261130010000_battle_pass_v2.sql) :
// 50 paliers débloqués par l'XP de la saison, deux voies (gratuite pour tous, Légendaire pour les adhérents), une équipe par joueur.
import { must, supabase } from "../lib/supabase";
import { invalidate, ME } from "../lib/dataCache";
import type { ChestRarity } from "../types";

export type Team = "hemato" | "pneumo";
export type Track = "free" | "legend";

export type PassReward =
  | { type: "coins"; amount: number }
  | { type: "chest"; rarity?: ChestRarity }
  | { type: "freeze" }
  | { type: "title" | "emote"; item: string }
  | { type: "skin"; item?: string; team?: Record<Team, string> };

export interface PassTier { tier: number; track: Track; xp: number; reward: PassReward; claimed: boolean }
export interface PassSeason {
  id: string; title: string; starts_at: string; ends_at: string; claim_until: string; xp: number;
  team: Team | null; legend: boolean; tiers: PassTier[];
}

/** Évènement envoyé après une réclamation : la pastille de l'onglet « Pass » se recalcule. */
export const PASS_CLAIMED_EVENT = "lmdp-pass-claimed";

/** Paliers atteints, pas encore récupérés et récupérables maintenant (voie Légendaire si adhérent, skin d'équipe si camp choisi). */
export function readyTiers(pass: PassSeason, now = Date.now()): PassTier[] {
  if (now < Date.parse(pass.starts_at) || now > Date.parse(pass.claim_until)) return [];
  return pass.tiers.filter((t) => pass.xp >= t.xp && !t.claimed && (t.track === "free" || pass.legend)
    && !(t.reward.type === "skin" && t.reward.team && !pass.team));
}

export async function myPass(): Promise<PassSeason | null> {
  return (must(await supabase.rpc("my_pass")) ?? null) as PassSeason | null;
}

/** Réclame un palier atteint ; renvoie la récompense versée (item : objet reçu, coins_instead si le stock de gels était plein). */
export async function claimPass(tier: number, track: Track): Promise<PassReward & { item?: string; already?: boolean; coins_instead?: number }> {
  try {
    return must(await supabase.rpc("claim_pass", { p_tier: tier, p_track: track })) as PassReward;
  } finally {
    invalidate(ME); // pièces, coffres, gels et objets ont changé
    window.dispatchEvent(new Event(PASS_CLAIMED_EVENT));
  }
}

/** Choisit l'équipe de la saison (définitif) ; renvoie l'équipe enregistrée. */
export async function chooseTeam(team: Team): Promise<Team> {
  return must(await supabase.rpc("choose_team", { p_team: team })) as Team;
}

export async function teamCounts(): Promise<Record<Team, number>> {
  return (must(await supabase.rpc("team_counts")) ?? { hemato: 0, pneumo: 0 }) as Record<Team, number>;
}
