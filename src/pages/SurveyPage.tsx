import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { markSurveyOpened, SURVEY_END, SURVEY_FORM_URL } from "../lib/survey";

// « Ton avis sur le site » (26/11, demande de Lounis) : page d'accueil du Google Form, lien partagé en story.
export function SurveyPage() {
  const { profile } = useAuth();
  const ended = Date.now() >= SURVEY_END.getTime();
  return (
    <>
      <h1 className="page-title">Ton avis sur le site</h1>
      <section className="card survey-landing" data-survey-landing>
        <p className="survey-big">📝 3 minutes pour améliorer le site</p>
        {ended ? (
          <p>Ce questionnaire est terminé, merci à tous ceux qui ont répondu ! Pour une idée ou une remarque, passe par le bouton <Link to="/retours">💬 Avis</Link>.</p>
        ) : !SURVEY_FORM_URL ? (
          <p className="muted">Le questionnaire arrive très bientôt.</p>
        ) : (
          <>
            <ul className="survey-points">
              <li>⭐ Note chaque fonctionnalité du site de 1 à 5</li>
              <li>🎯 Dis-nous si nos QCM ressemblaient au partiel</li>
              <li>🗳️ Donne ton avis sur nos prochains choix (ancrage, saisons du classement, prix)</li>
            </ul>
            <a className="btn primary chunky" href={SURVEY_FORM_URL} target="_blank" rel="noopener noreferrer"
              onClick={() => profile && markSurveyOpened(profile.id)}>Ouvrir le questionnaire</a>
            <p className="muted small">Il s'ouvre dans Google Forms. On lit toutes les réponses, merci 💚</p>
          </>
        )}
        <p className="muted small">— La Médecine du Peuple</p>
      </section>
    </>
  );
}
