import { useState } from "react";
import { bulkSetTags, ensureTags } from "../api/content";
import { plural } from "../lib/format";
import { parseTag } from "../lib/importFormat";
import type { Question, Tag } from "../types";

type State = "all" | "some" | "none";

// Modification des tags de plusieurs QCM : chaque tag indique s'il est sur tous les QCM
// sélectionnés (✓), sur une partie (–) ou sur aucun. Un clic le met sur tous, un second l'enlève de tous.
export function BulkTags({ questions, tags, onDone, onCancel }: {
  questions: Question[];
  tags: Tag[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const initial = (id: string): State => {
    const n = questions.filter((q) => q.tag_ids.includes(id)).length;
    return n === 0 ? "none" : n === questions.length ? "all" : "some";
  };
  const [changes, setChanges] = useState<Map<string, "add" | "remove">>(new Map());
  const [newTag, setNewTag] = useState("");
  const [extra, setExtra] = useState<Tag[]>([]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const all = [...tags, ...extra.filter((t) => !tags.some((x) => x.id === t.id))];
  const state = (id: string): State => {
    const c = changes.get(id);
    return c === "add" ? "all" : c === "remove" ? "none" : initial(id);
  };

  function cycle(id: string) {
    const next = new Map(changes);
    const target = state(id) === "all" ? "remove" : "add";
    // Revenir à l'état de départ annule le changement.
    if ((target === "add" && initial(id) === "all") || (target === "remove" && initial(id) === "none")) next.delete(id);
    else next.set(id, target);
    setChanges(next);
  }

  async function addNew() {
    const ref = parseTag(newTag);
    if (!ref) return;
    try {
      const [tag] = await ensureTags([ref], all);
      if (!all.some((t) => t.id === tag.id)) setExtra([...extra, tag]);
      setChanges(new Map(changes).set(tag.id, "add"));
      setNewTag("");
    } catch (e) {
      setProblem((e as Error).message);
    }
  }

  async function apply() {
    setBusy(true);
    setProblem(null);
    try {
      const add = [...changes].filter(([, c]) => c === "add").map(([id]) => id);
      const remove = [...changes].filter(([, c]) => c === "remove").map(([id]) => id);
      await bulkSetTags(questions, add, remove);
      onDone();
    } catch (e) {
      setProblem((e as Error).message);
      setBusy(false);
    }
  }

  const groups = new Map<string, Tag[]>();
  all.forEach((t) => groups.set(t.category, [...(groups.get(t.category) ?? []), t]));
  const nAdd = [...changes.values()].filter((c) => c === "add").length;
  const nRemove = changes.size - nAdd;

  return (
    <div className="bulk-tags">
      <p className="muted small">
        Tags des {plural(questions.length, "QCM")} sélectionnés : <strong>✓</strong> sur tous, <strong>–</strong> sur une partie.
        Clique sur un tag pour le mettre sur tous, re-clique pour l'enlever de tous.
      </p>
      {[...groups].map(([cat, list]) => (
        <div key={cat} className="tag-group">
          <div className="tag-cat">{cat}</div>
          <div className="chips">
            {list.map((t) => {
              const s = state(t.id);
              const changed = changes.has(t.id);
              return (
                <button type="button" key={t.id} onClick={() => cycle(t.id)}
                  className={"chip" + (s === "all" ? " on" : "") + (s === "some" ? " partial" : "") + (changed ? " changed" : "")}
                  aria-pressed={s === "all" ? true : s === "some" ? "mixed" : false}>
                  <span className="chip-mark">{s === "all" ? "✓" : s === "some" ? "–" : ""}</span>{t.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="inline-add">
        <input className="input" value={newTag} placeholder="Nouveau tag : Item 232, Matière: Pharmaco"
          onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addNew())} />
        <button type="button" className="btn" onClick={addNew}>Créer</button>
      </div>
      {problem && <div className="alert bad">{problem}</div>}
      <div className="actions">
        <button type="button" className="btn" onClick={onCancel}>Annuler</button>
        <button type="button" className="btn primary" disabled={busy || !changes.size} onClick={apply}>
          {busy ? "Enregistrement…" : changes.size
            ? `Appliquer (${[nAdd && `${nAdd} ajouté${nAdd > 1 ? "s" : ""}`, nRemove && `${nRemove} retiré${nRemove > 1 ? "s" : ""}`].filter(Boolean).join(", ")})`
            : "Appliquer"}
        </button>
      </div>
    </div>
  );
}
