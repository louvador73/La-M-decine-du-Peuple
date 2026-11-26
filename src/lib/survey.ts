// Questionnaire d'avis après les partiels de novembre 2026 (page /avis, lien partagé en story Instagram).
export const SURVEY_ID = "partiels-2026-11";
/** Dernier jour pour répondre (exclu), même date que dans `submit_survey`. */
export const SURVEY_END = new Date("2026-12-15T00:00:00+01:00");
export const SURVEY_COINS = 30;
export const SURVEY_BONUS = `sondage-${SURVEY_ID}`;

export const HELP_OPTIONS: [string, string][] = [
  ["beaucoup", "Beaucoup"], ["un-peu", "Un peu"], ["pas-vraiment", "Pas vraiment"], ["pas-utilise", "Je ne l'ai pas utilisé pour réviser"],
];
/** UE des partiels de D1 du 26/11 ; « Ressemblaient-ils au partiel ? » pour chacune. */
export const SURVEY_UES = ["Infectiologie", "Cardiologie", "Médecine légale", "Santé publique et LCA"];
export const LIKE_OPTIONS: [string, string][] = [
  ["tres", "Très proches"], ["assez", "Assez"], ["peu", "Peu"], ["pas-fait", "Pas fait / pas passé"],
];
export const FEATURES: [string, string][] = [
  ["qcm", "QCM par matière"], ["annales", "Annales des profs / par sujet"], ["dossiers", "Dossiers progressifs"],
  ["epreuves", "Épreuves blanches"], ["ancrage", "Ancrage"], ["flashcards", "Flashcards"], ["fiches", "Fiches de cours et synthèses"],
  ["sepi", "QCM des SEPI présentiels"], ["outils", "Outils (ECG, radio, Gram)"], ["duels", "Duels et classement"],
];

export interface SurveyAnswers {
  note: number;
  aide: string;
  ue: Record<string, string>;
  outils: string[];
  plus: string;
  manque: string;
  idee: string;
  reco: number;
}
