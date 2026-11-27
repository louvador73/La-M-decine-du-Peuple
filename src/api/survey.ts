// Réponses au questionnaire d'avis (page retirée le 27/11), lues par les rédacteurs dans Admin → Questionnaire.
import { must, supabase } from "../lib/supabase";
import type { SurveyAnswers } from "../lib/survey";

export interface SurveyResponse { id: string; user_id: string; answers: SurveyAnswers; created_at: string }

/** Toutes les réponses (rédacteurs, RLS). */
export async function listResponses(survey: string): Promise<SurveyResponse[]> {
  return must(await supabase.from("survey_responses").select("id, user_id, answers, created_at")
    .eq("survey", survey).order("created_at", { ascending: false })) as SurveyResponse[];
}
