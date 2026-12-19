import { describe, expect, it } from "vitest";
import { FAMILLES, DEFAUTS, QUIZ, SOUS_FAMILLES } from "./chimie/antibiotiques";
import { Mol } from "./chimie/engine";
import { draw } from "./chimie/structures";

/** Toutes les combinaisons de substituants d'une famille. */
function combinaisons(cle: string): string[][] {
  const F = FAMILLES[cle];
  return F.positions.reduce<string[][]>(
    (acc, p) => acc.flatMap((c) => Object.keys(p.opts).map((o) => [...c, o])),
    [[]],
  );
}

describe("chimie thérapeutique — structures", () => {
  it("dessine chaque combinaison sans coordonnée invalide", () => {
    for (const cle of Object.keys(FAMILLES)) {
      const F = FAMILLES[cle];
      for (const combo of combinaisons(cle)) {
        const { svg } = draw((m) => {
          F.core(m);
          F.positions.forEach((p, i) => p.opts[combo[i]].add(m));
        }, F.nums);
        expect(svg, `${cle} ${combo.join("|")}`).not.toMatch(/NaN|Infinity|undefined/);
        expect(svg).toContain("<line");
      }
    }
  });

  it("garde les jauges entre 0 et 4 et nomme les molécules du cours", () => {
    for (const cle of Object.keys(FAMILLES)) {
      const F = FAMILLES[cle];
      // Chaque molécule nommée doit correspondre à une combinaison réellement atteignable.
      const atteignables = new Set(combinaisons(cle).map((c) => c.join("|")));
      for (const k of Object.keys(F.molecules)) expect(atteignables, `${cle} ${k}`).toContain(k);
      // Les effets ne doivent pas sortir des bornes ni viser une jauge inexistante.
      for (const pos of F.positions) {
        for (const o of Object.keys(pos.opts)) expect(pos.effets[o], `${cle} ${pos.cle} ${o}`).toBeDefined();
        for (const es of Object.values(pos.effets)) {
          for (const e of es) {
            expect(e.j).toBeGreaterThanOrEqual(0);
            expect(e.j).toBeLessThan(F.jauges.length);
            expect(e.r.length).toBeGreaterThan(10);
          }
        }
      }
      expect(F.base).toHaveLength(F.jauges.length);
      expect(Object.keys(DEFAUTS[cle])).toHaveLength(F.positions.length);
      for (const pos of F.positions) expect(Object.keys(pos.opts)).toContain(DEFAUTS[cle][pos.cle]);
    }
  });
});

describe("jeu « Quelle famille ? »", () => {
  it("propose 13 structures, chacune avec une réponse de la liste", () => {
    expect(QUIZ).toHaveLength(13); // doit rester égal à l'objectif du succès « Pharmacomodulateur »
    for (const q of QUIZ) {
      expect(SOUS_FAMILLES, q.bonne).toContain(q.bonne);
      const m = new Mol();
      q.build(m);
      expect(Object.keys(m.A).length).toBeGreaterThan(5);
      expect(m.render()).not.toMatch(/NaN/);
    }
  });

  it("ne laisse aucun nom de famille dans le dessin lui-même", () => {
    // Les légendes (`notes`) nomment le noyau : la page du quiz ne doit pas les afficher
    // (prop `legendes={false}` de Structure, vérifiée en e2e) ; le SVG, lui, n'en porte aucune.
    for (const q of QUIZ) {
      const { svg } = draw(q.build);
      expect(svg).not.toMatch(/thiazolidine|céphème|oxapéname|bioisostère|pénicilline/i);
    }
  });
});
