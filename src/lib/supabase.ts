import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isConfigured = Boolean(url && anonKey);

// Domaine technique : l'identifiant « lounis » correspond au compte lounis@ancrage.local.
export const LOGIN_DOMAIN = (import.meta.env.VITE_LOGIN_DOMAIN as string | undefined) || "ancrage.local";

export const supabase = createClient(url || "http://localhost", anonKey || "missing");

// Les erreurs Supabase sont transformées en exceptions pour simplifier les appels.
export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}
