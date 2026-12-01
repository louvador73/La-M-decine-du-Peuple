// Parcours de l'accueil, à la manière d'un jeu : chaque UE est une section, chaque SEPI (ou annale, ou chapitre)
// une unité, et chaque leçon un paquet de 10 QCM isolés de cette unité. Une leçon est « faite » quand tous ses QCM
// ont été répondus, « en or » quand la dernière réponse à chacun est juste. La leçon suivante se débloque quand
// la précédente est faite ; le mode libre, lui, reste ouvert à tout.
import type { Attempt, Question, Tag } from "../types";

export const LESSON_SIZE = 10;

export type LessonState = "locked" | "open" | "done" | "gold";

export interface Lesson {
  index: number;          // rang dans l'unité (0, 1, 2…)
  questions: Question[];
  answered: number;       // QCM déjà répondus
  correct: number;        // QCM dont la dernière réponse est juste
  state: LessonState;
}

export interface Unit {
  key: string;            // identifiant stable (tag ou « autres »)
  title: string;
  kind: string;           // SEPI, Annales, Chapitre…
  lessons: Lesson[];
  done: number;           // leçons faites (or compris)
  gold: number;
}

// Ordre des sortes d'unités : les SEPI d'abord (le cours), puis les annales, puis les chapitres.
const UNIT_KINDS = ["SEPI", "Annales", "Chapitre"];

const byName = (a: string, b: string) => a.localeCompare(b, "fr", { numeric: true, sensitivity: "base" });

// Nom court d'une unité : « Cardio · SEPI 5 » devient « SEPI 5 » (l'UE est déjà le titre de la section).
export function unitTitle(name: string): string {
  const i = name.indexOf(" · ");
  return i >= 0 ? name.slice(i + 3) : name;
}

export function buildPath(ueId: string, questions: Question[], tags: Tag[], last: Map<string, Attempt>): Unit[] {
  const tagById = new Map(tags.map((t) => [t.id, t]));
  const groups = new Map<string, { tag: Tag | null; kind: string; qs: Question[] }>();
  const inUe = questions
    .filter((q) => !q.case_id && q.tag_ids.includes(ueId))
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || (a.created_at ?? "").localeCompare(b.created_at ?? "") || a.id.localeCompare(b.id));
  for (const q of inUe) {
    let tag: Tag | null = null;
    let kind = "Autres";
    for (const k of UNIT_KINDS) {
      const found = q.tag_ids.map((id) => tagById.get(id)).find((t) => t?.category === k);
      if (found) { tag = found; kind = k; break; }
    }
    const key = tag?.id ?? "autres";
    const g = groups.get(key) ?? { tag, kind, qs: [] };
    g.qs.push(q);
    groups.set(key, g);
  }
  const rank = (kind: string) => (UNIT_KINDS.indexOf(kind) + UNIT_KINDS.length + 1) % (UNIT_KINDS.length + 1);
  return [...groups.entries()]
    .sort(([, a], [, b]) => rank(a.kind) - rank(b.kind) || byName(a.tag?.name ?? "", b.tag?.name ?? ""))
    .map(([key, g]) => {
      const lessons: Lesson[] = [];
      for (let i = 0; i < g.qs.length; i += LESSON_SIZE) {
        const qs = g.qs.slice(i, i + LESSON_SIZE);
        const answered = qs.filter((q) => last.has(q.id)).length;
        const correct = qs.filter((q) => last.get(q.id)?.score === 1).length;
        const prevDone = lessons.length === 0 || lessons[lessons.length - 1].state === "done" || lessons[lessons.length - 1].state === "gold";
        const state: LessonState = correct === qs.length ? "gold" : answered === qs.length ? "done" : prevDone || answered > 0 ? "open" : "locked";
        lessons.push({ index: lessons.length, questions: qs, answered, correct, state });
      }
      return {
        key, kind: g.kind, title: g.tag ? unitTitle(g.tag.name) : "Autres QCM", lessons,
        done: lessons.filter((l) => l.state === "done" || l.state === "gold").length,
        gold: lessons.filter((l) => l.state === "gold").length,
      };
    });
}

// Leçon à faire maintenant : la première ouverte et pas encore finie, dans l'ordre du parcours.
export function currentLesson(units: Unit[]): { unit: number; lesson: number } | null {
  for (let u = 0; u < units.length; u++) {
    const l = units[u].lessons.findIndex((x) => x.state === "open");
    if (l >= 0) return { unit: u, lesson: l };
  }
  return null;
}
