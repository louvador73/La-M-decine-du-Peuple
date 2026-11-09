import { useMemo, useState, type CSSProperties } from "react";
import type { Library, Progress } from "../lib/useLibrary";
import { buildPath, currentLesson, type Lesson, type Unit } from "../lib/path";
import type { Question } from "../types";

const UE_KEY = "lmdp-parcours-ue";

function readUe(): string | null {
  try { return localStorage.getItem(UE_KEY); } catch { return null; }
}
function saveUe(id: string) {
  try { localStorage.setItem(UE_KEY, id); } catch { /* navigateur sans stockage */ }
}

// Décalage horizontal des leçons : le chemin serpente comme une piste de jeu.
const ZIGZAG = [0, 1, 2, 1, 0, -1, -2, -1];

const NODE_ICON: Record<Lesson["state"], string> = { locked: "🔒", open: "★", done: "✓", gold: "👑" };
const NODE_LABEL: Record<Lesson["state"], string> = {
  locked: "verrouillée : termine la leçon précédente",
  open: "à faire",
  done: "faite",
  gold: "en or : tout juste",
};

// Parcours de l'accueil : choix de l'UE, puis les unités (SEPI, annales…) et leurs leçons de 10 QCM.
export function LearningPath({ lib, progress, onStart }: {
  lib: Library; progress: Progress; onStart: (questions: Question[], label: string) => void;
}) {
  const ues = useMemo(() => lib.tags
    .filter((t) => t.category === "UE" && lib.questions.some((q) => !q.case_id && q.tag_ids.includes(t.id)))
    .sort((a, b) => a.name.localeCompare(b.name, "fr")), [lib]);
  const [ueId, setUeId] = useState<string | null>(() => readUe());
  const ue = ues.find((t) => t.id === ueId) ?? ues[0];
  const units = useMemo(() => (ue ? buildPath(ue.id, lib.questions, lib.tags, progress.lastByQuestion) : []), [ue, lib, progress]);
  const current = currentLesson(units);
  const [opened, setOpened] = useState<Set<string>>(new Set());

  if (!ue) return null;
  const totalLessons = units.reduce((n, u) => n + u.lessons.length, 0);
  const doneLessons = units.reduce((n, u) => n + u.done, 0);
  const isOpen = (u: Unit, i: number) => opened.has(u.key) !== (current?.unit === i);
  const toggle = (key: string) => setOpened((s) => {
    const n = new Set(s);
    if (n.has(key)) n.delete(key); else n.add(key);
    return n;
  });

  return (
    <section className="path" aria-label="Mon parcours">
      <div className="path-head">
        <h2 className="quest-heading">Mon parcours</h2>
        <span className="muted small">{doneLessons} / {totalLessons} leçons</span>
      </div>
      {ues.length > 1 && (
        <div className="path-ues" role="tablist" aria-label="Matière du parcours">
          {ues.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={t.id === ue.id}
              className={t.id === ue.id ? "path-ue on" : "path-ue"}
              onClick={() => { setUeId(t.id); saveUe(t.id); setOpened(new Set()); }}>
              {t.name}
            </button>
          ))}
        </div>
      )}
      {units.map((u, i) => {
        const open = isOpen(u, i);
        return (
          <div key={u.key} className={`unit${open ? " open" : ""}`} data-unit={u.title}>
            <button type="button" className="unit-banner" aria-expanded={open} onClick={() => toggle(u.key)}>
              <span className="unit-eyebrow">Unité {i + 1} · {u.kind === "Autres" ? ue.name : u.kind}</span>
              <span className="unit-title">{u.title}</span>
              <span className="unit-progress">
                {u.done} / {u.lessons.length} {u.lessons.length > 1 ? "leçons" : "leçon"}
                {u.gold > 0 && <> · 👑 {u.gold}</>}
              </span>
              <span className="unit-bar" aria-hidden="true"><span style={{ width: `${(100 * u.done) / u.lessons.length}%` }} /></span>
              <span className="unit-chevron" aria-hidden="true">{open ? "▴" : "▾"}</span>
            </button>
            {open && (
              <ol className="lessons">
                {u.lessons.map((l) => {
                  const isCurrent = current?.unit === i && current.lesson === l.index;
                  const label = `${u.title} · leçon ${l.index + 1}`;
                  return (
                    <li key={l.index} className="lesson" style={{ "--dx": ZIGZAG[l.index % ZIGZAG.length] } as CSSProperties}>
                      {isCurrent && <span className="lesson-bubble">{l.answered ? "Continuer" : "Commencer"}</span>}
                      <button type="button" className={`node ${l.state}${isCurrent ? " current" : ""}`}
                        disabled={l.state === "locked"} data-lesson={l.index + 1}
                        aria-label={`Leçon ${l.index + 1} (${l.questions.length} QCM) : ${NODE_LABEL[l.state]}`}
                        title={l.state === "locked" ? "Termine la leçon précédente pour la débloquer (le mode libre reste ouvert)" : `${l.correct} / ${l.questions.length} justes`}
                        onClick={() => onStart(l.questions, label)}>
                        <span aria-hidden="true">{NODE_ICON[l.state]}</span>
                      </button>
                      <span className="lesson-score">{l.answered ? `${l.correct}/${l.questions.length}` : `${l.questions.length} QCM`}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        );
      })}
    </section>
  );
}
