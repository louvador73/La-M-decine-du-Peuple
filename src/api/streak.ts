// Série de jours et gels de série (migration 20261106000000_streak_freezes.sql) : la série est calculée
// côté serveur, qui consomme tout seul les gels nécessaires quand un jour a été manqué.
import { must, supabase } from "../lib/supabase";

export type DayState = "done" | "frozen" | "missed" | "today";

export interface StreakStatus {
  streak: number;
  today_done: boolean;
  best: number;
  freezes: number; // gels en stock (2 au plus)
  price: number; // prix d'un gel
  days: { day: string; state: DayState }[]; // les 7 derniers jours, aujourd'hui en dernier
}

export const MAX_FREEZES = 2;

export async function getStreak(): Promise<StreakStatus> {
  return must(await supabase.rpc("streak_status")) as StreakStatus;
}

export async function buyStreakFreeze(): Promise<void> {
  must(await supabase.rpc("buy_streak_freeze"));
}

// Prix des gels achetés, déduits du solde de pièces.
export async function listFreezePrices(): Promise<number[]> {
  return (must(await supabase.from("streak_freezes").select("price")) as { price: number }[]).map((f) => f.price);
}
