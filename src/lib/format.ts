import { daysFromToday } from "./srs";

export function whenLabel(t: number): string {
  const d = daysFromToday(t);
  if (d <= 0) return "aujourd'hui";
  if (d === 1) return "demain";
  if (d < 30) return `dans ${d} jours`;
  if (d < 60) return "dans 1 mois";
  return `dans ${Math.round(d / 30)} mois`;
}

// « QCM » est invariable.
export function plural(n: number, word: string): string {
  return `${n} ${word}${n > 1 && word !== "QCM" ? "s" : ""}`;
}

export function clock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function fmtScore(x: number): string {
  return (Math.round(x * 10) / 10).toLocaleString("fr-FR");
}

export const TYPE_LABEL = { single: "Réponse unique", multiple: "Réponses multiples", qroc: "QROC" } as const;
