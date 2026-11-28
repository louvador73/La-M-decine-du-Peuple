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

// Adhésion libre (migration 20261128000000_memberships.sql) : adhérents et date de fin (admins seulement).
export async function memberList(): Promise<Map<string, string>> {
  const { data, error } = await supabase.rpc("member_list");
  if (error) throw error;
  return new Map(((data ?? []) as { user_id: string; until: string }[]).map((m) => [m.user_id, m.until]));
}

// Enregistrer (jusqu'au 1er mars 2027) ou retirer une adhésion (admins seulement).
export async function setMember(userId: string, on: boolean): Promise<void> {
  const { error } = await supabase.rpc("set_member", { p_user: userId, p_on: on });
  if (error) throw error;
}
