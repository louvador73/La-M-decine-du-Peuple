import { useMemo } from "react";
import { useAuth } from "../auth/AuthProvider";
import { listBanks, listCases, listQuestions, listTags } from "../api/content";
import { getMySettings, listPromos } from "../api/leaderboard";
import { listAttempts, listCards } from "../api/progress";
import type { Attempt, Bank, Card, CaseFile, Profile, Question, Tag } from "../types";
import { myOpenReports } from "../api/reports";
import { DEFAULT_LEVEL, scopeLibrary, withoutReported } from "./levels";
import { useAsync } from "./useAsync";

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
// Étudiant sans promo : D1. Admin et rédacteurs : l'année de leur promo sur les pages d'étudiant
// (un admin de D1 ne voit pas la loco des P2 sur l'accueil), tout s'ils n'ont pas de promo ;
// les pages d'administration, elles, passent { all: true }.
export async function myLevel(profile: Profile | null): Promise<string | null> {
  if (!profile) return null;
  const { promo_id } = await getMySettings(profile.id);
  const promo = promo_id ? (await listPromos()).find((p) => p.id === promo_id) : undefined;
  if (profile.role !== "user") return promo?.level ?? null;
  return promo?.level ?? DEFAULT_LEVEL;
}

// Noms des UE d'une autre année que celle de l'étudiant (leurs fiches de cours sont masquées).
export async function hiddenUeNames(profile: Profile | null): Promise<Set<string>> {
  const [tags, level] = await Promise.all([listTags(), myLevel(profile)]);
  return new Set(tags.filter((t) => t.category === "UE" && level && t.level && t.level !== level).map((t) => t.name));
}

// Contenu de la banque (QCM, tags, banques, dossiers). Côté étudiant, limité à l'année de sa promo ;
// les QCM qu'il a signalés (non traités) sont mis de côté. Les pages d'administration passent { all: true } pour tout voir.
export function useLibrary({ all = false }: { all?: boolean } = {}) {
  const { profile } = useAuth();
  const res = useAsync(async () => {
    const [questions, tags, banks, cases, level, reported] = await Promise.all(
      [listQuestions(), listTags(), listBanks(), listCases(), all ? null : myLevel(profile),
        all || !profile ? new Set<string>() : myOpenReports(profile.id)] as const);
    return withoutReported(scopeLibrary({ questions, tags, banks, cases }, level), reported);
  }, [all, profile?.id, profile?.role]);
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
  const res = useAsync(async () => {
    const [cards, attempts] = await Promise.all([listCards(), listAttempts()]);
    return { cards, attempts };
  }, []);
  const progress = useMemo<Progress | null>(() => {
    if (!res.data) return null;
    const lastByQuestion = new Map<string, Attempt>();
    res.data.attempts.forEach((a) => lastByQuestion.set(a.question_id, a));
    return { ...res.data, lastByQuestion };
  }, [res.data]);
  return { ...res, progress };
}
