import { useCallback, useEffect, useRef, useState, type DependencyList } from "react";
import { invalidate, load, peek } from "./dataCache";

// Charge une donnée asynchrone et expose { data, error, loading, reload }.
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fn()
      .then((d) => { if (alive) { setData(d); setError(null); } })
      .catch((e: Error) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, reload };
}

// Comme useAsync, mais la donnée vient du cache en mémoire (src/lib/dataCache.ts) quand elle y est encore valable :
// pas de téléchargement ni de spinner en changeant de page. `key` identifie la donnée (compte, périmètre…) ;
// `reload()` oublie l'entrée et retélécharge pour de bon (à appeler après une séance ou une action qui a changé les données :
// une écriture peut encore être en cours, il ne faut pas se fier au cache à ce moment-là).
export function useCachedAsync<T>(key: string, fn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(() => peek<T>(key) ?? null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => peek<T>(key) === undefined);
  const [tick, setTick] = useState(0);
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    let alive = true;
    const hit = peek<T>(key);
    if (hit !== undefined) {
      setData(hit); setError(null); setLoading(false);
      return () => { alive = false; };
    }
    setLoading(true);
    load(key, fn)
      .then((d) => { if (alive) { setData(d); setError(null); } })
      .catch((e: Error) => { if (alive) setError(e.message); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const reload = useCallback(() => { invalidate(keyRef.current); setTick((t) => t + 1); }, []);
  return { data, error, loading, reload };
}
