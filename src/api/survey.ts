// Questionnaires d'avis : une réponse par inscrit (`submit_survey`), lues par les rédacteurs dans Admin → Questionnaire.
import { must, supabase } from "../lib/supabase";
import type { SurveyAnswers } from "../lib/survey";

export interface SurveyResponse { id: string; user_id: string; answers: SurveyAnswers; created_at: string }

export async function myResponse(survey: string, userId: string): Promise<SurveyResponse | null> {
  const rows = must(await supabase.from("survey_responses").select("id, user_id, answers, created_at")
    .eq("survey", survey).eq("user_id", userId).limit(1)) as SurveyResponse[];
  return rows[0] ?? null;
}

/** Vrai si la réponse vient d'être enregistrée, faux si le questionnaire avait déjà été envoyé. */
export async function submitSurvey(survey: string, answers: SurveyAnswers): Promise<boolean> {
  return (must(await supabase.rpc("submit_survey", { p_survey: survey, p_answers: answers })) as number) > 0;
}

/** Toutes les réponses (rédacteurs, RLS). */
export async function listResponses(survey: string): Promise<SurveyResponse[]> {
  return must(await supabase.from("survey_responses").select("id, user_id, answers, created_at")
    .eq("survey", survey).order("created_at", { ascending: false })) as SurveyResponse[];
}
