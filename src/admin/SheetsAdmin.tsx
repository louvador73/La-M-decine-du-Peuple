import { useState } from "react";
import { deleteSheet, groupSheets, listSheets, updateSheet, uploadSheet } from "../api/sheets";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";
import { useAuth } from "../auth/AuthProvider";
import { listTags } from "../api/content";
import { isHiddenLevel } from "../lib/levels";
import { editorLevels } from "../lib/useLibrary";
import type { CourseSheet } from "../types";

const titleFromFile = (name: string) => name.replace(/\.pdf$/i, "").trim();

export function SheetsAdmin() {
  const { profile } = useAuth();
  // Rédacteur : seulement les fiches des UE de l'année de sa promo (11/12) ; null = tout (admin).
  const { data: allowed } = useAsync(async () => {
    const levels = await editorLevels(profile);
    if (!levels) return null;
    return new Set((await listTags()).filter((t) => t.category === "UE" && t.level && !isHiddenLevel(t.level, levels)).map((t) => t.name));
  }, [profile?.id]);
  const { data: allSheets, error, reload } = useAsync(listSheets, []);
  const sheets = allSheets && allowed !== undefined ? (allowed ? allSheets.filter((s) => allowed.has(s.subject)) : allSheets) : null;
  const [subject, setSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [inputKey, setInputKey] = useState(0);
  const [progress, setProgress] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [editing, setEditing] = useState<CourseSheet | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!sheets) return <Spinner />;

  const subjects = [...new Set([...sheets.map((s) => s.subject), ...(allowed ?? [])])];
  const chapters = [...new Set(sheets.filter((s) => s.subject === subject.trim() && s.chapter).map((s) => s.chapter!))];

  async function upload() {
    if (!subject.trim()) { setProblem("Indique la matière."); return; }
    if (allowed && !allowed.has(subject.trim())) { setProblem(`Tu peux seulement ajouter des fiches de ton année : ${[...allowed].join(", ")}.`); return; }
    if (!files.length) { setProblem("Choisis au moins un PDF."); return; }
    setProblem(null);
    const done: string[] = [];
    try {
      for (const [i, f] of files.entries()) {
        setProgress(`Envoi ${i + 1}/${files.length} : ${f.name}`);
        await uploadSheet(f, { subject: subject.trim(), chapter: chapter.trim() || null, title: titleFromFile(f.name) });
        done.push(f.name);
      }
      setFiles([]);
      setInputKey((k) => k + 1);
      setProgress(`${done.length} fiche${done.length > 1 ? "s" : ""} ajoutée${done.length > 1 ? "s" : ""}.`);
    } catch (e) {
      setProgress(null);
      setProblem(`Échec sur « ${files[done.length]?.name} » : ${(e as Error).message}`);
      setFiles(files.slice(done.length));
    }
    reload();
  }

  async function saveEdit() {
    if (!editing) return;
    try {
      await updateSheet(editing.id, {
        subject: editing.subject.trim(), chapter: editing.chapter?.trim() || null, title: editing.title.trim(),
      });
      setEditing(null);
      reload();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  async function remove(s: CourseSheet) {
    if (!confirm(`Supprimer la fiche « ${s.title} » ?`)) return;
    await deleteSheet(s);
    reload();
  }

  return (
    <>
      <section className="card form">
        <h2>Ajouter des fiches</h2>
        <p className="muted small">Choisis la matière et le chapitre, puis un ou plusieurs PDF : le titre de chaque fiche reprend le nom du fichier.</p>
        <div className="grid-2">
          <label className="field">
            <span>Matière</span>
            <input className="input" list="sheet-subjects" value={subject} placeholder="Cardiologie"
              onChange={(e) => setSubject(e.target.value)} />
            <datalist id="sheet-subjects">{subjects.map((s) => <option key={s} value={s} />)}</datalist>
          </label>
          <label className="field">
            <span>Chapitre (facultatif)</span>
            <input className="input" list="sheet-chapters" value={chapter} placeholder="SEPI 1"
              onChange={(e) => setChapter(e.target.value)} />
            <datalist id="sheet-chapters">{chapters.map((c) => <option key={c} value={c} />)}</datalist>
          </label>
        </div>
        <label className="field">
          <span>Fichiers PDF (50 Mo maximum chacun)</span>
          <input key={inputKey} className="input" type="file" accept="application/pdf,.pdf" multiple
            onChange={(e) => setFiles([...(e.target.files ?? [])])} />
        </label>
        {problem && <div className="alert bad">{problem}</div>}
        {progress && <div className="alert ok">{progress}</div>}
        <div className="actions">
          <button type="button" className="btn primary" disabled={!!progress?.startsWith("Envoi")} onClick={upload}>
            {files.length > 1 ? `Envoyer les ${files.length} fiches` : "Envoyer"}
          </button>
        </div>
      </section>

      {editing && (
        <section className="card form">
          <h2>Modifier la fiche</h2>
          <label className="field">
            <span>Titre</span>
            <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          </label>
          <div className="grid-2">
            <label className="field">
              <span>Matière</span>
              <input className="input" list="sheet-subjects" value={editing.subject}
                onChange={(e) => setEditing({ ...editing, subject: e.target.value })} />
            </label>
            <label className="field">
              <span>Chapitre</span>
              <input className="input" value={editing.chapter ?? ""} onChange={(e) => setEditing({ ...editing, chapter: e.target.value })} />
            </label>
          </div>
          <div className="actions">
            <button type="button" className="btn" onClick={() => setEditing(null)}>Annuler</button>
            <button type="button" className="btn primary" onClick={saveEdit}>Enregistrer</button>
          </div>
        </section>
      )}

      <section className="card">
        {sheets.length === 0 ? <Empty>Aucune fiche.</Empty> : [...groupSheets(sheets)].map(([subj, byChapter]) => (
          <div key={subj}>
            <h2>{subj}</h2>
            {[...byChapter].map(([chap, list]) => (
              <div key={chap}>
                {chap && <h3>{chap}</h3>}
                <ul className="qlist">
                  {list.map((s) => (
                    <li key={s.id}>
                      <span className="qlink">{s.title}</span>
                      <span className="qx">
                        <button type="button" className="link" onClick={() => setEditing(s)}>Modifier</button>
                        <button type="button" className="link danger-link" onClick={() => remove(s)}>Supprimer</button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </section>
    </>
  );
}
