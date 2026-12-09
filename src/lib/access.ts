// Adhésion libre et « Mode Hess » (28/11, demande de Lounis ; migration 20261128000000_memberships.sql).
// Accès complet : admins et rédacteurs, donateurs (cadre Soutien, à vie), promos en version bêta gratuite (toutes sauf les D1, 09/12),
// adhérents (5 à 15 €, jusqu'à la fin des partiels de février, enregistrés à la main par un admin).
// Les autres passent en Mode Hess à partir du lundi 30/11, 0 h (heure de Paris) : 5 QCM d'annales par jour et la
// 1re fiche du premier SEPI de chaque matière ; pas de classement, outils, duels, dossiers, ancrage, flashcards,
// boutique ni parcours. Le contrôle est fait dans le navigateur.
import { useMemo } from "react";
import { supabase } from "./supabase";
import { useCachedAsync } from "./useAsync";
import { useAuth } from "../auth/AuthProvider";
import type { Attempt, CourseSheet, Question, Tag } from "../types";

export const HESS_START = Date.parse("2026-11-30T00:00:00+01:00");
export const HESS_DAILY = 5;
export const ACCESS = "access:";

export type Exempt = "staff" | "soutien" | "p2" | "k3" | "beta" | "adherent" | null;

/** Promos en version bêta gratuite (09/12) : toutes sauf les D1 de médecine (P2, K3, pharma…). */
export const isBeta = (e: Exempt | undefined) => e === "p2" || e === "k3" || e === "beta";
export interface AccessInfo { exempt: Exempt; member_until: string | null; hess_from?: string }

export async function fetchAccess(): Promise<AccessInfo> {
  const { data, error } = await supabase.rpc("my_access");
  if (error) throw error;
  return (data ?? { exempt: null, member_until: null }) as AccessInfo;
}

/** hess : le joueur est en Mode Hess maintenant ; member : accès complet. Pendant le chargement, rien n'est bloqué. */
export function useAccess() {
  const { profile } = useAuth();
  const res = useCachedAsync(`${ACCESS}${profile?.id ?? "anon"}`, fetchAccess);
  const info = res.data;
  const member = !info || info.exempt !== null;
  const from = info?.hess_from ? Date.parse(info.hess_from) : HESS_START;
  return { info, loaded: !!info, member, started: Date.now() >= from, hess: !member && Date.now() >= from, notMember: !!info && info.exempt === null };
}

/** QCM visibles en Mode Hess : QCM isolés d'annales (tag de catégorie « Annales »). */
export function hessQuestions(questions: Question[], tags: Tag[]): Question[] {
  const annales = new Set(tags.filter((t) => t.category === "Annales").map((t) => t.id));
  return questions.filter((q) => !q.case_id && q.tag_ids.some((t) => annales.has(t)));
}

const parisDay = (d: Date) => d.toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" });

/** QCM répondus aujourd'hui (heure de Paris). */
export function answeredToday(attempts: Attempt[], now = new Date()): number {
  const today = parisDay(now);
  return attempts.filter((a) => parisDay(new Date(a.created_at)) === today).length;
}

/** Fiches ouvertes en Mode Hess : la première fiche (par titre) du SEPI le plus petit de chaque matière ;
 * sans dossier « SEPI n », la première fiche du premier dossier. */
export function hessSheetIds(sheets: CourseSheet[]): Set<string> {
  const bySubject = new Map<string, CourseSheet[]>();
  for (const s of sheets) bySubject.set(s.subject, [...(bySubject.get(s.subject) ?? []), s]);
  const ids = new Set<string>();
  const sepi = (c: string | null) => { const m = /^SEPI (\d+)$/.exec(c ?? ""); return m ? Number(m[1]) : Infinity; };
  for (const list of bySubject.values()) {
    const sorted = [...list].sort((a, b) => sepi(a.chapter) - sepi(b.chapter)
      || (a.chapter ?? "").localeCompare(b.chapter ?? "", "fr") || a.title.localeCompare(b.title, "fr", { numeric: true }));
    if (sorted[0]) ids.add(sorted[0].id);
  }
  return ids;
}

export function useHessSheets(sheets: CourseSheet[] | null) {
  return useMemo(() => (sheets ? hessSheetIds(sheets) : new Set<string>()), [sheets]);
}
