// Tracés ECG dessinés par le site (25 mm/s, 10 mm/mV) pour l'atlas : chaque complexe est une somme de
// gaussiennes (P, QRS, T, U). Les tracés sont schématiques mais respectent les durées et amplitudes du
// cours (PR, QRS, Sokolow…). Un tracé peut juxtaposer plusieurs dérivations (V1 puis V6, DI puis aVF).

export interface EcgMark { t0: number; t1: number; label: string }
export interface EcgLead { t: number; label: string }
export interface EcgTrace { duration: number; samples: number[]; marks: EcgMark[]; leads: EcgLead[]; gain?: number }

const RATE = 250; // points par seconde
export const DURATION = 6;

type Wave = (t: number) => number;
const gauss = (mu: number, sigma: number, amp: number): Wave => (t) => amp * Math.exp(-((t - mu) ** 2) / (2 * sigma ** 2));

// Générateur pseudo-aléatoire déterministe : le même tracé à chaque affichage.
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// Une onde du QRS : [décalage par rapport au sommet de R (s), largeur (s), amplitude (mV)].
type Part = [number, number, number];
const NARROW: Part[] = [[-0.025, 0.008, -0.12], [0, 0.011, 1.15], [0.028, 0.01, -0.28]];
const WIDE: Part[] = [[0, 0.035, 1.1], [0.07, 0.03, -0.45]];

interface Beat {
  r: number;             // temps du sommet de R (s)
  pr?: number | null;    // intervalle PR (s) ; null = pas d'onde P
  p?: Part[];            // forme de l'onde P (par défaut : P normale)
  qrs?: Part[];          // forme du QRS (par défaut : QRS fin)
  wide?: boolean;        // QRS large ventriculaire (forme et T par défaut)
  tAmp?: number;         // amplitude de T (mV) ; négative = T inversée
  tSigma?: number;
  tAt?: number;          // position de T après R (s)
  st?: number;           // décalage du ST (mV), positif ou négatif
  stSigma?: number;
  pq?: number;           // décalage du segment PQ (mV)
  u?: number;            // amplitude de l'onde U (mV)
  amp?: number;          // facteur d'amplitude du QRS (et signe)
}

function beatWaves(b: Beat): Wave[] {
  const w: Wave[] = [];
  const k = b.amp ?? 1;
  const qrs = b.qrs ?? (b.wide ? WIDE : NARROW);
  for (const [dt, s, a] of qrs) w.push(gauss(b.r + dt, s, a * k));
  if (b.wide && !b.qrs) w.push(gauss(b.r + (b.tAt ?? 0.34), b.tSigma ?? 0.06, (b.tAmp ?? -0.4) * Math.sign(k || 1)));
  else {
    if (b.st) w.push(gauss(b.r + 0.16, b.stSigma ?? 0.07, b.st));
    w.push(gauss(b.r + (b.tAt ?? 0.29), b.tSigma ?? 0.045, b.tAmp ?? 0.3));
  }
  if (b.u) w.push(gauss(b.r + 0.48, 0.045, b.u));
  if (b.pr != null) {
    const pc = b.r - 0.04 - b.pr + 0.05;
    for (const [dt, s, a] of b.p ?? [[0, 0.025, 0.15]]) w.push(gauss(pc + dt, s, a));
    if (b.pq) w.push(gauss(pc + 0.09, 0.03, b.pq));
  }
  return w;
}

function render(waves: Wave[], baseline?: Wave): number[] {
  const out: number[] = [];
  for (let i = 0; i <= DURATION * RATE; i++) {
    const t = i / RATE;
    let v = baseline ? baseline(t) : 0;
    for (const f of waves) v += f(t);
    out.push(v);
  }
  return out;
}

const regular = (rr: number, start = 0.45, end = DURATION - 0.1): number[] => {
  const rs: number[] = [];
  for (let r = start; r < end; r += rr) rs.push(r);
  return rs;
};

const trace = (waves: Wave[], marks: EcgMark[], leads: EcgLead[] = [], baseline?: Wave): EcgTrace =>
  ({ duration: DURATION, samples: render(waves, baseline), marks, leads });

// Deux dérivations côte à côte, 3 s chacune, avec le même rythme régulier.
// gain : étalonnage en mm/mV (10 par défaut ; 5 = N/2, pour les grands voltages).
function twoLeads(a: [string, Omit<Beat, "r">], b: [string, Omit<Beat, "r">], marks: (ra: number[], rb: number[]) => EcgMark[], gain?: number): EcgTrace {
  const ra = regular(0.85, 0.5, 2.9);
  const rb = regular(0.85, 3.5, 5.9);
  const waves = [...ra.flatMap((r) => beatWaves({ ...a[1], r })), ...rb.flatMap((r) => beatWaves({ ...b[1], r }))];
  return { ...trace(waves, marks(ra, rb), [{ t: 0, label: a[0] }, { t: 3, label: b[0] }]), gain };
}

// Les tracés de l'atlas, par identifiant.
export const TRACES: Record<string, () => EcgTrace> = {
  // ---------- ECG normal
  sinus: () => {
    const rs = regular(0.8);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16 })),
      [{ t0: rs[1] - 0.04 - 0.16, t1: rs[1] - 0.04, label: "PR < 0,20 s" }, { t0: rs[2], t1: rs[3], label: "RR régulier : 75/min" }], [{ t: 0, label: "DII" }]);
  },
  tachy_sinus: () => {
    // QT et PR raccourcis par la fréquence (comme en vrai) : T finit avant la P suivante, qui reste bien visible.
    const rs = regular(0.46, 0.35);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.12, tAmp: 0.25, tAt: 0.19, tSigma: 0.032, p: [[0, 0.022, 0.16]] })),
      [{ t0: rs[2], t1: rs[3], label: "RR court : 130/min" }, { t0: rs[5] - 0.16, t1: rs[5] - 0.04, label: "P avant chaque QRS" }], [{ t: 0, label: "DII" }]);
  },
  brady_sinus: () => {
    const rs = regular(1.45, 0.6);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.17 })),
      [{ t0: rs[1], t1: rs[2], label: "RR long : 41/min" }], [{ t: 0, label: "DII" }]);
  },
  // ---------- Hypertrophies
  had: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, p: [[0, 0.02, 0.33]] })),
      [{ t0: rs[1] - 0.24, t1: rs[1] - 0.08, label: "P pointue, amplitude > 2,5 mm" }], [{ t: 0, label: "DII" }]);
  },
  hag: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.19, p: [[-0.03, 0.022, 0.14], [0.035, 0.022, 0.15]] })),
      [{ t0: rs[1] - 0.04 - 0.19, t1: rs[1] - 0.06, label: "P large (> 0,10 s), bifide" }], [{ t: 0, label: "DII" }]);
  },
  hvg: () => twoLeads(
    ["V2 · N/2", { pr: 0.16, qrs: [[-0.01, 0.01, 0.25], [0.025, 0.013, -2.4]], tAmp: 0.35 }],
    ["V5 · N/2", { pr: 0.16, qrs: [[-0.025, 0.008, -0.1], [0, 0.013, 2.0], [0.03, 0.01, -0.2]], tAmp: -0.25 }],
    (ra, rb) => [{ t0: ra[1] - 0.05, t1: ra[1] + 0.07, label: "S en V2 : 24 mm" }, { t0: rb[0] - 0.05, t1: rb[0] + 0.07, label: "R en V5 : 20 mm" },
      { t0: rb[1] - 0.05, t1: rb[2] + 0.07, label: "Sokolow 24 + 20 = 44 mm > 35" }], 5),
  hvd: () => twoLeads(
    ["V1", { pr: 0.16, qrs: [[0, 0.012, 1.0], [0.03, 0.011, -0.45]], tAmp: -0.2 }],
    ["V6", { pr: 0.16, qrs: [[-0.01, 0.01, 0.35], [0.025, 0.013, -0.8]], tAmp: 0.2 }],
    (ra, rb) => [{ t0: ra[1] - 0.04, t1: ra[1] + 0.06, label: "V1 : R ≥ S (R/S ≥ 1)" }, { t0: rb[1] - 0.04, t1: rb[1] + 0.06, label: "V6 : S profonde" }]),
  // ---------- Troubles de conduction
  bbd: () => twoLeads(
    ["V1", { pr: 0.16, qrs: [[-0.045, 0.011, 0.3], [-0.015, 0.011, -0.45], [0.035, 0.02, 0.95]], tAmp: -0.25, tAt: 0.33 }],
    ["V6", { pr: 0.16, qrs: [[-0.04, 0.008, -0.1], [-0.015, 0.012, 1.0], [0.045, 0.025, -0.45]], tAmp: 0.25, tAt: 0.33 }],
    (ra, rb) => [{ t0: ra[1] - 0.07, t1: ra[1] + 0.07, label: "rSR' en V1, QRS ≥ 0,12 s" }, { t0: rb[1] + 0.01, t1: rb[1] + 0.09, label: "S large en V6" }]),
  bbg: () => twoLeads(
    ["V1", { pr: 0.16, qrs: [[-0.04, 0.01, 0.08], [0.02, 0.035, -1.2]], tAmp: 0.35, tAt: 0.36 }],
    ["V6", { pr: 0.16, qrs: [[-0.02, 0.025, 0.85], [0.045, 0.025, 0.85]], tAmp: -0.35, tAt: 0.38 }],
    (ra, rb) => [{ t0: ra[1] - 0.05, t1: ra[1] + 0.09, label: "QS en V1, QRS ≥ 0,12 s" }, { t0: rb[1] - 0.06, t1: rb[1] + 0.09, label: "R en plateau, sans q en V6" }]),
  hbag: () => twoLeads(
    ["DI", { pr: 0.16, qrs: [[-0.02, 0.008, -0.1], [0, 0.011, 0.9], [0.025, 0.01, -0.1]] }],
    ["aVF", { pr: 0.16, qrs: [[-0.015, 0.009, 0.25], [0.02, 0.012, -0.9]], tAmp: 0.15 }],
    (ra, rb) => [{ t0: ra[1] - 0.04, t1: ra[1] + 0.05, label: "DI positif" }, { t0: rb[1] - 0.04, t1: rb[1] + 0.05, label: "aVF négatif : axe au-delà de −45°" }]),
  hbpg: () => twoLeads(
    ["DI", { pr: 0.16, qrs: [[-0.015, 0.009, 0.25], [0.02, 0.012, -0.85]], tAmp: 0.15 }],
    ["aVF", { pr: 0.16, qrs: [[-0.02, 0.008, -0.1], [0, 0.011, 1.0], [0.025, 0.01, -0.1]] }],
    (ra, rb) => [{ t0: ra[1] - 0.04, t1: ra[1] + 0.05, label: "DI négatif" }, { t0: rb[1] - 0.04, t1: rb[1] + 0.05, label: "aVF positif : axe au-delà de +120°" }]),
  bsa: () => {
    const rs = [0.45, 1.25, 2.05, 3.65, 4.45, 5.25];
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16 })),
      [{ t0: 2.1, t1: 3.6, label: "Pause : P manquante (et son QRS)" }], [{ t: 0, label: "DII" }]);
  },
  bav1: () => {
    const rs = regular(0.85, 0.6);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.3 })),
      [{ t0: rs[1] - 0.04 - 0.3, t1: rs[1] - 0.04, label: "PR 0,30 s (> 0,20 s), constant" }, { t0: rs[3] - 0.34, t1: rs[3] - 0.04, label: "Chaque P suivie d'un QRS" }], [{ t: 0, label: "DII" }]);
  },
  bav2_m1: () => {
    // Luciani-Wenckebach : PR qui s'allonge, puis une P bloquée.
    const prs = [0.16, 0.25, 0.32, null];
    const waves: Wave[] = [];
    const marks: EcgMark[] = [];
    let i = 0;
    for (let p = 0.35; p < DURATION - 0.3; p += 0.8, i++) {
      const pr = prs[i % 4];
      if (pr == null) {
        waves.push(gauss(p, 0.025, 0.15));
        if (!marks.some((m) => m.label.startsWith("P bloquée"))) marks.push({ t0: p - 0.06, t1: p + 0.06, label: "P bloquée" });
      } else {
        waves.push(...beatWaves({ r: p - 0.05 + pr + 0.04, pr }));
        if (i === 0) marks.unshift({ t0: p - 0.05, t1: p + 2 * 0.8 + 0.32, label: "PR qui s'allonge : 0,16 → 0,25 → 0,32 s" });
      }
    }
    return trace(waves, marks, [{ t: 0, label: "DII" }]);
  },
  bav2_m2: () => {
    // Mobitz II : PR constant, puis une P brutalement bloquée.
    const waves: Wave[] = [];
    const marks: EcgMark[] = [];
    let i = 0;
    for (let p = 0.35; p < DURATION - 0.3; p += 0.8, i++) {
      if (i % 3 === 2) {
        waves.push(gauss(p, 0.025, 0.15));
        if (marks.length < 2) marks.push({ t0: p - 0.06, t1: p + 0.06, label: "P bloquée sans allongement du PR" });
      } else {
        waves.push(...beatWaves({ r: p - 0.05 + 0.18 + 0.04, pr: 0.18 }));
        if (i === 0) marks.push({ t0: p - 0.05, t1: p + 0.13, label: "PR constant" });
      }
    }
    return trace(waves, marks, [{ t: 0, label: "DII" }]);
  },
  bav3: () => {
    const waves: Wave[] = [];
    for (let p = 0.2; p < DURATION; p += 0.7) waves.push(gauss(p, 0.025, 0.15));
    const rs = regular(1.65, 0.75);
    for (const r of rs) waves.push(...beatWaves({ r, wide: true, tAmp: -0.35 }));
    return trace(waves, [{ t0: 0.1, t1: 1.6, label: "P régulières à 85/min" }, { t0: rs[1], t1: rs[2], label: "QRS lents (36/min), sans lien avec les P" }], [{ t: 0, label: "DII" }]);
  },
  // ---------- Ischémie et nécrose
  t_neg: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, tAmp: -0.4, tSigma: 0.04 })),
      [{ t0: rs[1] + 0.2, t1: rs[1] + 0.38, label: "T négative, symétrique" }], [{ t: 0, label: "V3" }]);
  },
  t_geante: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, tAmp: 0.75, tSigma: 0.04 })),
      [{ t0: rs[1] + 0.18, t1: rs[1] + 0.4, label: "T positive géante, symétrique" }], [{ t: 0, label: "V3" }]);
  },
  st_moins: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, st: -0.22, stSigma: 0.06, tAmp: 0.15 })),
      [{ t0: rs[1] + 0.04, t1: rs[1] + 0.3, label: "Sous-décalage du ST" }], [{ t: 0, label: "V5" }]);
  },
  st_plus: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, st: 0.35, tAmp: 0.45, tSigma: 0.06 })),
      [{ t0: rs[1] + 0.04, t1: rs[1] + 0.36, label: "Sus-décalage du ST + T géante : onde de Pardee" }], [{ t: 0, label: "DII" }]);
  },
  miroir: () => twoLeads(
    ["DIII", { pr: 0.16, st: 0.35, tAmp: 0.45, tSigma: 0.06 }],
    ["aVL", { pr: 0.16, st: -0.25, tAmp: -0.2 }],
    (ra, rb) => [{ t0: ra[1] + 0.04, t1: ra[1] + 0.36, label: "Signe direct : sus-décalage (inférieur)" }, { t0: rb[1] + 0.04, t1: rb[1] + 0.32, label: "Miroir : sous-décalage" }]),
  q_necrose: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, qrs: [[-0.035, 0.02, -0.7], [0.01, 0.012, 0.6], [0.035, 0.01, -0.1]], tAmp: -0.2 })),
      [{ t0: rs[1] - 0.08, t1: rs[1] + 0.02, label: "Q large (≥ 0,04 s) et profonde (≥ 1/3 du QRS)" }], [{ t: 0, label: "DIII" }]);
  },
  pericardite: () => {
    const rs = regular(0.8, 0.45);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, st: 0.24, stSigma: 0.09, tAmp: 0.3, pq: -0.11 })),
      [{ t0: rs[1] - 0.14, t1: rs[1] - 0.04, label: "PQ sous-décalé" }, { t0: rs[2] + 0.04, t1: rs[2] + 0.36, label: "ST sus-décalé, concave" }], [{ t: 0, label: "DII" }]);
  },
  // ---------- Troubles du rythme
  fa: () => {
    const rand = rng(7);
    const rs: number[] = [];
    for (let r = 0.3; r < DURATION - 0.1; r += 0.42 + rand() * 0.55) rs.push(r);
    const f = [5.3, 6.7, 8.1].map((hz, i) => ({ hz, ph: i * 1.7, a: 0.035 + 0.015 * i }));
    const base: Wave = (t) => f.reduce((s, x) => s + x.a * Math.sin(2 * Math.PI * x.hz * t + x.ph), 0);
    return trace(rs.flatMap((r, i) => beatWaves({ r, pr: null, amp: 0.8 + 0.4 * ((i * 7) % 5) / 4 })),
      [{ t0: rs[1] + 0.35, t1: rs[2] - 0.05, label: "Pas d'onde P, activité atriale anarchique" }, { t0: rs[3], t1: rs[5], label: "QRS non équidistants" }], [{ t: 0, label: "DII" }], base);
  },
  flutter: () => {
    const rs = regular(0.4, 0.3);
    const base: Wave = (t) => { const x = (t % 0.2) / 0.2; return x < 0.75 ? -0.34 * (x / 0.75) + 0.14 : -0.2 + 0.34 * ((x - 0.75) / 0.25); };
    return trace(rs.flatMap((r) => beatWaves({ r, pr: null, tAmp: 0.15 })),
      [{ t0: 1.2, t1: 1.8, label: "Ondes F en dents de scie, 300/min" }, { t0: rs[6], t1: rs[7], label: "2/1 : QRS réguliers à 150/min" }], [{ t: 0, label: "DII" }], base);
  },
  esv: () => {
    const waves = [0.45, 1.25, 2.05].flatMap((r) => beatWaves({ r, pr: 0.16 }));
    const v = 2.5;
    waves.push(...beatWaves({ r: v, wide: true, tAmp: -0.45 }));
    waves.push(...[3.65, 4.45, 5.25].flatMap((r) => beatWaves({ r, pr: 0.16 })));
    return trace(waves, [{ t0: v - 0.08, t1: v + 0.45, label: "QRS précoce, large, sans P" }, { t0: v, t1: 3.65, label: "Pause après l'ESV" }], [{ t: 0, label: "DII" }]);
  },
  bigeminisme: () => {
    const waves: Wave[] = [];
    let t = 0.45;
    for (let i = 0; t < DURATION - 0.3; i++) {
      if (i % 2 === 0) { waves.push(...beatWaves({ r: t, pr: 0.16 })); t += 0.55; }
      else { waves.push(...beatWaves({ r: t, wide: true, tAmp: -0.45 })); t += 1.05; }
    }
    return trace(waves, [{ t0: 0.3, t1: 2.15, label: "1 battement sinusal, 1 ESV, en alternance" }], [{ t: 0, label: "DII" }]);
  },
  tv: () => {
    const rs = regular(0.34, 0.3);
    return trace(rs.flatMap((r) => beatWaves({ r, wide: true, tAmp: -0.35 })),
      [{ t0: rs[2], t1: rs[5], label: "QRS larges, réguliers, 175/min" }], [{ t: 0, label: "DII" }]);
  },
  fv: () => {
    const comps = [[3.9, 0.35, 0], [5.6, 0.25, 1.1], [7.3, 0.18, 2.3], [2.1, 0.12, 0.6]];
    const base: Wave = (t) => (0.75 + 0.25 * Math.sin(1.3 * t)) * comps.reduce((s, [hz, a, ph]) => s + a * Math.sin(2 * Math.PI * hz * t + ph), 0);
    return trace([], [{ t0: 1, t1: 4, label: "Activité anarchique, aucun QRS identifiable" }], [{ t: 0, label: "DII" }], base);
  },
  torsades: () => {
    const rs = regular(0.24, 0.3);
    const waves = rs.flatMap((r) => beatWaves({ r, wide: true, amp: 1.1 * Math.cos((2 * Math.PI * (r - 0.3)) / 3), tAmp: 0 }));
    return trace(waves, [{ t0: 0.3, t1: 3.3, label: "QRS larges qui « tournent » autour de la ligne de base" }], [{ t: 0, label: "DII" }]);
  },
  asystolie: () => {
    const rand = rng(3);
    return trace([], [{ t0: 0.5, t1: 5.5, label: "Aucune activité électrique" }], [{ t: 0, label: "DII" }],
      (t) => 0.01 * Math.sin(2 * Math.PI * 0.4 * t) + 0.006 * (rand() - 0.5));
  },
  // ---------- Kaliémie
  hyperk: () => {
    const rs = regular(0.85, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, tAmp: 0.85, tSigma: 0.028,
      qrs: [[-0.03, 0.01, -0.1], [0, 0.016, 1.05], [0.04, 0.015, -0.3]] })),
      [{ t0: rs[1] + 0.2, t1: rs[1] + 0.38, label: "T géantes, pointues" }, { t0: rs[3] - 0.05, t1: rs[3] + 0.07, label: "QRS qui s'élargissent" }], [{ t: 0, label: "V3" }]);
  },
  hypok: () => {
    const rs = regular(0.95, 0.5);
    return trace(rs.flatMap((r) => beatWaves({ r, pr: 0.16, tAmp: 0.05, tSigma: 0.06, tAt: 0.3, u: 0.2 })),
      [{ t0: rs[1] + 0.2, t1: rs[1] + 0.62, label: "T plate, onde U, QT allongé" }], [{ t: 0, label: "V3" }]);
  },
};
