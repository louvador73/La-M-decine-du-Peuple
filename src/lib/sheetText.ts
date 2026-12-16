// Texte des fiches de cours, page par page, pour « Revoir dans le cours » (sheetMatch.ts).
// Extrait dans le navigateur avec pdf.js, puis gardé 30 jours dans IndexedDB (une fiche ne change pas de fichier).
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { privateFileUrl } from "../api/sheets";
import type { CourseSheet } from "../types";
import { getPersisted, setPersisted } from "./persist";
import type { PageText } from "./sheetMatch";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const TEXT_TTL = 30 * 24 * 3600_000;
const textKey = (s: CourseSheet) => `sheet-text:v1:${s.file_path}:${s.file_size ?? 0}`;

/** Le PDF d'une fiche (lien signé). Lève « réservée » si la fiche n'est pas accessible (Mode Hess). */
export async function loadSheetPdf(sheet: CourseSheet): Promise<pdfjs.PDFDocumentProxy> {
  let url: string;
  try {
    url = await privateFileUrl(sheet.file_path);
  } catch {
    throw new Error("reservee");
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status === 400 || res.status === 403 ? "reservee" : "Fiche introuvable");
  return pdfjs.getDocument({ data: new Uint8Array(await res.arrayBuffer()), ...PDF_OPTIONS }).promise;
}

/** Fichiers annexes de pdf.js servis par le site (vite.config.ts) : images JPEG 2000 / JBIG2, polices standard, CMaps. */
export const PDF_OPTIONS = {
  wasmUrl: "/pdfjs/wasm/",
  standardFontDataUrl: "/pdfjs/standard_fonts/",
  cMapUrl: "/pdfjs/cmaps/",
  cMapPacked: true,
};

export async function pdfPageTexts(doc: pdfjs.PDFDocumentProxy, sheetId: string): Promise<PageText[]> {
  const out: PageText[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    const text = content.items.map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : " ") : "")).join("");
    out.push({ sheetId, page: n, text });
  }
  return out;
}

/** Texte de chaque page de la fiche (depuis le cache si possible). `doc` évite un second téléchargement. */
export async function sheetPageTexts(sheet: CourseSheet, doc?: pdfjs.PDFDocumentProxy): Promise<PageText[]> {
  const cached = await getPersisted<PageText[]>(textKey(sheet), TEXT_TTL);
  if (cached) return cached;
  // Un PDF ouvert seulement pour lire son texte est refermé aussitôt : plusieurs diaporamas de 5 à 12 Mo gardés
  // en mémoire faisaient échouer l'affichage de la page ensuite (surtout sur téléphone).
  const own = doc ? null : await loadSheetPdf(sheet);
  try {
    const pages = await pdfPageTexts(doc ?? own!, sheet.id);
    await setPersisted(textKey(sheet), pages);
    return pages;
  } finally {
    own?.destroy().catch(() => undefined);
  }
}
