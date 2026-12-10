// Outils → Imagerie (P2) : coupes de scanner, d'IRM et d'échographie où l'on pointe l'anomalie.
// Dig : cas clinique du SEPI 5 présentiel de dig, puis cours rédigé de radio-anatomie et sémiologie radiologique
// (Pr Bricault, Drive d'Amine) ; loco : SEPI 1 présentiel de loco (Pr Kastler), puis cours rédigé de sémiologie
// radiologique de l'os (Dr Reymond, Drive d'Amine).
// Données et images générées par seed/imagerie-p2/build.py (cases.py) : src/data/imagerieCases.json et public/imagerie/<id>.jpg = coupe sans les
// flèches du prof (quiz), <id>-r.jpg = coupe d'origine avec les flèches (réponse). Zones = ellipses [cx, cy, rx, ry]
// en fraction de la largeur / hauteur de l'image.
import data from "../data/imagerieCases.json";
import structData from "../data/imagerieStructures.json";

export type ImagerieUe = "dig" | "loco";
export interface ImagerieCase {
  id: string; ue: ImagerieUe; mod: string; theme: string; title: string; prompt: string; caption: string; source: string;
  w: number; h: number; targets: [number, number, number, number][];
}

export const IMAGERIE_CASES = data as ImagerieCase[];
export const IMAGERIE_UE: Record<ImagerieUe, string> = { dig: "Appareil digestif", loco: "Appareil locomoteur" };
// Quiz « Quelle structure observe-t-on ? » (SEPI 1 présentiel de loco) : images normales, repères = [x, y, réponse]
// en fraction de l'image ; choices = toutes les réponses proposées pour cette image.
export interface ImagerieStructure {
  id: string; ue: ImagerieUe; mod: string; theme: string; title: string; caption: string; source: string;
  choices: string[]; w: number; h: number; marks: [number, number, string][];
}
export const IMAGERIE_STRUCTURES = structData as ImagerieStructure[];
export interface StructureQuestion { s: ImagerieStructure; k: number }
// Une question par repère : le repère k de l'image s.
export const STRUCTURE_QUESTIONS: StructureQuestion[] = IMAGERIE_STRUCTURES.flatMap((s) => s.marks.map((_, k) => ({ s, k })));

export const imagerieQuizUrl = (c: { id: string }) => `/imagerie/${c.id}.jpg`;
export const imagerieAnswerUrl = (c: { id: string }) => `/imagerie/${c.id}-r.jpg`;

// Le point (x, y), en fraction de l'image, tombe-t-il dans une zone ? Une petite zone est élargie
// (rayon d'au moins 4 % de la largeur, plus 15 % de marge) pour pardonner un doigt imprécis.
export function hitTarget(c: Pick<ImagerieCase, "w" | "h" | "targets">, x: number, y: number): boolean {
  const tol = 0.04 * c.w;
  return c.targets.some(([cx, cy, rx, ry]) => {
    const Rx = Math.max(rx * c.w, tol) * 1.15;
    const Ry = Math.max(ry * c.h, tol) * 1.15;
    const dx = (x - cx) * c.w, dy = (y - cy) * c.h;
    return (dx * dx) / (Rx * Rx) + (dy * dy) / (Ry * Ry) <= 1;
  });
}
