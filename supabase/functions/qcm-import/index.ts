// Import de QCM générés par l'IA (seed/qcm-ia), envoyés depuis une session Claude sans clé.
// Protégé par le même jeton que social-upload (seule son empreinte SHA-256 est ici).
// Corps : { ue, matiere, sepi, chapitre, cases: [{ key, title, intro }], questions: [{ case_key, step, position,
//   type, stem, options, accepted_answers, explanation, difficulty? }] } → questions sans banque, source « <ue> · <chapitre> »,
// tags UE, Matière, SEPI, Chapitre et Source « Claude », plus « Difficulté » (Facile, Moyen, Difficile) si la question
// en a une. Refuse un chapitre qui a déjà des QCM (pas de doublon).
import { createClient } from "jsr:@supabase/supabase-js@2";

const TOKEN_SHA256 = "e33bddd1f00db2ba30bbbdbbaf4791d99c9e29bbe2644eef231615cdaffa0f54";

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Méthode non autorisée", { status: 405 });
  if ((await sha256(req.headers.get("x-upload-token") ?? "")) !== TOKEN_SHA256) return new Response("Interdit", { status: 403 });
  const p = await req.json();
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const source = `${p.ue} · ${p.chapitre}`;

  const { count } = await db.from("questions").select("id", { count: "exact", head: true }).eq("source", source);
  if (count) return json({ error: `déjà ${count} QCM pour « ${source} »` }, 409);

  const tagIds: string[] = [];
  for (const [category, name] of [["UE", p.ue], ["Matière", p.matiere], ["SEPI", p.sepi], ["Chapitre", p.chapitre], ["Source", "Claude"]]) {
    let { data } = await db.from("tags").select("id").eq("category", category).eq("name", name).maybeSingle();
    if (!data) {
      if (category === "UE") return json({ error: `UE inconnue : ${name}` }, 400);
      ({ data } = await db.from("tags").insert({ category, name }).select("id").single());
    }
    tagIds.push(data!.id);
  }

  // Tags de difficulté (Facile, Moyen, Difficile) utilisés par le chapitre.
  const levelIds = new Map<string, string>();
  for (const name of new Set(p.questions.map((q: Record<string, unknown>) => q.difficulty).filter(Boolean)) as Set<string>) {
    if (!["Facile", "Moyen", "Difficile"].includes(name)) return json({ error: `difficulté inconnue : ${name}` }, 400);
    let { data } = await db.from("tags").select("id").eq("category", "Difficulté").eq("name", name).maybeSingle();
    if (!data) ({ data } = await db.from("tags").insert({ category: "Difficulté", name }).select("id").single());
    levelIds.set(name, data!.id);
  }

  const caseIds = new Map<string, string>();
  for (const c of p.cases ?? []) {
    const { data, error } = await db.from("case_files").insert({ bank_id: null, title: c.title, intro: c.intro, source }).select("id").single();
    if (error) return json({ error: error.message }, 500);
    caseIds.set(c.key, data.id);
  }

  const rows = p.questions.map((q: Record<string, unknown>) => ({
    bank_id: null, type: q.type, stem: q.stem, options: q.options, accepted_answers: q.accepted_answers,
    explanation: q.explanation, source, position: q.position,
    case_id: q.case_key == null ? null : caseIds.get(String(q.case_key)), case_step: q.step ?? null,
  }));
  const { data: ins, error } = await db.from("questions").insert(rows).select("id, position");
  if (error) return json({ error: error.message }, 500);
  // Difficulté de chaque question, retrouvée par sa position (unique dans le chapitre).
  const levelAt = new Map<number, string>(p.questions.map((q: Record<string, unknown>) => [Number(q.position), String(q.difficulty ?? "")]));
  const links = ins!.flatMap((q) => {
    const level = levelIds.get(levelAt.get(q.position) ?? "");
    return [...tagIds, ...(level ? [level] : [])].map((tag_id) => ({ question_id: q.id, tag_id }));
  });
  const { error: e2 } = await db.from("question_tags").insert(links);
  if (e2) return json({ error: e2.message }, 500);
  return json({ source, questions: ins!.length, cases: caseIds.size });
});
