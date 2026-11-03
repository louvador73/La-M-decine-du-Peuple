// Fiches de cours : PDF dans l'espace de stockage privé « fiches », décrits par la table course_sheets.
import { must, supabase } from "../lib/supabase";
import type { CourseSheet } from "../types";

const BUCKET = "fiches";

export async function listSheets(): Promise<CourseSheet[]> {
  return must(await supabase.from("course_sheets").select("*")
    .order("subject").order("chapter", { nullsFirst: true }).order("title")) as CourseSheet[];
}

export async function getSheet(id: string): Promise<CourseSheet | null> {
  const rows = must(await supabase.from("course_sheets").select("*").eq("id", id)) as CourseSheet[];
  return rows[0] ?? null;
}

export interface SheetInput {
  subject: string;
  chapter: string | null;
  title: string;
}

export async function uploadSheet(file: File, input: SheetInput): Promise<void> {
  const path = `${crypto.randomUUID()}.pdf`;
  must(await supabase.storage.from(BUCKET).upload(path, file, { contentType: "application/pdf" }));
  const { error } = await supabase.from("course_sheets").insert({ ...input, file_path: path, file_size: file.size });
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw new Error(error.message);
  }
}

export async function updateSheet(id: string, input: SheetInput) {
  must(await supabase.from("course_sheets").update(input).eq("id", id));
}

export async function deleteSheet(sheet: CourseSheet) {
  must(await supabase.from("course_sheets").delete().eq("id", sheet.id));
  await supabase.storage.from(BUCKET).remove([sheet.file_path]);
}

// Lien temporaire (1 h) vers le PDF.
export async function sheetUrl(sheet: CourseSheet): Promise<string> {
  return privateFileUrl(sheet.file_path);
}

// Lien temporaire (1 h) vers un PDF du bucket privé (fiche, article de TD).
export async function privateFileUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error || !data) throw new Error(error?.message ?? "Lien indisponible");
  return data.signedUrl;
}

// Matière → chapitre → fiches. Tri « naturel » des chapitres : SEPI 2 avant SEPI 10.
export function groupSheets(sheets: CourseSheet[]) {
  const natural = (a: string | null, b: string | null) => (a ?? "").localeCompare(b ?? "", "fr", { numeric: true });
  const sorted = [...sheets].sort((a, b) =>
    natural(a.subject, b.subject) || natural(a.chapter, b.chapter) || natural(a.title, b.title));
  const subjects = new Map<string, Map<string, CourseSheet[]>>();
  for (const s of sorted) {
    const chapters = subjects.get(s.subject) ?? new Map<string, CourseSheet[]>();
    subjects.set(s.subject, chapters);
    const key = s.chapter ?? "";
    chapters.set(key, [...(chapters.get(key) ?? []), s]);
  }
  return subjects;
}
