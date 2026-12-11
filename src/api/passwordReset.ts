// Mot de passe ou pseudo oublié (11/12) : fonction Supabase « password-reset », ouverte sans connexion.
import { supabase } from "../lib/supabase";

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("password-reset", { body });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    const msg = ctx ? await ctx.json().then((j) => j.error).catch(() => null) : null;
    throw new Error(msg || error.message);
  }
  return data as T;
}

export const requestReset = (identifier: string) => call<{ ok: true; message: string }>({ action: "request", identifier });
export const checkReset = (token: string) => call<{ username: string }>({ action: "check", token });
export const doReset = (token: string, password: string) => call<{ username: string }>({ action: "reset", token, password });
