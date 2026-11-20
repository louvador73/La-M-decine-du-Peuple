import { describe, expect, it } from "vitest";
import { clozeNumbers, clozeSide, deckPaths, isQcmCard, noteToCards, parseMediaEntries } from "./anki";
import { buildQueue, intervalLabel, queueCounts } from "../flash/FlashReview";
import { inSubdecks, subdeckTree } from "./subdecks";
import { review } from "./srs";

describe("anki", () => {
  it("note basique : recto = 1er champ, verso = le reste", () => {
    expect(noteToCards(["Capitale ?", "Paris", "", "[sound:a.mp3]"])).toEqual([{ front: "Capitale ?", back: "Paris" }]);
    expect(noteToCards(["", "x"])).toEqual([]);
  });
  it("texte à trous : une carte par trou, indice et extra", () => {
    const text = "Le {{c1::cœur}} a {{c2::4::nombre}} cavités";
    expect(clozeNumbers(text)).toEqual([1, 2]);
    expect(clozeSide(text, 2, "front")).toBe('Le cœur a <span class="cloze">[nombre]</span> cavités');
    const cards = noteToCards([text, "Anatomie"]);
    expect(cards).toHaveLength(2);
    expect(cards[0].front).toContain('<span class="cloze">[…]</span> a 4');
    expect(cards[0].back).toContain('<span class="cloze">cœur</span>');
    expect(cards[0].back).toContain("<hr>Anatomie");
  });
  it("repère les cartes QCM d'annales", () => {
    expect(isQcmCard({ front: "DP1 Q2 … A. x<br>B. y", back: "<b>Réponse : A C</b><br>✔ A." })).toBe(true);
    expect(isQcmCard({ front: "Définition ?", back: "Présence de bactéries… Réponse rapide." })).toBe(false);
  });
  it("liste des médias du nouveau format (protobuf)", () => {
    const enc = new TextEncoder();
    const entry = (name: string) => { const n = enc.encode(name); return [0x0a, n.length + 4, 0x0a, n.length, ...n, 0x10, 0x05]; };
    const msg = (name: string) => { const e = entry(name); return [0x0a, e.length - 2, ...e.slice(2)]; };
    const bytes = new Uint8Array([...msg("a.png"), ...msg("b.jpg")]);
    expect([...parseMediaEntries(bytes)]).toEqual([["0", "a.png"], ["1", "b.jpg"]]);
  });
  it("file de séance : dues d'abord, puis 20 nouvelles au plus", () => {
    const now = Date.now();
    const seen = review(null, 3, now - 5 * 86400000);
    const cards = [
      ...Array.from({ length: 25 }, (_, i) => ({ id: `n${i}`, pos: i, front: "f", back: "b", schedule: null, suspended: i === 0, subdeck: null })),
      { id: "due", pos: 99, front: "f", back: "b", schedule: { ...seen, due: now - 86400000 }, suspended: false, subdeck: null },
      { id: "later", pos: 100, front: "f", back: "b", schedule: { ...seen, due: now + 10 * 86400000 }, suspended: false, subdeck: null },
    ];
    const q = buildQueue(cards, now);
    expect(q[0].id).toBe("due");
    expect(q).toHaveLength(21);
    expect(q.some((c) => c.id === "later" || c.id === "n0")).toBe(false);
    expect(queueCounts(q, new Set(["n1"]))).toEqual({ fresh: 19, learning: 1, due: 1 });
    expect(intervalLabel(review(null, 1, now), 1)).toBe("< 10 min");
  });
  it("sous-paquets : parent commun, chemin de chaque carte, arbre et sélection", () => {
    const p = (n: string) => n.split("::");
    const info = deckPaths([
      { id: 1, n: 10, path: p("Infectio::SEPI 1::01. Amœbose") },
      { id: 2, n: 5, path: p("Infectio::SEPI 1::02. Nématodes::Ascaris") },
      { id: 3, n: 3, path: p("Infectio::SEPI 1::10. Teignes") },
    ]);
    expect(info.title).toBe("SEPI 1");
    expect([...info.sub.values()]).toEqual(["01. Amœbose", "02. Nématodes::Ascaris", "10. Teignes"]);
    expect(deckPaths([{ id: 1, n: 4, path: p("Cardio::ECG") }])).toEqual({ title: "ECG", sub: new Map([[1, null]]) });
    const tree = subdeckTree([
      { subdeck: "10. Teignes", cards: 3, seen: 1, due: 1 },
      { subdeck: "02. Nématodes::Ascaris", cards: 5, seen: 0, due: 0 },
      { subdeck: "02. Nématodes", cards: 2, seen: 2, due: 2 },
    ]);
    expect(tree.map((r) => [r.path, r.depth, r.cards, r.due])).toEqual([
      ["02. Nématodes", 0, 7, 2], ["02. Nématodes::Ascaris", 1, 5, 0], ["10. Teignes", 0, 3, 1],
    ]);
    expect(inSubdecks("02. Nématodes::Ascaris", ["02. Nématodes"])).toBe(true);
    expect(inSubdecks("02. Nématodes bis", ["02. Nématodes"])).toBe(false);
    expect(inSubdecks(null, [])).toBe(true);
    expect(inSubdecks(null, ["10. Teignes"])).toBe(false);
  });
});
