// Questionnaire d'avis après les partiels de novembre 2026 : page /avis du site (annonce dans les Nouveautés,
// carte sur l'accueil). Sans récompense. Réponses dans la table `survey_responses`, synthèse dans Admin → Questionnaire.
export const SURVEY_ID = "partiels-2026-11";
/** Dernier jour pour répondre (exclu), même date que dans `submit_survey`. */
export const SURVEY_END = new Date("2026-12-15T00:00:00+01:00");
export const surveyOpen = () => Date.now() < SURVEY_END.getTime();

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

// Carte de l'accueil masquée une fois le questionnaire envoyé (navigateur ; la page /avis le sait aussi par la base).
const doneKey = (userId: string) => `lmdp-questionnaire-fait.${SURVEY_ID}.${userId}`;
export function surveyDone(userId: string): boolean {
  try { return localStorage.getItem(doneKey(userId)) === "1"; } catch { return false; }
}
export function markSurveyDone(userId: string): void {
  try { localStorage.setItem(doneKey(userId), "1"); } catch { /* navigation privée */ }
}
