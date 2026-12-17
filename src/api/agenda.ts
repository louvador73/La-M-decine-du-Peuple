// Agenda (17/12, migration 20261217100000_agenda_long_season.sql) : planning de la fac par promo (agenda_events,
// écrit par l'admin) et sessions personnelles de chaque inscrit (agenda_sessions, visibles de leur auteur seul).
import { must, supabase } from "../lib/supabase";

export type AgendaEventKind = "cours" | "sepi" | "td" | "partiel" | "examen" | "vacances" | "stage" | "autre";
export interface AgendaEvent {
  id: string;
  promo_id: string;
  starts_on: string; // AAAA-MM-JJ
  ends_on: string | null;
  start_time: string | null; // HH:MM:SS
  end_time: string | null;
  title: string;
  kind: AgendaEventKind;
  note: string | null;
}

export type AgendaSessionKind = "revision" | "autonome" | "perso";
export interface AgendaSession {
  id: string;
  day: string;
  start_time: string | null;
  end_time: string | null;
  title: string;
  kind: AgendaSessionKind;
  note: string | null;
  done: boolean;
}

export async function listAgendaEvents(promoId: string): Promise<AgendaEvent[]> {
  return must(await supabase.from("agenda_events").select("id, promo_id, starts_on, ends_on, start_time, end_time, title, kind, note")
    .eq("promo_id", promoId).order("starts_on")) as AgendaEvent[];
}

export async function listAgendaSessions(): Promise<AgendaSession[]> {
  return must(await supabase.from("agenda_sessions").select("id, day, start_time, end_time, title, kind, note, done").order("day")) as AgendaSession[];
}

export type NewSession = Omit<AgendaSession, "id" | "done">;
export async function addAgendaSession(s: NewSession | NewSession[]): Promise<void> {
  must(await supabase.from("agenda_sessions").insert(s));
}

export async function updateAgendaSession(id: string, patch: Partial<Omit<AgendaSession, "id">>): Promise<void> {
  must(await supabase.from("agenda_sessions").update(patch).eq("id", id));
}

export async function deleteAgendaSession(id: string): Promise<void> {
  must(await supabase.from("agenda_sessions").delete().eq("id", id));
}
