import { useMemo } from "react";
import { useAuth } from "../auth/AuthProvider";
import { hessQuestions, useAccess } from "./access";
import { listBanks, listCases, listQuestions, listTags } from "../api/content";
import { getMySettings, listPromos } from "../api/leaderboard";
import { fetchProgress, progressKey } from "../api/progress";
import type { Attempt, Bank, Card, CaseFile, Profile, Question, Tag } from "../types";
import { myOpenReports } from "../api/reports";
import { DEFAULT_LEVEL, isHiddenLevel, scopeLibrary, withoutReported } from "./levels";
import { useCachedAsync } from "./useAsync";
import { LIBRARY } from "./dataCache";
import { getPersisted, setPersisted } from "./persist";

export interface Library {
  questions: Question[];
  tags: Tag[];
  banks: Bank[];
  cases: CaseFile[];
  tagById: Map<string, Tag>;
  caseById: Map<string, CaseFile>;
  hiddenUeNames: Set<string>; // UE d'une autre année : leurs fiches sont masquées aussi
}

// Année d'études du compte connecté, d'après sa promo. Null = tout voir.
// Étudiant sans promo : D1. Admin : toutes les années (28/11, demande de Lounis : accès aux cours des P2 aussi).
// Rédacteurs : l'année de leur promo sur les pages d'étudiant, tout s'ils n'ont pas de promo ;
// les pages d'administration, elles, passent { all: true }.
// Renvoie les années ouvertes : celle de la promo, plus `profiles.extra_levels` (05/12, accès accordé au cas par cas).
export async function myLevel(profile: Profile | null): Promise<string[] | null> {
  if (!profile) return null;
  if (profile.role === "admin") return null;
  const { promo_id, extra_levels } = await getMySettings(profile.id);
  const promo = promo_id ? (await listPromos()).find((p) => p.id === promo_id) : undefined;
  const base = promo?.level ?? (profile.role !== "user" ? null : DEFAULT_LEVEL);
  if (!base) return null;
  return [base, ...extra_levels.filter((l) => l !== base)];
}

// Années que le compte peut rédiger (11/12, demande de Lounis : un rédacteur P2 n'a accès qu'au contenu P2).
// Admin : tout (null). Rédacteur : l'année de sa promo et ses UE archivées (« P2 », « P2-archive ») ; les années en plus
// (extra_levels) ouvrent la lecture, pas la rédaction. Sans promo : rien. Même règle en base (level_editable).
export async function editorLevels(profile: Profile | null): Promise<string[] | null> {
  if (!profile || profile.role === "admin") return null;
  const { promo_id } = await getMySettings(profile.id);
  const promo = promo_id ? (await listPromos()).find((p) => p.id === promo_id) : undefined;
  return promo?.level ? [promo.level, `${promo.level}-archive`] : [];
}

// Noms des UE d'une autre année que celle de l'étudiant (leurs fiches de cours sont masquées).
export async function hiddenUeNames(profile: Profile | null): Promise<Set<string>> {
  const [tags, level] = await Promise.all([listTags(), myLevel(profile)]);
  return new Set(tags.filter((t) => t.category === "UE" && isHiddenLevel(t.level, level)).map((t) => t.name));
}

// Contenu de la banque (QCM, tags, banques, dossiers). Côté étudiant, limité à l'année de sa promo ;
// les QCM qu'il a signalés (non traités) sont mis de côté. Les pages d'administration passent { all: true } : tout pour l'admin, l'année de sa promo pour un rédacteur.
export function useLibrary({ all = false }: { all?: boolean } = {}) {
  const { profile } = useAuth();
  // Mode Hess (src/lib/access.ts) : seuls les QCM isolés d'annales restent (pas pour les pages d'admin).
  const { hess: hessNow } = useAccess();
  const hess = hessNow && !all;
  // Gardée en mémoire entre les pages (src/lib/dataCache.ts) : un seul téléchargement de la bibliothèque par session,
  // refait après 5 minutes ou dès qu'un contenu / un signalement change.
  const res = useCachedAsync(`${LIBRARY}${profile?.id ?? "anon"}:${profile?.role ?? ""}:${all ? "all" : "own"}${hess ? ":hess" : ""}`, async () => {
    // Contenu brut (avant le tri par année) gardé 30 minutes dans le navigateur, par compte (src/lib/persist.ts).
    // Liste légère pour les pages d'étudiant (sans propositions ni corrigés, voir listQuestions) ; les pages d'admin la veulent complète.
    const rawKey = `raw:${all ? "full" : "light"}:${profile?.id ?? "anon"}:${profile?.role ?? ""}`;
    const loadRaw = async () => {
      const hit = await getPersisted<{ questions: Question[]; tags: Tag[]; banks: Bank[]; cases: CaseFile[] }>(rawKey);
      if (hit) return hit;
      const [questions, tags, banks, cases] = await Promise.all([listQuestions({}, { light: !all }), listTags(), listBanks(), listCases()]);
      const raw = { questions, tags, banks, cases };
      void setPersisted(rawKey, raw);
      return raw;
    };
    const [{ questions, tags, banks, cases }, level, reported] = await Promise.all(
      [loadRaw(), all ? editorLevels(profile) : myLevel(profile),
        all || !profile ? new Set<string>() : myOpenReports(profile.id)] as const);
    const lib = withoutReported(scopeLibrary({ questions, tags, banks, cases }, level), reported);
    return hess ? { ...lib, questions: hessQuestions(lib.questions, lib.tags), cases: [] } : lib;
  });
  const lib = useMemo<Library | null>(() => res.data && {
    ...res.data,
    tagById: new Map(res.data.tags.map((t) => [t.id, t])),
    caseById: new Map(res.data.cases.map((c) => [c.id, c])),
  }, [res.data]);
  return { ...res, lib };
}

export interface Progress {
  cards: Card[];
  attempts: Attempt[];
  lastByQuestion: Map<string, Attempt>;
}

export function useProgress() {
  const { profile } = useAuth();
  // Idem : cartes et historique chargés une fois, puis réutilisés ; toute réponse enregistrée ou changement d'ancrage
  // (api/progress.ts) les invalide, et reload() force un rechargement.
  const res = useCachedAsync(progressKey(profile?.id), fetchProgress);
  const progress = useMemo<Progress | null>(() => {
    if (!res.data) return null;
    const lastByQuestion = new Map<string, Attempt>();
    res.data.attempts.forEach((a) => lastByQuestion.set(a.question_id, a));
    return { ...res.data, lastByQuestion };
  }, [res.data]);
  return { ...res, progress };
}
