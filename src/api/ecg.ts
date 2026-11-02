// Cartes de l'atlas ECG ajoutées par les rédacteurs (images du cours ou d'internet).
import { must, supabase } from "../lib/supabase";
import type { EcgCard } from "../lib/ecgAtlas";

export interface EcgCardInput {
  family: string;
  title: string;
  signs: string[];
  tip: string | null;
  image_url: string;
  credit: string;
  position: number;
}

export async function listEcgCards(): Promise<EcgCard[]> {
  return must(await supabase.from("ecg_cards").select("id, family, title, signs, tip, image_url, credit, position")
    .order("position").order("created_at")) as EcgCard[];
}

export async function saveEcgCard(card: EcgCardInput, id?: string): Promise<void> {
  if (id) must(await supabase.from("ecg_cards").update(card).eq("id", id));
  else must(await supabase.from("ecg_cards").insert(card));
}

export async function deleteEcgCard(id: string): Promise<void> {
  must(await supabase.from("ecg_cards").delete().eq("id", id));
}
