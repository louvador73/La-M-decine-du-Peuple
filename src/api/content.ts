// Lecture et écriture du contenu : QCM, tags, banques.
import { must, supabase } from "../lib/supabase";
import { invalidate, LIBRARY, peek, put } from "../lib/dataCache";
import type { TagRef } from "../lib/importFormat";
import type { Bank, CaseFile, CaseRank, Question, QuestionOption, QuestionType, Tag } from "../types";

const CHUNK = 100;

export interface QuestionFilter {
  bankId?: string | null;
  tagIds?: string[];
  type?: QuestionType | null;
  search?: string;
}

// Liste légère de la bibliothèque (04/12, des inscrits trouvaient le premier chargement long) : sans les propositions,
// le corrigé, les réponses acceptées ni l'image, soit ~1,2 Mo au lieu de ~4,9 Mo. Le contenu complet d'une question
// est chargé juste avant d'en afficher ou d'en corriger une (`fullQuestions`), l'énoncé reste dans la liste.
const LIGHT_COLUMNS = "id, bank_id, type, stem, source, position, case_id, case_step, tag_ids, created_at, updated_at";
const lighten = (r: Question): Question => ({ ...r, options: [], accepted_answers: [], explanation: null, image_url: null, light: true });

export async function listQuestions(f: QuestionFilter = {}, opts: { light?: boolean } = {}): Promise<Question[]> {
  const all: Question[] = [];
  const page = 1000;
  for (let from = 0; ; from += page) {
    let q = supabase.from("questions_with_tags").select(opts.light ? LIGHT_COLUMNS : "*")
      .order("source", { nullsFirst: false }).order("position", { nullsFirst: false }).order("created_at")
      .range(from, from + page - 1);
    if (f.bankId) q = q.eq("bank_id", f.bankId);
    if (f.tagIds?.length) q = q.overlaps("tag_ids", f.tagIds);
    if (f.type) q = q.eq("type", f.type);
    if (f.search?.trim()) q = q.ilike("stem", `%${f.search.trim()}%`);
    const rows = must(await q) as unknown as Question[];
    all.push(...(opts.light ? rows.map(lighten) : rows));
    if (rows.length < page) break;
  }
  return all;
}

export async function getQuestionsByIds(ids: string[]): Promise<Question[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += CHUNK) chunks.push(ids.slice(i, i + CHUNK));
  const pages = await Promise.all(chunks.map(async (c) => must(await supabase.from("questions_with_tags").select("*").in("id", c)) as Question[]));
  const out = pages.flat();
  const byId = new Map(out.map((q) => [q.id, q]));
  return ids.map((id) => byId.get(id)).filter(Boolean) as Question[];
}

const FULL = `${LIBRARY}full:`;

/** Les questions de la liste avec leur contenu complet, dans le même ordre (celles de la liste qui l'ont déjà passent telles quelles ;
 *  une question supprimée entre-temps disparaît). Gardé en mémoire avec la bibliothèque, vidé avec elle. */
export function fullFromCache(qs: Question[]): Question[] | null {
  const out: Question[] = [];
  for (const q of qs) {
    if (!q.light) { out.push(q); continue; }
    const hit = peek<Question>(FULL + q.id);
    if (!hit) return null;
    out.push(hit);
  }
  return out;
}

export async function fullQuestions(qs: Question[]): Promise<Question[]> {
  const cached = fullFromCache(qs);
  if (cached) return cached;
  const missing = qs.filter((q) => q.light && !peek(FULL + q.id)).map((q) => q.id);
  for (const q of await getQuestionsByIds(missing)) put(FULL + q.id, q);
  const byId = new Map<string, Question>();
  for (const q of qs) { const f = q.light ? peek<Question>(FULL + q.id) : q; if (f) byId.set(q.id, f); }
  return qs.map((q) => byId.get(q.id)).filter((q): q is Question => !!q);
}

export async function getQuestion(id: string): Promise<Question | null> {
  const rows = must(await supabase.from("questions_with_tags").select("*").eq("id", id));
  return (rows[0] as Question) ?? null;
}

export interface QuestionInput {
  bank_id: string | null;
  type: QuestionType;
  stem: string;
  image_url: string | null;
  options: QuestionOption[];
  accepted_answers: string[];
  explanation: string | null;
  source: string | null;
  position: number | null;
}

export async function saveQuestion(id: string | null, input: QuestionInput, tagIds: string[]): Promise<string> {
  const row: { id: string } = id
    ? must(await supabase.from("questions").update(input).eq("id", id).select("id").single())
    : must(await supabase.from("questions").insert(input).select("id").single());
  invalidate(LIBRARY);
  await setQuestionTags(row.id, tagIds);
  return row.id;
}

export async function setQuestionTags(questionId: string, tagIds: string[]) {
  try {
    must(await supabase.from("question_tags").delete().eq("question_id", questionId));
    if (tagIds.length) {
      must(await supabase.from("question_tags").insert(tagIds.map((tag_id) => ({ question_id: questionId, tag_id }))));
    }
  } finally { invalidate(LIBRARY); }
}

// Ajoute et retire des tags sur plusieurs QCM d'un coup. Les tags actuels de chaque QCM (tag_ids)
// servent à n'insérer que les liens manquants.
export async function bulkSetTags(
  questions: { id: string; tag_ids: string[] }[], add: string[], remove: string[],
) {
  const rows = questions.flatMap((q) => add.filter((t) => !q.tag_ids.includes(t)).map((tag_id) => ({ question_id: q.id, tag_id })));
  try {
    for (let i = 0; i < rows.length; i += CHUNK * 5) {
      must(await supabase.from("question_tags").insert(rows.slice(i, i + CHUNK * 5)));
    }
    if (remove.length) {
      const ids = questions.map((q) => q.id);
      for (let i = 0; i < ids.length; i += CHUNK) {
        must(await supabase.from("question_tags").delete().in("question_id", ids.slice(i, i + CHUNK)).in("tag_id", remove));
      }
    }
  } finally { invalidate(LIBRARY); }
}

export async function deleteQuestions(ids: string[]) {
  try {
    for (let i = 0; i < ids.length; i += CHUNK) {
      must(await supabase.from("questions").delete().in("id", ids.slice(i, i + CHUNK)));
    }
  } finally { invalidate(LIBRARY); }
}

// ---------- Tags ----------

export async function listTags(): Promise<Tag[]> {
  return must(await supabase.from("tags").select("id, name, category, color, level, exam_at").order("category").order("name")) as Tag[];
}

export async function tagUsage(): Promise<Map<string, number>> {
  const rows = must(await supabase.from("question_tags").select("tag_id")) as { tag_id: string }[];
  const m = new Map<string, number>();
  rows.forEach((r) => m.set(r.tag_id, (m.get(r.tag_id) ?? 0) + 1));
  return m;
}

export async function saveTag(id: string | null, t: Omit<Tag, "id">): Promise<Tag> {
  const q = id ? supabase.from("tags").update(t).eq("id", id) : supabase.from("tags").insert(t);
  const saved = must(await q.select("id, name, category, color").single()) as Tag;
  invalidate(LIBRARY);
  return saved;
}

export async function deleteTag(id: string) {
  must(await supabase.from("tags").delete().eq("id", id));
  invalidate(LIBRARY);
}

// Retrouve les tags par catégorie + nom, et crée ceux qui n'existent pas.
export async function ensureTags(refs: TagRef[], existing: Tag[]): Promise<Tag[]> {
  const key = (t: { category: string; name: string }) => `${t.category.toLowerCase()}|${t.name.toLowerCase()}`;
  const known = new Map(existing.map((t) => [key(t), t]));
  const missing = refs.filter((r, i) => !known.has(key(r)) && refs.findIndex((x) => key(x) === key(r)) === i);
  if (missing.length) {
    const created = must(await supabase.from("tags")
      .insert(missing.map((r) => ({ name: r.name, category: r.category })))
      .select("id, name, category, color")) as Tag[];
    created.forEach((t) => known.set(key(t), t));
    invalidate(LIBRARY);
  }
  return refs.map((r) => known.get(key(r))!).filter(Boolean);
}

// ---------- Banques ----------

export async function listBanks(): Promise<Bank[]> {
  return must(await supabase.from("banks").select("id, name, description").order("name")) as Bank[];
}

export async function bankUsage(): Promise<Map<string, number>> {
  const rows = must(await supabase.from("questions").select("bank_id")) as { bank_id: string | null }[];
  const m = new Map<string, number>();
  rows.forEach((r) => r.bank_id && m.set(r.bank_id, (m.get(r.bank_id) ?? 0) + 1));
  return m;
}

export async function saveBank(id: string | null, b: Omit<Bank, "id">): Promise<Bank> {
  const q = id ? supabase.from("banks").update(b).eq("id", id) : supabase.from("banks").insert(b);
  const saved = must(await q.select("id, name, description").single()) as Bank;
  invalidate(LIBRARY);
  return saved;
}

export async function deleteBank(id: string) {
  must(await supabase.from("banks").delete().eq("id", id));
  invalidate(LIBRARY);
}

export async function ensureBank(name: string, banks: Bank[]): Promise<Bank> {
  const found = banks.find((b) => b.name.toLowerCase() === name.toLowerCase());
  return found ?? saveBank(null, { name, description: null });
}

// ---------- Dossiers progressifs ----------

export async function listCases(): Promise<CaseFile[]> {
  return must(await supabase.from("case_files").select("id, bank_id, title, intro, image_url, source, article_path, available_from, available_until, time_limit_min, no_ancrage, parts")
    .order("created_at")) as CaseFile[];
}

// Classement d'une épreuve : première tentative de chaque joueur, départage au temps.
export async function caseRanking(caseId: string): Promise<CaseRank[]> {
  return (must(await supabase.rpc("case_ranking", { p_case: caseId })) ?? []) as CaseRank[];
}

export async function saveCase(id: string, c: Pick<CaseFile, "title" | "intro" | "no_ancrage">) {
  must(await supabase.from("case_files").update(c).eq("id", id));
  invalidate(LIBRARY);
}

// Supprime aussi les questions du dossier.
export async function deleteCase(id: string) {
  must(await supabase.from("case_files").delete().eq("id", id));
  invalidate(LIBRARY);
}

// Questions d'un dossier, dans l'ordre où elles se débloquent.
export function caseQuestions(questions: Question[], caseId: string): Question[] {
  return questions.filter((q) => q.case_id === caseId).sort((a, b) => (a.case_step ?? 0) - (b.case_step ?? 0));
}

// ---------- Images ----------

export async function uploadImage(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${crypto.randomUUID()}.${ext}`;
  must(await supabase.storage.from("qcm-images").upload(path, file, { contentType: file.type || undefined }));
  return supabase.storage.from("qcm-images").getPublicUrl(path).data.publicUrl;
}
