// Coffres : créés et ouverts côté serveur (migration 20261124020000_chests.sql), le contenu est tiré au sort à l'ouverture.
import { invalidate, load, ME, ME_TTL } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";
import type { Chest, ChestReward } from "../types";

// Crée les coffres dus (niveaux atteints, quêtes du jour toutes réclamées) et renvoie ceux qui restent à ouvrir.
export function syncChests(): Promise<Chest[]> {
  return load(`${ME}chests`, async () => (must(await supabase.rpc("sync_chests")) ?? []) as Chest[], ME_TTL);
}

export async function openChest(id: string): Promise<ChestReward> {
  try { return must(await supabase.rpc("open_chest", { p_chest: id })) as ChestReward; } finally { invalidate(ME); }
}
