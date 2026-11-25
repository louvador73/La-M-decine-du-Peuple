// Cache de la liste des QCM dans le navigateur (IndexedDB), en plus du cache en mémoire (25/11, base saturée la veille des
// partiels : la liste complète, ~3 Mo en 3 requêtes, était retéléchargée à chaque ouverture ou rechargement du site,
// 54 000 fois en un mois, 2e charge de la base). Gardée 30 minutes ; vidée par toute écriture qui change les QCM
// (`invalidate(LIBRARY)` de dataCache) et à la déconnexion. Jamais indispensable : en cas d'erreur, on télécharge.
// Désactivé contre le faux Supabase des tests e2e (ils changent la base puis rechargent la page).
const ENABLED = typeof indexedDB !== "undefined"
  && !String(import.meta.env.VITE_SUPABASE_URL ?? "").includes("fake.supabase.test");
const DB = "lmdp-cache";
const STORE = "kv";
export const PERSIST_TTL = 30 * 60_000;

let dbPromise: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((ok, ko) => {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => ko(req.error);
    });
    dbPromise.catch(() => { dbPromise = null; });
  }
  return dbPromise;
}

function withStore<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return db().then((d) => new Promise<T | undefined>((ok, ko) => {
    const tx = d.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => ok(req ? req.result : undefined);
    tx.onerror = () => ko(tx.error);
    tx.onabort = () => ko(tx.error);
  }));
}

/** Donnée gardée et encore valable (moins de `ttlMs`), sinon undefined. Ne lève jamais d'erreur. */
export async function getPersisted<T>(key: string, ttlMs = PERSIST_TTL): Promise<T | undefined> {
  if (!ENABLED) return undefined;
  try {
    const v = await withStore<{ at: number; data: T }>("readonly", (s) => s.get(key));
    return v && Date.now() - v.at < ttlMs ? v.data : undefined;
  } catch { return undefined; }
}

export async function setPersisted<T>(key: string, data: T): Promise<void> {
  if (!ENABLED) return;
  try { await withStore("readwrite", (s) => { s.put({ at: Date.now(), data }, key); }); } catch { /* sans importance */ }
}

/** Oublie les entrées dont la clé commence par ce préfixe (tout, sans argument). */
export function dropPersisted(prefix = ""): void {
  if (!ENABLED) return;
  withStore<IDBValidKey[]>("readonly", (s) => s.getAllKeys()).then((keys) => {
    const drop = (keys ?? []).filter((k) => String(k).startsWith(prefix));
    if (drop.length) return withStore("readwrite", (s) => { drop.forEach((k) => s.delete(k)); });
  }).catch(() => undefined);
}
