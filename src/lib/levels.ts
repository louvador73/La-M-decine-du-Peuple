// Espaces par année d'études (D1, P2…) : chaque UE et chaque promo portent une année.
import type { Bank, CaseFile, Question, Tag } from "../types";

export interface RawLibrary {
  questions: Question[];
  tags: Tag[];
  banks: Bank[];
  cases: CaseFile[];
}

export const DEFAULT_LEVEL = "D1";

// Années d'une UE : une UE peut être partagée entre plusieurs années, écrites « D1,P2 » dans `tags.level`
// (08/12, demande de Lounis : l'UE « Épidémio » pour les D1 et les P2).
export function ueLevels(ueLevel: string | null | undefined): string[] {
  return (ueLevel ?? "").split(",").map((l) => l.trim()).filter(Boolean);
}

// Vrai si une UE de cette année n'est pas ouverte au joueur (levels = ses années ; null = tout voir).
export function isHiddenLevel(ueLevel: string | null | undefined, levels: string | string[] | null): boolean {
  if (!levels || !ueLevel) return false;
  const mine = Array.isArray(levels) ? levels : [levels];
  return !ueLevels(ueLevel).some((l) => mine.includes(l));
}

// Garde le contenu de l'année de l'étudiant : un QCM rattaché à une UE d'une autre année est masqué,
// ainsi que les tags de ces UE et les dossiers progressifs devenus vides. Plusieurs années possibles
// (année de la promo + `profiles.extra_levels`, accordées au cas par cas).
export function scopeLibrary(raw: RawLibrary, level: string | string[] | null): RawLibrary & { hiddenUeNames: Set<string> } {
  if (!level) return { ...raw, hiddenUeNames: new Set() };
  const hidden = raw.tags.filter((t) => t.category === "UE" && isHiddenLevel(t.level, level));
  if (!hidden.length) return { ...raw, hiddenUeNames: new Set() };
  const hiddenIds = new Set(hidden.map((t) => t.id));
  const questions = raw.questions.filter((q) => !q.tag_ids.some((t) => hiddenIds.has(t)));
  const caseIds = new Set(questions.map((q) => q.case_id).filter(Boolean));
  return {
    ...raw,
    questions,
    tags: raw.tags.filter((t) => !hiddenIds.has(t.id)),
    cases: raw.cases.filter((c) => caseIds.has(c.id)),
    hiddenUeNames: new Set(hidden.map((t) => t.name)),
  };
}

// QCM que le joueur a signalés et qui ne sont pas encore traités : retirés de ses sessions et de son ancrage
// le temps que les rédacteurs les corrigent (ils reviennent dès que le signalement est clos). Un QCM d'un dossier
// progressif retire tout le dossier, qui n'aurait plus de sens avec une étape en moins.
export function withoutReported<T extends RawLibrary>(raw: T, reported: Set<string>): T {
  if (!reported.size) return raw;
  const hiddenCases = new Set(raw.questions.filter((q) => reported.has(q.id) && q.case_id).map((q) => q.case_id));
  return {
    ...raw,
    questions: raw.questions.filter((q) => !reported.has(q.id) && !(q.case_id && hiddenCases.has(q.case_id))),
    cases: raw.cases.filter((c) => !hiddenCases.has(c.id)),
  };
}
