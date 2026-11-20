// Lecture d'un paquet Anki (.apkg) dans le navigateur : un zip qui contient la base SQLite de la collection
// (collection.anki2 / .anki21, ou collection.anki21b compressée en zstd depuis Anki 2.1.50), la liste des
// médias (JSON, ou protobuf compressé en zstd dans le nouveau format) et les médias numérotés (0, 1, 2…).
// On en tire des cartes recto / verso en HTML :
// - note « Basique » : recto = 1er champ, verso = 2e champ (+ les autres champs non vides) ;
// - note « Texte à trous » ({{c1::…}}) : une carte par numéro de trou.
// Chaque carte garde son sous-paquet (« SEPI 1::01. Amœbose » → paquet « SEPI 1 », sous-paquet « 01. Amœbose »).
import { unzipSync } from "fflate";

export interface AnkiCard { front: string; back: string; deck?: string | null }
export interface AnkiDeck { title: string; cards: AnkiCard[]; media: Map<string, Uint8Array>; skipped: number }

const ZSTD_MAGIC = [0x28, 0xb5, 0x2f, 0xfd];
const isZstd = (b: Uint8Array) => b.length > 4 && ZSTD_MAGIC.every((x, i) => b[i] === x);

async function unzstd(b: Uint8Array): Promise<Uint8Array> {
  if (!isZstd(b)) return b;
  const { decompress } = await import("fzstd");
  return decompress(b);
}

// --- Texte à trous -------------------------------------------------------------------------------------

const CLOZE = /\{\{c(\d+)::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g;

export function clozeNumbers(text: string): number[] {
  const seen = new Set<number>();
  for (const m of text.matchAll(CLOZE)) seen.add(Number(m[1]));
  return [...seen].sort((a, b) => a - b);
}

// Recto : le trou n est masqué (« […] » ou l'indice), les autres trous sont affichés ; verso : le trou n surligné.
export function clozeSide(text: string, n: number, side: "front" | "back"): string {
  return text.replace(CLOZE, (_, num: string, answer: string, hint?: string) => {
    if (Number(num) !== n) return answer;
    return side === "front"
      ? `<span class="cloze">[${hint ? escapeHtml(hint) : "…"}]</span>`
      : `<span class="cloze">${answer}</span>`;
  });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

// Une note (champs séparés par \x1f dans Anki) → cartes.
export function noteToCards(fields: string[]): AnkiCard[] {
  const clean = fields.map((f) => f.replace(/\[sound:[^\]]*\]/g, "").trim());
  const clozeField = clean.findIndex((f) => /\{\{c\d+::/.test(f));
  if (clozeField >= 0) {
    const text = clean[clozeField];
    const extra = clean.filter((f, i) => i !== clozeField && f).join("<hr>");
    return clozeNumbers(text).map((n) => ({
      front: clozeSide(text, n, "front"),
      back: clozeSide(text, n, "back") + (extra ? `<hr>${extra}` : ""),
    }));
  }
  const [front, ...rest] = clean;
  if (!front) return [];
  return [{ front, back: rest.filter(Boolean).join("<hr>") }];
}

// --- Liste des médias du nouveau format (protobuf MediaEntries) -------------------------------------------

function readVarint(b: Uint8Array, pos: number): [number, number] {
  let x = 0, shift = 0;
  for (;;) {
    const byte = b[pos++];
    x += (byte & 0x7f) * 2 ** shift;
    if (byte < 0x80) return [x, pos];
    shift += 7;
  }
}

// message MediaEntries { repeated MediaEntry entries = 1; }
// message MediaEntry { string name = 1; uint32 size = 2; bytes sha1 = 3; optional uint32 legacy_zip_filename = 255; }
export function parseMediaEntries(b: Uint8Array): Map<string, string> {
  const out = new Map<string, string>(); // nom du fichier dans le zip → nom utilisé par les cartes
  let pos = 0, index = 0;
  const dec = new TextDecoder();
  while (pos < b.length) {
    let tag: number; [tag, pos] = readVarint(b, pos);
    if (tag >> 3 !== 1 || (tag & 7) !== 2) throw new Error("Liste des médias illisible");
    let len: number; [len, pos] = readVarint(b, pos);
    const end = pos + len;
    let name = "", zipName = String(index);
    while (pos < end) {
      let t: number; [t, pos] = readVarint(b, pos);
      const field = t >> 3, wire = t & 7;
      if (wire === 2) {
        let l: number; [l, pos] = readVarint(b, pos);
        if (field === 1) name = dec.decode(b.subarray(pos, pos + l));
        pos += l;
      } else if (wire === 0) {
        let v: number; [v, pos] = readVarint(b, pos);
        if (field === 255) zipName = String(v);
      } else throw new Error("Liste des médias illisible");
    }
    if (name) out.set(zipName, name);
    index++;
  }
  return out;
}

// --- Paquet complet ---------------------------------------------------------------------------------------

export async function readApkg(file: ArrayBuffer, wasmUrl: string): Promise<AnkiDeck> {
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(new Uint8Array(file)); } catch { throw new Error("Ce fichier n'est pas un paquet Anki (.apkg ou .colpkg)."); }
  const dbFile = files["collection.anki21b"] ?? files["collection.anki21"] ?? files["collection.anki2"];
  if (!dbFile) throw new Error("Ce fichier n'est pas un paquet Anki (.apkg ou .colpkg).");

  const initSqlJs = (await import("sql.js")).default;
  const SQL = await initSqlJs({ locateFile: () => wasmUrl } as unknown as Parameters<typeof initSqlJs>[0]);
  const db = new SQL.Database(await unzstd(dbFile));
  try {
    const rows = db.exec("select n.flds, (select c.did from cards c where c.nid = n.id limit 1) from notes n order by n.id");
    const notes = (rows[0]?.values ?? []) as [string, number | null][];
    // Ancien export lu par un Anki récent : la base ne contient qu'une note « mettez Anki à jour ».
    if (notes.length <= 1 && files["collection.anki21b"] === undefined && /update|mettre à jour|anki 2\.1\.50/i.test(notes[0]?.[0] ?? "")) {
      throw new Error("Ce paquet a été exporté dans un format trop récent : réexporte-le depuis Anki en cochant « Prise en charge des anciennes versions d'Anki ».");
    }
    const { title, sub } = deckInfo(db, notes);
    const cards: AnkiCard[] = [];
    let skipped = 0;
    for (const [flds, did] of notes) {
      const made = noteToCards(flds.split("\x1f"));
      if (!made.length) skipped++;
      const deck = did != null ? sub.get(Number(did)) ?? null : null;
      cards.push(...made.map((c) => ({ ...c, deck })));
    }

    // Médias : seulement les images citées par les cartes.
    const used = new Set<string>();
    for (const c of cards) {
      for (const m of `${c.front} ${c.back}`.matchAll(/<img[^>]*?\ssrc=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
        const src = m[1] ?? m[2] ?? m[3];
        try { used.add(decodeURIComponent(src)); } catch { used.add(src); }
      }
    }
    const media = new Map<string, Uint8Array>();
    const list = files["media"];
    if (list && used.size) {
      const raw = await unzstd(list);
      let names: Map<string, string>;
      try { names = new Map(Object.entries(JSON.parse(new TextDecoder().decode(raw)) as Record<string, string>)); }
      catch { names = parseMediaEntries(raw); }
      for (const [zipName, name] of names) {
        if (!used.has(name) || !files[zipName]) continue;
        media.set(name, await unzstd(files[zipName]));
      }
    }
    return { title, cards, media, skipped };
  } finally {
    db.close();
  }
}

type SqlDb = { exec: (sql: string) => { values: unknown[][] }[] };

const split = (n: string) => n.split(/::|\x1f/).map((x) => x.trim()).filter(Boolean);

// Nom du paquet et sous-paquet de chaque carte. Plusieurs sous-paquets (« SEPI 1::01. … », « SEPI 1::02. … ») :
// le paquet prend le nom de leur parent commun, chaque carte garde le reste du chemin (« 01. … »).
// Un seul paquet (« Parent::Enfant ») : son dernier nom, sans sous-paquet.
export function deckInfo(db: SqlDb, notes: [string, number | null][]): { title: string; sub: Map<number, string | null> } {
  const counts = new Map<number, number>();
  for (const [, did] of notes) if (did != null) counts.set(Number(did), (counts.get(Number(did)) ?? 0) + 1);
  const names = new Map<number, string>();
  try {
    for (const [id, name] of (db.exec("select id, name from decks")[0]?.values ?? []) as [number, string][]) names.set(Number(id), name);
  } catch {
    try {
      const json = db.exec("select decks from col")[0]?.values?.[0]?.[0] as string;
      for (const d of Object.values(JSON.parse(json) as Record<string, { id: number; name: string }>)) names.set(Number(d.id), d.name);
    } catch { /* pas de nom */ }
  }
  return deckPaths([...counts].map(([id, n]) => ({ id, n, path: split(names.get(id) ?? "") })));
}

export function deckPaths(decks: { id: number; n: number; path: string[] }[]): { title: string; sub: Map<number, string | null> } {
  const sub = new Map<number, string | null>(decks.map((d) => [d.id, null]));
  const named = decks.filter((d) => d.path.length);
  const best = [...named].sort((a, b) => b.n - a.n)[0];
  const fallback = (best?.path.at(-1) || "Paquet importé").slice(0, 120);
  if (named.length < 2) return { title: fallback, sub };
  const common: string[] = [];
  for (let i = 0; named.every((d) => d.path.length > i && d.path[i] === named[0].path[i]); i++) common.push(named[0].path[i]);
  const rooted = common.length > 0 && common.at(-1) !== "Default";
  for (const d of named) {
    const rest = rooted ? d.path.slice(common.length) : d.path;
    sub.set(d.id, rest.length && !(rest.length === 1 && rest[0] === "Default") ? rest.join("::").slice(0, 300) : null);
  }
  return { title: rooted ? common.at(-1)!.slice(0, 120) : fallback, sub };
}

// Carte qui est en fait un QCM d'annale (énoncé avec A, B, C… et « Réponse : A B E » au verso) :
// elle a sa place dans les QCM du site, pas dans les flashcards.
export function isQcmCard(c: AnkiCard): boolean {
  const back = c.back.replace(/<[^>]*>/g, " ");
  return /^\s*Réponses?\s*:/i.test(back);
}
