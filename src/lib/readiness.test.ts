import { describe, expect, it } from "vitest";
import type { Attempt, Card, Question, Tag } from "../types";
import { buildReadiness, examTime, recentExam, readyLevel, weakSession } from "./readiness";

const ue: Tag = { id: "ue", name: "Cardiologie", category: "UE", color: null, level: "D1", exam_at: "2026-12-10T08:00:00Z" };
const s1: Tag = { id: "s1", name: "Cardio · SEPI 1", category: "SEPI", color: null };
const s2: Tag = { id: "s2", name: "Cardio · SEPI 2", category: "SEPI", color: null };
const q = (id: string, tags: string[], case_id: string | null = null): Question => ({
  id, bank_id: null, type: "multiple", stem: id, image_url: null, options: [], accepted_answers: [], explanation: null,
  source: null, position: null, case_id, tag_ids: ["ue", ...tags],
});
const at = (id: string, score: number, day = 1): Attempt => ({ question_id: id, mode: "libre", score, discordances: 0, created_at: `2026-11-${String(day).padStart(2, "0")}T10:00:00Z` });
const card = (id: string, state: Card["state"]): Card => ({ question_id: id, state, stability: null, difficulty: null, due: "2026-12-01", last_review: null, interval_days: null, reps: 1, lapses: 0, streak: 0 });

// 10 QCM au SEPI 1, 10 au SEPI 2, 2 sans SEPI, et un dossier progressif (exclu du calcul).
const questions = [
  ...Array.from({ length: 10 }, (_, i) => q(`a${i}`, ["s1"])),
  ...Array.from({ length: 10 }, (_, i) => q(`b${i}`, ["s2"])),
  q("c0", []), q("c1", []),
  q("dp", ["s1"], "case"),
];
const tags = [ue, s1, s2];
const NOW = new Date(2026, 10, 25, 12);

describe("prêt pour le partiel", () => {
  it("seuils : rouge sous 40 %, orange jusqu'à 70 %, vert au-dessus", () => {
    expect(readyLevel(0.39)).toBe("red");
    expect(readyLevel(0.4)).toBe("orange");
    expect(readyLevel(0.69)).toBe("orange");
    expect(readyLevel(0.7)).toBe("green");
  });

  it("maîtrise = moyenne de la dernière note, jamais fait = 0, ancré = 1, dossiers exclus", () => {
    const attempts = [at("a0", 0, 1), at("a0", 1, 2), at("a1", 0.5), at("b0", 0)];
    const [r] = buildReadiness(questions, tags, attempts, [card("b0", "ancre")], NOW);
    expect(r.total).toBe(22);
    expect(r.done).toBe(3);
    expect(r.mastery).toBeCloseTo((1 + 0.5 + 1) / 22);
    const sepi1 = r.parts.find((p) => p.key === "s1")!;
    expect(sepi1.total).toBe(10);
    expect(sepi1.mastery).toBeCloseTo(0.15);
    expect(r.parts.find((p) => p.key === "autres")?.title).toBe("Autres QCM");
    expect(r.examAt).toBe(Date.parse("2026-12-10T08:00:00Z"));
  });

  it("point faible = SEPI le moins maîtrisé d'au moins 5 QCM ; session : ratés, puis jamais faits, puis réussis", () => {
    const attempts = [
      ...Array.from({ length: 10 }, (_, i) => at(`a${i}`, 1)),
      at("b0", 0.2), at("b1", 0.6), at("b2", 1),
    ];
    const [r] = buildReadiness(questions, tags, attempts, [], NOW);
    expect(r.weakest?.key).toBe("s2"); // « Autres QCM » (2 QCM) est plus faible mais trop petit
    const session = weakSession(r.weakest!, attempts, [], 20, () => 0.5);
    expect(session.slice(0, 2).map((x) => x.id)).toEqual(["b0", "b1"]);
    expect(session.at(-1)!.id).toBe("b2");
    expect(session).toHaveLength(10);
  });

  it("UE trop petite : pas de jauge ; partiel passé : pas de compte à rebours", () => {
    expect(buildReadiness(questions.slice(0, 5), tags, [], [], NOW)).toEqual([]);
    expect(examTime("2026-11-20T08:00:00Z", NOW.getTime())).toBeNull();
    expect(examTime("2026-11-26T08:00:00Z", NOW.getTime())).toBe(Date.parse("2026-11-26T08:00:00Z"));
    expect(examTime(null, NOW.getTime())).toBeNull();
  });
});

describe("recentExam", () => {
  const ue = (exam_at: string | null) => ({ id: exam_at ?? "x", name: "UE", category: "UE", color: null, exam_at }) as unknown as Tag;
  const now = Date.parse("2026-11-26T12:00:00Z");
  it("renvoie le partiel passé récent, rien s'il en reste un à venir ou s'il est trop ancien", () => {
    expect(recentExam([ue("2026-11-26T08:00:00Z")], now)).toBe(Date.parse("2026-11-26T08:00:00Z"));
    expect(recentExam([ue("2026-11-26T08:00:00Z"), ue("2026-12-10T08:00:00Z")], now)).toBeNull();
    expect(recentExam([ue("2026-10-01T08:00:00Z")], now)).toBeNull();
    expect(recentExam([ue(null)], now)).toBeNull();
  });
});
