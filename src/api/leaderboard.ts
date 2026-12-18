// Classement par promo (migration 20261025060000_leaderboard.sql). Les profils des autres joueurs
// ne sont pas lisibles : tout passe par la fonction leaderboard(), qui ne renvoie que le nécessaire.
import { invalidate, LIBRARY, load } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";
import type { LeaderboardPeriod, LeaderboardRow, LeaderboardScope, Prize, Promo } from "../types";

export async function listPromos(): Promise<Promo[]> {
  return must(await supabase.from("promos").select("id, name, level, open, prizes, prize_note, filiere, season_from, season_until, season").order("name")) as Promo[];
}

export async function savePromo(name: string): Promise<void> {
  must(await supabase.from("promos").insert({ name }));
}

export async function setPromoFiliere(id: string, filiere: NonNullable<Promo["filiere"]>): Promise<void> {
  must(await supabase.from("promos").update({ filiere }).eq("id", id));
  invalidate(LIBRARY);
}

export async function deletePromo(id: string): Promise<void> {
  must(await supabase.from("promos").delete().eq("id", id));
}

// extra_levels : années ouvertes en plus de celle de la promo (05/12, accès au cas par cas, ex. une P2 qui lit le contenu D1).
export async function getMySettings(userId: string): Promise<{ promo_id: string | null; extra_levels: string[] }> {
  const rows = must(await supabase.from("profiles").select("promo_id, extra_levels").eq("id", userId)) as
    { promo_id: string | null; extra_levels?: string[] | null }[];
  return { promo_id: rows[0]?.promo_id ?? null, extra_levels: rows[0]?.extra_levels ?? [] };
}

export async function setMyPromo(promoId: string | null): Promise<void> {
  must(await supabase.rpc("set_my_promo", { p_promo: promoId }));
  invalidate(LIBRARY); // la promo (donc l'année) change les QCM visibles
  invalidate(BOARD);
}

// Classement gardé 2 minutes en mémoire (25/11) : la colonne de droite de l'accueil, la page Classement et le récap
// le demandaient à chaque affichage (≈ 0,3 à 1,3 s de calcul en base, jusqu'à 24 s quand la base était chargée).
const BOARD = "lb:";
const BOARD_TTL = 2 * 60_000;

export async function leaderboard(scope: LeaderboardScope, period: LeaderboardPeriod): Promise<LeaderboardRow[]> {
  return load(`${BOARD}${scope}:${period}`, async () => {
    const rows = must(await supabase.rpc("leaderboard", { p_scope: scope, p_period: period })) as LeaderboardRow[];
    return rows.map((r) => ({ ...r, rank: Number(r.rank), xp: Number(r.xp), answers: Number(r.answers) }));
  }, BOARD_TTL);
}

// Cumul d'XP de chaque équipe depuis l'ouverture de la saison (01/12, migration 20261201010000_leaderboard_teams.sql),
// null pour qui n'a pas la saison (P2). Calculé au plus toutes les 10 minutes en base, gardé 2 minutes ici.
export interface TeamScores { season: string; hemato: { xp: number; players: number }; pneumo: { xp: number; players: number } }
export function teamScores(): Promise<TeamScores | null> {
  return load(`${BOARD}teams`, async () => (must(await supabase.rpc("team_scores")) ?? null) as TeamScores | null, BOARD_TTL);
}

// Lots du classement mensuel (rangs 1 à 3).
export async function listPrizes(): Promise<Prize[]> {
  return must(await supabase.from("leaderboard_prizes").select("rank, label, image").order("rank")) as Prize[];
}

export async function savePrize(rank: number, label: string): Promise<void> {
  must(await supabase.from("leaderboard_prizes").upsert({ rank, label }));
}
