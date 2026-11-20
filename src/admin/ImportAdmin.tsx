import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ensureBank, ensureTags, uploadImage } from "../api/content";
import { QuestionView } from "../components/QuestionView";
import { ErrorBox, Spinner } from "../components/ui";
import { CLAUDE_PROMPT, parseImport, parseTag, tagLabel, type CaseDraft, type QuestionDraft } from "../lib/importFormat";
import { plural } from "../lib/format";
import { invalidate, LIBRARY } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";
import { useLibrary } from "../lib/useLibrary";
import type { Question } from "../types";

const baseName = (s: string) => s.split(/[\\/]/).pop()!.toLowerCase();

export function ImportAdmin() {
  const { lib, error, reload } = useLibrary({ all: true });
  const [text, setText] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [bankName, setBankName] = useState("");
  const [extraTags, setExtraTags] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => (text.trim() ? parseImport(text) : null), [text]);
  const imageByName = useMemo(() => new Map(images.map((f) => [baseName(f.name), f])), [images]);
  const bank = bankName.trim() || parsed?.bank || "";
  const missingImages = [...(parsed?.questions ?? []), ...(parsed?.cases ?? [])]
    .filter((q) => q.image && !/^https?:\/\//.test(q.image) && !imageByName.has(baseName(q.image)))
    .map((q) => q.image!);

  if (error) return <ErrorBox message={error} />;
  if (!lib) return <Spinner />;

  async function loadFile(f: File | undefined) {
    if (f) setText(await f.text());
  }

  async function run(drafts: QuestionDraft[], cases: CaseDraft[]) {
    setFailure(null);
    setDone(null);
    try {
      setStatus("Préparation de la banque et des tags…");
      const b = bank ? await ensureBank(bank, lib!.banks) : null;
      const extra = extraTags.split(",").map((t) => parseTag(t)).filter(Boolean) as NonNullable<ReturnType<typeof parseTag>>[];
      const allRefs = [...drafts.flatMap((d) => d.tags), ...extra];
      const tags = await ensureTags(allRefs, lib!.tags);
      const tagId = new Map(allRefs.map((r, i) => [tagLabel(r).toLowerCase(), tags[i].id]));

      const urls = new Map<string, string>();
      const needed = [...new Set([...drafts, ...cases].map((d) => d.image).filter((x): x is string => !!x && !/^https?:\/\//.test(x)))];
      for (let i = 0; i < needed.length; i++) {
        const f = imageByName.get(baseName(needed[i]));
        if (!f) continue;
        setStatus(`Envoi des images (${i + 1}/${needed.length})…`);
        urls.set(needed[i], await uploadImage(f));
      }

      const imageUrl = (img: string | null) => (img ? (/^https?:\/\//.test(img) ? img : urls.get(img) ?? null) : null);

      // Les dossiers d'abord, pour y rattacher leurs questions.
      const caseIds: string[] = [];
      if (cases.length) {
        setStatus(`Création des dossiers progressifs (${cases.length})…`);
        const rows = must(await supabase.from("case_files").insert(cases.map((c) => ({
          bank_id: b?.id ?? null, title: c.title, intro: c.intro, image_url: imageUrl(c.image), source: bank || null,
        }))).select("id")) as { id: string }[];
        caseIds.push(...rows.map((r) => r.id));
      }

      for (let i = 0; i < drafts.length; i += 50) {
        setStatus(`Enregistrement des QCM (${Math.min(i + 50, drafts.length)}/${drafts.length})…`);
        const batch = drafts.slice(i, i + 50);
        const rows = must(await supabase.from("questions").insert(batch.map((d) => ({
          bank_id: b?.id ?? null,
          type: d.type,
          stem: d.stem,
          image_url: imageUrl(d.image),
          options: d.options,
          accepted_answers: d.accepted_answers,
          explanation: d.explanation,
          source: d.source,
          position: d.position,
          case_id: d.caseIndex !== undefined ? caseIds[d.caseIndex] : null,
          case_step: d.step ?? null,
        }))).select("id")) as { id: string }[];
        const links = rows.flatMap((r, j) => {
          const ids = new Set([...batch[j].tags, ...extra].map((t) => tagId.get(tagLabel(t).toLowerCase())!));
          return [...ids].map((tag_id) => ({ question_id: r.id, tag_id }));
        });
        if (links.length) must(await supabase.from("question_tags").insert(links));
      }
      setDone(`${plural(drafts.length, "QCM")} importé${drafts.length > 1 ? "s" : ""}`
        + `${cases.length ? `, dont ${cases.length > 1 ? `${cases.length} dossiers progressifs` : "1 dossier progressif"}` : ""}`
        + `${b ? ` dans « ${b.name} »` : ""}.`);
      setText("");
      setImages([]);
      invalidate(LIBRARY);
      reload();
    } catch (e) {
      setFailure(`Import interrompu : ${(e as Error).message}. Les QCM déjà enregistrés restent dans la banque.`);
    } finally {
      setStatus(null);
    }
  }

  const preview = (d: QuestionDraft): Question => ({
    id: "p", bank_id: null, type: d.type, stem: d.stem, options: d.options, accepted_answers: d.accepted_answers,
    explanation: d.explanation, source: d.source, position: d.position, tag_ids: [],
    image_url: d.image && /^https?:\/\//.test(d.image) ? d.image
      : d.image && imageByName.has(baseName(d.image)) ? URL.createObjectURL(imageByName.get(baseName(d.image))!) : null,
  });

  return (
    <>
      <section className="card">
        <h2>1. Faire générer les QCM par Claude</h2>
        <p className="muted small">
          Copie cette consigne dans Claude avec ton PDF d'annale ou de cours : il renvoie les QCM au bon format. Tu peux aussi
          demander directement à Claude Code de les ajouter.
        </p>
        <details>
          <summary className="link">Voir la consigne</summary>
          <pre className="prompt">{CLAUDE_PROMPT}</pre>
        </details>
        <button type="button" className="btn" onClick={() => {
          navigator.clipboard.writeText(CLAUDE_PROMPT).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
        }}>{copied ? "Copiée ✓" : "Copier la consigne"}</button>
      </section>

      <section className="card form">
        <h2>2. Coller le résultat</h2>
        <textarea className="input mono" rows={8} value={text} onChange={(e) => { setText(e.target.value); setDone(null); }}
          placeholder='{"banque": "…", "qcm": [ … ]}' />
        <div className="row-actions">
          <label className="btn file-btn">Ou choisir un fichier .json
            <input type="file" accept=".json,application/json" hidden onChange={(e) => loadFile(e.target.files?.[0])} />
          </label>
          <label className="btn file-btn">Joindre les images{images.length ? ` (${images.length})` : ""}
            <input type="file" accept="image/*" multiple hidden onChange={(e) => setImages([...(e.target.files ?? [])])} />
          </label>
        </div>
        <div className="grid-2">
          <label className="field">
            <span>Banque</span>
            <input className="input" value={bankName} placeholder={parsed?.bank || "Nom de la banque"} onChange={(e) => setBankName(e.target.value)} />
          </label>
          <label className="field">
            <span>Tags à ajouter à tous les QCM</span>
            <input className="input" value={extraTags} placeholder="Item 232, UE 2 - Cardio" onChange={(e) => setExtraTags(e.target.value)} />
          </label>
        </div>
      </section>

      {done && <div className="alert ok">{done} <Link to="/admin">Voir les QCM</Link></div>}
      {failure && <div className="alert bad">{failure}</div>}

      {parsed && (
        <section className="card">
          <h2>3. Vérifier et importer</h2>
          <p><strong>{plural(parsed.questions.length, "QCM")} prêt{parsed.questions.length > 1 ? "s" : ""}</strong>
            {bank && <> dans la banque <strong>{bank}</strong>{lib.banks.some((b) => b.name.toLowerCase() === bank.toLowerCase()) ? "" : " (nouvelle)"}</>}
          </p>
          {parsed.cases.length > 0 && (
            <p className="muted small">
              Dont {parsed.cases.length > 1 ? `${parsed.cases.length} dossiers progressifs` : "1 dossier progressif"} :{" "}
              {parsed.cases.map((c, ci) => `${c.title} (${parsed.questions.filter((d) => d.caseIndex === ci).length} questions)`).join(", ")}.
            </p>
          )}
          {parsed.errors.map((e) => <div key={e} className="alert bad">{e}</div>)}
          {missingImages.length > 0 && (
            <div className="alert">Images manquantes : {missingImages.join(", ")}. Joins-les, sinon ces QCM seront importés sans image.</div>
          )}
          {parsed.questions.map((d, i) => (
            <div key={i} className="res">
              <button type="button" className="res-head" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                <span className="muted small">{d.caseIndex !== undefined ? `DP ${d.caseIndex + 1}.${d.step}` : d.position}</span>
                <span className="res-title">
                  {d.caseIndex !== undefined && <strong>{parsed.cases[d.caseIndex].title} · </strong>}{d.stem}
                </span>
                <span className="muted small">{d.tags.map(tagLabel).join(", ")}</span>
              </button>
              {open === i && (
                <div className="res-body">
                  <QuestionView question={preview(d)} corrected result={{ score: 1, discordances: 0, correct: true }}
                    answer={{ selected: d.options.filter((o) => o.correct).map((o) => o.key), text: d.accepted_answers[0] ?? "" }} />
                </div>
              )}
            </div>
          ))}
          <div className="actions">
            {status && <span className="muted">{status}</span>}
            <button type="button" className="btn primary" disabled={!parsed.questions.length || !!status}
              onClick={() => run(parsed.questions, parsed.cases)}>
              Importer {plural(parsed.questions.length, "QCM")}
            </button>
          </div>
        </section>
      )}
    </>
  );
}
