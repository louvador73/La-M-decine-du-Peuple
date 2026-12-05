import { describe, expect, it } from "vitest";
import { PARTIELS, discordances, gradeQuestion, normalizeAnswer, qrocCorrect, scored, total, type PartielQuestion } from "./partiels";

const q = (type: PartielQuestion["type"], correct: (boolean | null)[], answers?: string[]): PartielQuestion => ({
  id: "t", num: "1", part: 0, type, stem: "", photos: [], blocks: [], answers,
  options: correct.map((c, i) => ({ key: "ABCDE"[i], text: "", correct: c })),
});

describe("partiels : barème", () => {
  const qrm = q("QRM", [true, false, true, false, false]);
  it("compte les discordances", () => {
    expect(discordances(qrm, ["A", "C"])).toBe(0);
    expect(discordances(qrm, ["A"])).toBe(1);
    expect(discordances(qrm, ["A", "B"])).toBe(2);
    expect(discordances(qrm, ["B", "D", "E"])).toBe(5);
  });
  it("1 / 0,5 / 0,2 / 0 selon les discordances", () => {
    expect(gradeQuestion(qrm, { selected: ["A", "C"] })).toBe(1);
    expect(gradeQuestion(qrm, { selected: ["A", "C", "D"] })).toBe(0.5);
    expect(gradeQuestion(qrm, { selected: ["A", "B", "C", "D"] })).toBe(0.2);
    expect(gradeQuestion(qrm, { selected: ["B", "D", "E"] })).toBe(0);
    expect(gradeQuestion(qrm, { selected: [] })).toBe(0);
    expect(gradeQuestion(qrm, undefined)).toBe(0);
  });
  it("ignore les propositions dont la correction est inconnue", () => {
    const unk = q("QRM", [null, true, true, false, true]);
    expect(gradeQuestion(unk, { selected: ["B", "C", "E"] })).toBe(1);
    expect(gradeQuestion(unk, { selected: ["A", "B", "C", "E"] })).toBe(1);
  });
  it("QRU : tout ou rien", () => {
    const qru = q("QRU", [false, false, true, false, false]);
    expect(gradeQuestion(qru, { selected: ["C"] })).toBe(1);
    expect(gradeQuestion(qru, { selected: ["B"] })).toBe(0);
  });
  it("QROC : réponse normalisée", () => {
    const qroc = q("QROC", [], ["1,5", "3/2"]);
    expect(qrocCorrect(qroc, " 1.5 ")).toBe(true);
    expect(qrocCorrect(qroc, "2")).toBe(false);
    expect(normalizeAnswer("Clostridioides  Difficile.")).toBe("clostridioides difficile");
    expect(gradeQuestion(qroc, { selected: [], text: "3/2" })).toBe(1);
  });
  it("note sur 20", () => {
    expect(total([1, 0.5, 0.2, 0], 4)).toEqual({ points: 1.7, on20: 8.5 });
  });
});

describe("partiels : données", () => {
  it("chaque épreuve est cohérente", () => {
    expect(PARTIELS.map((p) => p.id)).toEqual(["cardio", "infectio", "lca", "sante-publique", "medecine-legale"]);
    for (const p of PARTIELS) {
      for (const x of p.questions) {
        if (x.type === "QROC") expect(x.answers?.length).toBeGreaterThan(0);
        else expect(x.options).toHaveLength(5);
      }
    }
    expect(scored(PARTIELS[0])).toHaveLength(39); // cardio : 41 questions dont 2 neutralisées
    const all = PARTIELS.flatMap((p) => p.questions);
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
  });
});
