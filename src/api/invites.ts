// Inscription par lien d'invitation (/rejoindre/<code>) : les visiteurs passent par la fonction Supabase
// « signup », les admins gèrent les liens dans la table invite_links (migration 20261026010000).
import { must, supabase } from "../lib/supabase";
import type { InviteLink, Promo } from "../types";

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("signup", { body });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    const msg = ctx ? await ctx.json().then((j) => j.error).catch(() => null) : null;
    throw new Error(msg || error.message);
  }
  return data as T;
}

export const checkInvite = (code: string) =>
  call<{ label: string; promo_id: string | null; promos: Promo[]; filiere?: Promo["filiere"] }>({ action: "check", code });

export interface SignupInput {
  code: string;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  promo_id: string | null;
  consent: boolean;
}

export const signup = (input: SignupInput) => call<{ username: string }>({ action: "signup", ...input });

export function inviteUrl(code: string): string {
  return `${window.location.origin}/rejoindre/${code}`;
}

export async function listInvites(): Promise<InviteLink[]> {
  return must(await supabase.from("invite_links").select("*").order("created_at", { ascending: false })) as InviteLink[];
}

export async function createInvite(i: Pick<InviteLink, "code" | "label" | "promo_id" | "max_uses" | "expires_at">) {
  must(await supabase.from("invite_links").insert(i));
}

export async function setInviteActive(code: string, active: boolean) {
  must(await supabase.from("invite_links").update({ active }).eq("code", code));
}
