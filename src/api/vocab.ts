// Vocabulaire anglais enregistré depuis le lecteur d'article (une liste par étudiant).
import { must, supabase } from "../lib/supabase";

export interface VocabWord {
  id: string;
  word: string;
  translation: string;
  context: string | null;
  source: string | null;
  created_at: string;
}

export async function listVocab(): Promise<VocabWord[]> {
  return must(await supabase.from("vocab_words").select("id, word, translation, context, source, created_at")
    .order("created_at", { ascending: false })) as VocabWord[];
}

// Ajoute le mot ; s'il est déjà dans la liste, rien ne change.
export async function addVocab(w: Pick<VocabWord, "word" | "translation" | "context" | "source">): Promise<void> {
  const { error } = await supabase.from("vocab_words").insert(w);
  if (error && error.code !== "23505") throw new Error(error.message);
}

export async function updateVocab(id: string, translation: string): Promise<void> {
  must(await supabase.from("vocab_words").update({ translation }).eq("id", id));
}

export async function deleteVocab(id: string): Promise<void> {
  must(await supabase.from("vocab_words").delete().eq("id", id));
}

// Fichier texte que Anki importe directement (Fichier → Importer) : un mot par ligne,
// recto = mot anglais, verso = traduction, 3e champ = phrase de l'article.
export function ankiExport(words: VocabWord[], deck = "La Médecine du Peuple::Vocabulaire anglais"): string {
  const clean = (s: string | null) => (s ?? "").replace(/[\t\r\n]+/g, " ").trim();
  const lines = ["#separator:tab", "#html:false", `#deck:${deck}`, "#columns:Recto\tVerso\tContexte"];
  for (const w of words) lines.push([clean(w.word), clean(w.translation), clean(w.context)].join("\t"));
  return lines.join("\n") + "\n";
}
