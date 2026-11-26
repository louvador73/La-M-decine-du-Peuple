// Questionnaire d'avis : une réponse par inscrit, pièces versées par `submit_survey`.
import { invalidate, ME } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";
import type { SurveyAnswers } from "../lib/survey";

export interface SurveyResponse { id: string; user_id: string; answers: SurveyAnswers; created_at: string }

export async function myResponse(survey: string, userId: string): Promise<SurveyResponse | null> {
  const rows = must(await supabase.from("survey_responses").select("id, user_id, answers, created_at")
    .eq("survey", survey).eq("user_id", userId).limit(1)) as SurveyResponse[];
  return rows[0] ?? null;
}

/** Renvoie les pièces gagnées (0 si le questionnaire avait déjà été envoyé). */
export async function submitSurvey(survey: string, answers: SurveyAnswers): Promise<number> {
  try {
    return must(await supabase.rpc("submit_survey", { p_survey: survey, p_answers: answers })) as number;
  } finally {
    invalidate(ME);
  }
}

/** Toutes les réponses (rédacteurs, RLS). */
export async function listResponses(survey: string): Promise<SurveyResponse[]> {
  return must(await supabase.from("survey_responses").select("id, user_id, answers, created_at")
    .eq("survey", survey).order("created_at", { ascending: false })) as SurveyResponse[];
}
