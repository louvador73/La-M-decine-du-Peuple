import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { hitTarget, IMAGERIE_CASES, IMAGERIE_STRUCTURES, STRUCTURE_QUESTIONS } from "./imagerieAtlas";

describe("pointe l'anomalie", () => {
  const c = { w: 800, h: 400, targets: [[0.5, 0.5, 0.1, 0.1]] as [number, number, number, number][] };
  it("compte un point dans la zone, refuse un point loin", () => {
    expect(hitTarget(c, 0.5, 0.5)).toBe(true);
    expect(hitTarget(c, 0.59, 0.5)).toBe(true);
    expect(hitTarget(c, 0.5, 0.3)).toBe(false);
    expect(hitTarget(c, 0.1, 0.1)).toBe(false);
  });
  it("élargit une toute petite zone", () => {
    const tiny = { w: 800, h: 400, targets: [[0.5, 0.5, 0.005, 0.005]] as [number, number, number, number][] };
    expect(hitTarget(tiny, 0.53, 0.5)).toBe(true);
    expect(hitTarget(tiny, 0.6, 0.5)).toBe(false);
  });
  it("accepte n'importe laquelle de plusieurs zones", () => {
    const two = { w: 100, h: 100, targets: [[0.2, 0.2, 0.05, 0.05], [0.8, 0.8, 0.05, 0.05]] as [number, number, number, number][] };
    expect(hitTarget(two, 0.8, 0.8)).toBe(true);
    expect(hitTarget(two, 0.5, 0.5)).toBe(false);
  });
  it("chaque coupe a ses images et une zone dans l'image", () => {
    expect(IMAGERIE_CASES.length).toBeGreaterThan(40);
    expect(new Set(IMAGERIE_CASES.map((x) => x.id)).size).toBe(IMAGERIE_CASES.length);
    for (const x of IMAGERIE_CASES) {
      expect(existsSync(`public/imagerie/${x.id}.jpg`)).toBe(true);
      expect(existsSync(`public/imagerie/${x.id}-r.jpg`)).toBe(true);
      expect(x.targets.length).toBeGreaterThan(0);
      for (const [cx, cy] of x.targets) {
        expect(cx).toBeGreaterThan(0); expect(cx).toBeLessThan(1);
        expect(cy).toBeGreaterThan(0); expect(cy).toBeLessThan(1);
      }
    }
  });
  it("chaque image de structures a ses repères, et chaque réponse est parmi les choix", () => {
    expect(IMAGERIE_STRUCTURES.length).toBeGreaterThan(4);
    expect(STRUCTURE_QUESTIONS.length).toBe(IMAGERIE_STRUCTURES.reduce((n, s) => n + s.marks.length, 0));
    const ids = new Set([...IMAGERIE_CASES, ...IMAGERIE_STRUCTURES].map((x) => x.id));
    expect(ids.size).toBe(IMAGERIE_CASES.length + IMAGERIE_STRUCTURES.length);
    for (const s of IMAGERIE_STRUCTURES) {
      expect(existsSync(`public/imagerie/${s.id}.jpg`)).toBe(true);
      expect(new Set(s.choices).size).toBe(s.choices.length);
      for (const [x, y, a] of s.marks) {
        expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(1);
        expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(1);
        expect(s.choices).toContain(a);
      }
    }
  });
});
