// Format d'import des QCM (JSON). C'est le format que Claude produit pour alimenter la banque.
import type { QuestionOption, QuestionType } from "../types";

export interface TagRef {
  name: string;
  category: string;
}

export interface QuestionDraft {
  type: QuestionType;
  stem: string;
  options: QuestionOption[];
  accepted_answers: string[];
  explanation: string | null;
  source: string | null;
  image: string | null; // URL, ou nom d'un fichier image joint à l'import
  tags: TagRef[];
  position: number;
  /** Dossier progressif : indice dans ParsedImport.cases et rang de la question dans le dossier. */
  caseIndex?: number;
  step?: number;
}

export interface CaseDraft {
  title: string;
  intro: string;
  image: string | null;
}

export interface ParsedImport {
  bank: string | null;
  questions: QuestionDraft[];
  cases: CaseDraft[];
  errors: string[];
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

// « Item 232 » → catégorie Item ; « UE 2 - Cardio » → UE ; « Matière: Cardiologie » → explicite.
export function parseTag(raw: string): TagRef | null {
  const s = raw.trim();
  if (!s) return null;
  const explicit = s.match(/^([^:]{1,40}):\s*(.+)$/);
  if (explicit) return { category: explicit[1].trim(), name: explicit[2].trim() };
  if (/^item\b/i.test(s)) return { category: "Item", name: s.replace(/^item/i, "Item") };
  if (/^ue\b/i.test(s)) return { category: "UE", name: s.replace(/^ue/i, "UE") };
  return { category: "Matière", name: s };
}

export function tagLabel(t: TagRef): string {
  return t.category === "Item" || t.category === "UE" ? t.name : `${t.category}: ${t.name}`;
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";
}

function pick(o: Record<string, unknown>, ...keys: string[]): unknown {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null) return o[k];
  return undefined;
}

function parseType(v: unknown, hasAccepted: boolean): QuestionType | null {
  const t = str(v).toLowerCase();
  if (!t) return hasAccepted ? "qroc" : "multiple";
  if (["unique", "single", "qru", "reponse unique", "réponse unique"].includes(t)) return "single";
  if (["multiple", "multiples", "qcm", "qrm"].includes(t)) return "multiple";
  if (t === "qroc") return "qroc";
  return null;
}

function toLetters(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => str(x).toUpperCase()).filter(Boolean);
  const s = str(v).toUpperCase();
  return s ? s.replace(/[^A-F]/g, "").split("") : [];
}

function parseOptions(raw: unknown, answers: string[], why: Record<string, unknown>): QuestionOption[] {
  if (Array.isArray(raw)) {
    return raw.map((item, i) => {
      if (typeof item === "string") {
        const key = LETTERS[i];
        return { key, text: item.trim(), correct: answers.includes(key), explanation: str(why[key]) || undefined };
      }
      const o = item as Record<string, unknown>;
      const key = (str(pick(o, "lettre", "key", "cle")) || LETTERS[i]).toUpperCase();
      const correct = o.correct !== undefined ? o.correct === true : answers.includes(key);
      return {
        key,
        text: str(pick(o, "texte", "text")),
        correct,
        explanation: str(pick(o, "explication", "explanation", "why")) || str(why[key]) || undefined,
      };
    });
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>).map(([k, text]) => {
      const key = k.trim().toUpperCase();
      return { key, text: str(text), correct: answers.includes(key), explanation: str(why[key]) || undefined };
    });
  }
  return [];
}

export function parseImport(input: string): ParsedImport {
  const errors: string[] = [];
  let data: unknown;
  try {
    data = JSON.parse(input.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch (e) {
    return { bank: null, questions: [], cases: [], errors: [`JSON invalide : ${(e as Error).message}`] };
  }

  const root = (Array.isArray(data) ? { qcm: data } : data) as Record<string, unknown>;
  const list = pick(root, "qcm", "questions") ?? [];
  const caseList = pick(root, "dossiers", "cases") ?? [];
  if (!Array.isArray(list) || !Array.isArray(caseList) || (!list.length && !caseList.length)) {
    return { bank: null, questions: [], cases: [], errors: ["Le fichier doit contenir une liste « qcm » ou « dossiers »."] };
  }

  const bank = str(pick(root, "banque", "bank")) || null;
  const defaultSource = str(root.source) || bank;
  const commonTags = (Array.isArray(root.tags) ? root.tags : []).map((t) => parseTag(str(t))).filter(Boolean) as TagRef[];

  const questions: QuestionDraft[] = [];
  list.forEach((item, i) => {
    const d = parseQuestion(item, `QCM ${i + 1}`, i + 1, commonTags, defaultSource, errors);
    if (d) questions.push(d);
  });

  // Dossiers progressifs : un énoncé commun puis des questions liées, dans l'ordre.
  const cases: CaseDraft[] = [];
  caseList.forEach((item, ci) => {
    const o = (item ?? {}) as Record<string, unknown>;
    const title = str(pick(o, "titre", "title")) || `Dossier ${ci + 1}`;
    const intro = str(pick(o, "enonce", "énoncé", "intro", "vignette"));
    const items = pick(o, "questions", "qcm");
    if (!intro) { errors.push(`${title} : énoncé du dossier manquant`); return; }
    if (!Array.isArray(items) || items.length < 2) { errors.push(`${title} : il faut au moins 2 questions`); return; }
    const caseTags = (Array.isArray(o.tags) ? o.tags : []).map((t) => parseTag(str(t))).filter(Boolean) as TagRef[];
    const drafts = items.map((q, qi) =>
      parseQuestion(q, `${title}, question ${qi + 1}`, qi + 1, [...commonTags, ...caseTags], str(o.source) || defaultSource, errors));
    // Un dossier incomplet n'aurait plus de sens : on l'écarte entièrement.
    if (drafts.some((d) => !d)) return;
    const caseIndex = cases.length;
    cases.push({ title, intro, image: str(o.image) || null });
    drafts.forEach((d, qi) => questions.push({ ...d!, caseIndex, step: qi + 1 }));
  });

  return { bank, questions, cases, errors };
}

function parseQuestion(
  item: unknown, name: string, n: number, commonTags: TagRef[], defaultSource: string | null, errors: string[],
): QuestionDraft | null {
  if (!item || typeof item !== "object") {
    errors.push(`${name} : format invalide`);
    return null;
  }
  const o = item as Record<string, unknown>;
  const stem = str(pick(o, "enonce", "énoncé", "question", "stem"));
  const accepted = (pick(o, "reponses_acceptees", "accepted_answers") as unknown[] | undefined ?? [])
    .map(str).filter(Boolean);
  const type = parseType(o.type, accepted.length > 0);
  const answers = toLetters(pick(o, "reponses", "réponses", "answer", "answers"));
  const why = (pick(o, "explications", "why") ?? {}) as Record<string, unknown>;
  const options = type === "qroc" ? [] : parseOptions(pick(o, "propositions", "options"), answers, why);
  const label = `${name}${stem ? ` (« ${stem.slice(0, 40)}${stem.length > 40 ? "…" : ""} »)` : ""}`;

  if (!stem) { errors.push(`${label} : énoncé manquant`); return null; }
  if (!type) { errors.push(`${label} : type inconnu « ${str(o.type)} » (unique, multiple ou qroc)`); return null; }
  if (type === "qroc" && !accepted.length) { errors.push(`${label} : aucune réponse acceptée pour la QROC`); return null; }
  if (type !== "qroc") {
    const nCorrect = options.filter((x) => x.correct).length;
    if (options.length < 2) { errors.push(`${label} : il faut au moins 2 propositions`); return null; }
    if (options.some((x) => !x.text)) { errors.push(`${label} : une proposition est vide`); return null; }
    if (type === "single" && nCorrect !== 1) { errors.push(`${label} : un QCM à réponse unique doit avoir exactement 1 bonne réponse`); return null; }
    if (type === "multiple" && nCorrect < 1) { errors.push(`${label} : aucune bonne réponse indiquée`); return null; }
  }

  const ownTags = (Array.isArray(o.tags) ? o.tags : []).map((t) => parseTag(str(t))).filter(Boolean) as TagRef[];
  const tags = [...commonTags, ...ownTags].filter(
    (t, idx, all) => all.findIndex((x) => x.category === t.category && x.name === t.name) === idx,
  );

  return {
    type,
    stem,
    options,
    accepted_answers: accepted,
    explanation: str(pick(o, "explication", "explanation")) || null,
    source: str(o.source) || defaultSource,
    image: str(o.image) || null,
    tags,
    position: Number(pick(o, "numero", "numéro", "num")) || n,
  };
}

// Consigne à donner à Claude pour qu'il produise des QCM dans ce format.
export const CLAUDE_PROMPT = `Transforme le document ci-joint (annale ou cours de médecine) en QCM au format JSON ci-dessous, sans aucun texte autour.

{
  "banque": "Nom de la banque (ex : Annale SQI 2024)",
  "source": "Origine des questions",
  "tags": ["UE 2 - Cardio"],
  "qcm": [
    {
      "numero": 1,
      "type": "multiple",
      "enonce": "Concernant les anti-arythmiques :",
      "propositions": { "A": "…", "B": "…", "C": "…", "D": "…", "E": "…" },
      "reponses": ["A", "C"],
      "explications": { "A": "Pourquoi A est juste", "B": "Pourquoi B est faux" },
      "explication": "Commentaire général (facultatif)",
      "tags": ["Item 232", "Matière: Pharmacologie"],
      "image": "q7.jpg"
    },
    {
      "type": "qroc",
      "enonce": "Quel diurétique de l'anse est le plus prescrit ?",
      "reponses_acceptees": ["furosémide", "Lasilix"],
      "explication": "…"
    }
  ],
  "dossiers": [
    {
      "titre": "Douleur thoracique aux urgences",
      "enonce": "M. D., 62 ans, fumeur, consulte pour une douleur thoracique constrictive depuis 40 minutes…",
      "tags": ["Item 334"],
      "questions": [
        { "type": "multiple", "enonce": "Quels examens demandez-vous en urgence ?", "propositions": { "A": "…", "B": "…", "C": "…", "D": "…", "E": "…" }, "reponses": ["A", "B"] },
        { "type": "unique", "enonce": "L'ECG montre un sus-décalage du segment ST en DII, DIII, aVF. Quel est votre diagnostic ?", "propositions": { "A": "…", "B": "…", "C": "…", "D": "…", "E": "…" }, "reponses": ["C"] }
      ]
    }
  ]
}

Règles :
- "type" vaut "unique" (une seule bonne réponse), "multiple" ou "qroc" (réponse en un mot).
- 5 propositions A à E pour les QCM. Une explication courte pour chaque proposition.
- Pour une annale, garde exactement les réponses du corrigé. N'invente pas de corrigé s'il manque : ignore la question.
- "tags" : les items (« Item 232 ») et la matière (« Matière: Cardiologie »).
- "image" : uniquement si la question s'appuie sur une image ; indique le nom du fichier image que je joindrai.
- "dossiers" : pour un dossier progressif (cas clinique avec questions liées). "enonce" est le cas clinique de départ ; les questions sont dans l'ordre où elles se débloquent, et chacune peut apporter de nouvelles informations dans son énoncé (« Le bilan revient… »). Mets "qcm": [] s'il n'y a que des dossiers.`;
