import type { Tag } from "../types";

interface Props {
  tags: Tag[];
  selected: string[];
  onChange: (ids: string[]) => void;
  counts?: Map<string, number>;
}

// Sélection de tags, regroupés par catégorie (Item, UE, Matière…).
export function TagFilter({ tags, selected, onChange, counts }: Props) {
  const groups = new Map<string, Tag[]>();
  tags.forEach((t) => groups.set(t.category, [...(groups.get(t.category) ?? []), t]));

  if (!tags.length) return <p className="muted small">Aucun tag pour l'instant.</p>;

  return (
    <div className="tag-filter">
      {[...groups.entries()].map(([cat, list]) => (
        <div key={cat} className="tag-group">
          <div className="tag-cat">{cat}</div>
          <div className="chips">
            {list.map((t) => {
              const on = selected.includes(t.id);
              return (
                <button
                  type="button" key={t.id} className={"chip" + (on ? " on" : "")} aria-pressed={on}
                  onClick={() => onChange(on ? selected.filter((x) => x !== t.id) : [...selected, t.id])}
                >
                  {t.name}
                  {counts && <span className="chip-n">{counts.get(t.id) ?? 0}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {selected.length > 0 && (
        <button type="button" className="link" onClick={() => onChange([])}>Effacer la sélection</button>
      )}
    </div>
  );
}
