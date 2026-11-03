// Glossaire anglais → français des articles scientifiques (statistiques, épidémiologie, clinique).
// Prioritaire sur la traduction automatique : sens précis attendu en LCA (« confounder » = facteur de confusion…).
const G: Record<string, string> = {
  // Méthodes et schémas d'étude
  study: "étude", trial: "essai", cohort: "cohorte", "case-control": "cas-témoins", "cross-sectional": "transversale",
  prospective: "prospectif", retrospective: "rétrospectif", longitudinal: "longitudinal", "population-based": "en population générale",
  randomised: "randomisé", randomized: "randomisé", randomisation: "randomisation", randomization: "randomisation",
  "open-label": "en ouvert (sans aveugle)", blinded: "en aveugle", blind: "aveugle", "double-blind": "en double aveugle",
  "non-inferiority": "non-infériorité", noninferiority: "non-infériorité", superiority: "supériorité", equivalence: "équivalence",
  "intention-to-treat": "en intention de traiter", "per-protocol": "per protocole", allocation: "répartition (allocation)",
  allocated: "réparti", assigned: "attribué, réparti", enrolled: "inclus", enrolment: "inclusion", enrollment: "inclusion",
  recruited: "recruté", eligible: "éligible", inclusion: "inclusion", exclusion: "exclusion", withdrew: "s'est retiré",
  "follow-up": "suivi", "lost to follow-up": "perdu de vue", attrition: "attrition (perte de sujets)", dropout: "sortie d'étude",
  sweep: "vague (de recueil)", wave: "vague", survey: "enquête", questionnaire: "questionnaire", interview: "entretien",
  register: "registre", registry: "registre", database: "base de données", sample: "échantillon", sampling: "échantillonnage",
  participants: "participants", subjects: "sujets", controls: "témoins", cases: "cas", setting: "cadre (lieu de l'étude)",
  design: "schéma (plan) d'étude", protocol: "protocole", endpoint: "critère de jugement", outcome: "critère de jugement (résultat)",
  primary: "principal", secondary: "secondaire", composite: "composite", surrogate: "de substitution",
  exposure: "exposition", exposed: "exposé", unexposed: "non exposé", "dose-response": "dose-effet", "dose-dependent": "dose-dépendant",
  consent: "consentement", ethics: "éthique", adjudicated: "validé (par un comité)", adjudication: "validation par un comité",
  // Statistiques
  mean: "moyenne", median: "médiane", "standard deviation": "écart-type", deviation: "écart", interquartile: "interquartile",
  quartile: "quartile", quartiles: "quartiles", range: "étendue, intervalle", percentage: "pourcentage", proportion: "proportion",
  rate: "taux", ratio: "rapport (ratio)", odds: "cote", "odds ratio": "odds ratio (rapport de cotes)", hazard: "risque instantané",
  risk: "risque", estimate: "estimation", estimated: "estimé", confidence: "confiance", interval: "intervalle",
  significant: "significatif", significance: "significativité", significantly: "significativement", "two-sided": "bilatéral",
  "one-sided": "unilatéral", power: "puissance", underpowered: "manquant de puissance", "sample size": "nombre de sujets nécessaire",
  regression: "régression", logistic: "logistique", linear: "linéaire", multivariate: "multivarié", multivariable: "multivariable",
  univariate: "univarié", adjusted: "ajusté", unadjusted: "non ajusté", adjustment: "ajustement", stratified: "stratifié",
  stratification: "stratification", weighted: "pondéré", weights: "poids (pondération)", weighting: "pondération",
  coefficient: "coefficient", correlation: "corrélation", variance: "variance", covariate: "covariable", covariates: "covariables",
  confounder: "facteur de confusion", confounders: "facteurs de confusion", confounding: "confusion",
  bias: "biais", "selection bias": "biais de sélection", "recall bias": "biais de mémorisation", misclassification: "erreur de classement",
  interaction: "interaction", "effect modification": "modification d'effet", subgroup: "sous-groupe", outlier: "valeur aberrante",
  missing: "manquant", imputation: "imputation", "sensitivity analysis": "analyse de sensibilité", robust: "robuste",
  baseline: "à l'inclusion (état initial)", threshold: "seuil", cutoff: "seuil", "cut-off": "seuil", "cut-point": "seuil",
  sensitivity: "sensibilité", specificity: "spécificité", "predictive value": "valeur prédictive", accuracy: "exactitude (performance)",
  "receiver-operator": "fonction d'efficacité du récepteur (ROC)", "receiver-operating": "fonction d'efficacité du récepteur (ROC)",
  curve: "courbe", area: "aire", "likelihood ratio": "rapport de vraisemblance", likelihood: "vraisemblance",
  "rule out": "exclure (écarter)", "rule-out": "exclusion (écarter un diagnostic)", "rule in": "confirmer", ruled: "écarté",
  "gold standard": "examen de référence", reference: "référence", incremental: "supplémentaire (incrémental)",
  incidence: "incidence", prevalence: "prévalence", mortality: "mortalité", morbidity: "morbidité", survival: "survie",
  "pack-years": "paquets-années", "pack-year": "paquet-année", tertile: "tertile", quintile: "quintile", decile: "décile",
  trend: "tendance", "p-value": "valeur de p", "z-score": "score z", score: "score", scores: "scores", scale: "échelle",
  subscale: "sous-échelle", subscales: "sous-échelles", "standardised": "standardisé", standardized: "standardisé",
  // Formulations d'article
  whereas: "alors que", whether: "si (le fait que)", thus: "ainsi", therefore: "donc", hence: "d'où", however: "cependant",
  although: "bien que", though: "pourtant", moreover: "de plus", furthermore: "en outre", nevertheless: "néanmoins",
  notwithstanding: "malgré", respectively: "respectivement", consistent: "concordant", inconsistent: "discordant",
  yielded: "a donné (a fourni)", yield: "rendement, fournir", assessed: "évalué", assess: "évaluer", assessment: "évaluation",
  "rather than": "plutôt que", likely: "probable", unlikely: "peu probable", suggest: "suggérer", suggests: "suggère",
  findings: "résultats", finding: "résultat", strengths: "points forts", limitations: "limites", caveat: "réserve",
  aim: "objectif", objective: "objectif", background: "contexte", conclusions: "conclusions", "in addition": "de plus",
  underestimate: "sous-estimer", overestimate: "surestimer", warrant: "justifier", warranted: "justifié",
  // Clinique
  appendicitis: "appendicite", appendicectomy: "appendicectomie", appendectomy: "appendicectomie", peritonitis: "péritonite",
  uncomplicated: "non compliqué", complicated: "compliqué", stercolith: "stercolithe", abscess: "abcès", perforated: "perforé",
  tenderness: "sensibilité (douleur provoquée)", rebound: "rebond", fever: "fièvre", vomiting: "vomissements",
  breastfeeding: "allaitement maternel", breastfed: "allaité", formula: "lait infantile (préparation)", preterm: "prématuré",
  "full-term": "à terme", gestational: "gestationnel", gestation: "gestation", infant: "nourrisson", firstborn: "premier-né",
  cognitive: "cognitif", vocabulary: "vocabulaire", "naming vocabulary": "dénomination d'images (vocabulaire)",
  "picture similarities": "similitudes d'images", "pattern construction": "construction de motifs", parenting: "parentalité",
  fibrosis: "fibrose", idiopathic: "idiopathique", pulmonary: "pulmonaire", "oxygen-dependent": "oxygénodépendant",
  ltot: "oxygénothérapie de longue durée", dust: "poussières", fumes: "fumées", occupational: "professionnel",
  smoking: "tabagisme", smokers: "fumeurs", "ever-smokers": "fumeurs ou anciens fumeurs", "never-smokers": "non-fumeurs",
  copeptin: "copeptine", troponin: "troponine", "myocardial infarction": "infarctus du myocarde", infarction: "infarctus",
  myocardial: "myocardique", "chest pain": "douleur thoracique", "acute coronary syndrome": "syndrome coronarien aigu",
  angina: "angor", unstable: "instable", "st-segment": "segment ST", "st-elevation": "sus-décalage du segment ST",
  stemi: "infarctus avec sus-décalage du ST", nstemi: "infarctus sans sus-décalage du ST", ischemia: "ischémie",
  vasopressin: "vasopressine", assay: "dosage", biomarker: "biomarqueur", biomarkers: "biomarqueurs", marker: "marqueur",
  "emergency department": "service des urgences", presentation: "admission (présentation aux urgences)", onset: "début",
  admission: "admission", discharge: "sortie (d'hospitalisation)", "length of stay": "durée de séjour", recurrence: "récidive",
  "adverse events": "événements indésirables", "side effects": "effets secondaires", complications: "complications",
  surgery: "chirurgie", surgical: "chirurgical", postoperative: "postopératoire", laparoscopic: "cœlioscopique",
  "ct-scan": "scanner", scan: "scanner (examen d'imagerie)", ultrasonography: "échographie", physician: "médecin",
};

// Formes simples : pluriel, -ed, -ing, -ly → forme du glossaire.
function variants(w: string): string[] {
  const out = [w];
  if (w.endsWith("ies")) out.push(w.slice(0, -3) + "y");
  if (w.endsWith("es")) out.push(w.slice(0, -2));
  if (w.endsWith("s")) out.push(w.slice(0, -1));
  if (w.endsWith("ed")) out.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith("ing")) out.push(w.slice(0, -3), w.slice(0, -3) + "e");
  return out;
}

export function normalizeWord(raw: string): string {
  // NFKC : ligatures « ﬁ », « ﬂ » → « fi », « fl » ; tirets typographiques → « - ».
  return raw.normalize("NFKC").toLowerCase().replace(/[’]/g, "'").replace(/[\u2010\u2011\u2013]/g, "-").replace(/^[^a-z]+|[^a-z]+$/g, "");
}

export function glossary(word: string): string | null {
  for (const v of variants(normalizeWord(word))) if (G[v]) return G[v];
  return null;
}

// Expression de 2 ou 3 mots du glossaire commençant par ce mot (« odds ratio », « rule out »…).
export function glossaryPhrase(words: string[]): { phrase: string; fr: string } | null {
  for (const n of [3, 2]) {
    if (words.length < n) continue;
    const phrase = words.slice(0, n).map(normalizeWord).join(" ");
    if (G[phrase]) return { phrase, fr: G[phrase] };
  }
  return null;
}
