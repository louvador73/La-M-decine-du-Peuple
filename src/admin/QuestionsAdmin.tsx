import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { deleteQuestions } from "../api/content";
import { tagStyle } from "../components/QuestionView";
import { TagFilter } from "../components/TagFilter";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { plural, TYPE_LABEL } from "../lib/format";
import { useLibrary } from "../lib/useLibrary";
import { BulkTags } from "./BulkTags";
import type { QuestionType } from "../types";

const PAGE = 50;

export function QuestionsAdmin() {
  const { lib, error, reload } = useLibrary({ all: true });
  const [search, setSearch] = useState("");
  const [bankId, setBankId] = useState("all");
  const [type, setType] = useState<QuestionType | "all">("all");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [showTags, setShowTags] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [editingTags, setEditingTags] = useState(false);

  const filtered = useMemo(() => {
    if (!lib) return [];
    const s = search.trim().toLowerCase();
    return lib.questions.filter((q) =>
      (bankId === "all" || (bankId === "none" ? !q.bank_id : q.bank_id === bankId)) &&
      (type === "all" || q.type === type) &&
      (!tagIds.length || q.tag_ids.some((t) => tagIds.includes(t))) &&
      (!s || q.stem.toLowerCase().includes(s) || (q.source ?? "").toLowerCase().includes(s)));
  }, [lib, search, bankId, type, tagIds]);

  if (error) return <ErrorBox message={error} />;
  if (!lib) return <Spinner />;

  const bankName = new Map(lib.banks.map((b) => [b.id, b.name]));
  const shown = filtered.slice(page * PAGE, (page + 1) * PAGE);
  const pages = Math.ceil(filtered.length / PAGE);

  async function removeSelected() {
    if (!confirm(`Supprimer ${plural(selected.size, "QCM")} ? La progression des utilisateurs sur ces QCM sera aussi supprimée.`)) return;
    setBusy(true);
    try {
      await deleteQuestions([...selected]);
      setSelected(new Set());
      reload();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }

  const allFilteredSelected = filtered.length > 0 && filtered.every((q) => selected.has(q.id));
  function toggleAll() {
    setSelected(allFilteredSelected ? new Set() : new Set(filtered.map((q) => q.id)));
  }

  return (
    <>
      <section className="card">
        <div className="toolbar">
          <input className="input" placeholder="Rechercher dans les énoncés…" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
          <Link className="btn primary" to="/admin/qcm/nouveau">Nouveau QCM</Link>
        </div>
        <h3>Banque</h3>
        <Chips value={bankId} onChange={(v) => { setBankId(v); setPage(0); }}
          options={[["all", "Toutes"], ...lib.banks.map((b) => [b.id, b.name] as [string, string]), ["none", "Sans banque"]]} />
        <h3>Type</h3>
        <Chips value={type} onChange={(v) => { setType(v); setPage(0); }}
          options={[["all", "Tous"], ["multiple", "Multiples"], ["single", "Unique"], ["qroc", "QROC"]]} />
        <h3>
          <button type="button" className="link" onClick={() => setShowTags(!showTags)}>
            Tags {tagIds.length ? `(${tagIds.length})` : ""} {showTags ? "▴" : "▾"}
          </button>
        </h3>
        {showTags && <TagFilter tags={lib.tags} selected={tagIds} onChange={(v) => { setTagIds(v); setPage(0); }} />}
      </section>

      <section className="card">
        <div className="toolbar">
          <label className="select-all">
            <input type="checkbox" checked={allFilteredSelected} onChange={toggleAll} disabled={!filtered.length} />
            <strong>{plural(filtered.length, "QCM")}</strong>
          </label>
          {selected.size > 0 && (
            <span className="qx wrap-x">
              <button type="button" className="btn primary small-btn" onClick={() => setEditingTags(true)}>
                Modifier les tags ({selected.size})
              </button>
              <button type="button" className="btn danger small-btn" disabled={busy} onClick={removeSelected}>
                Supprimer ({selected.size})
              </button>
            </span>
          )}
        </div>
        {editingTags && selected.size > 0 && (
          <BulkTags questions={lib.questions.filter((q) => selected.has(q.id))} tags={lib.tags}
            onCancel={() => setEditingTags(false)}
            onDone={() => { setEditingTags(false); reload(); }} />
        )}
        {shown.length === 0 ? <Empty>Aucun QCM. Crée-en un ou importe une annale.</Empty> : (
          <ul className="qlist admin-list">
            {shown.map((q) => (
              <li key={q.id}>
                <input type="checkbox" checked={selected.has(q.id)} onChange={() => toggle(q.id)} aria-label="Sélectionner" />
                <Link className="qlink" to={`/admin/qcm/${q.id}`}>
                  <span className="muted small">
                    {[q.bank_id && bankName.get(q.bank_id), q.position && `Q${q.position}`, TYPE_LABEL[q.type]].filter(Boolean).join(" · ")}
                  </span>
                  <span className="qlink-stem">{q.stem}</span>
                  <span className="qlink-tags">
                    {q.tag_ids.map((id) => lib.tagById.get(id)).filter(Boolean).map((t) => (
                      <span key={t!.id} className="tag" style={tagStyle(t!)}>{t!.name}</span>
                    ))}
                  </span>
                </Link>
                {q.image_url && <span className="muted small" title="Avec image">🖼</span>}
              </li>
            ))}
          </ul>
        )}
        {pages > 1 && (
          <div className="pager">
            <button type="button" className="btn" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</button>
            <span className="muted">Page {page + 1} / {pages}</span>
            <button type="button" className="btn" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Suivant</button>
          </div>
        )}
      </section>
    </>
  );
}
