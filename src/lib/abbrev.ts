// Abréviations des articles : celles que l'article définit lui-même (« pulmonary fibrosis (PF) »),
// puis une liste des abréviations courantes en LCA et en médecine.

export interface Abbrev { long: string; fr?: string; from: "article" | "courante" }

// Abréviations courantes : forme anglaise et traduction.
const COMMON: Record<string, [string, string]> = {
  CI: ["confidence interval", "intervalle de confiance"],
  OR: ["odds ratio", "odds ratio (rapport de cotes)"],
  aOR: ["adjusted odds ratio", "odds ratio ajusté"],
  RR: ["relative risk", "risque relatif"],
  HR: ["hazard ratio", "rapport de risques instantanés (hazard ratio)"],
  AUC: ["area under the curve", "aire sous la courbe"],
  ROC: ["receiver operating characteristic", "courbe ROC (performance diagnostique)"],
  NPV: ["negative predictive value", "valeur prédictive négative"],
  PPV: ["positive predictive value", "valeur prédictive positive"],
  LR: ["likelihood ratio", "rapport de vraisemblance"],
  SD: ["standard deviation", "écart-type"],
  SE: ["standard error", "erreur standard"],
  IQR: ["interquartile range", "intervalle interquartile"],
  ITT: ["intention-to-treat", "en intention de traiter"],
  RCT: ["randomised controlled trial", "essai contrôlé randomisé"],
  NNT: ["number needed to treat", "nombre de sujets à traiter"],
  ARR: ["absolute risk reduction", "réduction absolue du risque"],
  RRR: ["relative risk reduction", "réduction relative du risque"],
  NS: ["not significant", "non significatif"],
  AMI: ["acute myocardial infarction", "infarctus du myocarde aigu"],
  MI: ["myocardial infarction", "infarctus du myocarde"],
  ACS: ["acute coronary syndrome", "syndrome coronarien aigu"],
  STEMI: ["ST-elevation myocardial infarction", "infarctus avec sus-décalage du ST"],
  NSTEMI: ["non-ST-elevation myocardial infarction", "infarctus sans sus-décalage du ST"],
  UA: ["unstable angina", "angor instable"],
  ECG: ["electrocardiogram", "électrocardiogramme"],
  ED: ["emergency department", "service des urgences"],
  ICU: ["intensive care unit", "unité de soins intensifs"],
  GP: ["general practitioner", "médecin généraliste"],
  CT: ["computed tomography", "scanner (tomodensitométrie)"],
  BMI: ["body mass index", "indice de masse corporelle"],
  CRP: ["C-reactive protein", "protéine C réactive"],
  BNP: ["B-type natriuretic peptide", "peptide natriurétique de type B"],
  COPD: ["chronic obstructive pulmonary disease", "bronchopneumopathie chronique obstructive (BPCO)"],
  IPF: ["idiopathic pulmonary fibrosis", "fibrose pulmonaire idiopathique"],
  PF: ["pulmonary fibrosis", "fibrose pulmonaire"],
  LTOT: ["long-term oxygen therapy", "oxygénothérapie de longue durée"],
  IV: ["intravenous", "intraveineux"],
  WHO: ["World Health Organization", "Organisation mondiale de la santé"],
};

// Ressemble à une abréviation : au moins 2 lettres dont 2 majuscules (PF, IPF, aOR, NSTEMI).
export function looksLikeAbbrev(s: string): boolean {
  return /^[A-Za-z][A-Za-z0-9-]{1,9}$/.test(s) && (s.match(/[A-Z]/g)?.length ?? 0) >= 2;
}

// Définitions « forme longue (ABR) » trouvées dans le texte (algorithme de Schwartz et Hearst, simplifié) :
// chaque lettre de l'abréviation est cherchée de droite à gauche dans les mots qui précèdent la parenthèse,
// la première devant commencer un mot.
export function extractAbbreviations(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([^()]{1,200})\(\s*([A-Za-z][A-Za-z0-9-]{1,9})\s*[),;]/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const short = m[2];
    if (!looksLikeAbbrev(short) || out[short]) continue;
    const words = m[1].trim().split(/\s+/);
    const maxWords = Math.min(short.length + 5, short.length * 2);
    const candidate = words.slice(-maxWords).join(" ");
    const long = matchLong(short, candidate);
    if (long && long.length > short.length && !/[()]/.test(long)) out[short] = long;
  }
  return out;
}

function matchLong(short: string, long: string): string | null {
  const s = short.toLowerCase();
  const l = long.toLowerCase();
  let si = s.length - 1;
  let li = l.length - 1;
  while (si >= 0) {
    const c = s[si];
    if (!/[a-z0-9]/.test(c)) { si--; continue; }
    while (li >= 0 && (l[li] !== c || (si === 0 && li > 0 && /[a-z0-9]/.test(l[li - 1])))) li--;
    if (li < 0) return null;
    li--;
    si--;
  }
  return long.slice(li + 1).replace(/[\s,;:]+$/, "").trim() || null;
}

// Cherche une abréviation : d'abord celles de l'article, puis la liste courante.
export function findAbbrev(raw: string, fromArticle: Record<string, string>): Abbrev | null {
  const s = raw.normalize("NFKC").replace(/^[^A-Za-z]+|[^A-Za-z0-9]+$/g, "");
  if (!looksLikeAbbrev(s)) return null;
  if (fromArticle[s]) {
    // Forme longue qui contient elle-même une abréviation (« idiopathic PF ») : on la développe.
    const long = fromArticle[s].replace(/\b[A-Za-z][A-Za-z0-9]{1,9}\b/g, (t) => (t !== s && fromArticle[t] && looksLikeAbbrev(t) ? fromArticle[t] : t));
    const c = COMMON[s];
    const same = c && c[0].toLowerCase() === long.toLowerCase();
    return { long, fr: same ? c[1] : undefined, from: "article" };
  }
  const c = COMMON[s] ?? (s.endsWith("s") ? COMMON[s.slice(0, -1)] : undefined);
  return c ? { long: c[0], fr: c[1], from: "courante" } : null;
}
