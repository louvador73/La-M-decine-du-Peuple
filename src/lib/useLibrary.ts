import { useMemo } from "react";
import { listBanks, listCases, listQuestions, listTags } from "../api/content";
import { listAttempts, listCards } from "../api/progress";
import type { Attempt, Bank, Card, CaseFile, Question, Tag } from "../types";
import { useAsync } from "./useAsync";

export interface Library {
  questions: Question[];
  tags: Tag[];
  banks: Bank[];
  cases: CaseFile[];
  tagById: Map<string, Tag>;
  caseById: Map<string, CaseFile>;
}

// Contenu complet de la banque (QCM, tags, banques).
export function useLibrary() {
  const res = useAsync(async () => {
    const [questions, tags, banks, cases] = await Promise.all([listQuestions(), listTags(), listBanks(), listCases()]);
    return { questions, tags, banks, cases };
  }, []);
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
