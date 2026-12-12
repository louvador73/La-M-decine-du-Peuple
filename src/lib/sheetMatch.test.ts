import { describe, expect, it } from "vitest";
import type { CourseSheet, Question, Tag } from "../types";
import { candidateSheets, confident, questionText, rankPages, stem, titleSimilarity, tokens } from "./sheetMatch";

const tag = (id: string, category: string, name: string): Tag => ({ id, category, name, color: null });
const tags = new Map([
  tag("ue", "UE", "Appareil digestif"), tag("ue2", "UE", "Cardiologie"),
  tag("s3", "SEPI", "Dig · SEPI 3"), tag("ch", "Chapitre", "Physiologie de l'estomac"),
].map((t) => [t.id, t]));
const sheet = (id: string, chapter: string | null, title: string, size = 1000): CourseSheet =>
  ({ id, subject: "Appareil digestif", chapter, title, file_path: `dig/${id}.pdf`, file_size: size, created_at: "" });
const sheets = [
  sheet("estomac", "SEPI 3", "Physiologie de l'estomac", 5000),
  sheet("colon", "SEPI 3", "Physiologie du côlon", 2000),
  sheet("recap3", "SEPI 3", "Fiche récap · Physiologie digestive", 100),
  sheet("histo", "SEPI 1", "Histologie du foie"),
  sheet("annexe", "Fiches récap", "Pièges d'annales hors cours"),
];
const q = (tagIds: string[], over: Partial<Question> = {}): Question => ({
  id: "q", bank_id: null, type: "multiple", stem: "Concernant la sécrétion acide gastrique :", image_url: null,
  options: [
    { key: "A", text: "Les cellules pariétales sécrètent HCl", correct: true, explanation: "Vrai. Pompe H+/K+ ATPase." },
    { key: "B", text: "La gastrine inhibe la sécrétion", correct: false, explanation: "Faux : la gastrine la stimule." },
  ],
  accepted_answers: [], explanation: null, source: null, position: null, tag_ids: tagIds, ...over,
});

describe("Revoir dans le cours", () => {
  it("réduit les mots (accents, pluriels)", () => {
    expect(stem("Osseuses")).toBe(stem("osseux"));
    expect(stem("cellules")).toBe(stem("cellule"));
    expect(tokens("Les cellules pariétales de l'estomac")).toEqual(["cellul", "parietal", "estomac"]);
  });

  it("prend les propositions justes et les explications, pas les fausses", () => {
    const t = questionText(q(["ue"]));
    expect(t).toContain("pariétales");
    expect(t).not.toContain("inhibe");
    expect(t).toContain("la gastrine la stimule");
    expect(t).not.toMatch(/Faux :/);
  });

  it("choisit la fiche du chapitre et la fiche récap du SEPI", () => {
    expect(titleSimilarity("Physiologie de l'estomac", "Physiologie de l'estomac")).toBe(1);
    const c = candidateSheets(q(["ue", "s3", "ch"]), tags, sheets).map((x) => x.sheet.id);
    expect(c).toEqual(["estomac", "recap3"]);
  });

  it("sans chapitre reconnu : toutes les fiches du SEPI ; sans SEPI : les fiches récap ; hors dig/loco : rien", () => {
    expect(candidateSheets(q(["ue", "s3"]), tags, sheets).map((x) => x.sheet.id).sort()).toEqual(["annexe", "colon", "estomac", "recap3"]);
    expect(candidateSheets(q(["ue"]), tags, sheets).map((x) => x.sheet.id).sort()).toEqual(["annexe", "recap3"]);
    expect(candidateSheets(q(["ue2"]), tags, sheets)).toEqual([]);
  });

  it("trouve la page qui traite du QCM", () => {
    const pages = [
      { sheetId: "estomac", page: 1, text: "Physiologie de l'estomac. Plan du cours. Introduction." },
      { sheetId: "estomac", page: 2, text: "Motricité gastrique : vidange, ondes péristaltiques, pylore." },
      { sheetId: "estomac", page: 3, text: "Sécrétion acide : les cellules pariétales sécrètent l'HCl grâce à la pompe H+/K+ ATPase. La gastrine stimule la sécrétion acide gastrique." },
      { sheetId: "estomac", page: 4, text: "Sécrétion de pepsinogène par les cellules principales." },
    ];
    const hits = rankPages(questionText(q(["ue"])), pages);
    expect(hits[0].page).toBe(3);
    expect(confident(hits)).toBe(true);
    expect(rankPages("rien à voir", pages)).toEqual([]);
  });

  it("n'annonce pas un passage avec trop peu de mots en commun", () => {
    const hits = rankPages("pylore vidange", [{ sheetId: "a", page: 1, text: "pylore vidange" }]);
    expect(confident(hits)).toBe(false);
  });
});
