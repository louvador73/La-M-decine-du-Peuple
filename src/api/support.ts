import { supabase } from "../lib/supabase";

// Comptes qui ont le cadre « Soutien » (admins seulement).
export async function supporterIds(): Promise<string[]> {
  const { data, error } = await supabase.rpc("supporter_ids");
  if (error) throw error;
  return (data ?? []) as string[];
}

// Offrir ou retirer le cadre « Soutien » (admins seulement).
export async function setSupporter(userId: string, on: boolean): Promise<void> {
  const { error } = await supabase.rpc("set_supporter", { p_user: userId, p_on: on });
  if (error) throw error;
}
