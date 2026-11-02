// Tracés ECG dessinés par le site (DII, 25 mm/s, 10 mm/mV) pour l'atlas : chaque complexe est une
// somme de gaussiennes (P, Q, R, S, T). Les tracés sont schématiques mais respectent les durées
// (PR, QRS, RR) qui font le diagnostic.

export interface EcgMark { t0: number; t1: number; label: string }
export interface EcgTrace { duration: number; samples: number[]; marks: EcgMark[] }

const RATE = 250; // points par seconde
export const DURATION = 6;

type Wave = (t: number) => number;
const gauss = (mu: number, sigma: number, amp: number): Wave => (t) => amp * Math.exp(-((t - mu) ** 2) / (2 * sigma ** 2));

// Générateur pseudo-aléatoire déterministe : le même tracé à chaque affichage.
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

interface Beat {
  r: number;             // temps du sommet de R (s)
  pr?: number | null;    // intervalle PR (s) ; null = pas d'onde P
  wide?: boolean;        // QRS large (ventriculaire ou bloc)
  tAmp?: number;         // amplitude de T (mV) ; négative = T inversée
  tSigma?: number;
  st?: number;           // sus-décalage du ST (mV)
  amp?: number;          // facteur d'amplitude du QRS (et signe)
}

function beatWaves(b: Beat): Wave[] {
  const w: Wave[] = [];
  const k = b.amp ?? 1;
  if (b.wide) {
    w.push(gauss(b.r, 0.035, 1.1 * k), gauss(b.r + 0.07, 0.03, -0.45 * k));
    w.push(gauss(b.r + 0.34, 0.06, (b.tAmp ?? -0.4) * Math.sign(k || 1)));
  } else {
    w.push(gauss(b.r - 0.025, 0.008, -0.12 * k), gauss(b.r, 0.011, 1.15 * k), gauss(b.r + 0.028, 0.01, -0.28 * k));
    if (b.st) w.push(gauss(b.r + 0.16, 0.07, b.st));
    w.push(gauss(b.r + 0.29, b.tSigma ?? 0.045, b.tAmp ?? 0.3));
  }
  if (b.pr != null) w.push(gauss(b.r - 0.04 - b.pr + 0.05, 0.025, 0.15));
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

const regular = (rr: number, start = 0.45): number[] => {
  const rs: number[] = [];
  for (let r = start; r < DURATION - 0.1; r += rr) rs.push(r);
  return rs;
};

// Les tracés de l'atlas, par identifiant.
export const TRACES: Record<string, () => EcgTrace> = {
  sinus: () => {
    const rs = regular(0.8);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: 0.16 }))),
      marks: [{ t0: rs[1] - 0.04 - 0.16, t1: rs[1] - 0.04, label: "PR 160 ms" }, { t0: rs[2], t1: rs[3], label: "RR régulier : 75/min" }] };
  },
  tachy_sinus: () => {
    const rs = regular(0.48, 0.35);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: 0.14, tAmp: 0.25 }))),
      marks: [{ t0: rs[2], t1: rs[3], label: "RR court : 125/min" }, { t0: rs[4] - 0.18, t1: rs[4] - 0.04, label: "P avant chaque QRS" }] };
  },
  brady_sinus: () => {
    const rs = regular(1.35, 0.6);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: 0.17 }))),
      marks: [{ t0: rs[1], t1: rs[2], label: "RR long : 45/min" }] };
  },
  fa: () => {
    const rand = rng(7);
    const rs: number[] = [];
    for (let r = 0.3; r < DURATION - 0.1; r += 0.42 + rand() * 0.55) rs.push(r);
    const f = [5.3, 6.7, 8.1].map((hz, i) => ({ hz, ph: i * 1.7, a: 0.035 + 0.015 * i }));
    const base: Wave = (t) => f.reduce((s, x) => s + x.a * Math.sin(2 * Math.PI * x.hz * t + x.ph), 0);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: null })), base),
      marks: [{ t0: rs[1] + 0.35, t1: rs[2] - 0.05, label: "Pas d'onde P, ligne de base trémulante" }, { t0: rs[3], t1: rs[5], label: "RR irrégulier" }] };
  },
  flutter: () => {
    const rs = regular(0.4, 0.3);
    const base: Wave = (t) => { const x = (t % 0.2) / 0.2; return x < 0.75 ? -0.34 * (x / 0.75) + 0.14 : -0.2 + 0.34 * ((x - 0.75) / 0.25); };
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: null, tAmp: 0.15 })), base),
      marks: [{ t0: 1.2, t1: 1.8, label: "Ondes F en dents de scie (300/min)" }, { t0: rs[6], t1: rs[7], label: "2 F pour 1 QRS : 150/min" }] };
  },
  bav1: () => {
    const rs = regular(0.85, 0.6);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: 0.3 }))),
      marks: [{ t0: rs[1] - 0.04 - 0.3, t1: rs[1] - 0.04, label: "PR 300 ms (> 200 ms), constant" }, { t0: rs[3] - 0.34, t1: rs[3] - 0.04, label: "Chaque P suivie d'un QRS" }] };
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
        if (i === 0) marks.unshift({ t0: p - 0.05, t1: p + 2 * 0.8 + 0.32, label: "PR qui s'allonge : 160 → 250 → 320 ms" });
      }
    }
    return { duration: DURATION, samples: render(waves), marks };
  },
  bav2_m2: () => {
    // Mobitz II : PR constant, puis une P brutalement bloquée (3:2).
    const waves: Wave[] = [];
    const marks: EcgMark[] = [];
    let i = 0;
    for (let p = 0.35; p < DURATION - 0.3; p += 0.8, i++) {
      if (i % 3 === 2) {
        waves.push(gauss(p, 0.025, 0.15));
        if (marks.length < 2) marks.push({ t0: p - 0.06, t1: p + 0.06, label: "P bloquée sans prévenir" });
      } else {
        waves.push(...beatWaves({ r: p - 0.05 + 0.18 + 0.04, pr: 0.18 }));
        if (i === 0) marks.push({ t0: p - 0.05, t1: p + 0.13, label: "PR constant" });
      }
    }
    return { duration: DURATION, samples: render(waves), marks };
  },
  bav3: () => {
    const waves: Wave[] = [];
    for (let p = 0.2; p < DURATION; p += 0.7) waves.push(gauss(p, 0.025, 0.15));
    const rs = regular(1.65, 0.75);
    for (const r of rs) waves.push(...beatWaves({ r, wide: true, tAmp: -0.35 }));
    return { duration: DURATION, samples: render(waves),
      marks: [{ t0: 0.1, t1: 1.6, label: "P régulières à 85/min" }, { t0: rs[1], t1: rs[2], label: "QRS larges, lents (36/min), sans lien avec les P" }] };
  },
  esv: () => {
    const rs = [0.45, 1.25, 2.05];
    const waves = rs.flatMap((r) => beatWaves({ r, pr: 0.16 }));
    const v = 2.5;
    waves.push(...beatWaves({ r: v, wide: true, tAmp: -0.45 }));
    const after = [3.65, 4.45, 5.25];
    waves.push(...after.flatMap((r) => beatWaves({ r, pr: 0.16 })));
    return { duration: DURATION, samples: render(waves),
      marks: [{ t0: v - 0.08, t1: v + 0.45, label: "QRS précoce, large, sans P, T opposée" }, { t0: v, t1: after[0], label: "Repos compensateur" }] };
  },
  esa: () => {
    const waves = [0.45, 1.25, 2.05].flatMap((r) => beatWaves({ r, pr: 0.16 }));
    const a = 2.52;
    waves.push(...beatWaves({ r: a, pr: null }), gauss(a - 0.15, 0.022, -0.12));
    waves.push(...[3.25, 4.05, 4.85, 5.65].flatMap((r) => beatWaves({ r, pr: 0.16 })));
    return { duration: DURATION, samples: render(waves),
      marks: [{ t0: a - 0.22, t1: a + 0.05, label: "P' prématurée, de forme différente, QRS fin" }] };
  },
  tv: () => {
    const rs = regular(0.34, 0.3);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, wide: true, tAmp: -0.35 }))),
      marks: [{ t0: rs[2], t1: rs[5], label: "QRS larges (> 120 ms), réguliers, 175/min" }] };
  },
  fv: () => {
    const comps = [[3.9, 0.35, 0], [5.6, 0.25, 1.1], [7.3, 0.18, 2.3], [2.1, 0.12, 0.6]];
    const base: Wave = (t) => (0.75 + 0.25 * Math.sin(1.3 * t)) * comps.reduce((s, [hz, a, ph]) => s + a * Math.sin(2 * Math.PI * hz * t + ph), 0);
    return { duration: DURATION, samples: render([], base), marks: [{ t0: 1, t1: 4, label: "Ondulations anarchiques, aucun QRS identifiable" }] };
  },
  torsades: () => {
    const rs = regular(0.24, 0.3);
    const waves = rs.flatMap((r) => beatWaves({ r, wide: true, amp: 1.1 * Math.cos((2 * Math.PI * (r - 0.3)) / 3), tAmp: 0 }));
    return { duration: DURATION, samples: render(waves),
      marks: [{ t0: 0.3, t1: 3.3, label: "QRS larges qui tournent autour de la ligne de base" }] };
  },
  hyperk: () => {
    const rs = regular(0.85, 0.5);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: 0.16, tAmp: 0.85, tSigma: 0.028 }))),
      marks: [{ t0: rs[1] + 0.2, t1: rs[1] + 0.38, label: "T amples, pointues, symétriques" }] };
  },
  st_plus: () => {
    const rs = regular(0.85, 0.5);
    return { duration: DURATION, samples: render(rs.flatMap((r) => beatWaves({ r, pr: 0.16, st: 0.35, tAmp: 0.4, tSigma: 0.06 }))),
      marks: [{ t0: rs[1] + 0.04, t1: rs[1] + 0.36, label: "Sus-décalage du ST englobant T (onde de Pardee)" }] };
  },
  asystolie: () => {
    const rand = rng(3);
    return { duration: DURATION, samples: render([], (t) => 0.01 * Math.sin(2 * Math.PI * 0.4 * t) + 0.006 * (rand() - 0.5)),
      marks: [{ t0: 0.5, t1: 5.5, label: "Aucune activité électrique" }] };
  },
};
