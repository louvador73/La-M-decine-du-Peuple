import { useState } from "react";
import type { Tag } from "../types";
import { plural } from "../lib/format";

interface Props {
  tags: Tag[];
  selected: string[];
  onChange: (ids: string[]) => void;
  counts: Map<string, number>;
}

export const FOLDER_ICON = (
  <svg className="folder-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4l2 2.5h7A2.5 2.5 0 0 1 21 9v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
  </svg>
);

// Tags rangés en dossiers : une catégorie (UE, Matière…) s'ouvre sur ses tags, qu'on coche d'un clic.
// Les tags sans QCM sont masqués, sauf s'ils sont déjà sélectionnés.
export function TagFolders({ tags, selected, onChange, counts }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const visible = tags.filter((t) => (counts.get(t.id) ?? 0) > 0 || selected.includes(t.id));
  const groups = new Map<string, Tag[]>();
  visible.forEach((t) => groups.set(t.category, [...(groups.get(t.category) ?? []), t]));
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const chosen = tags.filter((t) => selected.includes(t.id));

  if (!visible.length) return <p className="muted small">Aucun tag pour ces QCM.</p>;
  const list = open ? groups.get(open) ?? [] : [];

  return (
    <div className="tag-folders">
      {chosen.length > 0 && (
        <div className="chips picked">
          {chosen.map((t) => (
            <button type="button" key={t.id} className="chip on" onClick={() => toggle(t.id)} title="Retirer ce tag">
              {t.name} <span aria-hidden="true">×</span>
            </button>
          ))}
          <button type="button" className="link" onClick={() => onChange([])}>Effacer la sélection</button>
        </div>
      )}

      {open && groups.has(open) ? (
        <>
          <p className="crumbs-title small-crumbs">
            <button type="button" className="link" onClick={() => setOpen(null)}>Tous les tags</button> › {open}
          </p>
          <div className="folders">
            {list.map((t) => {
              const on = selected.includes(t.id);
              return (
                <button type="button" key={t.id} className={"folder tag-tile" + (on ? " on" : "")} aria-pressed={on}
                  onClick={() => toggle(t.id)}>
                  <span className="tile-check" aria-hidden="true">{on ? "✓" : ""}</span>
                  <span className="folder-name">{t.name}</span>
                  <span className="muted small">{plural(counts.get(t.id) ?? 0, "QCM")}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="folders">
          {[...groups].map(([cat, ts]) => {
            const n = ts.filter((t) => selected.includes(t.id)).length;
            return (
              <button type="button" key={cat} className={"folder" + (n ? " on" : "")} onClick={() => setOpen(cat)}>
                {FOLDER_ICON}
                <span className="folder-name">{cat}</span>
                <span className="muted small">{plural(ts.length, "tag")}{n ? ` · ${n} choisi${n > 1 ? "s" : ""}` : ""}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
