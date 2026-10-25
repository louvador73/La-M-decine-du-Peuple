// Import d'un fichier de QCM directement dans Supabase, sans passer par le site.
// Sert à Claude Code (ou à un admin) pour alimenter la banque depuis le terminal.
//
//   SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \
//     npx vite-node scripts/import.ts seed/sqi-2024.json --images seed/images
//
// La clé service_role donne tous les droits : ne jamais la mettre dans le site ni dans Git.
import { readFileSync, existsSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { parseImport, tagLabel } from "../src/lib/importFormat";

const [file, ...rest] = process.argv.slice(2);
const imagesFlag = rest.indexOf("--images");
const imagesDir = imagesFlag >= 0 ? rest[imagesFlag + 1] ?? null : null;
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!file || !url || !key) {
  console.error("Usage : SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npx vite-node scripts/import.ts fichier.json [--images dossier]");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

async function main() {
  const parsed = parseImport(readFileSync(file, "utf8"));
  parsed.errors.forEach((e) => console.warn(`⚠ ${e}`));
  if (!parsed.questions.length) throw new Error("Aucun QCM valide dans le fichier.");

  let bankId: string | null = null;
  if (parsed.bank) {
    const found = must(await db.from("banks").select("id").eq("name", parsed.bank)) as { id: string }[];
    bankId = found[0]?.id ?? (must(await db.from("banks").insert({ name: parsed.bank }).select("id").single()) as { id: string }).id;
  }

  const tags = must(await db.from("tags").select("id, name, category")) as { id: string; name: string; category: string }[];
  const tagKey = (t: { category: string; name: string }) => `${t.category}|${t.name}`.toLowerCase();
  const tagIds = new Map(tags.map((t) => [tagKey(t), t.id]));
  for (const ref of parsed.questions.flatMap((q) => q.tags)) {
    if (tagIds.has(tagKey(ref))) continue;
    const t = must(await db.from("tags").insert({ name: ref.name, category: ref.category }).select("id").single()) as { id: string };
    tagIds.set(tagKey(ref), t.id);
    console.log(`+ tag ${tagLabel(ref)}`);
  }

  let n = 0;
  for (const q of parsed.questions) {
    let image_url: string | null = null;
    if (q.image && /^https?:\/\//.test(q.image)) image_url = q.image;
    else if (q.image && imagesDir && existsSync(join(imagesDir, basename(q.image)))) {
      const path = `${randomUUID()}${extname(q.image).toLowerCase()}`;
      must(await db.storage.from("qcm-images").upload(path, readFileSync(join(imagesDir, basename(q.image))), {
        contentType: /\.png$/i.test(q.image) ? "image/png" : "image/jpeg",
      }));
      image_url = db.storage.from("qcm-images").getPublicUrl(path).data.publicUrl;
    } else if (q.image) console.warn(`⚠ image introuvable : ${q.image}`);

    const row = must(await db.from("questions").insert({
      bank_id: bankId, type: q.type, stem: q.stem, image_url, options: q.options,
      accepted_answers: q.accepted_answers, explanation: q.explanation, source: q.source, position: q.position,
    }).select("id").single()) as { id: string };
    const links = [...new Set(q.tags.map((t) => tagIds.get(tagKey(t))!))].map((tag_id) => ({ question_id: row.id, tag_id }));
    if (links.length) must(await db.from("question_tags").insert(links));
    n++;
  }
  console.log(`✓ ${n} QCM importés${parsed.bank ? ` dans « ${parsed.bank} »` : ""}`);
}

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(1);
});
