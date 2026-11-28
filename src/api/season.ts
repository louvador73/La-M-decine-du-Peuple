// Fin de saison (28/11, migration 20261128000000_season_end.sql) : classement figé d'une promo quand une saison
// est close plus tôt que la fin du mois (partiels passés). La RLS ne renvoie que la promo du joueur.
import { load } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";
import type { SeasonEnd, SeasonResult } from "../types";

// Dernière saison close de ma promo, avec son classement final (null s'il n'y en a pas).
export function lastSeasonEnd(userId: string): Promise<SeasonEnd | null> {
  return load(`season-end:${userId}`, async () => {
    const ends = must(await supabase.from("season_ends").select("*").order("season", { ascending: false }).limit(1)) as Omit<SeasonEnd, "results">[];
    if (!ends.length) return null;
    const end = ends[0];
    const results = must(await supabase.from("season_results").select("*")
      .eq("season", end.season).eq("promo_id", end.promo_id).order("rank")) as SeasonResult[];
    return { ...end, results };
  }, 10 * 60_000);
}
