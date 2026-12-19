// Noyaux et substituants des β-lactamines et des quinolones, d'après le cours
// de chimie thérapeutique du Pr E. Nicolle (UE MCPH5U05 / 6-34, 3e année pharmacie).
import { Mol, pol, atom, numAt, type Pt } from "./engine";

const S = "chem-s", N = "chem-n", O = "chem-o", F = "chem-f";
export interface Option { nom: string; f: string; add: (m: Mol) => void }

/* ---------- noyaux ---------- */
/** Péname : β-lactame + thiazolidine. `mode` : "sans" pour l'acide clavulanique, qui n'a pas de chaîne en 6. */
export function pename(m: Mol, X: "S" | "O" = "S", mode?: "sansH" | "sans"): Mol {
  m.at("N4", [255, 175], "N", N).at("C5", [255, 135]).at("C6", [215, 135]).at("C7", [215, 175]);
  m.bd("C6", "C5").bd("C5", "N4").bd("N4", "C7").bd("C7", "C6");
  m.gr("O7", "C7", 150, "O", O, undefined, 2);
  m.fuse("C5", "N4", 5, ["S1", "C2", "C3"], false, -1);
  m.lab("S1", X === "O" ? "O" : "S", X === "O" ? O : S);
  m.gr("CO2", "C3", 90, "COOH");
  if (X !== "O") { m.gr("Me1", "C2", -30, "CH₃"); m.gr("Me2", "C2", 30, "CH₃"); }
  if (mode !== "sans") {
    m.gr("N6", "C6", 210, "N", N);
    if (mode !== "sansH") m.extra(atom(pol(m.p("N6"), -55, 17), "H"));
  }
  m.note("Cycle β-lactame accolé à " + (X === "O" ? "une oxazolidine (oxapéname)" : "une thiazolidine"));
  return m;
}
export const pnums = (m: Mol) =>
  numAt(m, "S1", -50, "1") + numAt(m, "C2", 180, "2", 16) + numAt(m, "C3", 50, "3") + numAt(m, "N4", 130, "4")
  + numAt(m, "C5", 60, "5", 14) + numAt(m, "C6", 120, "6", 14) + numAt(m, "C7", 55, "7", 16);

/** Céphème : β-lactame + 1,3-dihydrothiazine à six sommets. */
export function cepheme(m: Mol): Mol {
  m.at("N5", [255, 175], "N", N).at("C6", [255, 135]).at("C7", [215, 135]).at("C8", [215, 175]);
  m.bd("C7", "C6").bd("C6", "N5").bd("N5", "C8").bd("C8", "C7");
  m.gr("O8", "C8", 150, "O", O, undefined, 2);
  const c = m.fuse("C6", "N5", 6, ["S1", "C2", "C3", "C4"], false, -1);
  m.lab("S1", "S", S).dbl("C3", "C4", c);
  m.gr("CO2", "C4", 90, "COOH");
  m.gr("N7", "C7", 210, "N", N);
  m.extra(atom(pol(m.p("N7"), -55, 17), "H"));
  m.note("Cycle β-lactame accolé à une 1,3-dihydrothiazine à six sommets");
  return m;
}
export const cnums = (m: Mol) =>
  numAt(m, "S1", -90, "1", 14) + numAt(m, "C2", -30, "2") + numAt(m, "C3", 30, "3", 17) + numAt(m, "C4", 120, "4", 15)
  + numAt(m, "N5", 130, "5") + numAt(m, "C6", 60, "6", 14) + numAt(m, "C7", 120, "7", 14) + numAt(m, "C8", 55, "8", 16);

/** 4-quinolone (benzopyridinone) : le carboxylate en 3 et le carbonyle en 4 restent libres. */
export function quinolone(m: Mol): Mol {
  m.at("C8a", [255, 135]).at("C4a", [255, 175]).bd("C8a", "C4a");
  const cp = m.fuse("C8a", "C4a", 6, ["N1", "C2", "C3", "C4"], false, -1);
  m.lab("N1", "N", N).dbl("C2", "C3", cp);
  const cb = m.fuse("C4a", "C8a", 6, ["C5", "C6", "C7", "C8"], true, -1);
  m.dbl("C8a", "C4a", cb);
  m.gr("O4", "C4", 90, "O", O, undefined, 2);
  m.gr("CO2", "C3", 30, "COOH");
  m.extra(`<ellipse class="chem-lock" cx="330" cy="208" rx="66" ry="44"/>`);
  return m;
}
export const qnums = (m: Mol) =>
  numAt(m, "N1", 90, "1", 17) + numAt(m, "C2", -30, "2") + numAt(m, "C3", -62, "3", 17) + numAt(m, "C4", 155, "4", 16)
  + numAt(m, "C4a", 55, "4a", 18) + numAt(m, "C5", 90, "5") + numAt(m, "C6", 130, "6", 16)
  + numAt(m, "C7", 230, "7", 16) + numAt(m, "C8", 225, "8", 18) + numAt(m, "C8a", 105, "8a", 17);

/* ---------- briques de chaîne latérale ---------- */
const B6 = ["b1", "b2", "b3", "b4", "b5", "b6"];
function amide(m: Mol, anc = "N6") { m.gr("Ca", anc, 210); m.gr("Oa", "Ca", 270, "O", O, undefined, 2); }
function phenyl(m: Mol, from: string, ang: number, oh = false) {
  const c = m.ring(from, ang, 6, B6, true);
  if (oh) m.gr("OHp", "b4", m.out("b4", c), "OH", O);
}

/* ---------- pénicillines : chaîne latérale en 6 ---------- */
export const PEN6: Record<string, Option> = {
  benzyle: { nom: "Benzyle", f: "–CH₂–C₆H₅", add: (m) => { amide(m); m.gr("Cal", "Ca", 150); phenyl(m, "Cal", 210); } },
  phenoxy: { nom: "Phénoxyméthyle", f: "–O–CH₂–C₆H₅", add: (m) => { amide(m); m.gr("Ox", "Ca", 150, "O", O); m.gr("Cal", "Ox", 210); phenyl(m, "Cal", 150); } },
  dimethoxy: { nom: "2,6-diméthoxyphényle", f: "méticilline", add: (m) => {
    amide(m); const c = m.ring("Ca", 150, 6, B6, true);
    m.gr("Om1", "b2", m.out("b2", c), "OCH₃", O); m.gr("Om2", "b6", m.out("b6", c), "OCH₃", O); } },
  isoxazolyle: { nom: "Isoxazolyle", f: "oxacilline", add: (m) => {
    amide(m); const c = m.ring("Ca", 150, 5, ["i4", "i5", "iO", "iN", "i3"], false);
    m.lab("iO", "O", O).lab("iN", "N", N).dbl("i4", "i5").dbl("iN", "i3");
    m.gr("Mi", "i5", m.out("i5", c), "CH₃"); phenyl(m, "i3", m.out("i3", c)); } },
  amino: { nom: "α-aminobenzyle", f: "ampicilline", add: (m) => {
    amide(m); m.gr("Cal", "Ca", 150); m.gr("Nal", "Cal", 90, "NH₂", N); phenyl(m, "Cal", 210); } },
  hydroxyamino: { nom: "α-amino-p-hydroxybenzyle", f: "amoxicilline", add: (m) => {
    amide(m); m.gr("Cal", "Ca", 150); m.gr("Nal", "Cal", 90, "NH₂", N); phenyl(m, "Cal", 210, true); } },
  carboxy: { nom: "α-carboxybenzyle", f: "ticarcilline", add: (m) => {
    amide(m); m.gr("Cal", "Ca", 150); m.gr("Nal", "Cal", 90, "COOH", O); phenyl(m, "Cal", 210); } },
  ureide: { nom: "Uréide", f: "pipéracilline", add: (m) => {
    amide(m); m.gr("Cal", "Ca", 150); phenyl(m, "Cal", 210);
    m.gr("Nu", "Cal", 90, "N", N); m.extra(atom(pol(m.p("Nu"), 30, 16), "H"));
    m.gr("Cu", "Nu", 150); m.gr("Ou", "Cu", 90, "O", O, undefined, 2); m.gr("Nv", "Cu", 210, "N", N);
    m.note("Motif uréide dérivé de l'urée"); } },
  amidine: { nom: "Amidine (bioisostère)", f: "mécillinam", add: (m) => {
    m.gr("Cam", "N6", 210, undefined, "", undefined, 2);
    m.extra(atom(pol(m.p("Cam"), 270, 15), "H"));
    m.gr("Nam", "Cam", 150, "N", N);
    m.ring("Nam", 210, 7, ["a1", "a2", "a3", "a4", "a5", "a6", "a7"], false);
    m.note("Amidine bioisostère : le =O de l'amide est remplacé par =CH"); } },
};
export const PEN_ASSOC: Record<string, Option> = {
  seule: { nom: "Seule", f: "—", add: () => undefined },
  clav: { nom: "+ acide clavulanique", f: "AUGMENTIN®", add: () => undefined },
  tazo: { nom: "+ tazobactam", f: "sulfone", add: () => undefined },
};

/* ---------- céphalosporines ---------- */
export const CEF7A: Record<string, Option> = {
  h: { nom: "H (céphalosporine vraie)", f: "R7α = H", add: (m) => { m.extra(atom(pol(m.p("C7"), 300, 16), "H")); } },
  ocH3: { nom: "OCH₃ (céphamycine)", f: "R7α = OCH₃", add: (m) => { m.gr("Om", "C7", 300, "OCH₃", O); } },
};
export const CEF7: Record<string, Option> = {
  acyl: { nom: "Acyle simple (thiényle)", f: "céfalotine", add: (m) => {
    amide(m, "N7"); m.ring("Ca", 150, 5, ["t2", "t3", "t4", "t5", "tS"], false);
    m.lab("tS", "S", S).dbl("t2", "t3").dbl("t4", "t5"); } },
  amine: { nom: "Chaîne α-aminée", f: "céfalexine", add: (m) => {
    amide(m, "N7"); m.gr("Cal", "Ca", 150); m.gr("Nal", "Cal", 90, "NH₂", N); phenyl(m, "Cal", 210); } },
  amineOH: { nom: "α-aminée + OH para", f: "céfatrizine", add: (m) => {
    amide(m, "N7"); m.gr("Cal", "Ca", 150); m.gr("Nal", "Cal", 90, "NH₂", N); phenyl(m, "Cal", 210, true); } },
  oxime: { nom: "Éther d'oxime (Z)", f: "céfuroxime", add: (m) => {
    amide(m, "N7"); m.gr("Cal", "Ca", 150); m.gr("Nox", "Cal", 90, "N", N, undefined, 2); m.gr("Oox", "Nox", 30, "OCH₃", O);
    m.ring("Cal", 210, 5, ["f2", "f3", "f4", "f5", "fO"], false);
    m.lab("fO", "O", O).dbl("f2", "f3").dbl("f4", "f5");
    m.note("L'éther d'oxime, diastéréoisomère Z, fait bouclier stérique contre les céphalosporinases"); } },
  oxiAmino: { nom: "Oxime + aminothiazole", f: "céfotaxime, ceftriaxone", add: (m) => {
    amide(m, "N7"); m.gr("Cal", "Ca", 150); m.gr("Nox", "Cal", 90, "N", N, undefined, 2); m.gr("Oox", "Nox", 30, "OCH₃", O);
    m.ring("Cal", 210, 5, ["z4", "z5", "zS", "z2", "zN"], false);
    m.lab("zS", "S", S).lab("zN", "N", N).dbl("z4", "z5").dbl("z2", "zN");
    m.gr("Nh", "z2", 200, "NH₂", N); } },
  sulfo: { nom: "Acide sulfonique", f: "cefsulodine", add: (m) => {
    amide(m, "N7"); m.gr("Cal", "Ca", 150); m.gr("So", "Cal", 90, "SO₃H", S); phenyl(m, "Cal", 210); } },
};
export const CEF3: Record<string, Option> = {
  ester: { nom: "Acétoxyméthyle (ester)", f: "–CH₂–O–CO–CH₃", add: (m) => { m.gr("c3", "C3", 30); m.gr("o3", "c3", 330, "OCOCH₃", O); } },
  methyle: { nom: "Méthyle", f: "–CH₃", add: (m) => { m.gr("me3", "C3", 30, "CH₃"); } },
  chlore: { nom: "Chlore", f: "céfaclor", add: (m) => { m.gr("cl3", "C3", 30, "Cl", F); } },
  carbamate: { nom: "Carbamate", f: "céfoxitine", add: (m) => {
    m.gr("c3", "C3", 30); m.gr("o3", "c3", 330, "O", O); m.gr("cb", "o3", 30);
    m.gr("ob", "cb", 330, "O", O, undefined, 2); m.gr("nb", "cb", 90, "NH₂", N); } },
  hetero: { nom: "Hétérocycle attracteur", f: "tétrazole, thiadiazole", add: (m) => {
    m.gr("c3", "C3", 30); m.gr("s3", "c3", 330, "S", S);
    m.ring("s3", 30, 5, ["h1", "h2", "h3", "h4", "h5"], false);
    m.lab("h2", "N", N).lab("h3", "N", N).lab("h4", "N", N).lab("h5", "N", N).dbl("h1", "h2").dbl("h3", "h4");
    m.gr("mh", "h5", 90, "CH₃"); } },
  ammonium: { nom: "Ammonium quaternaire", f: "céfépime, cefpirome", add: (m) => {
    m.gr("c3", "C3", 30); m.ring("c3", 330, 6, ["n1", "n2", "n3", "n4", "n5", "n6"], true);
    m.lab("n1", "N", N); m.extra(atom(pol(m.p("n1"), -60, 15), "⊕"));
    m.note("Ammonium quaternaire : charge positive permanente, quel que soit le pH"); } },
  thiadiazoleC5: { nom: "Thiadiazole (C5G)", f: "ceftaroline", add: (m) => {
    m.gr("c3", "C3", 30); m.gr("s3", "c3", 330, "S", S);
    m.ring("s3", 30, 5, ["d1", "d2", "d3", "d4", "d5"], false);
    m.lab("d2", "N", N).lab("d3", "N", N).lab("d5", "S", S).dbl("d1", "d2").dbl("d3", "d4");
    m.note("Le cycle thiadiazole inhibe les PBP2a du staphylocoque : actif sur les SARM"); } },
};

/* ---------- quinolones ---------- */
export const Q6: Record<string, Option> = {
  h: { nom: "H", f: "–H", add: () => undefined },
  f: { nom: "Fluor", f: "–F", add: (m) => { m.gr("F6", "C6", 150, "F", F); } },
};
export const Q7: Record<string, Option> = {
  h: { nom: "H (ou méthyle)", f: "ac. nalidixique", add: () => undefined },
  piperazine: { nom: "Pipérazine", f: "–N(C₄H₈)NH", add: (m) => {
    m.ring("C7", 210, 6, ["z1", "z2", "z3", "z4", "z5", "z6"], false);
    m.lab("z1", "N", N).lab("z4", "N", N); m.extra(atom(pol(m.p("z4"), 210, 16), "H")); } },
  pipMethyl: { nom: "Pipérazine N-méthylée", f: "péfloxacine, loméfloxacine", add: (m) => {
    m.ring("C7", 210, 6, ["z1", "z2", "z3", "z4", "z5", "z6"], false);
    m.lab("z1", "N", N).lab("z4", "N", N); m.gr("zM", "z4", 210, "CH₃"); } },
  bicycle: { nom: "Bicycle azoté saturé", f: "moxifloxacine", add: (m) => {
    m.ring("C7", 210, 5, ["y1", "y2", "y3", "y4", "y5"], false); m.lab("y1", "N", N);
    m.fuse("y3", "y4", 5, ["w1", "w2", "w3"], false, -1); m.lab("w2", "N", N);
    m.extra(atom(pol(m.p("w2"), 180, 16), "H")); } },
};
export const Q1: Record<string, Option> = {
  ethyle: { nom: "Éthyle", f: "–C₂H₅", add: (m) => { m.gr("e1", "N1", 270); m.gr("e2", "e1", 330, "CH₃"); } },
  cyclopropyle: { nom: "Cyclopropyle", f: "ciprofloxacine", add: (m) => { m.ring("N1", 270, 3, ["p1", "p2", "p3"], false); } },
};
export const Q8: Record<string, Option> = {
  h: { nom: "H", f: "–H", add: () => undefined },
  f: { nom: "Deuxième fluor", f: "loméfloxacine", add: (m) => { m.gr("F8", "C8", 270, "F", F); } },
  methoxy: { nom: "Méthoxy", f: "moxifloxacine", add: (m) => { m.gr("O8", "C8", 270, "OCH₃", O); } },
};

/** Construit une molécule et renvoie son SVG avec ses légendes. */
export function draw(build: (m: Mol) => void, nums?: (m: Mol) => string): { svg: string; notes: string[] } {
  const m = new Mol();
  build(m);
  let s = m.render();
  if (nums) s += nums(m);
  return { svg: `<svg class="chem-svg" viewBox="${m.viewBox()}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`, notes: m.N };
}
export type { Pt };
