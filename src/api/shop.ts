// Boutique : catalogue, achats et cosmétiques équipés. Achats et équipement sont vérifiés
// côté serveur (migration 20261025050000_shop.sql).
import { must, supabase } from "../lib/supabase";
import type { Equipment, ItemKind, Purchase, ShopItem } from "../types";
import { listClaims } from "./quests";
import { myFlashXp } from "./flash";
import { myDuelXp } from "./social";
import { listFreezePrices } from "./streak";

export async function listItems(): Promise<ShopItem[]> {
  return must(await supabase.from("shop_items").select("*").order("kind").order("position")) as ShopItem[];
}

export async function listPurchases(): Promise<Purchase[]> {
  return must(await supabase.from("purchases").select("*")) as Purchase[];
}

// Bonus de pièces attribués côté serveur (welcome pack…).
export async function listBonuses(): Promise<{ id: string; label: string; coins: number }[]> {
  return must(await supabase.from("bonuses").select("id, label, coins")) as { id: string; label: string; coins: number }[];
}

export async function getEquipment(): Promise<Equipment> {
  const rows = must(await supabase.from("equipment").select("frame, title, color, theme")) as Equipment[];
  return rows[0] ?? {};
}

export async function buyItem(id: string): Promise<void> {
  must(await supabase.rpc("buy_item", { p_item: id }));
}

export async function equipItem(kind: ItemKind, id: string | null): Promise<void> {
  must(await supabase.rpc("equip_item", { p_kind: kind, p_item: id }));
}

export interface Wallet {
  coins: number;
  earnedXp: number;
  bonuses: string[];
  items: ShopItem[];
  owned: Set<string>;
  equipped: Partial<Record<ItemKind, ShopItem>>;
}

// Pièces de passage de niveau (migration 20261119000000_level_rewards.sql) : la base calcule le niveau
// d'après l'XP enregistrée et ajoute les pièces des niveaux pas encore récompensés. Renvoie les pièces gagnées.
export async function claimLevelRewards(): Promise<number> {
  return Number(must(await supabase.rpc("claim_level_rewards")) ?? 0);
}

// Porte-monnaie du joueur : pièces gagnées et offertes moins pièces dépensées (cosmétiques et gels de série), articles possédés et équipés.
export async function loadWallet(): Promise<Wallet> {
  await claimLevelRewards().catch(() => 0); // niveaux passés ailleurs (duels, quêtes) : pièces versées avant le calcul
  const [claims, items, purchases, equipment, bonuses, freezes, duelXp, flashXp] = await Promise.all([listClaims(), listItems(), listPurchases(), getEquipment(), listBonuses(), listFreezePrices(), myDuelXp(), myFlashXp().catch(() => 0)]);
  const byId = new Map(items.map((i) => [i.id, i]));
  const equipped: Wallet["equipped"] = {};
  for (const [kind, id] of Object.entries(equipment) as [ItemKind, string | null][]) {
    const item = id ? byId.get(id) : undefined;
    if (item) equipped[kind] = item;
  }
  return {
    coins: claims.reduce((n, c) => n + c.coins, 0) + bonuses.reduce((n, b) => n + b.coins, 0)
      - purchases.reduce((n, p) => n + p.price, 0) - freezes.reduce((n, p) => n + p, 0),
    earnedXp: claims.reduce((n, c) => n + c.xp, 0) + duelXp + flashXp, // quêtes, duels et flashcards
    bonuses: bonuses.map((b) => b.id),
    items,
    owned: new Set(purchases.map((p) => p.item_id)),
    equipped,
  };
}
