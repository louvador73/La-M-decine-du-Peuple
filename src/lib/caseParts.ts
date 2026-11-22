import type { CaseFile, CasePart } from "../types";

// Partie d'une épreuve à laquelle appartient une étape (la dernière partie qui commence avant ou à cette étape).
export function partFor(file: Pick<CaseFile, "parts">, step?: number | null): { part: CasePart; index: number; count: number } | null {
  const parts = [...(file.parts ?? [])].sort((a, b) => a.from - b.from);
  if (!parts.length || !step) return null;
  let index = -1;
  parts.forEach((p, i) => { if (p.from <= step) index = i; });
  return index < 0 ? null : { part: parts[index], index, count: parts.length };
}
