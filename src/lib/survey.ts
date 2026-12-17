// Questionnaires d'avis (table `survey_responses`, synthèse dans Admin → Questionnaire).
// 1) D1, après les partiels de novembre 2026 (page /avis retirée le 27/11) : questions gardées pour lire les réponses.
// 2) P2 Med, après les partiels du 17/12/2026 (demande de Lounis, même modèle sans la partie « payant ») : page /avis.
export const SURVEY_ID = "partiels-2026-11";
/** Dernier jour pour répondre (exclu), même date que dans `submit_survey`. */
export const SURVEY_END = new Date("2026-12-15T00:00:00+01:00");

export const HELP_OPTIONS: [string, string][] = [
  ["beaucoup", "Beaucoup"], ["un-peu", "Un peu"], ["pas-vraiment", "Pas vraiment"], ["pas-utilise", "Je ne l'ai pas utilisé pour réviser"],
];
/** UE des partiels de D1 du 26/11 ; « Ressemblaient-ils au partiel ? » pour chacune. */
export const SURVEY_UES = ["Infectiologie", "Cardiologie", "Médecine légale", "Santé publique et LCA"];
export const LIKE_OPTIONS: [string, string][] = [
  ["tres", "Très proches"], ["assez", "Assez"], ["peu", "Peu"], ["pas-fait", "Pas fait / pas passé"],
];
/** Fonctionnalités notées de 1 à 5 (0 = pas utilisée), chacune avec un commentaire facultatif. */
export const FEATURES: [string, string, string][] = [
  ["qcm", "QCM par matière", "📝"],
  ["annales", "Annales des profs et annales par sujet", "🎓"],
  ["dossiers", "Dossiers progressifs", "🩺"],
  ["epreuves", "Épreuves blanches", "⏱️"],
  ["ancrage", "Ancrage (révision espacée)", "⚓"],
  ["flashcards", "Flashcards", "🃏"],
  ["fiches", "Fiches de cours et synthèses", "📄"],
  ["outils", "Outils : atlas ECG, radio, jeu Gram", "🧰"],
  ["pret", "Jauge « Prêt pour le partiel ? »", "📊"],
  ["parcours", "Parcours", "🗺️"],
  ["duels", "Duels et amis", "⚔️"],
  ["classement", "Classement et grades", "🏆"],
  ["quetes", "Quêtes du jour et série", "🔥"],
  ["boutique", "Boutique", "🛍️"],
  ["skins", "Skins", "🧑‍⚕️"],
  ["coffres", "Coffres", "🎁"],
];
/** Choix à faire ensemble : [id, question, aide, options]. */
export const CHOICES: [string, string, string, [string, string][]][] = [
  ["dp_ancrage", "Les questions des dossiers progressifs doivent-elles partir dans l'ancrage ?",
    "Une question de dossier sortie de son cas clinique peut être difficile à revoir seule en ancrage.",
    [["oui", "Oui"], ["non", "Non"], ["sans-avis", "Sans avis"]]],
  ["dp_existantes", "Les questions de dossiers déjà dans ton ancrage : on les supprime ou on les laisse ?", "",
    [["supprimer", "On les supprime"], ["laisser", "On les laisse"], ["sans-avis", "Sans avis"]]],
  ["saison", "Classement : une saison par mois ou une saison par partiel ?",
    "Par partiel : on bosse les QCM de la matière jusqu'au partiel, et le gagnant remporte le lot de la matière.",
    [["mois", "Une saison par mois (comme aujourd'hui)"], ["partiel", "Une saison par partiel"], ["sans-avis", "Sans avis"]]],
  ["polys", "Prochaine UE Pneumologie-Hématologie : des polys ultra-essentiels ?",
    "On pense créer, d'ici 1 ou 2 semaines, des polys qui vont droit au but, faits à partir des diapos des profs. On les continuera si vous les utilisez vraiment et que vous les trouvez utiles.",
    [["oui", "Oui, carrément"], ["court", "Oui, si ça reste vraiment court"], ["non", "Non, je préfère les diapos ou les ronéos"], ["sans-avis", "Sans avis"]]],
  ["parcours", "La page Parcours (les QCM dans l'ordre des SEPI, façon Duolingo) : on la garde ou on la change ?",
    "Idée : un parcours façon « pass de combat » des jeux vidéo, où l'XP que tu gagnes débloque au fil du chemin des skins, des coffres, des pièces…",
    [["pass", "Pass de combat : débloquer des récompenses avec mon XP"], ["garder", "Garder le Parcours actuel"], ["les-deux", "Les deux"], ["sans-avis", "Sans avis"]]],
];
export const PRICING: [string, string, string][] = [
  ["freemium", "Freemium", "QCM gratuits et illimités ; payant pour les fonctions avancées : ancrage au-delà de 5 QCM, fiches au-delà des premières, atlas et outils (radio, histologie…)"],
  ["mensuel", "Abonnement à 5 € par mois", "Tout le site, toutes les matières"],
  ["matiere", "5 € par matière", "Tu ne paies que les matières que tu travailles"],
  ["non", "Je n'utiliserais plus le site s'il devenait payant", ""],
];
export const BUDGET: [string, string][] = [["0", "0 €"], ["2", "2 €"], ["3", "3 €"], ["5", "5 €"], ["8", "8 €"], ["10", "10 € ou plus"]];

export interface FeatureAnswer { stars: number; comment: string }
export interface SurveyAnswers {
  note: number;
  aide: string;
  ue: Record<string, string>;
  features: Record<string, FeatureAnswer>;
  choix: Record<string, string>;
  polys_attentes: string;
  prix: { formule: string; budget: string; comment: string };
  remarque: string;
  reco: number;
}


/** Question de choix : [id, question, aide, options]. */
export type ChoiceDef = [string, string, string, [string, string][]];

/** Un questionnaire : ce qui change d'une promo à l'autre. Les réponses gardent la forme `SurveyAnswers`. */
export interface SurveyDef {
  id: string;
  /** Promo à qui il s'adresse (affiché dans l'admin). */
  label: string;
  /** Dernier jour pour répondre (exclu), même date que dans `submit_survey`. */
  end: Date;
  ues: string[];
  features: [string, string, string][];
  choices: ChoiceDef[];
  /** Champ libre sous un choix (réponse rangée dans `polys_attentes`). */
  extraText?: { choice: string; title: string; placeholder: string };
  /** Partie « si le site devenait payant ». */
  pricing: boolean;
  /** Titre et texte d'explication de cette partie (sinon ceux du questionnaire des D1). */
  pricingTitle?: string;
  pricingIntro?: string;
  /** Question et choix de cette partie (sinon les formules des D1 : `PRICING`) ; `budget` : demander le budget par mois. */
  pricingQuestion?: string;
  pricingOptions?: [string, string, string][];
  budget?: boolean;
}

export const D1_SURVEY: SurveyDef = {
  id: SURVEY_ID, label: "D1 · partiels de novembre 2026", end: SURVEY_END, ues: SURVEY_UES, features: FEATURES, choices: CHOICES,
  extraText: { choice: "polys", title: "Attentes pour les polys de pneumo-hémato",
    placeholder: "Ce que tu attendrais de ces polys : format, longueur, schémas, tableaux, « à retenir »… (facultatif)" },
  pricing: true,
};

export const P2_SURVEY: SurveyDef = {
  id: "partiels-p2-2026-12",
  label: "P2 · partiels de décembre 2026",
  end: new Date("2027-01-11T00:00:00+01:00"),
  ues: ["Appareil digestif", "Appareil locomoteur", "Hygiène hospitalière"],
  features: [
    ["qcm", "QCM par matière et par SEPI", "📝"],
    ["annales", "Annales des profs et annales par sujet", "🎓"],
    ["dossiers", "Dossiers progressifs", "🩺"],
    ["ancrage", "Ancrage (révision espacée)", "⚓"],
    ["flashcards", "Flashcards (paquets Anki)", "🃏"],
    ["fiches", "Fiches de cours et fiches récap", "📄"],
    ["revoir", "« Revoir dans le cours » après la correction", "🔎"],
    ["imagerie", "Outil « Pointe l'anomalie » (scanner, IRM, radio)", "🩻"],
    ["histo", "Histologie digestive (quiz des coupes)", "🔬"],
    ["pret", "Jauge « Prêt pour le partiel ? »", "📊"],
    ["parcours", "Parcours", "🗺️"],
    ["duels", "Duels et amis", "⚔️"],
    ["classement", "Classement et grades", "🏆"],
    ["quetes", "Quêtes du jour et série", "🔥"],
    ["boutique", "Boutique et skins", "🛍️"],
    ["coffres", "Coffres", "🎁"],
  ],
  choices: [
    ["anat_jeu", "Le jeu d'anatomie qui arrive : quel mode t'attire le plus ?",
      "Un modèle 3D à faire tourner pour nommer chaque structure, et des coupes à reconnaître, d'après les cours du Pr Bellier.",
      [["3d", "Le modèle 3D"], ["coupes", "Les coupes"], ["les-deux", "Les deux"], ["sans-avis", "Sans avis"]]],
    ["prochaines_ue", "Pour l'anat, la neuro et l'uro, qu'est-ce qui t'aiderait le plus ?", "",
      [["qcm-sepi", "Des QCM par SEPI dès le début"], ["annales", "Les annales corrigées"], ["fiches", "Des fiches courtes"],
        ["outils", "Des outils interactifs (jeux, atlas)"]]],
    ["saison", "Classement : une saison par mois ou une saison par partiel ?",
      "Par partiel : on bosse les QCM de la matière jusqu'au partiel, et le gagnant remporte le lot de la matière.",
      [["mois", "Une saison par mois (comme aujourd'hui)"], ["partiel", "Une saison par partiel"], ["sans-avis", "Sans avis"]]],
  ],
  extraText: { choice: "anat_jeu", title: "Envies pour le jeu d'anatomie",
    placeholder: "Ce que tu voudrais dans le jeu d'anatomie : modes, structures, difficulté… (facultatif)" },
  // 17/12, demandes de Lounis : le site reste gratuit jusqu'à la fin de l'année, puis 5 € par partiel dès janvier
  // (anat, neuro, uro et LCA pour le prochain), accès jusqu'à la fin des partiels ; nouvelle saison début janvier.
  pricing: true,
  pricingTitle: "Le site en 2027 : 5 € par partiel",
  pricingIntro: "Le site reste gratuit pour vous jusqu'à la fin de l'année. À partir de janvier, il devient payant, mais on reste sur un tarif abordable pour tout le monde : "
    + "5 € par partiel groupé, pas par matière. Pour le prochain partiel, un seul paiement de 5 € te donne accès à toutes les ressources de l'anat, de la neuro, "
    + "de l'uro et de la LCA réunies, jusqu'à la fin des partiels. "
    + "Cet argent récompense notre travail et paie les modèles d'IA et l'hébergement du site. "
    + "Et début janvier, nouvelle saison : skins exclusifs, thèmes en rapport avec les matières et un pass de combat.",
  pricingQuestion: "5 € une seule fois pour les 4 matières du partiel, ça te paraît…",
  pricingOptions: [
    ["juste", "Juste", "Un prix correct pour tout ce qu'il y a sur le site"],
    ["pas-cher", "Pas cher du tout", ""],
    ["un-peu-cher", "Un peu cher", ""],
    ["non", "Je n'utiliserai plus le site s'il est payant", ""],
  ],
  budget: false,
};

/** Du plus récent au plus ancien (admin). */
export const SURVEYS: SurveyDef[] = [P2_SURVEY, D1_SURVEY];
export const surveyOpen = (def: SurveyDef) => Date.now() < def.end.getTime();

// Carte de l'accueil masquée une fois le questionnaire envoyé (navigateur ; la page /avis le sait aussi par la base).
const doneKey = (survey: string, userId: string) => `lmdp-questionnaire-fait.${survey}.${userId}`;
export function surveyDone(survey: string, userId: string): boolean {
  try { return localStorage.getItem(doneKey(survey, userId)) === "1"; } catch { return false; }
}
export function markSurveyDone(survey: string, userId: string): void {
  try { localStorage.setItem(doneKey(survey, userId), "1"); } catch { /* navigation privée */ }
}
