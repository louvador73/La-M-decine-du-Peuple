// Atlas de radiologie : coupes de scanner (et radios) dessinées par le site, calées sur le SEPI 3 de cardiologie
// (cours d'Amine « Anatomie TDM du médiastin » d'après le Pr Ferretti, « Imagerie cardiovasculaire » d'après
// F. Thony et M. Rodière) et les retranscriptions 3/sp-1 et 3/sp-2. Les images de la fac ne peuvent pas être
// diffusées : chaque coupe est un schéma (fenêtre médiastinale), dessiné ici forme par forme.
// Convention : coupe axiale vue des pieds, le côté droit du patient est à gauche de l'image, l'avant en haut.

export type Tone =
  | "skin" | "fat" | "muscle" | "lung" | "lungv" | "bone" | "marrow" | "csf" | "air" | "art" | "vein" | "blood"
  | "myo" | "fluid" | "hyper" | "thrombus" | "calc" | "liver" | "organ" | "bowel" | "hematoma" | "enh" | "flap"
  | "film" | "xsoft" | "xbone" | "xheart";

// Niveaux de gris en fenêtre médiastinale (graisse ≈ -100 UH, liquide ≈ 0-20, muscle ≈ 50, iode > 200).
export const TONES: Record<Tone, string> = {
  skin: "#8a8a8a", fat: "#2c2c2c", muscle: "#858585", lung: "#050505", lungv: "#303030", bone: "#ececec",
  marrow: "#a8a8a8", csf: "#5a5a5a", air: "#000000", art: "#f6f6f6", vein: "#dadada", blood: "#828282",
  myo: "#8c8c8c", fluid: "#626262", hyper: "#a0a0a0", thrombus: "#747474", calc: "#ffffff", liver: "#a0a0a0",
  organ: "#939393", bowel: "#7e7e7e", hematoma: "#969696", enh: "#b4b4b4", flap: "#3e3e3e",
  // Radiographie : le film est noir là où les rayons passent (poumons), blanc sur l'os.
  film: "#0b0b0b", xsoft: "#5c5c5c", xbone: "#d9d9d9", xheart: "#c4c4c4",
};

export interface Shape {
  e?: [number, number, number, number, number?]; // ellipse : cx, cy, rx, ry, rotation (degrés)
  d?: string;                                      // chemin SVG
  fill?: Tone;
  stroke?: Tone;
  w?: number;      // épaisseur du trait
  blur?: boolean;  // bords flous (hématome, infiltration)
  dash?: boolean;
  op?: number;     // opacité
}

export interface Structure {
  name: string;
  note?: string;
  shapes: Shape[];
  at?: [number, number]; // place du numéro (sinon le centre de la première ellipse)
}

export interface RadioSlice {
  id: string;
  group: "Anatomie" | "Sémiologie";
  level: string;      // étage ou région
  title: string;
  exam: string;       // ex. « Scanner thoracique injecté, coupe axiale »
  view: "axial" | "radio";
  layers: Shape[];    // fond (non légendé)
  structures: Structure[];
  over?: Shape[];     // détails dessinés par-dessus (volet intimal…)
  signs: string[];
  tip?: string;
  source: string;
  images?: string[]; // ids des images du cours qui montrent la même chose (radioImages.ts)
}

export const RADIO_LEVELS = [
  "Étage supra-aortique", "Étage aortique", "Étage cardiaque", "Espace rétrocrural", "Aorte abdominale", "Radio de thorax",
] as const;

const SRC_ANAT = "Cours SEPI 3 : Anatomie TDM du médiastin (Pr Ferretti)";
const SRC_CV = "Cours SEPI 3 : Imagerie cardiovasculaire (F. Thony, M. Rodière) et retrans 3/sp-1";
const SRC_SP2 = "SEPI 3 présentiel, retrans 3/sp-2";

// ---------------------------------------------------------------- fond commun du thorax

const RIB_ANGLES = [-150, -128, -106, -74, -52, -30, 30, 52, 74, 106, 128, 150, 170, 10];
function ribs(): Shape[] {
  return RIB_ANGLES.map((a) => {
    const r = (a * Math.PI) / 180;
    const x = Math.round(200 + 166 * Math.cos(r));
    const y = Math.round(158 + 103 * Math.sin(r));
    return { e: [x, y, 6, 3.5, a + 90] as [number, number, number, number, number], fill: "bone" as Tone };
  });
}

// Petits vaisseaux pulmonaires (points gris dans le noir du poumon).
const LUNG_DOTS: [number, number, number][] = [
  [75, 120, 2], [92, 175, 2.5], [110, 95, 1.6], [60, 160, 1.5], [118, 215, 2], [85, 222, 1.6], [128, 140, 1.8],
  [325, 120, 2], [308, 178, 2.5], [290, 95, 1.6], [340, 160, 1.5], [282, 218, 2], [318, 222, 1.6], [300, 140, 1.4],
];

function spine(y = 228): Shape[] {
  return [
    { d: `M156,${y + 12} C168,${y - 14} 232,${y - 14} 244,${y + 12} L250,${y + 46} L150,${y + 46} Z`, fill: "muscle" },
    { e: [200, y, 21, 19], fill: "bone" },
    { e: [200, y, 16, 14], fill: "marrow" },
    { d: `M186,${y + 20} C182,${y + 44} 218,${y + 44} 214,${y + 20}`, stroke: "bone", w: 6 },
    { e: [200, y + 28, 8, 7], fill: "csf" },
    { d: `M200,${y + 40} L200,${y + 47}`, stroke: "bone", w: 6 },
    { d: `M184,${y + 16} L160,${y + 8}`, stroke: "bone", w: 5 },
    { d: `M216,${y + 16} L240,${y + 8}`, stroke: "bone", w: 5 },
  ];
}

// Thorax : peau, graisse sous-cutanée, muscles de la paroi, poumons (noirs), côtes, médiastin, sternum, rachis.
function thorax(medi: string, extra: Shape[] = []): Shape[] {
  return [
    { e: [200, 155, 188, 122], fill: "skin" },
    { e: [200, 155, 185, 119], fill: "fat" },
    { e: [200, 157, 172, 108], fill: "muscle" },
    { e: [200, 158, 161, 98], fill: "lung" },
    ...LUNG_DOTS.map(([x, y, r]): Shape => ({ e: [x, y, r, r], fill: "lungv" })),
    ...ribs(),
    ...extra,
    { d: medi, fill: "fat" },
    { e: [200, 63, 15, 6], fill: "bone" },
    { e: [200, 63, 10, 3.5], fill: "marrow" },
    ...spine(),
  ];
}

const MEDI = {
  supra: "M184,66 C170,90 156,120 156,150 C156,185 170,210 185,216 L215,216 C230,210 244,185 244,150 C244,120 230,90 216,66 Z",
  crosse: "M182,66 C158,90 144,120 145,150 C146,185 165,212 183,216 L224,216 C247,210 262,185 260,150 C258,118 240,88 218,66 Z",
  aortique: "M180,66 C150,85 132,115 132,150 C132,190 157,214 180,218 L232,218 C262,214 280,190 279,150 C278,112 256,84 222,66 Z",
  hiles: "M178,66 C146,84 124,115 124,150 C124,192 154,216 180,220 L234,220 C268,216 290,192 288,150 C286,110 262,82 224,66 Z",
  coeur: "M172,66 C140,80 130,115 133,150 C136,190 160,214 182,220 L244,222 C288,216 312,182 310,140 C308,100 282,72 240,66 Z",
};

const T = (x: number, y: number, r: number): Structure => ({
  name: "Trachée", note: "Air (noir) au centre du médiastin, en avant de l'œsophage.",
  shapes: [{ e: [x, y, r, r], fill: "air", stroke: "muscle", w: 2.5 }],
});
const OE = (x: number, y: number): Structure => ({
  name: "Œsophage", note: "En arrière de la trachée, un peu à gauche, devant le rachis.",
  shapes: [{ e: [x, y, 8, 6], fill: "muscle" }, { e: [x, y, 1.6, 1.2], fill: "air" }],
});
const AO_DESC = (x: number, y: number, r = 14, tone: Tone = "art"): Structure => ({
  name: "Aorte descendante", note: "En arrière et à gauche, le long du rachis.", shapes: [{ e: [x, y, r, r], fill: tone }],
});

// ---------------------------------------------------------------- étage supra-aortique

function supraAortique(): Pick<RadioSlice, "layers" | "structures"> {
  return {
    layers: thorax(MEDI.supra),
    structures: [
      { name: "Veine brachiocéphalique droite", note: "La plus latérale à droite. Les veines sont en avant et en dehors.", shapes: [{ e: [166, 126, 10, 9], fill: "vein" }] },
      { name: "Veine brachiocéphalique gauche", note: "Longue : elle croise le médiastin en avant des artères pour rejoindre la droite.", shapes: [{ e: [208, 106, 31, 7, 10], fill: "vein" }], at: [222, 108] },
      { name: "Tronc artériel brachiocéphalique", note: "En avant et à droite de la trachée ; il donne la subclavière droite et la carotide commune droite.", shapes: [{ e: [185, 142, 10, 10], fill: "art" }] },
      { name: "Artère carotide commune gauche", note: "À gauche de la trachée.", shapes: [{ e: [215, 140, 7, 7], fill: "art" }] },
      { name: "Artère subclavière gauche", note: "La plus postérieure et la plus latérale à gauche.", shapes: [{ e: [233, 160, 8, 8], fill: "art" }] },
      T(200, 170, 14),
      OE(211, 198),
      { name: "Graisse médiastinale (espace prévasculaire)", note: "Densité négative, en arrière du sternum : c'est là que se trouve le thymus résiduel de l'adulte.", shapes: [{ e: [200, 82, 14, 8], fill: "fat" }] },
    ],
  };
}

// ---------------------------------------------------------------- étage aortique

function crosse(): Pick<RadioSlice, "layers" | "structures"> {
  return {
    layers: thorax(MEDI.crosse),
    structures: [
      { name: "Crosse de l'aorte", note: "Coupe en « banane » : de l'avant à droite vers l'arrière à gauche, à gauche de la trachée.", shapes: [{ e: [224, 160, 40, 13, 60], fill: "art" }] },
      { name: "Veine cave supérieure", note: "À droite, formée par la réunion des deux veines brachiocéphaliques.", shapes: [{ e: [162, 138, 11, 10], fill: "vein" }] },
      T(189, 172, 14),
      OE(204, 203),
    ],
  };
}

interface AorticOpts {
  dissection?: "A" | "B";
  takayasu?: boolean;
  thoracicAneurysm?: boolean;
  isthmus?: boolean;
}

// Juste sous la crosse : aorte ascendante et descendante, VCS, crosse de l'azygos (figure 5 du cours).
function sousCrosse(o: AorticOpts = {}): Pick<RadioSlice, "layers" | "structures" | "over"> {
  const ascR = o.dissection === "A" ? 24 : 19;
  const desc: [number, number, number] = o.thoracicAneurysm ? [246, 194, 30] : o.dissection ? [240, 198, 20] : [238, 200, 15];
  const structures: Structure[] = [];
  const over: Shape[] = [];

  // Aorte ascendante
  if (o.dissection === "A") {
    structures.push(
      { name: "Faux chenal (aorte ascendante)", note: "Le plus grand des deux chenaux, en général.", shapes: [{ e: [187, 128, ascR, ascR], fill: "vein" }] },
      { name: "Vrai chenal (aorte ascendante)", note: "En général le plus petit.", shapes: [{ d: "M172,111 C190,115 203,128 207,146 C194,154 176,150 168,138 C163,128 165,116 172,111 Z", fill: "art" }], at: [184, 136] },
    );
    over.push({ d: "M171,110 C191,114 204,128 208,147", stroke: "flap", w: 2.4 });
  } else {
    structures.push({ name: "Aorte ascendante", note: "En avant et à droite ; intrapéricardique.", shapes: o.takayasu
      ? [{ e: [187, 128, ascR + 5, ascR + 5], fill: "enh" }, { e: [187, 128, ascR - 1, ascR - 1], fill: "art" }]
      : [{ e: [187, 128, ascR, ascR], fill: "art" }] });
  }

  // Aorte descendante
  const [dx, dy, dr] = desc;
  if (o.dissection) {
    structures.push(
      { name: "Faux chenal (aorte descendante)", note: "Le sang passe dans la média, à travers une déchirure de l'intima (porte d'entrée).", shapes: [{ e: [dx, dy, dr, dr], fill: "vein" }] },
      { name: "Vrai chenal (aorte descendante)", note: "Le plus petit ; ici en avant, le faux chenal en arrière.", shapes: [{ d: `M${dx - 18},${dy - 4} C${dx - 9},${dy - 21} ${dx + 10},${dy - 21} ${dx + 18},${dy - 6} C${dx + 8},${dy + 2} ${dx - 8},${dy + 2} ${dx - 18},${dy - 4} Z`, fill: "art" }], at: [dx, dy - 9] },
    );
    over.push({ d: `M${dx - 19},${dy - 3} C${dx - 8},${dy + 3} ${dx + 8},${dy + 3} ${dx + 19},${dy - 5}`, stroke: "flap", w: 2.4 });
  } else if (o.thoracicAneurysm) {
    structures.push(
      { name: "Anévrisme de l'aorte descendante", note: "Aorte très dilatée, à gauche du rachis. Le diamètre se mesure de paroi externe à paroi externe, thrombus compris.", shapes: [{ e: [dx, dy, dr, dr], fill: "thrombus", stroke: "calc", w: 1.4 }], at: [dx + 14, dy + 14] },
      { name: "Lumière circulante", note: "Opacifiée (blanche) par le produit de contraste.", shapes: [{ e: [dx - 6, dy - 7, 15, 14], fill: "art" }] },
      { name: "Thrombus mural", note: "Croissant gris (non opacifié) qui borde la lumière : anévrisme partiellement thrombosé.", shapes: [{ d: `M${dx + 12},${dy - 24} C${dx + 34},${dy - 8} ${dx + 26},${dy + 24} ${dx},${dy + 28} C${dx + 18},${dy + 10} ${dx + 20},${dy - 8} ${dx + 12},${dy - 24} Z`, fill: "thrombus" }], at: [dx + 18, dy + 6] },
    );
  } else if (o.takayasu) {
    structures.push({ name: "Aorte descendante", note: "Paroi épaissie aussi : l'atteinte part de l'aorte thoracique (extension centrifuge).", shapes: [{ e: [dx, dy, dr + 4, dr + 4], fill: "enh" }, { e: [dx, dy, dr - 1, dr - 1], fill: "art" }] });
  } else {
    structures.push(AO_DESC(dx, dy, dr));
  }

  if (o.takayasu) {
    structures.push({ name: "Épaississement pariétal circonférentiel", note: "Halo gris régulier autour de la lumière (« cocarde ») qui se rehausse au temps tardif : inflammation active.", shapes: [{ d: "M163,128 A24,24 0 0 1 211,128", stroke: "enh", w: 4 }], at: [187, 102] });
  }
  if (o.isthmus) {
    structures.push(
      { name: "Faux anévrisme de l'isthme", note: "Dilatation localisée à bords réguliers, juste après la sous-clavière gauche : seule l'adventice retient le sang (grade 2).", shapes: [{ e: [224, 186, 12, 10, -30], fill: "art" }] },
      { name: "Hématome médiastinal", note: "Infiltration hématique de la graisse autour de l'aorte.", shapes: [{ d: "M205,165 C225,150 262,165 265,195 C268,220 240,226 220,214 C205,205 198,180 205,165 Z", fill: "hematoma", blur: true, op: 0.85 }], at: [256, 176] },
      { name: "Épanchement pleural gauche", note: "Croissant de densité liquidienne dans la partie déclive.", shapes: [{ d: "M300,215 C325,200 342,175 346,150 C352,190 335,225 300,240 Z", fill: "fluid" }], at: [330, 200] },
    );
  }

  structures.push(
    { name: "Veine cave supérieure", note: "À droite de l'aorte ascendante.", shapes: [{ e: [154, 136, 11, 11], fill: "vein" }] },
    { name: "Crosse de la veine azygos", note: "Passe en arrière de la VCS, à droite de la trachée, au-dessus de la bronche souche droite, pour se jeter dans la VCS.", shapes: [{ d: "M158,147 C164,166 172,186 186,200", stroke: "vein", w: 7 }], at: [168, 176] },
    T(201, 168, 13),
    OE(207, 204),
  );
  if (o.isthmus) {
    // L'hématome passe sous tout le reste, le faux anévrisme par-dessus l'œsophage.
    structures.unshift(structures.splice(structures.findIndex((s) => s.name === "Hématome médiastinal"), 1)[0]);
    structures.push(structures.splice(structures.findIndex((s) => s.name.startsWith("Faux anévrisme")), 1)[0]);
  }
  return { layers: thorax(MEDI.crosse.replace("C247,210 262,185 260,150", o.thoracicAneurysm ? "C270,214 284,185 280,150" : "C247,210 262,185 260,150")), structures, over };
}

// Tronc de l'artère pulmonaire et artère pulmonaire gauche (figure 7) ; HTAP : tronc dilaté.
function troncAP(o: { htap?: boolean } = {}): Pick<RadioSlice, "layers" | "structures"> {
  return {
    layers: thorax(MEDI.aortique),
    structures: [
      { name: "Aorte ascendante", note: "En avant et à droite.", shapes: [{ e: [185, 126, 18, 18], fill: "art" }] },
      o.htap
        ? { name: "Tronc de l'artère pulmonaire dilaté", note: "Plus large que l'aorte ascendante : l'artère pulmonaire, circulation à basse pression, ne devrait jamais « bomber ».", shapes: [{ e: [228, 106, 26, 21], fill: "art" }] }
        : { name: "Tronc de l'artère pulmonaire", note: "Naît du ventricule droit et se dirige en arrière et à gauche.", shapes: [{ e: [222, 108, 17, 15], fill: "art" }] },
      { name: "Artère pulmonaire gauche", note: "Passe au-dessus de la bronche souche gauche puis descend en arrière d'elle.", shapes: [{ d: o.htap ? "M246,122 C262,132 270,152 262,180" : "M234,118 C252,128 262,150 256,178", stroke: "art", w: o.htap ? 16 : 13 }], at: [258, 150] },
      AO_DESC(240, 205),
      { name: "Veine cave supérieure", note: "À droite de l'aorte ascendante.", shapes: [{ e: [152, 130, 10, 10], fill: "vein" }] },
      { name: "Bronche souche droite", note: "Plus courte, plus large et plus verticale que la gauche.", shapes: [{ e: [178, 172, 9, 9], fill: "air", stroke: "muscle", w: 2 }] },
      { name: "Bronche souche gauche", note: "Plus longue et plus horizontale : elle passe sous la crosse de l'aorte.", shapes: [{ e: [222, 180, 9, 8], fill: "air", stroke: "muscle", w: 2 }] },
      OE(203, 205),
    ],
  };
}

// Artère pulmonaire droite et veines pulmonaires supérieures (figure 8) ; embolie pulmonaire : lacunes.
function apDroite(o: { embolie?: boolean } = {}): Pick<RadioSlice, "layers" | "structures"> {
  const s: Structure[] = [
    { name: "Aorte ascendante", note: "En avant et à droite.", shapes: [{ e: [190, 126, 18, 18], fill: "art" }] },
    { name: "Tronc de l'artère pulmonaire", note: "En avant et à gauche de l'aorte ascendante.", shapes: [{ e: [228, 110, 15, 13], fill: "art" }] },
    { name: "Artère pulmonaire droite", note: "Horizontale vers la droite, en arrière de l'aorte ascendante et de la VCS, en avant de la bronche souche droite.", shapes: [{ d: "M222,124 C208,148 176,152 136,160", stroke: "art", w: 12 }], at: [170, 154] },
    { name: "Artère pulmonaire gauche", note: "Latérale gauche, au-dessus puis en arrière de la bronche souche gauche.", shapes: [{ e: [262, 160, 10, 13], fill: "art" }] },
    AO_DESC(242, 208),
    { name: "Veine cave supérieure", note: "À droite de l'aorte ascendante.", shapes: [{ e: [158, 126, 10, 10], fill: "vein" }] },
    { name: "Veine azygos", note: "En arrière, près de l'œsophage, le long du flanc droit du rachis.", shapes: [{ e: [184, 208, 5, 5], fill: "vein" }] },
    { name: "Veine pulmonaire supérieure gauche", note: "Ramène le sang oxygéné vers l'oreillette gauche.", shapes: [{ e: [272, 132, 7, 6], fill: "art" }] },
    { name: "Veine pulmonaire supérieure droite", note: "Ramène le sang oxygéné vers l'oreillette gauche.", shapes: [{ e: [138, 138, 7, 6], fill: "art" }] },
    { name: "Bronche souche droite", note: "En arrière de l'artère pulmonaire droite.", shapes: [{ e: [170, 182, 8, 8], fill: "air", stroke: "muscle", w: 2 }] },
    { name: "Bronche souche gauche", note: "Sous l'artère pulmonaire gauche.", shapes: [{ e: [226, 188, 8, 8], fill: "air", stroke: "muscle", w: 2 }] },
    OE(205, 206),
  ];
  if (o.embolie) {
    s.push(
      { name: "Thrombus dans l'artère pulmonaire droite", note: "Lacune hypodense (grise) dans la lumière blanche opacifiée : c'est le caillot.", shapes: [{ e: [165, 154, 11, 4, -10], fill: "thrombus" }] },
      { name: "Thrombus dans l'artère pulmonaire gauche", note: "Lacune des deux côtés : embolie pulmonaire bilatérale.", shapes: [{ e: [262, 162, 5, 7], fill: "thrombus" }] },
      { name: "Épanchement pleural", note: "Associé ici : croissant liquidien postérieur.", shapes: [{ d: "M302,220 C326,205 342,180 347,155 C352,195 336,228 302,242 Z", fill: "fluid" }], at: [332, 204] },
    );
  }
  return { layers: thorax(MEDI.hiles), structures: s };
}

// Racine de l'aorte et artères coronaires (figure 9). Sans injection : score calcique.
function racine(o: { calcium?: boolean } = {}): Pick<RadioSlice, "layers" | "structures"> {
  const a: Tone = o.calcium ? "blood" : "art";
  const v: Tone = o.calcium ? "blood" : "vein";
  const s: Structure[] = [
    { name: "Racine de l'aorte", note: "Portion initiale de l'aorte, à la sortie du ventricule gauche : les coronaires en naissent.", shapes: [{ e: [196, 140, 21, 21], fill: a }] },
    { name: "Tronc de l'artère pulmonaire", note: "Côte à côte avec l'aorte, en avant et à gauche.", shapes: [{ e: [234, 116, 14, 12], fill: a }] },
    { name: "Artère coronaire gauche (tronc commun)", note: "Naît de l'aorte et part vers la gauche ; elle se divise en IVA et circonflexe.", shapes: [{ d: "M215,136 C226,134 236,138 246,146", stroke: a, w: 3.5 }], at: [232, 132] },
    { name: "Artère coronaire droite", note: "Naît de la cuspide antérieure et chemine dans le sillon entre oreillette droite et ventricule droit.", shapes: [{ d: "M184,122 C176,113 168,111 160,114", stroke: a, w: 3.5 }], at: [170, 108] },
    { name: "Veine cave supérieure", note: "À droite, elle rejoint l'oreillette droite.", shapes: [{ e: [160, 136, 10, 10], fill: v }] },
    { name: "Oreillette gauche", note: "La cavité la plus postérieure ; les veines pulmonaires s'y jettent.", shapes: [{ e: [208, 186, 28, 14], fill: a }] },
    { name: "Veine pulmonaire supérieure droite", note: "Converge vers l'oreillette gauche.", shapes: [{ e: [150, 172, 8, 7], fill: a }] },
    { name: "Veine pulmonaire supérieure gauche", note: "Converge vers l'oreillette gauche.", shapes: [{ e: [262, 152, 8, 7], fill: a }] },
    { name: "Veine pulmonaire inférieure gauche", note: "Converge vers l'oreillette gauche.", shapes: [{ e: [258, 192, 8, 7], fill: a }] },
    { name: "Artère pulmonaire droite", note: "Sur le bord droit du médiastin.", shapes: [{ e: [138, 154, 9, 8], fill: a }] },
    AO_DESC(250, 216, 13, a),
    OE(224, 208),
  ];
  if (o.calcium) {
    s.push({ name: "Calcifications coronaires", note: "Points blancs le long des coronaires, visibles sans injection : meilleur marqueur de l'athérosclérose.", shapes: [
      { e: [228, 135, 2.6, 2.2], fill: "calc" }, { e: [240, 141, 2.4, 2], fill: "calc" }, { e: [172, 112, 2.4, 2], fill: "calc" },
    ], at: [240, 128] });
  }
  return { layers: thorax(MEDI.hiles), structures: s };
}

// Étage cardiaque, coupe des 4 cavités (figures 10-11). Variantes : épanchement péricardique, VD dilaté.
function quatreCavites(o: { effusion?: "liquide" | "sang"; rvDilated?: boolean } = {}): Pick<RadioSlice, "layers" | "structures"> {
  const heart = "M150,120 C150,85 200,72 240,76 C285,82 305,120 298,160 C291,195 256,210 216,206 C181,203 150,186 148,155 Z";
  const sac = "M140,120 C138,78 198,60 242,64 C294,70 318,116 310,162 C302,204 260,222 214,218 C172,215 136,194 137,152 Z";
  const s: Structure[] = [];
  if (o.effusion) {
    s.push({ name: o.effusion === "sang" ? "Épanchement péricardique hyperdense (hémopéricarde)" : "Épanchement péricardique",
      note: o.effusion === "sang" ? "Plus dense que l'eau : sang frais (un sang ancien est hypodense)." : "Bande de densité liquidienne qui entoure le cœur et l'écarte de la paroi.",
      shapes: [{ d: sac, fill: o.effusion === "sang" ? "hyper" : "fluid" }], at: [300, 120] });
  }
  s.push({ name: "Péricarde", note: "Fine ligne de 1 à 3 mm (20 à 30 UH) entre la graisse épicardique et la graisse péricardique.", shapes: [{ d: heart, fill: "fat", stroke: "myo", w: 1.6 }], at: [196, 80] });
  s.push(o.rvDilated
    ? { name: "Ventricule droit dilaté", note: "VD plus gros que le VG, alors qu'il ne devrait pas : signe de gravité de l'embolie pulmonaire.", shapes: [{ d: "M156,118 C160,84 214,74 262,86 C262,112 246,140 214,150 C188,156 160,146 156,118 Z", fill: "vein" }], at: [200, 112] }
    : { name: "Ventricule droit", note: "La cavité la plus antérieure, juste derrière le sternum ; paroi fine.", shapes: [{ d: "M165,110 C175,85 215,78 245,86 C238,100 225,112 205,118 C190,122 175,120 165,110 Z", fill: "vein" }], at: [204, 98] });
  s.push(
    { name: "Ventricule gauche (cavité)", note: "À gauche et en arrière du VD ; cavité blanche grâce au produit de contraste.", shapes: [{ e: o.rvDilated ? [266, 160, 20, 17] : [258, 150, 26, 22], fill: "art" }] },
    { name: "Myocarde du ventricule gauche", note: "Couronne de densité tissulaire autour de la cavité : la paroi la plus épaisse.", shapes: [{ d: o.rvDilated ? "M288,142 C298,165 286,188 264,190" : "M286,128 C300,150 292,180 262,184", stroke: "myo", w: 10 }], at: [292, 168] },
    { name: "Septum interventriculaire", note: "Sépare les deux ventricules.", shapes: [{ d: o.rvDilated ? "M246,150 C256,140 264,134 276,136" : "M216,132 C222,116 232,108 244,110", stroke: "myo", w: 9 }], at: o.rvDilated ? [258, 140] : [226, 120] },
    { name: "Oreillette droite", note: "La cavité la plus à droite ; elle reçoit les veines caves.", shapes: [{ e: [170, 160, 21, 19], fill: "vein" }] },
    { name: "Oreillette gauche", note: "La cavité la plus postérieure, au contact de l'œsophage et de l'aorte descendante ; elle reçoit les veines pulmonaires.", shapes: [{ e: [216, 190, 27, 12], fill: "art" }] },
    { name: "Valve mitrale", note: "Entre oreillette gauche et ventricule gauche.", shapes: [{ d: "M238,180 L249,168", stroke: "myo", w: 2.4 }], at: [246, 176] },
    { name: "Valve tricuspide", note: "Entre oreillette droite et ventricule droit.", shapes: [{ d: "M177,140 L189,128", stroke: "myo", w: 2.4 }], at: [184, 136] },
    { name: "Artère interventriculaire antérieure (IVA)", note: "Dans le sillon interventriculaire antérieur, branche de la coronaire gauche.", shapes: [{ e: [250, 96, 2.6, 2.6], fill: "art" }], at: [252, 90] },
    { name: "Artère coronaire droite", note: "Dans le sillon entre oreillette droite et ventricule droit.", shapes: [{ e: [158, 134, 2.6, 2.6], fill: "art" }], at: [154, 128] },
    OE(222, 208),
    AO_DESC(244, 220, 13),
  );
  return { layers: thorax(MEDI.coeur), structures: s };
}

// Coupe basse : ventricules, veine cave inférieure, dôme du foie.
function basse(): Pick<RadioSlice, "layers" | "structures"> {
  const liver: Shape = { d: "M58,150 C60,110 95,92 130,105 C150,130 160,175 172,214 C150,236 110,240 80,222 C64,205 56,180 58,150 Z", fill: "liver" };
  return {
    layers: thorax(MEDI.coeur, [liver]),
    structures: [
      { name: "Dôme du foie", note: "Apparaît à droite, sous la coupole diaphragmatique droite.", shapes: [liver], at: [100, 180] },
      { name: "Péricarde", note: "Fine ligne autour du cœur, soulignée par la graisse.", shapes: [{ d: "M160,125 C165,90 215,80 255,88 C292,96 304,130 294,162 C284,192 250,204 218,200 C186,196 160,178 160,150 Z", fill: "fat", stroke: "myo", w: 1.6 }], at: [196, 86] },
      { name: "Ventricule droit", note: "Toujours le plus antérieur.", shapes: [{ d: "M172,118 C180,94 220,88 248,96 C242,110 228,120 210,126 C194,130 180,128 172,118 Z", fill: "vein" }], at: [208, 106] },
      { name: "Ventricule gauche (cavité)", note: "Plus petite vers la pointe du cœur.", shapes: [{ e: [258, 150, 20, 17], fill: "art" }] },
      { name: "Myocarde du ventricule gauche", note: "Paroi épaisse autour de la cavité.", shapes: [{ d: "M280,132 C294,152 286,176 258,180", stroke: "myo", w: 10 }], at: [288, 164] },
      { name: "Septum interventriculaire", note: "Entre les deux ventricules.", shapes: [{ d: "M224,138 C230,124 240,118 252,122", stroke: "myo", w: 9 }], at: [234, 128] },
      { name: "Veine cave inférieure", note: "À droite, elle se jette dans l'oreillette droite.", shapes: [{ e: [172, 186, 12, 11], fill: "vein" }] },
      OE(220, 208),
      AO_DESC(242, 220, 13),
    ],
  };
}

// Espace rétrocrural (figures 20-21) : en arrière des piliers du diaphragme.
function retrocrural(): Pick<RadioSlice, "layers" | "structures"> {
  const liver: Shape = { d: "M44,150 C46,95 100,62 168,66 C190,90 196,140 188,182 C176,222 140,250 96,240 C62,226 44,192 44,150 Z", fill: "liver" };
  const stomach: Shape = { d: "M230,92 C270,74 330,92 345,140 C350,182 322,214 284,212 C252,208 232,180 226,150 C222,124 222,104 230,92 Z", fill: "bowel" };
  return {
    layers: [
      { e: [200, 155, 188, 122], fill: "skin" },
      { e: [200, 155, 185, 119], fill: "fat" },
      { e: [200, 157, 172, 108], fill: "muscle" },
      { e: [200, 158, 161, 98], fill: "fat" },
      { d: "M60,215 C80,250 130,262 160,250 L150,236 C120,246 86,236 66,206 Z", fill: "lung" },
      { d: "M340,215 C320,250 270,262 240,250 L250,236 C280,246 314,236 334,206 Z", fill: "lung" },
      ...ribs(),
      liver,
      stomach,
      { d: "M236,98 C268,84 318,96 336,128 C300,120 262,118 228,124 C228,112 230,104 236,98 Z", fill: "air" },
      ...spine(232),
    ],
    structures: [
      { name: "Foie", note: "Occupe la droite de la coupe.", shapes: [liver], at: [105, 150] },
      { name: "Estomac", note: "À gauche, avec un niveau d'air en avant.", shapes: [stomach], at: [290, 170] },
      { name: "Veine cave inférieure", note: "En arrière du foie, à droite.", shapes: [{ e: [172, 182, 12, 10], fill: "vein" }] },
      { name: "Aorte descendante (rétrocrurale)", note: "Devant le rachis, en arrière des piliers du diaphragme.", shapes: [{ e: [208, 206, 12, 12], fill: "art" }] },
      { name: "Pilier droit du diaphragme", note: "Faisceau musculaire qui s'insère sur les vertèbres lombaires hautes.", shapes: [{ d: "M188,170 C194,192 194,214 190,234", stroke: "muscle", w: 7 }], at: [184, 202] },
      { name: "Pilier gauche du diaphragme", note: "L'aorte passe en arrière, entre les deux piliers.", shapes: [{ d: "M230,176 C224,196 224,216 228,234", stroke: "muscle", w: 7 }], at: [234, 200] },
      { name: "Veine azygos", note: "Dans l'espace rétrocrural, avec l'aorte, le canal thoracique et des ganglions.", shapes: [{ e: [190, 220, 4, 4], fill: "vein" }], at: [182, 226] },
      { name: "Glande surrénale droite", note: "Fine structure en « V » en arrière de la VCI.", shapes: [{ d: "M160,198 L168,212 L174,198", stroke: "organ", w: 2.6 }], at: [160, 212] },
    ],
  };
}

// ---------------------------------------------------------------- aorte abdominale (anévrisme)

function abdomen(o: { rupture?: boolean; inflammatoire?: boolean }): Pick<RadioSlice, "layers" | "structures"> {
  const ax = 214, ay = 190;
  const s: Structure[] = [];
  if (o.rupture) {
    s.push({ name: "Hématome rétropéritonéal", note: "Sang autour de l'aorte, dans la graisse et vers le psoas, surtout à gauche.", shapes: [{ d: "M228,160 C262,150 300,172 300,205 C300,240 258,250 236,230 C222,218 214,190 228,160 Z", fill: "hematoma", blur: true, op: 0.9 }], at: [282, 200] });
  }
  if (o.inflammatoire) {
    s.push({ name: "Manchon inflammatoire péri-aortique", note: "Paroi épaissie qui prend un peu le contraste (rehaussée) tout autour de l'anévrisme.", shapes: [{ e: [ax, ay, 40, 37], fill: "enh" }], at: [ax + 36, ay - 26] });
  }
  s.push(
    { name: o.rupture ? "Anévrisme rompu (contours flous)" : "Anévrisme de l'aorte abdominale", note: "Au-delà de 30 mm (ou 1,5 fois le diamètre normal). Diamètre mesuré de paroi externe à paroi externe, thrombus compris.",
      shapes: [{ e: [ax, ay, 31, 29], fill: "thrombus", stroke: o.rupture ? undefined : "calc", w: 1.6, blur: o.rupture }], at: [ax - 22, ay + 18] },
    { name: "Lumière circulante", note: "Blanche après injection.", shapes: [{ e: [ax + 5, ay - 6, 13, 12], fill: "art" }] },
    { name: "Thrombus mural", note: "Gris, non opacifié, entre la lumière et la paroi.", shapes: [{ d: `M${ax - 26},${ay + 4} C${ax - 22},${ay + 22} ${ax + 4},${ay + 30} ${ax + 22},${ay + 16} C${ax + 4},${ay + 14} ${ax - 14},${ay + 8} ${ax - 26},${ay + 4} Z`, fill: "thrombus" }], at: [ax - 4, ay + 18] },
    { name: "Veine cave inférieure", note: "À droite de l'aorte.", shapes: [{ e: [166, 196, 12, 9], fill: "vein" }] },
    { name: "Muscle psoas gauche", note: "Le long du rachis ; un hématome peut s'y étendre.", shapes: [{ e: [238, 236, 15, 19], fill: "muscle" }] },
    { name: "Muscle psoas droit", note: "Le long du rachis.", shapes: [{ e: [162, 236, 15, 19], fill: "muscle" }] },
  );
  if (!o.rupture) {
    s.splice(s.findIndex((x) => x.name.startsWith("Anévrisme")) + 1, 0, { name: "Calcifications pariétales", note: "Liseré blanc de la paroi, visible même sans injection.", shapes: [{ d: `M${ax - 22},${ay - 22} A31,29 0 0 1 ${ax + 28},${ay - 12}`, stroke: "calc", w: 2.4 }], at: [ax + 10, ay - 34] });
  }
  return {
    layers: [
      { e: [200, 160, 182, 112], fill: "skin" },
      { e: [200, 160, 179, 109], fill: "fat" },
      { e: [200, 162, 166, 98], fill: "muscle" },
      { e: [200, 164, 156, 90], fill: "fat" },
      { e: [200, 88, 26, 10], fill: "fat" },
      { e: [128, 118, 24, 16], fill: "bowel" }, { e: [128, 115, 9, 5], fill: "air" },
      { e: [180, 112, 20, 14], fill: "bowel" }, { e: [262, 112, 24, 15], fill: "bowel" }, { e: [262, 108, 8, 4], fill: "air" },
      { e: [300, 150, 20, 26], fill: "bowel" }, { e: [96, 170, 20, 28], fill: "bowel" }, { e: [92, 160, 7, 5], fill: "air" },
      { e: [138, 212, 16, 20], fill: "organ" }, { e: [276, 212, 16, 20], fill: "organ" },
      ...spine(240).filter((_, i) => i !== 0),
      { e: [110, 250, 24, 12, 20], fill: "muscle" }, { e: [290, 250, 24, 12, -20], fill: "muscle" },
    ],
    structures: s,
  };
}

// ---------------------------------------------------------------- radio de thorax de face (ICT)

function radio(o: { big?: boolean; kerley?: boolean }): Pick<RadioSlice, "layers" | "structures" | "over"> {
  const ribArcs: Shape[] = [];
  for (let i = 0; i < 7; i++) {
    const y = 72 + i * 26;
    ribArcs.push({ d: `M196,${y - 6} C150,${y - 16} 92,${y - 6} 70,${y + 26}`, stroke: "xbone", w: 4, op: 0.55 });
    ribArcs.push({ d: `M204,${y - 6} C250,${y - 16} 308,${y - 6} 330,${y + 26}`, stroke: "xbone", w: 4, op: 0.55 });
  }
  const heart = o.big
    ? "M180,150 C150,160 118,190 116,232 C116,262 150,270 200,270 C262,270 312,262 318,226 C322,186 288,150 238,140 Z"
    : "M184,160 C166,170 156,200 158,232 C162,258 190,264 212,264 C252,264 276,252 274,224 C272,196 252,164 226,154 Z";
  const s: Structure[] = [
    { name: o.big ? "Silhouette cardiaque élargie" : "Silhouette cardiaque", note: o.big ? "Cœur très élargi, « en carafe » : penser à un épanchement péricardique." : "Largeur du cœur à comparer à la largeur du thorax.", shapes: [{ d: heart, fill: "xheart" }], at: [o.big ? 270 : 240, 236] },
    { name: "Médiastin supérieur", note: "Ombre des gros vaisseaux et de la trachée.", shapes: [{ d: "M182,40 L218,40 L232,150 C214,156 186,156 170,152 Z", fill: "xheart" }], at: [200, 110] },
    { name: "Trachée", note: "Bande claire (air) sur la ligne médiane.", shapes: [{ d: "M194,40 L206,40 L207,118 L193,118 Z", fill: "film" }], at: [200, 70] },
    { name: "Coupole diaphragmatique droite", note: "Un peu plus haute que la gauche.", shapes: [{ d: "M52,262 C90,222 150,226 178,250", stroke: "xsoft", w: 5 }], at: [96, 236] },
    { name: "Coupole diaphragmatique gauche", note: "Sous le cœur et la poche à air gastrique.", shapes: [{ d: "M222,262 C260,236 310,232 348,266", stroke: "xsoft", w: 5 }], at: [326, 250] },
  ];
  if (o.kerley) {
    s.push(
      { name: "Lignes septales (de Kerley)", note: "Fines lignes horizontales sous la plèvre : septa interlobulaires épaissis (œdème).", shapes: [
        { d: "M58,212 L76,212", stroke: "xbone", w: 1.6 }, { d: "M56,222 L74,222", stroke: "xbone", w: 1.6 }, { d: "M58,232 L78,232", stroke: "xbone", w: 1.6 },
        { d: "M324,214 L342,214", stroke: "xbone", w: 1.6 }, { d: "M326,224 L344,224", stroke: "xbone", w: 1.6 },
      ], at: [66, 202] },
      { name: "Épanchements pleuraux bilatéraux", note: "Comblement des culs-de-sac costo-diaphragmatiques.", shapes: [
        { d: "M48,232 C60,240 70,252 66,272 L44,272 Z", fill: "xheart" }, { d: "M352,232 C340,240 330,252 334,272 L356,272 Z", fill: "xheart" },
      ], at: [52, 262] },
      { name: "Fils de sternotomie", note: "Opacités métalliques : chirurgie cardiaque récente.", shapes: [
        { e: [200, 140, 5, 3], stroke: "calc", w: 2 }, { e: [200, 162, 5, 3], stroke: "calc", w: 2 }, { e: [200, 184, 5, 3], stroke: "calc", w: 2 },
      ], at: [200, 128] },
    );
  }
  const left = o.big ? 116 : 158, right = o.big ? 318 : 274;
  return {
    layers: [
      { d: "M0,0 H400 V300 H0 Z", fill: "xsoft" },
      { d: "M40,272 C30,180 50,80 120,48 C160,36 186,40 196,44 L196,272 Z", fill: "film" },
      { d: "M360,272 C370,180 350,80 280,48 C240,36 214,40 204,44 L204,272 Z", fill: "film" },
      { d: "M30,280 L46,262 C90,222 150,226 196,262 L196,280 Z", fill: "xsoft" },
      { d: "M370,280 L354,266 C310,232 260,236 204,262 L204,280 Z", fill: "xsoft" },
      ...ribArcs,
      { d: "M110,44 C140,52 170,52 192,46", stroke: "xbone", w: 7 },
      { d: "M290,44 C260,52 230,52 208,46", stroke: "xbone", w: 7 },
      { d: "M194,0 L206,0 L206,300 L194,300 Z", fill: "xbone", op: 0.5 },
    ],
    structures: s,
    over: [
      { d: `M${left},286 L${right},286`, stroke: "calc", w: 1.6 },
      { d: `M${left},282 L${left},290 M${right},282 L${right},290`, stroke: "calc", w: 1.6 },
      { d: "M42,294 L358,294", stroke: "calc", w: 1.6, dash: true },
    ],
  };
}

// ---------------------------------------------------------------- les coupes

const AXIAL = "Scanner thoracique injecté, coupe axiale, fenêtre médiastinale";

export const RADIO_SLICES: RadioSlice[] = [
  // ----- Anatomie, de haut en bas
  { id: "supra", group: "Anatomie", level: "Étage supra-aortique", title: "Étage supra-aortique", exam: AXIAL, view: "axial", ...supraAortique(),
    signs: ["Trachée au centre, œsophage juste en arrière, un peu à gauche", "Veines en avant et en dehors, artères plus en arrière et plus près de la trachée", "Troncs supra-aortiques de droite à gauche : tronc artériel brachiocéphalique, carotide commune gauche, subclavière gauche"],
    source: SRC_ANAT },
  { id: "crosse", group: "Anatomie", level: "Étage aortique", title: "Crosse de l'aorte", exam: AXIAL, view: "axial", ...crosse(),
    signs: ["La crosse décrit une « banane » de l'avant-droite vers l'arrière-gauche", "VCS à droite, trachée à droite de la crosse"],
    source: SRC_ANAT },
  { id: "sous-crosse", group: "Anatomie", level: "Étage aortique", title: "Sous la crosse : aorte ascendante et descendante", exam: AXIAL, view: "axial", ...sousCrosse(),
    signs: ["On voit l'aorte deux fois : ascendante en avant à droite, descendante en arrière à gauche", "VCS à droite de l'aorte ascendante", "Crosse de l'azygos : en arrière de la VCS, à droite de la trachée"],
    tip: "La fenêtre aorto-pulmonaire, sous la crosse et au-dessus de l'artère pulmonaire gauche, ne contient que de la graisse et de petits ganglions (< 10 mm de petit axe).", source: SRC_ANAT },
  { id: "tronc-ap", group: "Anatomie", level: "Étage aortique", title: "Tronc et artère pulmonaire gauche", exam: AXIAL, view: "axial", ...troncAP(),
    signs: ["Tronc pulmonaire en avant et à gauche de l'aorte ascendante", "L'artère pulmonaire gauche passe au-dessus de la bronche souche gauche", "La trachée s'est divisée : deux bronches souches"],
    source: SRC_ANAT },
  { id: "ap-droite", group: "Anatomie", level: "Étage aortique", title: "Artère pulmonaire droite", exam: AXIAL, view: "axial", ...apDroite(),
    signs: ["APD horizontale vers la droite, en arrière de l'aorte ascendante et de la VCS", "En avant de la bronche souche droite", "Veines pulmonaires supérieures droite et gauche sur les bords du médiastin"],
    source: SRC_ANAT },
  { id: "racine", group: "Anatomie", level: "Étage aortique", title: "Racine de l'aorte et coronaires", exam: AXIAL, view: "axial", ...racine(),
    signs: ["Aorte et tronc pulmonaire côte à côte en avant", "Coronaire gauche (tronc commun) vers la gauche, coronaire droite vers l'avant-droite", "Veines pulmonaires qui convergent vers l'oreillette gauche"],
    source: SRC_ANAT },
  { id: "4-cavites", group: "Anatomie", level: "Étage cardiaque", title: "Étage cardiaque : 4 cavités", exam: AXIAL, view: "axial", ...quatreCavites(),
    signs: ["Cœur orienté en avant, à gauche et en bas", "VD le plus antérieur, OD la plus à droite, OG la plus postérieure", "VG à gauche et en arrière du VD, myocarde le plus épais", "Péricarde normal : ligne de 1 à 3 mm, 20 à 30 UH"],
    tip: "Le scanner synchronisé à l'ECG fige le cœur (en diastole) et permet les coupes « 4 cavités » et petit axe, comme en échographie.", source: SRC_ANAT },
  { id: "basse", group: "Anatomie", level: "Étage cardiaque", title: "Coupe basse : ventricules et VCI", exam: AXIAL, view: "axial", ...basse(),
    signs: ["Les ventricules se rétrécissent vers la pointe", "La veine cave inférieure apparaît à droite", "Le dôme du foie monte sous la coupole droite"],
    source: SRC_ANAT },
  { id: "retrocrural", group: "Anatomie", level: "Espace rétrocrural", title: "Espace rétrocrural", exam: "Scanner injecté, coupe axiale à la jonction thoraco-abdominale", view: "axial", ...retrocrural(),
    signs: ["En arrière des piliers du diaphragme, devant le rachis", "Contient l'aorte descendante, l'azygos, le canal thoracique et des ganglions"],
    source: SRC_ANAT },
  { id: "radio-normale", group: "Anatomie", level: "Radio de thorax", title: "Radio de face : indice cardiothoracique", exam: "Radiographie thoracique de face", view: "radio", ...radio({}),
    signs: ["ICT = largeur du cœur ÷ largeur du thorax", "Normal : ICT < 55 %"],
    tip: "Trait plein : largeur du cœur ; pointillés : largeur du thorax.", source: SRC_SP2 },

  // ----- Sémiologie
  { id: "dissection-a", group: "Sémiologie", level: "Étage aortique", title: "Dissection aortique de type A", exam: AXIAL, view: "axial", ...sousCrosse({ dissection: "A" }),
    signs: ["Volet intimal (flap) : fine ligne qui sépare vrai et faux chenal", "Le vrai chenal est en général le plus petit", "Atteint l'aorte ascendante : type A de Stanford"],
    tip: "Type A = urgence chirurgicale : l'aorte ascendante est intrapéricardique, sa rupture donne une tamponnade.", source: SRC_CV },
  { id: "dissection-b", group: "Sémiologie", level: "Étage aortique", title: "Dissection aortique de type B", exam: AXIAL, view: "axial", ...sousCrosse({ dissection: "B" }),
    signs: ["Volet intimal sur l'aorte descendante seulement", "Aorte ascendante normale : type B de Stanford"],
    tip: "Type B : traitement médical (la thoracotomie est lourde). Si le faux chenal comprime le vrai : ischémie dynamique (reins, mésentère).", source: SRC_CV },
  { id: "anevrisme-thoracique", group: "Sémiologie", level: "Étage aortique", title: "Anévrisme de l'aorte thoracique partiellement thrombosé", exam: AXIAL, view: "axial", ...sousCrosse({ thoracicAneurysm: true }),
    signs: ["Aorte descendante très dilatée", "Lumière blanche bordée d'un thrombus mural en croissant (gris)"],
    source: SRC_CV },
  { id: "isthme", group: "Sémiologie", level: "Étage aortique", title: "Rupture de l'isthme aortique (faux anévrisme)", exam: AXIAL, view: "axial", ...sousCrosse({ isthmus: true }),
    signs: ["Contexte : décélération brutale (accident violent)", "Dilatation localisée à bords réguliers au niveau de l'isthme", "Hématome médiastinal autour de l'aorte, ± épanchement pleural"],
    tip: "L'aorte s'arrache à l'isthme, juste après la sous-clavière gauche, car le ligament artériel la fixe à l'artère pulmonaire. Grade 2 : seule l'adventice retient le sang → endoprothèse couverte en urgence.", source: SRC_CV },
  { id: "takayasu", group: "Sémiologie", level: "Étage aortique", title: "Maladie de Takayasu", exam: AXIAL, view: "axial", ...sousCrosse({ takayasu: true }),
    signs: ["Épaississement circonférentiel de la paroi de l'aorte (halo gris, « cocarde »)", "La paroi se rehausse au temps tardif : inflammation active", "Femme jeune ; aorte, troncs supra-aortiques, artères pulmonaires"],
    tip: "Extension centrifuge (de l'aorte vers ses branches), à l'inverse de la maladie de Buerger.", source: SRC_CV },
  { id: "htap", group: "Sémiologie", level: "Étage aortique", title: "Hypertension pulmonaire : tronc de l'AP dilaté", exam: AXIAL, view: "axial", ...troncAP({ htap: true }),
    signs: ["Tronc de l'artère pulmonaire plus large que l'aorte ascendante", "Sur la radio, l'artère pulmonaire « bombe »"],
    tip: "Très important (SEPI) : l'artère pulmonaire, circulation à basse pression, ne bombe jamais normalement ; le scanner cherche la cause.", source: SRC_SP2 },
  { id: "embolie", group: "Sémiologie", level: "Étage aortique", title: "Embolie pulmonaire bilatérale", exam: "Angioscanner thoracique, coupe axiale", view: "axial", ...apDroite({ embolie: true }),
    signs: ["Lacune hypodense dans la lumière opacifiée = thrombus", "Des deux côtés : embolie bilatérale", "Épanchement pleural associé"],
    tip: "Demande structurée : facteurs de risque, D-dimères ; la gravité se juge sur la clinique (tension) et le VD dilaté.", source: SRC_SP2 },
  { id: "vd-dilate", group: "Sémiologie", level: "Étage cardiaque", title: "Embolie grave : VD dilaté", exam: "Angioscanner thoracique, coupe axiale", view: "axial", ...quatreCavites({ rvDilated: true }),
    signs: ["Ventricule droit plus gros que le ventricule gauche", "Signe de gravité d'une embolie pulmonaire"],
    source: SRC_SP2 },
  { id: "epanchement", group: "Sémiologie", level: "Étage cardiaque", title: "Épanchement péricardique", exam: AXIAL, view: "axial", ...quatreCavites({ effusion: "liquide" }),
    signs: ["Bande de densité liquidienne (0 à 20 UH) autour du cœur", "Le cœur est écarté de la paroi"],
    tip: "S'il se met sous tension : tamponnade.", source: SRC_SP2 },
  { id: "hemopericarde", group: "Sémiologie", level: "Étage cardiaque", title: "Épanchement péricardique hyperdense", exam: AXIAL, view: "axial", ...quatreCavites({ effusion: "sang" }),
    signs: ["Épanchement plus dense que l'eau", "Péricarde hyperdense = sang frais (sang ancien : hypodense)"],
    source: SRC_SP2 },
  { id: "score-calcique", group: "Sémiologie", level: "Étage aortique", title: "Calcifications coronaires (score calcique)", exam: "Scanner cardiaque sans injection, coupe axiale", view: "axial", ...racine({ calcium: true }),
    signs: ["Sans injection : les vaisseaux sont gris", "Points blancs le long des coronaires = calcifications (athérome)"],
    tip: "Score calcique à 0 : risque minime d'accident coronaire à 10 ans ; > 400 : important → traitements préventifs. Utile chez le diabétique.", source: SRC_SP2 },
  { id: "aaa", group: "Sémiologie", level: "Aorte abdominale", title: "Anévrisme de l'aorte abdominale", exam: "Angioscanner abdomino-pelvien, coupe axiale", view: "axial", ...abdomen({}),
    signs: ["Aorte > 30 mm (ou > 1,5 fois le diamètre normal)", "Lumière blanche entourée d'un thrombus mural gris", "Paroi soulignée de calcifications"],
    tip: "Examen de référence : l'angioscanner (taille, collets, rapport aux artères rénales, infection).", source: SRC_CV },
  { id: "aaa-rompu", group: "Sémiologie", level: "Aorte abdominale", title: "Rupture d'anévrisme de l'aorte abdominale", exam: "Angioscanner abdomino-pelvien, coupe axiale", view: "axial", ...abdomen({ rupture: true }),
    signs: ["Contours de l'anévrisme flous", "Hématome rétropéritonéal autour de l'aorte, vers le psoas, surtout à gauche"],
    tip: "Urgence vitale. Sang : hyperdense sans injection.", source: SRC_CV },
  { id: "aaa-inflammatoire", group: "Sémiologie", level: "Aorte abdominale", title: "Anévrisme inflammatoire", exam: "Angioscanner abdomino-pelvien, coupe axiale", view: "axial", ...abdomen({ inflammatoire: true }),
    signs: ["Aorte > 50 mm", "Épaississement autour de l'anévrisme qui prend un peu le contraste (rehaussé)"],
    tip: "Pas d'opération avant un traitement anti-inflammatoire et avant d'avoir vérifié que l'inflammation n'est pas infectieuse.", source: SRC_CV },
  { id: "cardiomegalie", group: "Sémiologie", level: "Radio de thorax", title: "Insuffisance cardiaque décompensée", exam: "Radiographie thoracique de face", view: "radio", ...radio({ big: true, kerley: true }),
    signs: ["Cardiomégalie : ICT > 55 %, cœur « en carafe »", "Lignes septales de Kerley (œdème des septa interlobulaires)", "Épanchements pleuraux bilatéraux", "Fils de sternotomie : opération récente"],
    tip: "Toujours comparer avec une radio antérieure.", source: SRC_SP2 },
];

// Les vraies images du cours qui correspondent à chaque schéma.
const SLICE_IMAGES: Record<string, string[]> = {
  supra: ["chest2-2", "chest2-3"], "sous-crosse": ["chest2-5", "chest2-6"], "tronc-ap": ["chest2-7"], "ap-droite": ["chest2-8"],
  racine: ["chest2-9", "chest2-17", "chest2-18"], "4-cavites": ["chest2-10", "chest2-11", "chest2-15"], basse: ["chest2-11", "chest2-16"],
  retrocrural: ["chest2-20", "chest2-21"], "radio-normale": ["chest2-1"],
  "dissection-a": ["interv-27"], "dissection-b": ["interv-27", "interv-28"], "anevrisme-thoracique": ["diseases-9"],
  isthme: ["diseases-23", "diseases-26"], takayasu: ["diseases-28", "diseases-29"], epanchement: ["chest2-14"],
  aaa: ["diseases-10", "diseases-11"], "aaa-rompu": ["diseases-12", "diseases-13"],
};
for (const s of RADIO_SLICES) if (SLICE_IMAGES[s.id]) s.images = SLICE_IMAGES[s.id];

// Centre d'une structure, pour y poser son numéro.
export function anchor(s: Structure): [number, number] {
  if (s.at) return s.at;
  const e = s.shapes.find((x) => x.e)?.e;
  return e ? [e[0], e[1]] : [200, 150];
}

// Quatre propositions pour un nom de structure : la bonne et trois autres, de préférence de la même coupe.
export function structureChoices(slice: RadioSlice, name: string, all: RadioSlice[], rand: <U>(a: U[]) => U[]): string[] {
  const here = rand([...new Set(slice.structures.map((s) => s.name))].filter((n) => n !== name));
  const elsewhere = rand([...new Set(all.filter((s) => s.group === slice.group).flatMap((s) => s.structures.map((x) => x.name)))].filter((n) => n !== name && !here.includes(n)));
  return rand([name, ...[...here, ...elsewhere].slice(0, 3)]);
}

// Quatre diagnostics pour une coupe de sémiologie.
export function diagnosisChoices(slice: RadioSlice, all: RadioSlice[], rand: <U>(a: U[]) => U[]): string[] {
  const titles = [...new Set(all.filter((s) => s.group === "Sémiologie").map((s) => s.title))].filter((t) => t !== slice.title);
  const same = rand(titles.filter((t) => all.find((s) => s.title === t)?.level === slice.level));
  const other = rand(titles.filter((t) => !same.includes(t)));
  return rand([slice.title, ...[...same, ...other].slice(0, 3)]);
}

// Place des numéros : dans la structure si elle est assez grande, sinon à côté avec un trait de rappel,
// en évitant les autres numéros et les petites structures.
export interface LabelPos { x: number; y: number; ax: number; ay: number; line: boolean }
const layoutCache = new WeakMap<RadioSlice, LabelPos[]>();
export function labelLayout(slice: RadioSlice): LabelPos[] {
  const hit = layoutCache.get(slice);
  if (hit) return hit;
  const blobs = slice.structures.map((st) => {
    const [ax, ay] = anchor(st);
    const e = st.shapes[0].e;
    const r = e ? Math.min(e[2], e[3]) : st.shapes[0].fill && st.at ? 14 : 4;
    return { ax, ay, r };
  });
  const placed: [number, number][] = [];
  const out = blobs.map(({ ax, ay, r }, i) => {
    if (r >= 12) {
      const clash = placed.some(([x, y]) => Math.hypot(x - ax, y - ay) < 15);
      if (!clash) { placed.push([ax, ay]); return { x: ax, y: ay, ax, ay, line: false }; }
    }
    let best = { x: ax, y: ay, score: Infinity };
    for (const d of [r + 14, r + 24, r + 36]) {
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        const x = ax + d * Math.cos(a), y = ay + d * Math.sin(a);
        let score = d * 0.4;
        if (x < 12 || x > 388 || y < 22 || y > 292) score += 1000;
        for (const [px, py] of placed) { const q = Math.hypot(px - x, py - y); if (q < 16) score += 400 + (16 - q) * 20; }
        blobs.forEach((b, j) => { if (j === i) return; const q = Math.hypot(b.ax - x, b.ay - y); const lim = Math.min(b.r, 12) + 8; if (q < lim) score += 120 + (lim - q) * 10; });
        // Un peu vers l'extérieur de l'image, là où il y a de la place.
        score -= ((x - 200) * Math.cos(a) + (y - 155) * Math.sin(a)) * 0.02;
        if (score < best.score) best = { x, y, score };
      }
    }
    placed.push([best.x, best.y]);
    return { x: Math.round(best.x), y: Math.round(best.y), ax, ay, line: true };
  });
  layoutCache.set(slice, out);
  return out;
}
