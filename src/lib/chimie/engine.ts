// Dessin des structures de chimie thérapeutique (19/12, demande de Rayan).
// Une molécule est une liste d'atomes et de liaisons : les cycles sont construits
// géométriquement et chaque trait s'arrête devant le symbole qu'il rencontre.
export type Pt = [number, number];
export interface Atom { p: Pt; lbl: string | null; cls: string }
export type Bond = [string, string, number, Pt | null];

export const L = 40;
const rad = (d: number) => (d * Math.PI) / 180;
export function pol(p: Pt, a: number, l = L): Pt {
  return [p[0] + l * Math.cos(rad(a)), p[1] + l * Math.sin(rad(a))];
}

// Recul du trait devant un symbole : intersection du rayon avec la boîte du texte.
function gapOf(lbl: string | null, ux: number, uy: number): number {
  if (!lbl) return 0;
  const n = lbl.replace(/[₀-₉⊕]/g, "i").length;
  const w = 4.7 * n + 2.5, h = 9.5;
  const tx = Math.abs(ux) < 1e-6 ? 1e9 : w / Math.abs(ux);
  const ty = Math.abs(uy) < 1e-6 ? 1e9 : h / Math.abs(uy);
  return Math.min(tx, ty) + 2.5;
}
function cut(a: Pt, b: Pt, la: string | null, lb: string | null): [Pt, Pt] {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  const ga = gapOf(la, ux, uy), gb = gapOf(lb, ux, uy);
  return [[a[0] + ux * ga, a[1] + uy * ga], [b[0] - ux * gb, b[1] - uy * gb]];
}
const seg = (p: Pt, q: Pt) =>
  `<line class="chem-bond" x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}"/>`;
// Double liaison hors cycle : deux traits symétriques.
function dblSym(p: Pt, q: Pt): string {
  const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), nx = (-dy / d) * 3.3, ny = (dx / d) * 3.3;
  return seg([p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny]) + seg([p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny]);
}
// Double liaison de cycle : second trait vers l'intérieur, raccourci aux deux bouts.
function dblIn(p: Pt, q: Pt, c: Pt): string {
  const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy);
  let nx = -dy / d, ny = dx / d;
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  if ((c[0] - mx) * nx + (c[1] - my) * ny < 0) { nx = -nx; ny = -ny; }
  const o = 6.2, k = 0.17;
  return seg(p, q) + seg([p[0] + nx * o + dx * k, p[1] + ny * o + dy * k], [q[0] + nx * o - dx * k, q[1] + ny * o - dy * k]);
}
export const atom = (p: Pt, t: string, c = "") =>
  `<text class="chem-atom ${c}" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
export const numLabel = (p: Pt, t: string) =>
  `<text class="chem-num" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="middle" dominant-baseline="central">${t}</text>`;

export class Mol {
  A: Record<string, Atom> = {};
  B: Bond[] = [];
  X = "";
  /** Légendes affichées sous le dessin, jamais par-dessus. */
  N: string[] = [];

  at(id: string, p: Pt, lbl?: string, cls = "") { this.A[id] = { p, lbl: lbl ?? null, cls }; return this; }
  /** Greffe un atome au bout d'une liaison partant de `from`, dans la direction `ang`. */
  gr(id: string, from: string, ang: number, lbl?: string, cls = "", len = L, ord = 1) {
    this.A[id] = { p: pol(this.A[from].p, ang, len), lbl: lbl ?? null, cls };
    this.B.push([from, id, ord, null]);
    return this;
  }
  bd(a: string, b: string, o = 1, c: Pt | null = null) { this.B.push([a, b, o, c]); return this; }
  p(id: string): Pt { return this.A[id].p; }
  lab(id: string, lbl: string, cls = "") { this.A[id].lbl = lbl; this.A[id].cls = cls; return this; }
  extra(s: string) { this.X += s; return this; }
  note(t: string) { this.N.push(t); return this; }
  /** Angle sortant d'un sommet de cycle, pour y greffer un substituant. */
  out(id: string, c: Pt): number {
    const p = this.p(id);
    return (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;
  }
  /** Double une liaison déjà posée (ex. C3=C4 du céphème). */
  dbl(a: string, b: string, c: Pt | null = null) {
    const x = this.B.find((v) => v[0] === a && v[1] === b);
    if (x) { x[2] = 2; x[3] = c; }
    return this;
  }
  /** Cycle pendant, relié par une liaison simple. Renvoie son centre. */
  ring(from: string, ang: number, n: number, ids: string[], aro = false): Pt {
    const v0 = pol(this.p(from), ang), R = L / (2 * Math.sin(Math.PI / n)), C = pol(v0, ang, R);
    const a0 = Math.atan2(v0[1] - C[1], v0[0] - C[0]);
    ids.forEach((id, i) => {
      const a = a0 + (i * 2 * Math.PI) / n;
      this.A[id] = { p: [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)], lbl: null, cls: "" };
    });
    this.B.push([from, ids[0], 1, null]);
    for (let i = 0; i < n; i++) this.B.push([ids[i], ids[(i + 1) % n], aro && i % 2 === 0 ? 2 : 1, C]);
    return C;
  }
  /** Cycle fusionné sur une arête existante (le β-lactame et son partenaire). */
  fuse(ia: string, ib: string, n: number, ids: string[], aro = false, sign = 1): Pt {
    const A = this.p(ia), B = this.p(ib), dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy);
    let nx = -dy / d, ny = dx / d;
    if (sign < 0) { nx = -nx; ny = -ny; }
    const ap = d / (2 * Math.tan(Math.PI / n));
    const C: Pt = [(A[0] + B[0]) / 2 + nx * ap, (A[1] + B[1]) / 2 + ny * ap];
    const R = d / (2 * Math.sin(Math.PI / n));
    const a0 = Math.atan2(A[1] - C[1], A[0] - C[0]), aB = Math.atan2(B[1] - C[1], B[0] - C[0]);
    let st = (2 * Math.PI) / n;
    const ec = (x: number) => Math.abs(((x - aB + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    if (ec(a0 + st) < ec(a0 - st)) st = -st;
    ids.forEach((id, i) => {
      const a = a0 + st * (i + 1);
      this.A[id] = { p: [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)], lbl: null, cls: "" };
    });
    const sq = [ia, ...ids, ib];
    for (let i = 0; i < sq.length - 1; i++) this.B.push([sq[i], sq[i + 1], aro && i % 2 === 1 ? 2 : 1, C]);
    return C;
  }
  render(): string {
    let s = "";
    for (const [x, y, o, c] of this.B) {
      const a = this.A[x], b = this.A[y];
      const [p, q] = cut(a.p, b.p, a.lbl, b.lbl);
      s += o === 2 ? (c ? dblIn(p, q, c) : dblSym(p, q)) : seg(p, q);
    }
    for (const k of Object.keys(this.A)) {
      const a = this.A[k];
      if (a.lbl) s += atom(a.p, a.lbl, a.cls);
    }
    return s + this.X;
  }
  /** Cadrage calculé sur l'encombrement réel : ni coupe ni vide. */
  viewBox(ratio = 1.55): string {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const k of Object.keys(this.A)) {
      const a = this.A[k], n = a.lbl ? a.lbl.replace(/[₀-₉⊕]/g, "i").length : 0;
      const w = n ? 4.7 * n + 4 : 3, h = n ? 11 : 3;
      x0 = Math.min(x0, a.p[0] - w); x1 = Math.max(x1, a.p[0] + w);
      y0 = Math.min(y0, a.p[1] - h); y1 = Math.max(y1, a.p[1] + h);
    }
    const pad = 30;
    x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    const w = x1 - x0, h = y1 - y0;
    if (w / h < ratio) { const nw = h * ratio; return `${(x0 - (nw - w) / 2).toFixed(0)} ${y0.toFixed(0)} ${nw.toFixed(0)} ${h.toFixed(0)}`; }
    const nh = w / ratio;
    return `${x0.toFixed(0)} ${(y0 - (nh - h) / 2).toFixed(0)} ${w.toFixed(0)} ${nh.toFixed(0)}`;
  }
}

export const numAt = (m: Mol, id: string, ang: number, t: string, d = 15) => numLabel(pol(m.p(id), ang, d), t);
