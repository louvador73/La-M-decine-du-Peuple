import { useState } from "react";
import { caseQuestions, deleteCase, saveCase } from "../api/content";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { useLibrary } from "../lib/useLibrary";
import type { CaseFile } from "../types";

// Dossiers progressifs : on les crée par l'import ; ici on corrige leur titre et leur énoncé, ou on les supprime.
export function CasesAdmin() {
  const { lib, error, reload } = useLibrary({ all: true });
  const [editing, setEditing] = useState<CaseFile | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!lib) return <Spinner />;

  async function save() {
    if (!editing?.title.trim() || !editing.intro.trim()) { setProblem("Titre et énoncé obligatoires."); return; }
    await saveCase(editing.id, { title: editing.title.trim(), intro: editing.intro.trim(), no_ancrage: Boolean(editing.no_ancrage) });
    setEditing(null);
    setProblem(null);
    reload();
  }

  async function remove(c: CaseFile, n: number) {
    if (!confirm(`Supprimer le dossier « ${c.title} » et ses ${plural(n, "question")} ?`)) return;
    await deleteCase(c.id);
    reload();
  }

  return (
    <section className="card">
      <h2>Dossiers progressifs</h2>
      <p className="muted small">Pour en ajouter, utilise l'onglet Importer (bloc « dossiers » du JSON). Les questions se modifient dans l'onglet QCM.</p>
      {lib.cases.length === 0 ? <Empty>Aucun dossier progressif.</Empty> : (
        <ul className="qlist">
          {lib.cases.map((c) => {
            const n = caseQuestions(lib.questions, c.id).length;
            return editing?.id === c.id ? (
              <li key={c.id} className="form case-edit">
                <label className="field"><span>Titre</span>
                  <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </label>
                <label className="field"><span>Énoncé</span>
                  <textarea className="input" rows={6} value={editing.intro} onChange={(e) => setEditing({ ...editing, intro: e.target.value })} />
                </label>
                <label className="select-all">
                  <input type="checkbox" checked={Boolean(editing.no_ancrage)} onChange={(e) => setEditing({ ...editing, no_ancrage: e.target.checked })} />
                  <span>Pas d'ancrage : les questions de ce dossier ne partent pas en ancrage (TD de LCA…)</span>
                </label>
                {problem && <ErrorBox message={problem} />}
                <div className="actions">
                  <button type="button" className="btn" onClick={() => { setEditing(null); setProblem(null); }}>Annuler</button>
                  <button type="button" className="btn primary" onClick={save}>Enregistrer</button>
                </div>
              </li>
            ) : (
              <li key={c.id}>
                <span><strong>{c.title}</strong> <span className="muted small">· {plural(n, "question")}</span></span>
                <span className="qx">
                  <button type="button" className="link" onClick={() => setEditing(c)}>Modifier</button>
                  <button type="button" className="link danger-link" onClick={() => remove(c, n)}>Supprimer</button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
