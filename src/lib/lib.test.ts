import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Attempt, Question } from "../types";
import { caseRuns } from "./caseRuns";
import { partFor } from "./caseParts";
import { parseImport, parseTag } from "./importFormat";
import { gradeFor, normalize, scoreAnswer } from "./scoring";
import { DAY, isDue, review, startOfDay, type Grade, type Schedule } from "./srs";
import { levelFor, rankFor, ranksFor, seasonOf, streakFor, xpFor } from "./game";
import { scopeLibrary, withoutReported } from "./levels";
import { NEWS, newsFor } from "./news";
import { shuffleOptions } from "./shuffle";
import { buildPath, currentLesson } from "./path";

const T0 = new Date(2026, 9, 25, 10).getTime();

function run(grades: Grade[]) {
  let s: Schedule | null = null;
  let t = T0;
  const intervals: number[] = [];
  for (const g of grades) {
    s = review(s, g, t);
    intervals.push(s.interval!);
    t = s.due + 10 * 3600_000;
  }
  return { s: s!, intervals };
}

describe("ancrage (FSRS)", () => {
  it("un QCM raté revient le lendemain", () => {
    const { s } = run([1]);
    expect(s.due).toBe(startOfDay(T0) + DAY);
    expect(s.state).toBe("ancrage");
  });

  it("les intervalles s'allongent avec les réussites puis le QCM est ancré", () => {
    const { s, intervals } = run([1, 3, 3, 3, 3]);
    for (let i = 2; i < intervals.length; i++) expect(intervals[i]).toBeGreaterThan(intervals[i - 1]);
    expect(s.state).toBe("ancre");
  });

  it("ancré après 4 réussites sur 4 jours différents, pas avant", () => {
    expect(run([1, 3, 3, 3]).s.state).toBe("ancrage");
    expect(run([1, 3, 3, 3, 3]).s.state).toBe("ancre");
  });

  it("plusieurs réussites le même jour ne comptent qu'une fois", () => {
    let s = review(null, 1, T0);
    for (let i = 1; i <= 6; i++) s = review(s, 3, T0 + i * 60_000);
    expect(s.streak).toBe(0);
    s = review(s, 3, T0 + DAY);
    expect(s.streak).toBe(1);
  });

  it("un échec remet à zéro la série", () => {
    const { s } = run([3, 3, 1]);
    expect(s.streak).toBe(0);
    expect(s.lapses).toBe(1);
    expect(s.interval).toBe(1);
  });

  it("isDue tient compte de la journée entière", () => {
    const { s } = run([1]);
    expect(isDue(s, T0)).toBe(false);
    expect(isDue(s, T0 + DAY)).toBe(true);
  });
});

const qcm = (type: Question["type"], correct: string[], accepted: string[] = []): Question => ({
  id: "x", bank_id: null, type, stem: "?", image_url: null, explanation: null, source: null, position: 1, tag_ids: [],
  accepted_answers: accepted,
  options: ["A", "B", "C", "D", "E"].map((key) => ({ key, text: key, correct: correct.includes(key) })),
});

describe("notation", () => {
  it("QCM multiple : barème en discordances", () => {
    const q = qcm("multiple", ["A", "B"]);
    expect(scoreAnswer(q, { selected: ["A", "B"], text: "" }).score).toBe(1);
    expect(scoreAnswer(q, { selected: ["A"], text: "" }).score).toBe(0.5);
    expect(scoreAnswer(q, { selected: ["A", "C"], text: "" }).score).toBe(0.2);
    expect(scoreAnswer(q, { selected: ["C", "D", "E"], text: "" }).score).toBe(0);
  });

  it("QCM à réponse unique : tout ou rien", () => {
    const q = qcm("single", ["C"]);
    expect(scoreAnswer(q, { selected: ["C"], text: "" }).correct).toBe(true);
    expect(scoreAnswer(q, { selected: ["B"], text: "" }).score).toBe(0);
  });

  it("QROC : accents, majuscules et espaces ignorés", () => {
    const q = qcm("qroc", [], ["Furosémide", "Lasilix"]);
    expect(scoreAnswer(q, { selected: [], text: "  furosemide " }).correct).toBe(true);
    expect(scoreAnswer(q, { selected: [], text: "LASILIX" }).correct).toBe(true);
    expect(scoreAnswer(q, { selected: [], text: "bumétanide" }).correct).toBe(false);
    expect(normalize("Œdème aigu")).toBe(normalize("oedeme  AIGU"));
  });

  it("notes d'ancrage", () => {
    const m = qcm("multiple", ["A"]);
    expect(gradeFor(m, { score: 1, discordances: 0, correct: true }, null)).toBe(3);
    expect(gradeFor(m, { score: 1, discordances: 0, correct: true }, "hesitated")).toBe(2);
    expect(gradeFor(m, { score: 1, discordances: 0, correct: true }, "easy")).toBe(4);
    expect(gradeFor(m, { score: 0.5, discordances: 1, correct: false }, null)).toBe(2);
    expect(gradeFor(m, { score: 0.2, discordances: 2, correct: false }, null)).toBe(1);
  });
});

describe("import", () => {
  it("lit l'annale SQI 2024", () => {
    const r = parseImport(readFileSync("seed/sqi-2024.json", "utf8"));
    expect(r.errors).toEqual([]);
    expect(r.bank).toBe("Annale SQI 2024");
    expect(r.questions).toHaveLength(23);
    const q7 = r.questions.find((q) => q.position === 7)!;
    expect(q7.image).toBe("sqi24-q7-coronarographie.jpg");
    expect(q7.options.filter((o) => o.correct).map((o) => o.key)).toEqual(["B", "D"]);
    expect(q7.tags).toContainEqual({ category: "UE", name: "UE 2 - Cardio" });
    expect(q7.options[0].explanation).toBeTruthy();
  });

  it("signale les erreurs sans bloquer les QCM valides", () => {
    const r = parseImport(JSON.stringify({
      qcm: [
        { type: "unique", enonce: "Q1", propositions: ["a", "b"], reponses: "AB" },
        { type: "qroc", enonce: "Q2", reponses_acceptees: ["x"] },
        { enonce: "", propositions: { A: "a" } },
      ],
    }));
    expect(r.questions).toHaveLength(1);
    expect(r.errors).toHaveLength(2);
  });

  it("accepte un bloc de code collé depuis Claude", () => {
    const r = parseImport("```json\n[{\"enonce\":\"Q\",\"propositions\":{\"A\":\"a\",\"B\":\"b\"},\"reponses\":[\"A\"]}]\n```");
    expect(r.errors).toEqual([]);
    expect(r.questions[0].type).toBe("multiple");
  });

  it("catégories de tags", () => {
    expect(parseTag("item 232")).toEqual({ category: "Item", name: "Item 232" });
    expect(parseTag("Matière: Cardiologie")).toEqual({ category: "Matière", name: "Cardiologie" });
    expect(parseTag("Pharmaco")).toEqual({ category: "Matière", name: "Pharmaco" });
  });
});

describe("accueil ludique", () => {
  const at = (daysAgo: number) => ({ created_at: new Date(T0 - daysAgo * DAY).toISOString() });

  it("calcule l'XP, le niveau et le grade", () => {
    expect(xpFor([{ score: 1 }, { score: 0 }, { score: 0.5 }])).toBe(20 + 10 + 15);
    expect(levelFor(0)).toEqual({ level: 0, into: 0, needed: 100 });
    expect(levelFor(150)).toEqual({ level: 1, into: 50, needed: 100 });
    expect(levelFor(250)).toEqual({ level: 2, into: 50, needed: 200 });
    expect(rankFor(0)).toBe("Tahane");
    expect(rankFor(1)).toBe("P1 fébrile en pré-rentrée");
    expect(rankFor(4)).toBe("P1 aguerri");
    expect(rankFor(8)).toBe("Externe");
    expect(rankFor(16)).toBe("Docteur");
    expect(rankFor(29)).toBe("Professeur");
    expect(rankFor(40)).toBe("PU-PH");
  });

  it("donne les grades de la filière (pharma à part, kiné = médecine)", () => {
    expect(rankFor(0, "pharma")).toBe("Farhane");
    expect(rankFor(2, "pharma")).toBe("P1 fébrile en pré-rentrée");
    expect(rankFor(5, "pharma")).toBe("Bicraveur de doliprane");
    expect(rankFor(9, "pharma")).toBe("Stagiaire d'officine");
    expect(rankFor(12, "pharma")).toBe("Externe en pharmacie");
    expect(rankFor(16, "pharma")).toBe("Interne en pharmacie");
    expect(rankFor(20, "pharma")).toBe("Docteur en pharmacie");
    expect(rankFor(29, "pharma")).toBe("Pharmacien titulaire");
    expect(rankFor(40, "pharma")).toBe("PU-PH");
    expect(rankFor(8, "medecine")).toBe("Externe");
    expect(rankFor(0, "kine")).toBe("Tahane");
    expect(ranksFor("pharma").map((r) => r.level)).toEqual(ranksFor("medecine").map((r) => r.level));
  });

  it("compte la série de jours consécutifs", () => {
    expect(streakFor([], T0)).toBe(0);
    expect(streakFor([at(0), at(0), at(1), at(2), at(4)], T0)).toBe(3);
    expect(streakFor([at(1), at(2)], T0)).toBe(2);
    expect(streakFor([at(2)], T0)).toBe(0);
  });
});

describe("dossiers progressifs à l'import", () => {
  const q = (stem: string) => ({ type: "unique", enonce: stem, propositions: { A: "oui", B: "non" }, reponses: ["A"] });

  it("garde l'ordre des questions et les rattache à leur dossier", () => {
    const r = parseImport(JSON.stringify({
      banque: "DP", tags: ["UE 2 - Cardio"],
      qcm: [q("Question seule")],
      dossiers: [{ titre: "Douleur thoracique", enonce: "Homme de 62 ans…", tags: ["Item 334"], questions: [q("Q1"), q("Q2"), q("Q3")] }],
    }));
    expect(r.errors).toEqual([]);
    expect(r.cases).toEqual([{ title: "Douleur thoracique", intro: "Homme de 62 ans…", image: null }]);
    const inCase = r.questions.filter((d) => d.caseIndex === 0);
    expect(inCase.map((d) => [d.stem, d.step])).toEqual([["Q1", 1], ["Q2", 2], ["Q3", 3]]);
    expect(inCase[0].tags.map((t) => t.name)).toEqual(["UE 2 - Cardio", "Item 334"]);
    expect(r.questions.find((d) => d.stem === "Question seule")!.caseIndex).toBeUndefined();
  });

  it("écarte un dossier dont une question est invalide", () => {
    const r = parseImport(JSON.stringify({
      dossiers: [{ titre: "Cas", enonce: "…", questions: [q("Q1"), { type: "unique", enonce: "Q2", propositions: { A: "a", B: "b" }, reponses: [] }] }],
    }));
    expect(r.cases).toEqual([]);
    expect(r.questions).toEqual([]);
    expect(r.errors[0]).toContain("Cas, question 2");
  });
});

describe("saisons du classement", () => {
  it("octobre 2026 est l'échauffement, novembre la saison 1", () => {
    expect(seasonOf(new Date(2026, 9, 26))).toBe(0);
    expect(seasonOf(new Date(2026, 10, 1))).toBe(1);
    expect(seasonOf(new Date(2026, 11, 15))).toBe(2);
    expect(seasonOf(new Date(2027, 0, 3))).toBe(3);
  });
});

describe("espaces par année", () => {
  const tags = [
    { id: "cardio", name: "Cardiologie", category: "UE", color: null, level: "D1" },
    { id: "endoc", name: "Endocrinologie", category: "UE", color: null, level: "P2" },
    { id: "claude", name: "Claude", category: "Source", color: null },
  ];
  const q = (id: string, tag_ids: string[], case_id: string | null = null) => ({ id, tag_ids, case_id }) as unknown as Question;
  const raw = {
    questions: [q("d1", ["cardio", "claude"]), q("p2", ["endoc"], "dp-p2"), q("libre", ["claude"])],
    tags, banks: [],
    cases: [{ id: "dp-p2" }] as never[],
  };

  it("un étudiant P2 ne voit que les UE de P2 (et les QCM sans UE)", () => {
    const s = scopeLibrary(raw, "P2");
    expect(s.questions.map((x) => x.id)).toEqual(["p2", "libre"]);
    expect(s.tags.map((t) => t.id)).toEqual(["endoc", "claude"]);
    expect(s.cases).toHaveLength(1);
    expect([...s.hiddenUeNames]).toEqual(["Cardiologie"]);
  });

  it("un étudiant D1 ne voit pas les dossiers de P2 ; sans année, tout est visible", () => {
    const s = scopeLibrary(raw, "D1");
    expect(s.questions.map((x) => x.id)).toEqual(["d1", "libre"]);
    expect(s.cases).toHaveLength(0);
    expect(scopeLibrary(raw, null).questions).toHaveLength(3);
  });

  it("une P2 avec l'année D1 en plus voit les deux années", () => {
    const s = scopeLibrary(raw, ["P2", "D1"]);
    expect(s.questions).toHaveLength(3);
    expect(s.hiddenUeNames.size).toBe(0);
    expect(scopeLibrary(raw, ["P2"]).questions.map((x) => x.id)).toEqual(["p2", "libre"]);
  });

  it("une UE partagée entre deux années (« D1,P2 ») est vue par les deux", () => {
    const shared = { ...raw, tags: [...tags, { id: "epi", name: "Épidémio", category: "UE", color: null, level: "D1,P2" }] as typeof tags,
      questions: [...raw.questions, q("epi", ["epi"])] };
    expect(scopeLibrary(shared, "D1").questions.map((x) => x.id)).toContain("epi");
    expect(scopeLibrary(shared, "P2").questions.map((x) => x.id)).toContain("epi");
    expect(scopeLibrary(shared, "K3").questions.map((x) => x.id)).not.toContain("epi");
  });

  it("les QCM signalés par le joueur sont mis de côté, avec tout leur dossier", () => {
    const s = withoutReported(raw, new Set(["p2", "libre"]));
    expect(s.questions.map((x) => x.id)).toEqual(["d1"]);
    expect(s.cases).toHaveLength(0);
    expect(withoutReported(raw, new Set())).toBe(raw);
  });
});

describe("essais des dossiers progressifs", () => {
  const qs = [1, 2, 3].map((n) => ({ id: `q${n}`, case_step: n }) as unknown as Question);
  const at = (q: string, score: number, iso: string, mode: "libre" | "colle" = "libre") =>
    ({ question_id: q, score, mode, discordances: 0, created_at: iso }) as Attempt;
  it("sépare les essais quand on recommence le dossier, et note les essais incomplets", () => {
    const runs = caseRuns(qs, [
      at("q1", 1, "2026-11-01T10:00:00Z"), at("q2", 0.5, "2026-11-01T10:02:00Z"), at("q3", 1, "2026-11-01T10:04:00Z"),
      at("q1", 1, "2026-11-02T09:00:00Z", "colle"), at("q2", 1, "2026-11-02T09:01:00Z", "colle"),
      at("autre", 1, "2026-11-02T09:02:00Z"),
    ]);
    expect(runs).toHaveLength(2);
    expect(runs[0]).toMatchObject({ answered: 3, total: 3, score: 2.5, exam: false });
    expect(runs[1]).toMatchObject({ answered: 2, score: 2, exam: true });
  });
  it("garde un dossier repris plus tard dans le même essai, et ignore l'ancrage", () => {
    const runs = caseRuns(qs, [
      at("q1", 1, "2026-11-01T10:00:00Z"), at("q1", 0, "2026-11-02T08:00:00Z", "ancrage" as "libre"),
      at("q2", 1, "2026-11-03T18:00:00Z"),
    ]);
    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({ answered: 2, last: 2, start: "2026-11-01T10:00:00Z", end: "2026-11-03T18:00:00Z" });
  });
});

describe("glossaire du lecteur d'article", () => {
  it("normalise ligatures, tirets typographiques et ponctuation", async () => {
    const { normalizeWord, glossary, glossaryPhrase } = await import("./glossary");
    expect(normalizeWord("ﬁbrosis,")).toBe("fibrosis");
    expect(normalizeWord("case–control")).toBe("case-control");
    expect(glossary("ﬁbrosis")).toBe("fibrose");
    expect(glossary("Confounders")).toBe("facteurs de confusion");
    expect(glossary("case–control")).toBe("cas-témoins");
    expect(glossaryPhrase(["odds", "ratio", "was"])?.fr).toBe("odds ratio (rapport de cotes)");
  });
});

describe("abréviations des articles", () => {
  it("trouve les définitions « forme longue (ABR) » et la liste courante", async () => {
    const { extractAbbreviations, findAbbrev } = await import("./abbrev");
    const text = "Smoking is a risk factor for developing severe pulmonary fibrosis (PF), including idiopathic pulmonary fibrosis (IPF). "
      + "Patients with acute myocardial infarction (AMI) were included, and long-term oxygen therapy (LTOT) was recorded. The area (95% CI 0.95 to 0.98).";
    const found = extractAbbreviations(text);
    expect(found.PF).toBe("pulmonary fibrosis");
    expect(found.IPF).toBe("idiopathic pulmonary fibrosis");
    expect(found.AMI).toBe("acute myocardial infarction");
    expect(found.LTOT).toBe("long-term oxygen therapy");
    expect(found.CI).toBeUndefined();
    expect(findAbbrev("PF),", found)).toMatchObject({ long: "pulmonary fibrosis", from: "article", fr: "fibrose pulmonaire" });
    expect(findAbbrev("IPF", { PF: "pulmonary fibrosis", IPF: "idiopathic PF" })?.long).toBe("idiopathic pulmonary fibrosis");
    expect(findAbbrev("NPV", found)).toMatchObject({ long: "negative predictive value", from: "courante" });
    expect(findAbbrev("The", found)).toBeNull();
  });
});

describe("traduction du lecteur d'article", () => {
  it("dictionnaire relu des articles, puis choix prudent parmi les propositions de MyMemory", async () => {
    const { dictionary, pickTranslation } = await import("./translate");
    expect(dictionary("cornerstones")).toContain("pierres angulaires");
    expect(dictionary("striking")).toContain("frappant");
    expect(dictionary("enrolled")).toBeNull(); // dans le glossaire, pas dans le dictionnaire
    const mm = (matches: object[]) => ({ top: "", matches: matches as never[] });
    expect(pickTranslation("cornerstones", mm([
      { segment: "cornerstones", translation: "Cornerstones Kumasi", quality: 80, "created-by": "Wikipedia" },
      { segment: "cornerstones", translation: "pierres angulaires", quality: 70, "created-by": "MT!" },
    ]))).toBe("pierres angulaires");
    expect(pickTranslation("warrant", mm([
      { segment: "warrant", translation: " reçu de marchandises, (déposées en douane)", quality: 74 },
      { segment: "warrant", translation: "mandat", quality: 68 },
      { segment: "warrant", translation: "e", quality: 74 },
    ]))).toBe("mandat");
  });
});

describe("jeu Gram + / Gram −", () => {
  it("chaque germe est unique et a une coloration et une forme", async () => {
    const { GERMS } = await import("./gram");
    expect(new Set(GERMS.map((g) => g.name)).size).toBe(GERMS.length);
    expect(GERMS.every((g) => (g.gram === "+" || g.gram === "-") && g.shape.length > 3 && /^SEPI \d+$/.test(g.sepi))).toBe(true);
    expect(GERMS.filter((g) => g.gram === "+").length).toBeGreaterThanOrEqual(15);
    expect(GERMS.filter((g) => g.gram === "-").length).toBeGreaterThanOrEqual(15);
    expect(GERMS.find((g) => g.name === "Escherichia coli")?.gram).toBe("-");
    expect(GERMS.find((g) => g.name === "Staphylococcus aureus")?.gram).toBe("+");
  });
});

describe("ordre des QCM d'une session", () => {
  it("aléatoire, jamais faits d'abord, nouveau tirage à chaque fois", async () => {
    const { unseenFirst } = await import("./shuffle");
    const qs = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}` }));
    const seen = new Set(qs.filter((_, i) => i % 3 === 0).map((q) => q.id)); // 10 déjà faits
    const a = unseenFirst(qs, (id) => seen.has(id));
    expect(a).toHaveLength(30);
    expect(new Set(a.map((q) => q.id)).size).toBe(30);
    expect(a.slice(0, 20).every((q) => !seen.has(q.id))).toBe(true);
    expect(a.slice(20).every((q) => seen.has(q.id))).toBe(true);
    const draws = new Set(Array.from({ length: 10 }, () => unseenFirst(qs, (id) => seen.has(id)).map((q) => q.id).join()));
    expect(draws.size).toBeGreaterThan(1);
  });

  it("ancrage : les plus en retard restent devant, les ex aequo sont mélangés", async () => {
    const { shuffleTies } = await import("./shuffle");
    // jour 1 : 15 QCM (les plus en retard), jour 2 : 15 QCM, jour 3 : 15 QCM.
    const cards = Array.from({ length: 45 }, (_, i) => ({ id: `q${i}`, day: 1 + Math.floor(i / 15) }));
    const cmp = (a: { day: number }, b: { day: number }) => a.day - b.day;
    const a = shuffleTies([...cards].reverse(), cmp);
    expect(a).toHaveLength(45);
    expect(new Set(a.map((c) => c.id)).size).toBe(45);
    expect(a.map((c) => c.day)).toEqual(cards.map((c) => c.day)); // l'ordre des jours est respecté
    const orders = new Set(Array.from({ length: 10 }, () => shuffleTies(cards, cmp).map((c) => c.id).join()));
    expect(orders.size).toBeGreaterThan(1); // l'ordre à l'intérieur d'un jour change d'un tirage à l'autre
  });
});

describe("atlas de radiologie", () => {
  it("chaque coupe a des structures nommées une seule fois, avec une place pour le numéro", async () => {
    const { RADIO_SLICES, anchor, labelLayout } = await import("./radio");
    expect(RADIO_SLICES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(RADIO_SLICES.map((s) => s.id)).size).toBe(RADIO_SLICES.length);
    for (const s of RADIO_SLICES) {
      const names = s.structures.map((x) => x.name);
      expect(new Set(names).size, s.id).toBe(names.length);
      for (const st of s.structures) {
        if (!st.shapes[0].e) expect(st.at, `${s.id} : ${st.name}`).toBeDefined();
        const [x, y] = anchor(st);
        expect(x > 0 && x < 400 && y > 0 && y < 300, `${s.id} : ${st.name}`).toBe(true);
      }
      expect(labelLayout(s)).toHaveLength(s.structures.length);
      expect(s.signs.length).toBeGreaterThan(0);
    }
  });
  it("propose 4 choix distincts dont la bonne réponse", async () => {
    const { RADIO_SLICES, structureChoices, diagnosisChoices } = await import("./radio");
    const { shuffle } = await import("./shuffle");
    const a = RADIO_SLICES[0];
    const c = structureChoices(a, a.structures[0].name, RADIO_SLICES, shuffle);
    expect(new Set(c).size).toBe(4);
    expect(c).toContain(a.structures[0].name);
    const p = RADIO_SLICES.find((s) => s.group === "Sémiologie")!;
    const d = diagnosisChoices(p, RADIO_SLICES, shuffle);
    expect(new Set(d).size).toBe(4);
    expect(d).toContain(p.title);
  });
});

describe("images du cours de radiologie", () => {
  it("chaque image a un id unique, et chaque schéma renvoie à des images qui existent", async () => {
    const { RADIO_IMAGES, RADIO_IMAGE_FAMILIES } = await import("./radioImages");
    const { RADIO_SLICES } = await import("./radio");
    const ids = new Set(RADIO_IMAGES.map((i) => i.id));
    expect(ids.size).toBe(RADIO_IMAGES.length);
    for (const im of RADIO_IMAGES) {
      expect(RADIO_IMAGE_FAMILIES as readonly string[]).toContain(im.family);
      expect(im.caption.length, im.id).toBeGreaterThan(20);
    }
    const slices = new Set(RADIO_SLICES.map((s) => s.id));
    for (const im of RADIO_IMAGES) if (im.schema) expect(slices.has(im.schema), `${im.id} → ${im.schema}`).toBe(true);
    expect(RADIO_IMAGES.filter((i) => i.diagnosis).length).toBeGreaterThanOrEqual(25);
    const { quizMarks } = await import("./radioImages");
    expect(RADIO_IMAGES.filter((i) => quizMarks(i).length >= 3).length).toBeGreaterThanOrEqual(10);
    // Quiz « repérer une structure » : chaque repère a sa vue et sa légende, et l'image sans légendes existe.
    const { quizTarget } = await import("./radioImages");
    const { existsSync } = await import("node:fs");
    for (const im of RADIO_IMAGES) {
      const marks = quizMarks(im);
      if (marks.length < 3) continue;
      expect(existsSync(`public/radio-quiz/${im.file}`), im.file).toBe(true);
      for (const [k] of marks) {
        const t = quizTarget(im, k)!;
        const [px, py, pw, ph] = t.panel;
        expect(px >= 0 && py >= 0 && px + pw <= im.w && py + ph <= im.h, `${im.id} : vue dans l'image`).toBe(true);
        expect(t.box[0] + t.box[2] / 2 > px && t.box[1] + t.box[3] / 2 > py, `${im.id} ${k}`).toBe(true);
      }
    }
  });
});

describe("nouveautés", () => {
  it("une annonce datée d'un jour futur reste cachée jusqu'à ce jour (heure de Paris)", () => {
    const items = [{ date: "2026-12-01", icon: "x", title: "demain", text: "" }, { date: "2026-11-30", icon: "x", title: "aujourd'hui", text: "" }];
    expect(newsFor(new Set(), items, new Date("2026-11-30T22:30:00Z")).map((n) => n.title)).toEqual(["aujourd'hui"]);
    expect(newsFor(new Set(), items, new Date("2026-11-30T23:00:00Z")).map((n) => n.title)).toEqual(["demain", "aujourd'hui"]);
  });
  it("sont datées, de la plus récente à la plus ancienne, et filtrées par UE", () => {
    for (const n of NEWS) expect(n.date, n.title).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(NEWS.map((n) => n.date)).toEqual([...NEWS.map((n) => n.date)].sort().reverse());
    const p2 = newsFor(new Set(["Endocrinologie"]));
    expect(p2.length).toBeGreaterThan(0);
    // Un P2 voit les annonces générales et celles de ses UE, jamais celles des UE de D1.
    expect(p2.every((n) => !n.ue || n.ue === "Endocrinologie")).toBe(true);
    const d1 = newsFor(new Set(["Cardiologie", "Infectiologie", "LCA"]));
    expect(d1.every((n) => !n.ue || ["Cardiologie", "Infectiologie", "LCA"].includes(n.ue))).toBe(true);
    expect(d1.some((n) => n.ue === "Appareil locomoteur")).toBe(false);
  });
  it("les pharma ne voient que les annonces qui leur sont destinées, les autres filières rien de changé", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    const items = [
      { date: "2026-12-10", icon: "x", title: "générale", text: "" },
      { date: "2026-12-10", icon: "x", title: "pharma", text: "", filieres: ["pharma"] },
      { date: "2026-12-10", icon: "x", title: "médecine", text: "", filieres: ["medecine"] },
    ];
    expect(newsFor(new Set(), items, now, "pharma").map((n) => n.title)).toEqual(["pharma"]);
    expect(newsFor(new Set(), items, now, "medecine").map((n) => n.title)).toEqual(["générale", "médecine"]);
    expect(newsFor(new Set(), items, now).map((n) => n.title)).toEqual(["générale", "médecine"]);
    expect(newsFor(new Set(), items, now, "kine").map((n) => n.title)).toEqual(["générale"]);
    // Aucune annonce actuelle n'est marquée : le fil des pharma est vide, celui des autres inchangé.
    expect(newsFor(new Set(), NEWS, now, "pharma")).toEqual([]);
    expect(newsFor(new Set(["Cardiologie"]), NEWS, now, "medecine")).toEqual(newsFor(new Set(["Cardiologie"]), NEWS, now));
  });
});

describe("pictogramme des matières", () => {
  it("Médecine légale a sa balance, distincte de la LCA et du livre par défaut", async () => {
    const { subjectStyle } = await import("../components/SubjectIcon");
    const legale = subjectStyle("Médecine légale");
    expect(legale).toBe(subjectStyle("Medecine legale"));
    expect(legale).not.toBe(subjectStyle("LCA"));
    expect(legale).not.toBe(subjectStyle("Une matière inconnue"));
  });
});

describe("succès et combos", async () => {
  const { achievements } = await import("./achievements");
  const { bestRun } = await import("./fx");
  const at = (q: string, score: number, iso: string, mode: Attempt["mode"] = "libre") => ({ question_id: q, score, created_at: iso, mode });
  const base = { questionInfo: new Map([["q1", { ue: "Cardiologie", faculty: true }], ["q2", { ue: "LCA", faculty: false }]]), duelsWon: 0, bestStreak: 0, gramBest: 0, famillesBest: 0, supporter: false };
  const get = (list: ReturnType<typeof achievements>, id: string) => list.find((a) => a.id === id)!;

  it("plus longue suite de bonnes réponses", () => {
    expect(bestRun([true, true, false, true, true, true, false])).toBe(3);
    expect(bestRun([])).toBe(0);
  });

  it("premier pas, remontada et progression", () => {
    const list = achievements({ ...base, attempts: [at("q1", 0.5, "2026-11-09T10:00:00Z"), at("q1", 1, "2026-11-09T11:00:00Z")] });
    expect(get(list, "premier-pas").unlocked).toBe(true);
    expect(get(list, "remontada").unlocked).toBe(true);
    expect(get(list, "centurion").label).toBe("2 / 100");
    expect(get(list, "sniper").unlocked).toBe(false);
  });

  it("noms pharma, mêmes identifiants, Gram masqué en pharma seulement", () => {
    const attempts = [at("q1", 0.5, "2026-11-07T23:30:00Z"), at("q1", 1, "2026-11-08T11:00:00Z")];
    const med = achievements({ ...base, attempts });
    const pharma = achievements({ ...base, attempts }, "pharma");
    expect(get(med, "noctambule").name).toBe("Noctambule");
    expect(get(pharma, "noctambule").name).toBe("Pharmacie de garde");
    expect(get(pharma, "noctambule").unlocked).toBe(true);
    expect(get(pharma, "remontada").name).toBe("Effet rebond");
    expect(get(pharma, "leve-tot").name).toBe("Lève-tôt");
    expect(get(pharma, "marathon").name).toBe("Marathonien");
    expect(pharma.find((a) => a.id === "gram")).toBeUndefined();
    expect(get(med, "gram")).toBeDefined();
    expect(get(achievements({ ...base, attempts }, "kine"), "sniper").name).toBe("Sniper");
  });

  it("horaires à l'heure de Paris et week-end complet", () => {
    // 23 h 30 UTC = 0 h 30 à Paris (heure d'hiver) ; samedi 7 et dimanche 8 novembre 2026.
    const list = achievements({ ...base, attempts: [at("q2", 1, "2026-11-07T23:30:00Z"), at("q2", 1, "2026-11-07T10:00:00Z")] });
    expect(get(list, "noctambule").unlocked).toBe(true);
    expect(get(list, "week-end").unlocked).toBe(true);
    expect(get(list, "leve-tot").unlocked).toBe(false);
  });

  it("sniper, UE et duels", () => {
    const attempts = Array.from({ length: 10 }, (_, i) => at(i % 2 ? "q1" : "q2", 1, `2026-11-09T10:${String(i).padStart(2, "0")}:00Z`));
    const list = achievements({ ...base, attempts, duelsWon: 1 });
    expect(get(list, "sniper").unlocked).toBe(true);
    expect(get(list, "polyvalent").label).toBe("2 / 3");
    expect(get(list, "duelliste").unlocked).toBe(true);
  });
});

describe("récap du mois", async () => {
  const { recapFor, prevMonth, recapMonths, monthLabel } = await import("./recap");
  const at = (q: string, score: number, iso: string) => ({ question_id: q, score, created_at: iso });
  const info = new Map([["c", { ue: "Cardiologie" }], ["i", { ue: "Infectiologie" }]]);
  const attempts = [
    at("c", 1, "2026-11-02T08:00:00Z"), at("c", 0.5, "2026-11-02T09:00:00Z"), at("i", 1, "2026-11-03T19:00:00Z"),
    at("c", 1, "2026-11-03T19:30:00Z"), at("i", 1, "2026-10-20T10:00:00Z"),
  ];
  it("chiffres du mois, matière n°1, meilleur jour", () => {
    const r = recapFor("2026-11", { attempts, questionInfo: info, duels: [{ won: true, finished: true, created_at: "2026-11-04T10:00:00Z" }] });
    expect(r.answers).toBe(4);
    expect(r.prevAnswers).toBe(1);
    expect(r.activeDays).toBe(2);
    expect(r.rate).toBe(75);
    expect(r.ues[0]).toEqual({ name: "Cardiologie", n: 3, rate: 67 });
    expect(r.bestDay?.n).toBe(2);
    expect(r.bestRun).toBe(2);
    expect(r.duelsWon).toBe(1);
    expect(r.xp).toBe(20 + 15 + 20 + 20);
  });
  it("mois", () => {
    expect(prevMonth("2026-01")).toBe("2025-12");
    expect(recapMonths(attempts)).toEqual(["2026-11", "2026-10"]);
    expect(monthLabel("2026-11")).toBe("novembre 2026");
  });
});

describe("shuffleOptions", () => {
  const mk = (texts: string[], case_id: string | null = null) => ({
    id: "q1", case_id, options: texts.map((text, i) => ({ key: String.fromCharCode(65 + i), text })),
  });
  it("mélange en gardant les clés, même ordre pour la même graine", () => {
    const q = mk(["a", "b", "c", "d", "e"]);
    const seeds = Array.from({ length: 20 }, (_, i) => shuffleOptions(q, i).options.map((o) => o.key).join(""));
    expect(new Set(seeds).size).toBeGreaterThan(1);
    expect(shuffleOptions(q, 7)).toEqual(shuffleOptions(q, 7));
    expect(shuffleOptions(q, 3).options.map((o) => o.key).sort().join("")).toBe("ABCDE");
  });
  it("laisse en place « toutes les propositions précédentes sont fausses »", () => {
    const q = mk(["a", "b", "c", "d", "Toutes les propositions précédentes sont fausses"]);
    expect(shuffleOptions(mk(["a", "b", "c", "None of the other answers is true"]), 2).options[3].key).toBe("D");
    for (let s = 0; s < 20; s++) expect(shuffleOptions(q, s).options[4].key).toBe("E");
  });
  it("ne mélange pas les dossiers ni les propositions qui citent une lettre", () => {
    expect(shuffleOptions(mk(["a", "b", "c", "d"], "dossier"), 1).options.map((o) => o.key).join("")).toBe("ABCD");
    expect(shuffleOptions(mk(["a", "b", "c", "A et B"]), 1).options.map((o) => o.key).join("")).toBe("ABCD");
  });
});

describe("cache en mémoire des gros chargements", () => {
  it("partage un chargement en cours, réutilise la donnée tant qu'elle est valable, puis recharge", async () => {
    const { load, peek, invalidate } = await import("./dataCache");
    invalidate();
    let calls = 0;
    const fn = () => new Promise<number>((r) => setTimeout(() => r(++calls), 5));
    const [a, b] = await Promise.all([load("t:a", fn, 60_000), load("t:a", fn, 60_000)]);
    expect([a, b, calls]).toEqual([1, 1, 1]); // deux pages en même temps : un seul téléchargement
    expect(peek<number>("t:a", 60_000)).toBe(1);
    expect(await load("t:a", fn, 60_000)).toBe(1); // page suivante : aucun nouveau chargement
    expect(calls).toBe(1);
    await new Promise((r) => setTimeout(r, 15));
    expect(peek<number>("t:a", 5)).toBeUndefined(); // périmée
    expect(await load("t:a", fn, 5)).toBe(2);
  });

  it("invalidate vide par préfixe, et une erreur n'est pas gardée", async () => {
    const { load, peek, invalidate } = await import("./dataCache");
    invalidate();
    await load("lib:x", async () => 1);
    await load("progress:x", async () => 2);
    invalidate("lib:");
    expect(peek("lib:x")).toBeUndefined();
    expect(peek("progress:x")).toBe(2);
    await expect(load("lib:err", async () => { throw new Error("réseau"); })).rejects.toThrow("réseau");
    expect(peek("lib:err")).toBeUndefined();
    expect(await load("lib:err", async () => 3)).toBe(3); // la tentative suivante repart de zéro
    invalidate();
    expect(peek("progress:x")).toBeUndefined();
  });

  it("une écriture pendant un chargement : le résultat n'est pas gardé", async () => {
    const { load, peek, invalidate } = await import("./dataCache");
    invalidate();
    const slow = load("progress:y", () => new Promise<string>((r) => setTimeout(() => r("ancien"), 10)));
    invalidate("progress:"); // une réponse est enregistrée pendant ce temps
    expect(await slow).toBe("ancien"); // celui qui attendait le reçoit…
    expect(peek("progress:y")).toBeUndefined(); // …mais la page suivante recharge des données fraîches
  });
});

describe("épreuve en plusieurs parties", () => {
  const file = { parts: [{ from: 15, title: "SQI", intro: "c" }, { from: 1, title: "DP 1", intro: "a" }, { from: 8, title: "DP 2", intro: "b" }] };
  it("trouve la partie de chaque étape", () => {
    expect(partFor(file, 1)?.part.title).toBe("DP 1");
    expect(partFor(file, 7)?.part.title).toBe("DP 1");
    expect(partFor(file, 8)).toMatchObject({ index: 1, count: 3 });
    expect(partFor(file, 30)?.part.title).toBe("SQI");
  });
  it("sans parties ou sans étape : énoncé général", () => {
    expect(partFor({ parts: null }, 3)).toBeNull();
    expect(partFor(file, null)).toBeNull();
  });
});

describe("parcours de l'accueil", () => {
  const q = (i: number, sepi: string | null): Question => ({ id: `q${i}`, bank_id: null, type: "single", stem: "", image_url: null, options: [],
    accepted_answers: [], explanation: null, source: null, position: i, tag_ids: sepi ? ["ue", sepi] : ["ue"] });
  const tags = [{ id: "ue", name: "Cardiologie", category: "UE", color: null }, { id: "s2", name: "Cardio · SEPI 2", category: "SEPI", color: null },
    { id: "s10", name: "Cardio · SEPI 10", category: "SEPI", color: null }];
  const qs = [...Array.from({ length: 25 }, (_, i) => q(i, "s2")), ...Array.from({ length: 5 }, (_, i) => q(100 + i, "s10")), q(200, null)];
  const att = (id: string, score: number): [string, Attempt] => [id, { question_id: id, mode: "libre", score, discordances: 0, created_at: "" }];

  it("range par SEPI, en leçons de 10, et débloque la suivante une fois la leçon faite", () => {
    const last = new Map([...Array.from({ length: 10 }, (_, i) => att(`q${i}`, i === 3 ? 0 : 1))]);
    const units = buildPath("ue", qs, tags, last);
    expect(units.map((u) => u.title)).toEqual(["SEPI 2", "SEPI 10", "Autres QCM"]);
    expect(units[0].lessons.map((l) => l.questions.length)).toEqual([10, 10, 5]);
    expect(units[0].lessons.map((l) => l.state)).toEqual(["done", "open", "locked"]);
    expect(units[1].lessons[0].state).toBe("open");
    expect(currentLesson(units)).toEqual({ unit: 0, lesson: 1 });
  });

  it("passe la leçon en or quand la dernière réponse à chaque QCM est juste", () => {
    const last = new Map(Array.from({ length: 10 }, (_, i) => att(`q${i}`, 1)));
    expect(buildPath("ue", qs, tags, last)[0].lessons[0].state).toBe("gold");
  });
});
