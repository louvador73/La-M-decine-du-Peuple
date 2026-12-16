// Histologie de l'appareil digestif (P2, SEPI 1 de dig) : les 134 figures des 4 cours d'histologie du Drive d'Amine
// (œsophage et estomac, intestin grêle et côlon, foie, glandes annexes), légendes reprises des cours.
// Images servies par le site depuis public/histo-dig/<id>.jpg ; données dans src/data/histoDig.json
// (générées par seed/histo-dig/ : figs.py → build.py → points.py).
// `org` : organe d'une coupe utilisable au quiz « Quelle coupe ? » ; `points` : repères du quiz « Élément pointé »
// (x, y en % de l'image ; `masks` = rectangles en % qui cachent les légendes d'origine jusqu'à la réponse).
// `labels` : rectangles en % posés sur chaque légende de l'image (caches de l'atlas, façon Anki Image Occlusion).
// Les images sont recadrées sans le texte de légende du cours (titres, « Figure N — … ») : seules restent la coupe et les noms des structures.
import data from "../data/histoDig.json";
import { shuffle } from "./shuffle";

export type DigChapter = "oeso_estomac" | "grele_colon" | "foie" | "glandes";
export interface DigFigure { id: string; ch: DigChapter; n: number; t: string; cap: string; w: number; h: number; org?: string; labels?: number[][]; organ: DigOrgan }
export interface DigPoint { x: number; y: number; a: string }
export interface DigPointImage { id: string; title: string; w: number; h: number; masks: number[][]; pts: DigPoint[] }

export const DIG_CHAPTERS: [DigChapter, string][] = [
  ["oeso_estomac", "Œsophage et estomac"], ["grele_colon", "Grêle et côlon"], ["foie", "Foie"], ["glandes", "Glandes annexes"],
];
export const DIG_CHAPTER_NAME = Object.fromEntries(DIG_CHAPTERS) as Record<DigChapter, string>;
export const DIG_SOURCE = "Cours d'histologie du SEPI 1 d'appareil digestif (Drive d'Amine)";

// Organes (16/12, demande de Lounis : « différencie chaque organe, œsophage, estomac séparément ») : chaque figure est
// rangée dans un organe d'après sa place dans le cours (numéro de figure dans l'identifiant « <cours>-<page>-<n> »).
export type DigOrgan = "oesophage" | "estomac" | "grele" | "colon" | "foie" | "salivaires" | "vesicule" | "pancreas";
export const DIG_ORGAN_LIST: [DigOrgan, string][] = [
  ["oesophage", "Œsophage"], ["estomac", "Estomac"], ["grele", "Intestin grêle"], ["colon", "Côlon, rectum et anus"],
  ["foie", "Foie"], ["salivaires", "Glandes salivaires"], ["vesicule", "Vésicule biliaire"], ["pancreas", "Pancréas"],
];
export const DIG_ORGAN_NAME = Object.fromEntries(DIG_ORGAN_LIST) as Record<DigOrgan, string>;

/** Organe d'une figure : œsophage jusqu'à la ligne Z (figure 18), grêle jusqu'à la paroi musculaire (20), salivaires jusqu'à 10,
 *  vésicule de 11 à 15, puis pancréas. */
export function organOf(f: { id: string; ch: DigChapter }): DigOrgan {
  const n = Number(f.id.split("-")[2]);
  switch (f.ch) {
    case "oeso_estomac": return n <= 18 ? "oesophage" : "estomac";
    case "grele_colon": return n <= 20 ? "grele" : "colon";
    case "foie": return "foie";
    case "glandes": return n <= 10 ? "salivaires" : n <= 15 ? "vesicule" : "pancreas";
  }
}

export const DIG_FIGURES = (data.figs as Omit<DigFigure, "organ">[]).map((f) => ({ ...f, organ: organOf(f) })) as DigFigure[];
export const DIG_POINTS = data.points as DigPointImage[];
export const digUrl = (id: string) => `/histo-dig/${id}.jpg`;
export const digLabel = (f: DigFigure) => `${DIG_CHAPTER_NAME[f.ch]} · Figure ${f.n}`;
export const isCoupe = (f: DigFigure) => f.t === "MO";

const BY_ID = new Map(DIG_FIGURES.map((f) => [f.id, f]));
/** Figure d'origine d'une image à repères (une image recadrée a un suffixe : « …-B »). */
export const figureOf = (id: string) => BY_ID.get(id) ?? DIG_FIGURES.find((f) => id.startsWith(f.id + "-"))!;

export const QUIZ_FIGURES = DIG_FIGURES.filter((f) => f.org);
export const DIG_ORGANS = [...new Set(QUIZ_FIGURES.map((f) => f.org!))];
export interface PointItem { img: DigPointImage; pt: DigPoint; k: number; ch: DigChapter; organ: DigOrgan }
export const POINT_ITEMS: PointItem[] = DIG_POINTS.flatMap((img) => img.pts.map((pt, k) => ({ img, pt, k, ch: figureOf(img.id).ch, organ: figureOf(img.id).organ })));

/** Filtre par organes : liste vide = tous. */
export const inOrgans = (organs: DigOrgan[], o: DigOrgan) => organs.length === 0 || organs.includes(o);

const chapterOfOrgan = (o: string) => QUIZ_FIGURES.find((f) => f.org === o)!.ch;

/** Quatre organes : le bon, deux du même cours si possible, le reste d'un autre cours. */
export function organChoices(f: DigFigure): string[] {
  const same = shuffle(DIG_ORGANS.filter((o) => o !== f.org && chapterOfOrgan(o) === f.ch)).slice(0, 2);
  const other = shuffle(DIG_ORGANS.filter((o) => o !== f.org && !same.includes(o))).slice(0, 3 - same.length);
  return shuffle([f.org!, ...same, ...other]);
}

/** Quatre structures : la bonne, deux autres repères de la même image, le reste du même cours. */
export function pointChoices(it: PointItem): string[] {
  const sib = shuffle([...new Set(it.img.pts.map((p) => p.a).filter((a) => a !== it.pt.a))]).slice(0, 2);
  const pool = [...new Set(POINT_ITEMS.filter((x) => x.ch === it.ch && x.pt.a !== it.pt.a && !sib.includes(x.pt.a)).map((x) => x.pt.a))];
  return shuffle([it.pt.a, ...sib, ...shuffle(pool).slice(0, 3 - sib.length)]);
}
