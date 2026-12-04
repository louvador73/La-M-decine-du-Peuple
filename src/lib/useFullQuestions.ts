import { useEffect, useMemo, useState } from "react";
import { fullFromCache, fullQuestions } from "../api/content";
import type { Question } from "../types";

// Contenu complet (propositions, corrigé, image) des questions d'une liste légère (useLibrary). Rend `questions: null` le temps du
// chargement, sauf si tout est déjà en mémoire : alors l'affichage est immédiat. Sans question légère, la liste passe telle quelle.
export function useFullQuestions(qs: Question[]): { questions: Question[] | null; error: string | null } {
  const key = qs.map((q) => q.id + (q.light ? "*" : "")).join(",");
  const needs = qs.some((q) => q.light);
  const cached = useMemo(() => (needs ? fullFromCache(qs) : qs), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const [loaded, setLoaded] = useState<{ key: string; list: Question[] } | null>(null);
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null);
  useEffect(() => {
    if (cached) return;
    let alive = true;
    fullQuestions(qs)
      .then((list) => alive && setLoaded({ key, list }))
      .catch((e: Error) => alive && setFailed({ key, message: e.message }));
    return () => { alive = false; };
  }, [key, cached]); // eslint-disable-line react-hooks/exhaustive-deps
  if (cached) return { questions: cached, error: null };
  return { questions: loaded?.key === key ? loaded.list : null, error: failed?.key === key ? failed.message : null };
}
