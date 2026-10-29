// Espaces par année d'études (D1, P2…) : chaque UE et chaque promo portent une année.
import type { Bank, CaseFile, Question, Tag } from "../types";

export interface RawLibrary {
  questions: Question[];
  tags: Tag[];
  banks: Bank[];
  cases: CaseFile[];
}

export const DEFAULT_LEVEL = "D1";

// Garde le contenu de l'année de l'étudiant : un QCM rattaché à une UE d'une autre année est masqué,
// ainsi que les tags de ces UE et les dossiers progressifs devenus vides.
export function scopeLibrary(raw: RawLibrary, level: string | null): RawLibrary & { hiddenUeNames: Set<string> } {
  if (!level) return { ...raw, hiddenUeNames: new Set() };
  const hidden = raw.tags.filter((t) => t.category === "UE" && t.level && t.level !== level);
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
