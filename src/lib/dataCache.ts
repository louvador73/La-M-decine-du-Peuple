// Cache en mémoire des gros chargements partagés entre les pages : la bibliothèque de QCM (~2 800 QCM, plus de 3 Mo) et la
// progression du joueur (cartes d'ancrage + tout l'historique des réponses). Avant, chaque changement de page les retéléchargeait
// en entier (41 000 chargements de la liste des QCM en un mois, 70 minutes de calcul pour la base) : le site ralentissait
// à mesure que la bibliothèque et l'historique grossissaient.
//
// Règles :
// - une entrée vaut `ttlMs` ; passé ce délai (ou au rechargement de la page), elle est rechargée ;
// - deux composants qui demandent la même clé en même temps partagent un seul chargement ;
// - les écritures (api/content, api/progress, api/reports) appellent `invalidate` : la page suivante recharge des données fraîches ;
// - une erreur n'est jamais gardée ; la déconnexion vide tout.
import { dropPersisted } from "./persist";

interface Entry {
  at: number;
  done: boolean;
  data?: unknown;
  promise: Promise<unknown>;
}

const entries = new Map<string, Entry>();

/** Préfixes des clés : `lib:<compte>…` pour la bibliothèque, `progress:<compte>` pour la progression. */
export const LIBRARY = "lib:";
export const PROGRESS = "progress:";
/** Porte-monnaie, série, quêtes et coffres du joueur (`me:wallet`, `me:streak`, `me:quests`, `me:chests`), gardés 2 minutes (25/11). */
export const ME = "me:";
export const ME_TTL = 2 * 60_000;
/** Durée de validité : 5 minutes (un dossier d'épreuve programmé apparaît donc au plus 5 minutes plus tard, ou au rechargement). */
export const TTL = 5 * 60_000;

/** Donnée en cache encore valable, sinon undefined. */
export function peek<T>(key: string, ttlMs = TTL): T | undefined {
  const e = entries.get(key);
  return e && e.done && Date.now() - e.at < ttlMs ? (e.data as T) : undefined;
}

/** Range directement une donnée déjà chargée (même durée de validité que `load`, même invalidation). */
export function put<T>(key: string, data: T): void {
  entries.set(key, { at: Date.now(), done: true, data, promise: Promise.resolve(data) });
}

/** Charge (ou réutilise) la donnée de cette clé. Un chargement en cours est partagé. */
export function load<T>(key: string, fn: () => Promise<T>, ttlMs = TTL): Promise<T> {
  const hit = entries.get(key);
  if (hit && (!hit.done || Date.now() - hit.at < ttlMs)) return hit.promise as Promise<T>;
  const entry: Entry = { at: Date.now(), done: false, promise: Promise.resolve() };
  entry.promise = fn().then(
    (data) => {
      // Si l'entrée a été invalidée pendant le chargement, on rend la donnée à ceux qui l'attendent sans la garder.
      if (entries.get(key) === entry) { entry.data = data; entry.at = Date.now(); entry.done = true; }
      return data;
    },
    (err) => {
      if (entries.get(key) === entry) entries.delete(key);
      throw err;
    },
  );
  entries.set(key, entry);
  return entry.promise as Promise<T>;
}

/** Oublie les entrées dont la clé commence par ce préfixe (tout, sans argument). */
export function invalidate(prefix = ""): void {
  for (const key of [...entries.keys()]) if (key.startsWith(prefix)) entries.delete(key);
  // La liste des QCM est aussi gardée dans le navigateur (src/lib/persist.ts) : on l'oublie avec.
  if (!prefix || prefix.startsWith(LIBRARY) || LIBRARY.startsWith(prefix)) dropPersisted("raw:");
}
