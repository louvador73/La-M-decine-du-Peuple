// Questionnaire d'avis après les partiels de novembre 2026 : un Google Form (créé par communication/questionnaire-google-form.gs),
// ouvert depuis la page /avis et la carte de l'accueil. Les 30 pièces sont versées à la main d'après le pseudo indiqué.
export const SURVEY_ID = "partiels-2026-11";
/** Lien du Google Form ; vide = carte de l'accueil cachée et page /avis « bientôt ». */
export const SURVEY_FORM_URL = "";
/** Dernier jour pour répondre (exclu). */
export const SURVEY_END = new Date("2026-12-15T00:00:00+01:00");
export const SURVEY_COINS = 30;
/** Ligne `bonuses` des pièces versées après la réponse. */
export const SURVEY_BONUS = `sondage-${SURVEY_ID}`;

// Carte de l'accueil masquée une fois le questionnaire ouvert (navigateur).
const openedKey = (userId: string) => `lmdp-questionnaire-ouvert.${SURVEY_ID}.${userId}`;
export function surveyOpened(userId: string): boolean {
  try { return localStorage.getItem(openedKey(userId)) === "1"; } catch { return false; }
}
export function markSurveyOpened(userId: string): void {
  try { localStorage.setItem(openedKey(userId), "1"); } catch { /* navigation privée */ }
}
export const surveyOpen = () => !!SURVEY_FORM_URL && Date.now() < SURVEY_END.getTime();
