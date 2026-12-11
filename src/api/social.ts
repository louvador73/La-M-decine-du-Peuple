// Amis et duels (migration 20261106020000_friends_duels.sql). Les profils des autres joueurs ne sont pas
// lisibles : tout passe par des fonctions du serveur, qui ne renvoient que le nom et la promo.
import { invalidate, ME } from "../lib/dataCache";
import { must, supabase } from "../lib/supabase";

export type FriendStatus = "ami" | "envoyée" | "reçue" | "aucun";

export interface Player {
  id: string;
  name: string;
  promo: string | null;
  status: FriendStatus;
}

export interface Duel {
  id: string;
  code: string;
  ue_name: string | null;
  question_ids: string[];
  i_am_challenger: boolean;
  other_id: string | null;
  other_name: string | null;
  my_score: number | null;
  my_seconds: number | null;
  other_score: number | null; // caché tant que je n'ai pas joué
  other_seconds: number | null;
  won: boolean | null;
  tie: boolean;
  finished: boolean;
  expired: boolean;
  created_at: string;
}

export interface FeedItem {
  winner_name: string;
  loser_name: string;
  tie: boolean;
  ue_name: string | null;
  winner_score: number;
  loser_score: number;
  finished_at: string;
}

export const DUEL_SIZE = 10;
export const DUEL_WIN_XP = 30;
// Le perdant gagne quand même un peu d'XP pour avoir participé (09/11) ; égalité parfaite : +10 chacun.
export const DUEL_LOSS_XP = 5;

export const duelLink = (code: string) => `${window.location.origin}/duel/${code}`;

export async function searchPlayers(query: string): Promise<Player[]> {
  return must(await supabase.rpc("search_players", { p_query: query })) as Player[];
}

export async function myFriends(): Promise<Player[]> {
  return must(await supabase.rpc("my_friends")) as Player[];
}

export async function requestFriend(id: string): Promise<void> {
  must(await supabase.rpc("request_friend", { p_user: id }));
}

export async function removeFriend(id: string): Promise<void> {
  must(await supabase.rpc("remove_friend", { p_user: id }));
}

// Défie un ami (opponent) ou crée un défi ouvert à partager par lien (opponent null). ue null = toutes les UE.
// source : tag « Source » (annales des profs, SEPI présentiels, IA…) pour cibler le duel, null = toutes origines.
export async function createDuel(opponent: string | null, ue: string | null, source: string | null = null): Promise<{ id: string; code: string }> {
  return must(await supabase.rpc("create_duel", { p_opponent: opponent, p_ue: ue, p_source: source })) as { id: string; code: string };
}

export async function joinDuel(code: string): Promise<{ id: string; code: string; question_ids: string[]; ue_name: string | null }> {
  return must(await supabase.rpc("join_duel", { p_code: code })) as { id: string; code: string; question_ids: string[]; ue_name: string | null };
}

export async function submitDuel(id: string, score: number, seconds: number): Promise<void> {
  try { must(await supabase.rpc("submit_duel", { p_duel: id, p_score: score, p_seconds: seconds })); } finally { invalidate(ME); }
}

export async function myDuels(): Promise<Duel[]> {
  const rows = must(await supabase.rpc("my_duels")) as Duel[];
  const num = (v: number | null) => (v === null ? null : Number(v));
  return rows.map((d) => ({ ...d, my_score: num(d.my_score), other_score: num(d.other_score) }));
}

export async function duelFeed(): Promise<FeedItem[]> {
  const rows = must(await supabase.rpc("duel_feed")) as FeedItem[];
  return rows.map((f) => ({ ...f, winner_score: Number(f.winner_score), loser_score: Number(f.loser_score) }));
}

export async function myDuelXp(): Promise<number> {
  return Number(must(await supabase.rpc("my_duel_xp")));
}

// Duels en direct (migration 20261110000000_duel_lobby.sql) : salle d'attente et départ synchronisé.
export interface DuelLobby {
  now: string;              // heure du serveur, pour caler le compte à rebours
  start_at: string | null;  // départ commun, fixé dès que les deux joueurs sont prêts
  other_ready: boolean;
  other_played: boolean;
  other_name: string | null;
}

export async function duelReady(id: string, ready = true): Promise<DuelLobby> {
  return must(await supabase.rpc("duel_ready", { p_duel: id, p_ready: ready })) as DuelLobby;
}

export interface WaitingDuel { code: string; other_name: string; ue_name: string | null }

// Duels où l'adversaire m'attend en ce moment.
export async function duelWaiting(): Promise<WaitingDuel[]> {
  return must(await supabase.rpc("duel_waiting")) as WaitingDuel[];
}

export interface DuelLive { other_progress: number; other_finished: boolean; total: number }

// Pendant un duel en direct : j'envoie mon avancée, je reçois celle de l'adversaire et s'il a fini.
export async function duelLive(id: string, progress: number): Promise<DuelLive> {
  return must(await supabase.rpc("duel_live", { p_duel: id, p_progress: progress })) as DuelLive;
}
