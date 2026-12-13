import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isConfigured = Boolean(url && anonKey);

// Domaine technique : l'identifiant « lounis » correspond au compte lounis@ancrage.local.
export const LOGIN_DOMAIN = (import.meta.env.VITE_LOGIN_DOMAIN as string | undefined) || "ancrage.local";

// Connexion jamais bloquée (13/12, demande de Lounis : page blanche en revenant sur le site, une requête de
// connexion restait en attente). La bibliothèque protège la session par un verrou du navigateur partagé entre
// onglets et l'attend sans limite : un onglet gelé, ou un rafraîchissement de session resté en attente quand le
// téléphone a mis l'appli en veille, bloquait tout. Ici le verrou est attendu 3 s au plus, puis on continue sans
// lui ; et les appels à l'authentification sont abandonnés au bout de 15 s.
const LOCK_WAIT_MS = 3000;
const AUTH_TIMEOUT_MS = 15000;
let lockStuckUntil = 0;

async function lockWithTimeout<R>(name: string, acquireTimeout: number, fn: () => Promise<R>): Promise<R> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  if (!locks) return fn();
  if (acquireTimeout === 0) {
    // Rafraîchissement automatique : seulement si le verrou est libre, sinon la bibliothèque réessaie plus tard.
    return locks.request(name, { mode: "exclusive", ifAvailable: true }, async (lock) => {
      if (!lock) throw Object.assign(new Error(`Verrou ${name} occupé`), { isAcquireTimeout: true });
      return fn();
    });
  }
  // Verrou déjà repéré comme coincé : on le prend s'il s'est libéré, sinon on passe sans attendre.
  if (Date.now() < lockStuckUntil) {
    const free = await locks.request(name, { mode: "exclusive", ifAvailable: true }, async (lock) => (lock ? { v: await fn() } : null));
    if (free) return free.v;
    return fn();
  }
  const ctrl = new AbortController();
  const wait = acquireTimeout > 0 ? Math.min(acquireTimeout, LOCK_WAIT_MS) : LOCK_WAIT_MS;
  const timer = setTimeout(() => ctrl.abort(), wait);
  let acquired = false;
  try {
    return await locks.request(name, { mode: "exclusive", signal: ctrl.signal }, async () => {
      acquired = true;
      clearTimeout(timer);
      lockStuckUntil = 0;
      return fn();
    });
  } catch (e) {
    if (acquired || (e as { name?: string })?.name !== "AbortError") throw e;
    lockStuckUntil = Date.now() + 60_000; // verrou coincé : on passe, et on ne l'attend plus pendant une minute
    return fn();
  } finally {
    clearTimeout(timer);
  }
}

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!href.includes("/auth/v1/") || init?.signal) return fetch(input, init);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), AUTH_TIMEOUT_MS);
  return fetch(input, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

export const supabase = createClient(url || "http://localhost", anonKey || "missing", {
  auth: { lock: lockWithTimeout },
  global: { fetch: fetchWithTimeout },
});

// Les erreurs Supabase sont transformées en exceptions pour simplifier les appels.
export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}
