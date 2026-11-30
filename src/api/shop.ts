// Boutique : catalogue, achats et cosmétiques équipés. Achats et équipement sont vérifiés
// côté serveur (migration 20261025050000_shop.sql).
import { invalidate, load, ME, ME_TTL } from "../lib/dataCache";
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
  const rows = must(await supabase.from("equipment").select("frame, title, color, theme, effect, sound")) as Equipment[];
  return rows[0] ?? {};
}

export async function buyItem(id: string): Promise<void> {
  try { must(await supabase.rpc("buy_item", { p_item: id })); } finally { invalidate(ME); }
}

export async function equipItem(kind: ItemKind, id: string | null): Promise<void> {
  try { must(await supabase.rpc("equip_item", { p_kind: kind, p_item: id })); } finally { invalidate(ME); }
}

export interface Wallet {
  coins: number;
  earnedXp: number;
  bonuses: string[];
  items: ShopItem[];
  owned: Set<string>;
  equipped: Partial<Record<ItemKind, ShopItem>>;
}

// Récompenses de passage de niveau : la base calcule le niveau d'après l'XP enregistrée et crée un coffre
// par niveau pas encore récompensé (migration 20261124020000_chests.sql ; avant : des pièces). Renvoie le nombre de coffres.
export async function claimLevelRewards(): Promise<number> {
  const n = Number(must(await supabase.rpc("claim_level_rewards")) ?? 0);
  if (n) invalidate(`${ME}chests`);
  return n;
}

// Porte-monnaie du joueur : pièces gagnées et offertes moins pièces dépensées (cosmétiques et gels de série), articles possédés et équipés.
// Gardé 2 minutes (25/11, base saturée) : 9 requêtes à chaque accueil et à chaque début de session.
export function loadWallet(): Promise<Wallet> {
  return load(`${ME}wallet`, fetchWallet, ME_TTL);
}

async function fetchWallet(): Promise<Wallet> {
  await claimLevelRewards().catch(() => 0); // niveaux passés ailleurs (duels, quêtes) : coffres créés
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
