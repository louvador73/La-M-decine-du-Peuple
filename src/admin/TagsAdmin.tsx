import { useState } from "react";
import { deleteTag, listTags, saveTag, tagUsage } from "../api/content";
import { tagStyle } from "../components/QuestionView";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { useAuth } from "../auth/AuthProvider";
import { isHiddenLevel } from "../lib/levels";
import { editorLevels } from "../lib/useLibrary";
import type { Tag } from "../types";

const COLORS = ["", "#0f766e", "#2563eb", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#ca8a04", "#16a34a"];

export function TagsAdmin() {
  const { profile } = useAuth();
  // Rédacteur : seulement les UE de l'année de sa promo (11/12) ; une UE qu'il crée prend cette année.
  const { data, error, reload } = useAsync(() => Promise.all([listTags(), tagUsage(), editorLevels(profile)]), [profile?.id]);
  const [editing, setEditing] = useState<Partial<Tag> | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const [allTags, usage, levels] = data;
  const tags = levels ? allTags.filter((t) => t.category !== "UE" || (t.level ? !isHiddenLevel(t.level, levels) : false)) : allTags;
  const categories = [...new Set(tags.map((t) => t.category))];

  async function save() {
    if (!editing?.name?.trim() || !editing.category?.trim()) { setProblem("Nom et catégorie obligatoires."); return; }
    try {
      await saveTag(editing.id ?? null, {
        name: editing.name.trim(), category: editing.category.trim(), color: editing.color || null,
        ...(!editing.id && levels && editing.category.trim() === "UE" ? { level: levels[0] ?? null } : {}),
      });
      setEditing(null);
      setProblem(null);
      reload();
    } catch (e) {
      setProblem(/duplicate|unique/i.test((e as Error).message) ? "Ce tag existe déjà dans cette catégorie." : (e as Error).message);
    }
  }

  async function remove(t: Tag) {
    const n = usage.get(t.id) ?? 0;
    if (!confirm(`Supprimer le tag « ${t.name} » ?${n ? ` Il sera retiré de ${plural(n, "QCM")} (les QCM sont conservés).` : ""}`)) return;
    await deleteTag(t.id);
    reload();
  }

  return (
    <>
      <section className="card form">
        <div className="toolbar">
          <h2>{editing?.id ? "Modifier le tag" : "Tags"}</h2>
          {!editing && <button type="button" className="btn primary" onClick={() => setEditing({ category: "Item", name: "" })}>Nouveau tag</button>}
        </div>
        <p className="muted small">Les tags servent à filtrer les QCM : items (« Item 232 »), UE, matières…</p>
        {editing && (
          <>
            <div className="grid-2">
              <label className="field">
                <span>Catégorie</span>
                <input className="input" list="tag-cats" value={editing.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
                <datalist id="tag-cats">{["Item", "UE", "Matière", ...categories].filter((c, i, a) => a.indexOf(c) === i).map((c) => <option key={c} value={c} />)}</datalist>
              </label>
              <label className="field">
                <span>Nom</span>
                <input className="input" value={editing.name ?? ""} placeholder="Item 232" autoFocus
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && save()} />
              </label>
            </div>
            <div className="field">
              <span>Couleur</span>
              <div className="swatches">
                {COLORS.map((c) => (
                  <button type="button" key={c || "none"} className={"swatch" + ((editing.color ?? "") === c ? " on" : "")}
                    style={{ background: c || "var(--bg)" }} onClick={() => setEditing({ ...editing, color: c })}
                    aria-label={c || "Sans couleur"} />
                ))}
              </div>
            </div>
            {problem && <div className="alert bad">{problem}</div>}
            <div className="actions">
              <button type="button" className="btn" onClick={() => { setEditing(null); setProblem(null); }}>Annuler</button>
              <button type="button" className="btn primary" onClick={save}>Enregistrer</button>
            </div>
          </>
        )}
      </section>

      {tags.length === 0 ? <Empty>Aucun tag. Ils sont aussi créés automatiquement à l'import.</Empty> : categories.map((cat) => (
        <section key={cat} className="card">
          <h2>{cat}</h2>
          <ul className="qlist">
            {tags.filter((t) => t.category === cat).map((t) => (
              <li key={t.id}>
                <span className="qlink"><span className="tag" style={tagStyle(t)}>{t.name}</span></span>
                <span className="qx">
                  <span className="muted small">{plural(usage.get(t.id) ?? 0, "QCM")}</span>
                  <button type="button" className="link" onClick={() => setEditing(t)}>Modifier</button>
                  <button type="button" className="link danger-link" onClick={() => remove(t)}>Supprimer</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
