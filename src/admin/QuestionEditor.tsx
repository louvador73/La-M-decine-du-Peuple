import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { deleteQuestions, ensureTags, getQuestion, saveQuestion, uploadImage, type QuestionInput } from "../api/content";
import { QuestionView } from "../components/QuestionView";
import { TagFilter } from "../components/TagFilter";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { parseTag } from "../lib/importFormat";
import { emptyAnswer } from "../lib/scoring";
import { useLibrary } from "../lib/useLibrary";
import type { Question, QuestionOption, QuestionType } from "../types";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

const blankOptions = (): QuestionOption[] =>
  LETTERS.slice(0, 5).map((key) => ({ key, text: "", correct: false, explanation: "" }));

interface Form extends QuestionInput {
  tagIds: string[];
}

function toForm(q: Question | null): Form {
  return {
    bank_id: q?.bank_id ?? null,
    type: q?.type ?? "multiple",
    stem: q?.stem ?? "",
    image_url: q?.image_url ?? null,
    options: q?.options.length ? q.options.map((o) => ({ ...o, explanation: o.explanation ?? "" })) : blankOptions(),
    accepted_answers: q?.accepted_answers ?? [],
    explanation: q?.explanation ?? "",
    source: q?.source ?? "",
    position: q?.position ?? null,
    tagIds: q?.tag_ids ?? [],
  };
}

// Vérifie le QCM avant enregistrement ; renvoie un message d'erreur ou null.
function check(f: Form): string | null {
  if (!f.stem.trim()) return "L'énoncé est vide.";
  if (f.type === "qroc") return f.accepted_answers.length ? null : "Ajoute au moins une réponse acceptée.";
  if (f.options.some((o) => !o.text.trim())) return "Une proposition est vide.";
  const n = f.options.filter((o) => o.correct).length;
  if (f.type === "single" && n !== 1) return "Un QCM à réponse unique doit avoir exactement une bonne réponse.";
  if (f.type === "multiple" && n < 1) return "Coche au moins une bonne réponse.";
  return null;
}

export function QuestionEditor() {
  const { id } = useParams();
  const isNew = !id || id === "nouveau";
  const navigate = useNavigate();
  const carry = (useLocation().state as { carry?: Partial<Form> } | null)?.carry;
  const { lib, error: libError, reload: reloadLib } = useLibrary({ all: true });
  const [form, setForm] = useState<Form | null>(isNew ? toForm(null) : null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isNew) { setForm({ ...toForm(null), ...carry }); return; }
    getQuestion(id!).then((q) => q ? setForm(toForm(q)) : setLoadError("QCM introuvable"))
      .catch((e: Error) => setLoadError(e.message));
  }, [id, isNew, carry]);

  if (libError || loadError) return <ErrorBox message={(libError || loadError)!} />;
  if (!lib || !form) return <Spinner />;

  const set = (p: Partial<Form>) => { setForm({ ...form, ...p }); setSavedMsg(null); };
  const setOption = (i: number, p: Partial<QuestionOption>) =>
    set({ options: form.options.map((o, j) => (j === i ? { ...o, ...p } : o)) });

  function toggleCorrect(i: number) {
    if (form!.type === "single") set({ options: form!.options.map((o, j) => ({ ...o, correct: j === i })) });
    else setOption(i, { correct: !form!.options[i].correct });
  }

  function changeType(type: QuestionType) {
    let options = form!.options;
    if (type === "single" && options.filter((o) => o.correct).length > 1) {
      const first = options.findIndex((o) => o.correct);
      options = options.map((o, j) => ({ ...o, correct: j === first }));
    }
    set({ type, options });
  }

  async function onImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      set({ image_url: await uploadImage(file) });
    } catch (e) {
      setError(`Envoi de l'image impossible : ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  }

  async function addTag() {
    const ref = parseTag(newTag);
    if (!ref) return;
    try {
      const [tag] = await ensureTags([ref], lib!.tags);
      set({ tagIds: [...new Set([...form!.tagIds, tag.id])] });
      setNewTag("");
      reloadLib();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function save(andNew: boolean) {
    const problem = check(form!);
    if (problem) { setError(problem); return; }
    setSaving(true);
    setError(null);
    try {
      const { tagIds, ...input } = form!;
      const clean: QuestionInput = {
        ...input,
        stem: input.stem.trim(),
        source: input.source?.trim() || null,
        explanation: input.explanation?.trim() || null,
        options: input.type === "qroc" ? [] : input.options.map((o) => ({
          key: o.key, text: o.text.trim(), correct: o.correct,
          ...(o.explanation?.trim() ? { explanation: o.explanation.trim() } : {}),
        })),
        accepted_answers: input.type === "qroc" ? input.accepted_answers : [],
      };
      const savedId = await saveQuestion(isNew ? null : id!, clean, tagIds);
      if (andNew) {
        // On garde banque, source et tags pour enchaîner la saisie d'une annale.
        const next = { bank_id: form!.bank_id, source: form!.source, tagIds: form!.tagIds,
          position: form!.position ? form!.position + 1 : null };
        if (isNew) setForm({ ...toForm(null), ...next });
        else navigate("/admin/qcm/nouveau", { state: { carry: next } });
        setSavedMsg("QCM enregistré. Tu peux saisir le suivant.");
        window.scrollTo(0, 0);
      } else if (isNew) {
        navigate(`/admin/qcm/${savedId}`, { replace: true });
        setSavedMsg("QCM créé.");
      } else {
        setSavedMsg("Modifications enregistrées.");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm("Supprimer ce QCM ?")) return;
    await deleteQuestions([id!]);
    navigate("/admin");
  }

  const previewQ: Question = {
    id: "preview", tag_ids: form.tagIds, ...form,
    options: form.type === "qroc" ? [] : form.options,
  };

  return (
    <>
      <div className="toolbar">
        <Link to="/admin" className="link">← Tous les QCM</Link>
        <button type="button" className="btn" onClick={() => setPreview(!preview)}>{preview ? "Modifier" : "Aperçu"}</button>
      </div>

      {preview ? (
        <section className="card">
          <QuestionView question={previewQ} answer={{ ...emptyAnswer(), selected: form.options.filter((o) => o.correct).map((o) => o.key), text: form.accepted_answers[0] ?? "" }}
            corrected result={{ score: 1, discordances: 0, correct: true }} tags={lib.tagById} />
        </section>
      ) : (
        <section className="card form">
          <h2>{isNew ? "Nouveau QCM" : "Modifier le QCM"}</h2>

          <div className="field">
            <span>Type</span>
            <Chips value={form.type} onChange={changeType}
              options={[["multiple", "Réponses multiples"], ["single", "Réponse unique"], ["qroc", "QROC (un mot)"]]} />
          </div>

          <div className="grid-3">
            <label className="field">
              <span>Banque</span>
              <select className="input" value={form.bank_id ?? ""} onChange={(e) => set({ bank_id: e.target.value || null })}>
                <option value="">Aucune</option>
                {lib.banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Source</span>
              <input className="input" value={form.source ?? ""} placeholder="ex : SQI 2024"
                onChange={(e) => set({ source: e.target.value })} />
            </label>
            <label className="field">
              <span>N°</span>
              <input className="input" type="number" min={1} value={form.position ?? ""}
                onChange={(e) => set({ position: e.target.value ? Number(e.target.value) : null })} />
            </label>
          </div>

          <label className="field">
            <span>Énoncé</span>
            <textarea className="input" rows={3} value={form.stem} onChange={(e) => set({ stem: e.target.value })} />
          </label>

          <div className="field">
            <span>Image (facultatif)</span>
            {form.image_url ? (
              <div className="img-edit">
                <img src={form.image_url} alt="" />
                <button type="button" className="link" onClick={() => set({ image_url: null })}>Retirer l'image</button>
              </div>
            ) : (
              <label className="btn file-btn">
                {uploading ? "Envoi…" : "Choisir une image"}
                <input type="file" accept="image/*" hidden onChange={(e) => onImage(e.target.files?.[0])} />
              </label>
            )}
          </div>

          {form.type === "qroc" ? (
            <label className="field">
              <span>Réponses acceptées (une par ligne)</span>
              <textarea className="input" rows={3} value={form.accepted_answers.join("\n")}
                placeholder={"furosémide\nLasilix"}
                onChange={(e) => set({ accepted_answers: e.target.value.split("\n").map((x) => x.trim()).filter(Boolean) })} />
              <span className="muted small">Les majuscules, accents et espaces ne comptent pas.</span>
            </label>
          ) : (
            <div className="field">
              <span>Propositions · coche {form.type === "single" ? "la bonne réponse" : "les bonnes réponses"}</span>
              {form.options.map((o, i) => (
                <div key={o.key} className={"opt-edit" + (o.correct ? " on" : "")}>
                  <button type="button" className={"opt-l" + (form.type === "single" ? " round" : "")}
                    onClick={() => toggleCorrect(i)} aria-pressed={o.correct} title="Bonne réponse">
                    {o.key}
                  </button>
                  <div className="opt-edit-fields">
                    <input className="input" value={o.text} placeholder={`Proposition ${o.key}`}
                      onChange={(e) => setOption(i, { text: e.target.value })} />
                    <input className="input subtle" value={o.explanation ?? ""} placeholder="Explication (facultatif)"
                      onChange={(e) => setOption(i, { explanation: e.target.value })} />
                  </div>
                </div>
              ))}
              <div className="row-actions">
                {form.options.length < LETTERS.length && (
                  <button type="button" className="link" onClick={() => set({
                    options: [...form.options, { key: LETTERS[form.options.length], text: "", correct: false, explanation: "" }] })}>
                    + Ajouter une proposition
                  </button>
                )}
                {form.options.length > 2 && (
                  <button type="button" className="link" onClick={() => set({ options: form.options.slice(0, -1) })}>
                    − Retirer la dernière
                  </button>
                )}
              </div>
            </div>
          )}

          <label className="field">
            <span>Explication générale (facultatif)</span>
            <textarea className="input" rows={2} value={form.explanation ?? ""} onChange={(e) => set({ explanation: e.target.value })} />
          </label>

          <div className="field">
            <span>Tags</span>
            <TagFilter tags={lib.tags} selected={form.tagIds} onChange={(tagIds) => set({ tagIds })} />
            <div className="inline-add">
              <input className="input" value={newTag} placeholder="Nouveau tag : Item 232, UE 2 - Cardio, Matière: Pharmaco"
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} />
              <button type="button" className="btn" onClick={addTag} disabled={!newTag.trim()}>Ajouter</button>
            </div>
          </div>
        </section>
      )}

      {error && <div className="alert bad">{error}</div>}
      {savedMsg && <div className="alert ok">{savedMsg}</div>}

      <div className="actions sticky-actions">
        {!isNew && <button type="button" className="btn danger" onClick={remove}>Supprimer</button>}
        <button type="button" className="btn" disabled={saving} onClick={() => save(true)}>Enregistrer et nouveau</button>
        <button type="button" className="btn primary" disabled={saving} onClick={() => save(false)}>
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </>
  );
}
