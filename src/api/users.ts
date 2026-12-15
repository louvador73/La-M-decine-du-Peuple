// Gestion des comptes : passe par la fonction Supabase « admin-users » (réservée aux admins).
import { supabase } from "../lib/supabase";
import type { ManagedUser, Role } from "../types";

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("admin-users", { body });
  if (error) {
    // Le message d'erreur renvoyé par la fonction est dans le corps de la réponse.
    const ctx = (error as { context?: Response }).context;
    const msg = ctx ? await ctx.json().then((j) => j.error).catch(() => null) : null;
    throw new Error(msg || error.message);
  }
  return data as T;
}

export const listUsers = () => call<{ users: ManagedUser[] }>({ action: "list" }).then((r) => r.users);

export const createUser = (u: { username: string; password: string; display_name: string; role: Role }) =>
  call<{ id: string }>({ action: "create", ...u });

export const updateUser = (id: string, changes: { password?: string; role?: Role; display_name?: string; promo_id?: string | null }) =>
  call({ action: "update", id, ...changes });

export const deleteUser = (id: string) => call({ action: "delete", id });
