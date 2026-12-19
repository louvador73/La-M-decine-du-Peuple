// Succès à collectionner, calculés à partir des réponses du joueur (rien de stocké en base).
// Les succès « cachés » n'affichent leur nom et leur condition qu'une fois débloqués.
import type { Attempt } from "../types";

export interface AchievementInput {
  attempts: Pick<Attempt, "question_id" | "mode" | "score" | "created_at">[];
  /** Pour chaque QCM : son UE et s'il vient des annales de la fac. */
  questionInfo: Map<string, { ue: string | null; faculty: boolean }>;
  duelsWon: number;
  bestStreak: number;
  gramBest: number;
  /** Record au jeu « Quelle famille ? » de chimie thérapeutique (pharma). */
  famillesBest: number;
  supporter: boolean;
}

export type Tier = "bronze" | "argent" | "or" | "secret";

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  tier: Tier;
  hidden?: boolean;
  unlocked: boolean;
  progress: number; // 0 à 1
  label?: string;   // ex. « 42 / 100 »
}

interface Def {
  id: string; name: string; desc: string; icon: string; tier: Tier; hidden?: boolean;
  goal: number; value: (s: Stats) => number;
}

interface Stats {
  total: number; perfect: number; bestRun: number; bestDay: number; faculty: number; ues: number;
  exam: number; ancrage: number; night: boolean; early: boolean; weekend: boolean; comeback: boolean;
  duelsWon: number; bestStreak: number; gramBest: number; famillesBest: number; supporter: boolean;
}

const DEFS: Def[] = [
  { id: "premier-pas", name: "Premier pas", desc: "Répondre à ton premier QCM", icon: "🩺", tier: "bronze", goal: 1, value: (s) => s.total },
  { id: "centurion", name: "Centurion", desc: "Répondre à 100 QCM", icon: "💯", tier: "bronze", goal: 100, value: (s) => s.total },
  { id: "machine", name: "Machine à QCM", desc: "Répondre à 500 QCM", icon: "⚙️", tier: "argent", goal: 500, value: (s) => s.total },
  { id: "legende", name: "Légende de la BU", desc: "Répondre à 1 000 QCM", icon: "🏛️", tier: "or", goal: 1000, value: (s) => s.total },
  { id: "perfection", name: "Perfectionniste", desc: "50 QCM sans aucune faute", icon: "✨", tier: "argent", goal: 50, value: (s) => s.perfect },
  { id: "sniper", name: "Sniper", desc: "10 QCM sans faute d'affilée", icon: "🎯", tier: "or", goal: 10, value: (s) => s.bestRun },
  { id: "marathon", name: "Marathonien", desc: "50 QCM le même jour", icon: "🏃", tier: "argent", goal: 50, value: (s) => s.bestDay },
  { id: "serie-7", name: "Une semaine sans lâcher", desc: "Une série de 7 jours", icon: "🔥", tier: "bronze", goal: 7, value: (s) => s.bestStreak },
  { id: "serie-30", name: "Volcan", desc: "Une série de 30 jours", icon: "🌋", tier: "or", goal: 30, value: (s) => s.bestStreak },
  { id: "annaliste", name: "Annaliste", desc: "100 questions d'annales de la fac", icon: "📜", tier: "argent", goal: 100, value: (s) => s.faculty },
  { id: "polyvalent", name: "Polyvalent", desc: "Des QCM dans 3 UE différentes", icon: "🧭", tier: "bronze", goal: 3, value: (s) => s.ues },
  { id: "examen", name: "Sang-froid", desc: "20 QCM en mode examen", icon: "⏱️", tier: "bronze", goal: 20, value: (s) => s.exam },
  { id: "ancre", name: "Mémoire d'éléphant", desc: "50 réponses en ancrage", icon: "⚓", tier: "argent", goal: 50, value: (s) => s.ancrage },
  { id: "duelliste", name: "Duelliste", desc: "Gagner un duel", icon: "⚔️", tier: "bronze", goal: 1, value: (s) => s.duelsWon },
  { id: "gladiateur", name: "Gladiateur", desc: "Gagner 10 duels", icon: "🛡️", tier: "or", goal: 10, value: (s) => s.duelsWon },
  { id: "gram", name: "Maître du Gram", desc: "20 / 20 au jeu Gram + ou Gram −", icon: "🧫", tier: "argent", goal: 20, value: (s) => s.gramBest },
  // L'objectif suit le nombre de structures du quiz (QUIZ de src/lib/chimie/antibiotiques.ts) : à mettre à jour si on en ajoute.
  { id: "familles", name: "Pharmacomodulateur", desc: "13 / 13 au jeu « Quelle famille ? »", icon: "⚗️", tier: "argent", goal: 13, value: (s) => s.famillesBest },
  // Cachés
  { id: "noctambule", name: "Noctambule", desc: "Un QCM entre minuit et 5 h", icon: "🦉", tier: "secret", hidden: true, goal: 1, value: (s) => +s.night },
  { id: "leve-tot", name: "Lève-tôt", desc: "Un QCM entre 5 h et 7 h du matin", icon: "🌅", tier: "secret", hidden: true, goal: 1, value: (s) => +s.early },
  { id: "week-end", name: "C'est quoi un week-end ?", desc: "Des QCM le samedi et le dimanche du même week-end", icon: "🛋️", tier: "secret", hidden: true, goal: 1, value: (s) => +s.weekend },
  { id: "remontada", name: "Remontada", desc: "Réussir sans faute un QCM que tu avais raté", icon: "🔄", tier: "secret", hidden: true, goal: 1, value: (s) => +s.comeback },
  { id: "mecene", name: "Mécène", desc: "Soutenir le site", icon: "💚", tier: "secret", hidden: true, goal: 1, value: (s) => +s.supporter },
];

const PARIS = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", weekday: "short", hourCycle: "h23" });

function parisParts(iso: string) {
  const p = Object.fromEntries(PARIS.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), weekday: p.weekday as string };
}

function stats(input: AchievementInput): Stats {
  const list = [...input.attempts].sort((a, b) => a.created_at.localeCompare(b.created_at));
  let perfect = 0, run = 0, bestRun = 0, faculty = 0, exam = 0, ancrage = 0;
  let night = false, early = false, comeback = false;
  const perDay = new Map<string, number>();
  const ues = new Set<string>();
  const missed = new Set<string>();
  const saturdays = new Set<string>();
  const sundays = new Set<string>();
  for (const a of list) {
    const correct = a.score >= 1;
    if (correct) { perfect++; run++; bestRun = Math.max(bestRun, run); } else run = 0;
    if (correct && missed.has(a.question_id)) comeback = true;
    if (!correct) missed.add(a.question_id);
    const info = input.questionInfo.get(a.question_id);
    if (info?.faculty) faculty++;
    if (info?.ue) ues.add(info.ue);
    if (a.mode === "colle") exam++;
    if (a.mode === "ancrage") ancrage++;
    const { day, hour, weekday } = parisParts(a.created_at);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
    if (hour < 5) night = true;
    else if (hour < 7) early = true;
    if (weekday.startsWith("sam")) saturdays.add(day);
    if (weekday.startsWith("dim")) sundays.add(day);
  }
  // Week-end complet : un samedi suivi du dimanche.
  const weekend = [...saturdays].some((sat) => {
    const d = new Date(`${sat}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    return sundays.has(d.toISOString().slice(0, 10));
  });
  return {
    total: list.length, perfect, bestRun, bestDay: Math.max(0, ...perDay.values()), faculty, ues: ues.size,
    exam, ancrage, night, early, weekend, comeback,
    duelsWon: input.duelsWon, bestStreak: input.bestStreak, gramBest: input.gramBest,
    famillesBest: input.famillesBest, supporter: input.supporter,
  };
}

// Pharma (demande de Rayan, 15/12) : mêmes succès et mêmes objectifs, quelques noms à la sauce officine.
// Les identifiants ne changent pas : un succès débloqué le reste.
type Override = Partial<Pick<Def, "name" | "desc" | "icon">>;
const PHARMA: Record<string, Override> = {
  machine: { name: "Robot de l'officine", icon: "🤖" },
  sniper: { name: "Posologie au milligramme", icon: "⚖️" },
  duelliste: { name: "Interaction médicamenteuse" },
  gladiateur: { name: "Antagoniste compétitif" },
  noctambule: { name: "Pharmacie de garde", icon: "🌙" },
  remontada: { name: "Effet rebond" },
};
// Succès impossibles dans une filière (le jeu Gram est un outil d'infectio D1, absent en pharma).
const HIDDEN_FOR: Record<string, string[]> = { pharma: ["gram"] };
// Succès propres à une filière (la chimie thérapeutique est un outil de pharma) : masqués ailleurs.
const ONLY_FOR: Record<string, string> = { familles: "pharma" };

function defsFor(filiere?: string): Def[] {
  const hide = new Set(HIDDEN_FOR[filiere ?? ""] ?? []);
  for (const [id, f] of Object.entries(ONLY_FOR)) if (filiere !== f) hide.add(id);
  const over: Record<string, Override> = filiere === "pharma" ? PHARMA : {};
  return DEFS.filter((d) => !hide.has(d.id)).map((d) => ({ ...d, ...over[d.id] }));
}

export function achievements(input: AchievementInput, filiere?: string): Achievement[] {
  const s = stats(input);
  return defsFor(filiere).map((d) => {
    const v = d.value(s);
    const unlocked = v >= d.goal;
    return {
      id: d.id, name: d.name, desc: d.desc, icon: d.icon, tier: d.tier, hidden: d.hidden, unlocked,
      progress: Math.min(1, v / d.goal),
      label: d.goal > 1 && !unlocked ? `${Math.min(v, d.goal).toLocaleString("fr-FR")} / ${d.goal.toLocaleString("fr-FR")}` : undefined,
    };
  });
}

export function achievementCount(filiere?: string): number {
  return defsFor(filiere).length;
}

// Succès débloqués d'un autre joueur (carte joueur), dans l'ordre de la liste.
export function unlockedFrom(ids: string[], filiere?: string): Achievement[] {
  const have = new Set(ids);
  return defsFor(filiere).filter((d) => have.has(d.id)).map((d) => ({
    id: d.id, name: d.name, desc: d.desc, icon: d.icon, tier: d.tier, hidden: d.hidden, unlocked: true, progress: 1,
  }));
}

// Succès déjà vus (pour n'annoncer que les nouveaux), gardés dans le navigateur.
const SEEN = "lmdp-succes-vus";

export function seenAchievements(): Set<string> | null {
  try {
    const raw = localStorage.getItem(SEEN);
    return raw ? new Set(JSON.parse(raw) as string[]) : null;
  } catch { return null; }
}

export function markSeen(ids: string[]) {
  try { localStorage.setItem(SEEN, JSON.stringify(ids)); } catch { /* navigation privée */ }
}

// Ce qu'il faut pour calculer les succès à partir de la bibliothèque (UE et origine de chaque QCM).
export function questionInfoFrom(
  questions: { id: string; tag_ids: string[] }[],
  tags: { id: string; name: string; category: string }[],
): AchievementInput["questionInfo"] {
  const byId = new Map(tags.map((t) => [t.id, t]));
  return new Map(questions.map((q) => {
    const ts = q.tag_ids.map((id) => byId.get(id)).filter(Boolean);
    return [q.id, {
      ue: ts.find((t) => t!.category === "UE")?.name ?? null,
      faculty: ts.some((t) => t!.category === "Source" && t!.name === "Faculté"),
    }];
  }));
}

// Calcul depuis les données déjà chargées par l'accueil ou la page Succès.
export function achievementsFrom(d: {
  questions: { id: string; tag_ids: string[] }[];
  tags: { id: string; name: string; category: string }[];
  attempts: AchievementInput["attempts"];
  duels: { won: boolean | null }[];
  bestStreak: number;
  owned: Set<string>;
  filiere?: string;
}): Achievement[] {
  let gramBest = 0, famillesBest = 0;
  try {
    gramBest = Number(localStorage.getItem("lmdp-gram-record")) || 0;
    famillesBest = Number(localStorage.getItem("lmdp-familles-record")) || 0;
  } catch { /* navigation privée */ }
  return achievements({
    attempts: d.attempts,
    questionInfo: questionInfoFrom(d.questions, d.tags),
    duelsWon: d.duels.filter((x) => x.won).length,
    bestStreak: d.bestStreak,
    gramBest,
    famillesBest,
    supporter: d.owned.has("cadre-soutien"),
  }, d.filiere);
}
