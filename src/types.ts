export type QuestionType = "single" | "multiple" | "qroc";

export interface QuestionOption {
  key: string;
  text: string;
  correct: boolean;
  explanation?: string;
}

export interface Question {
  id: string;
  bank_id: string | null;
  type: QuestionType;
  stem: string;
  image_url: string | null;
  options: QuestionOption[];
  accepted_answers: string[];
  explanation: string | null;
  source: string | null;
  position: number | null;
  case_id?: string | null;
  case_step?: number | null;
  tag_ids: string[];
  created_at?: string;
  updated_at?: string;
  /** Version légère (liste de la bibliothèque) : `options`, `accepted_answers`, `explanation` et `image_url` sont vides.
   *  `fullQuestions` (api/content.ts) charge le contenu complet avant d'afficher ou de corriger la question. */
  light?: boolean;
}

export interface Tag {
  id: string;
  name: string;
  category: string;
  color: string | null;
  level?: string | null; // année d'études (D1, P2…) pour les tags d'UE
  exam_at?: string | null; // date et heure du partiel (tags d'UE) : compte à rebours de « Prêt pour le partiel ? »
}

export interface Bank {
  id: string;
  name: string;
  description: string | null;
}

export type CardState = "ancrage" | "ancre";

export interface Card {
  question_id: string;
  state: CardState;
  stability: number | null;
  difficulty: number | null;
  due: string;
  last_review: string | null;
  interval_days: number | null;
  reps: number;
  lapses: number;
  streak: number;
}

export type StudyMode = "libre" | "colle" | "ancrage";

export interface Attempt {
  question_id: string;
  mode: StudyMode;
  score: number;
  discordances: number;
  created_at: string;
}

export type Role = "user" | "editor" | "admin";

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  role: Role;
  must_change_password: boolean;
  /** Pseudo déjà changé une fois (migration 20261121000000_change_username.sql). */
  username_changed_at?: string | null;
}

export interface ManagedUser extends Profile {
  created_at: string;
  last_sign_in_at: string | null;
  first_name?: string | null;
  last_name?: string | null;
  contact_email?: string | null;
  invite_code?: string | null;
  promo_id?: string | null;
}

export interface CourseSheet {
  id: string;
  subject: string;
  chapter: string | null;
  title: string;
  file_path: string;
  file_size: number | null;
  created_at: string;
}

export type QuestMetric = "answers" | "perfect" | "ancrage" | "colle" | "reads" | "flash";

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  metric: QuestMetric;
  target: number;
  xp: number;
  coins: number;
  progress: number;
  claimed: boolean;
}

export interface QuestClaim {
  user_id: string;
  day: string;
  quest_id: string;
  xp: number;
  coins: number;
  created_at: string;
}

export type ItemKind = "frame" | "title" | "color" | "theme" | "effect" | "sound";

// Cosmétiques de bonne réponse (boutique de la saison 2) : effet visuel et son joués pendant les sessions.
export type GoodEffect = "o2" | "blood";
export type GoodSound = "breath" | "beat";

export interface ShopItem {
  id: string;
  kind: ItemKind;
  name: string;
  description: string;
  price: number;
  style: { a?: string; b?: string; pulse?: boolean; emblem?: string; emblemPos?: "top" | "corner" | "avatar" | "neck"; exclusive?: boolean; chest?: boolean; pass?: boolean;
    anim?: "breath" | "beat"; fx?: GoodEffect; sound?: GoodSound };
  available: boolean;
  available_from?: string | null;
  position: number;
}

export interface Purchase {
  user_id: string;
  item_id: string;
  price: number;
  created_at: string;
}

// Emplacements équipés : « skin » (avatar) et « frame » (badge) sont tous deux des articles kind « frame » (30/11).
export type Slot = ItemKind | "skin";
export type Equipment = Partial<Record<Slot, string | null>>;

/** Un cadre « avatar » (l'emblème remplit le badge) se porte en skin ; les autres cadres sont des badges. */
export const isSkin = (item?: ShopItem | null) => item?.kind === "frame" && item.style.emblemPos === "avatar";
/** Emplacement où s'équipe un article. */
export const slotOf = (item: ShopItem): Slot => (isSkin(item) ? "skin" : item.kind);

export interface Promo {
  id: string;
  name: string;
  level?: string | null;
  open?: boolean;
  // Filière (09/12) : couleurs, logo et nom du site pour les étudiants de la promo.
  filiere?: "medecine" | "kine" | "pharma" | "maieutique" | null;
  // Lots propres à la promo (sinon les lots communs) et message affiché dessous.
  prizes?: Prize[] | null;
  prize_note?: string | null;
  // Saison longue (17/12, migration 20261217100000_agenda_long_season.sql) : la saison du classement de la promo court
  // de season_from jusqu'à season_until (fin de ses partiels ; null = date pas encore connue) au lieu d'un mois.
  season_from?: string | null;
  season_until?: string | null;
  // Numéro de la saison longue en cours (18/12 : saison 3 des P2), sinon déduit du mois de season_from.
  season?: number | null;
}

export type LeaderboardScope = "promo" | "all";
export type LeaderboardPeriod = "month" | "lastmonth" | "week" | "all";

export interface Prize {
  rank: number;
  label: string;
  // Image du lot (chemin du site, ex. /lots/college-neurologie.jpg), facultative.
  image?: string | null;
}

export interface LeaderboardRow {
  rank: number;
  is_me: boolean;
  name: string;
  promo: string | null;
  xp: number;
  answers: number;
  frame: string | null;
  skin?: string | null;
  team?: "hemato" | "pneumo" | null; // camp de la saison en cours (01/12)
  title: string | null;
  color: string | null;
  player_id?: string; // pour ouvrir la carte du joueur
  total_xp?: number; // XP depuis l'inscription : donne le grade affiché
}

// Fin de saison (28/11) : classement figé d'une promo (tables season_ends et season_results).
export interface SeasonResult {
  season: number;
  promo_id: string;
  rank: number;
  player_id: string;
  name: string;
  xp: number;
  answers: number;
  frame: string | null;
  title: string | null;
  color: string | null;
}

export interface SeasonEnd {
  season: number;
  promo_id: string;
  ended_at: string;
  next_start: string;
  players: number;
  answers: number;
  // Lots propres à cette saison (28/11), sinon ceux de la promo ou les lots communs.
  prizes?: Prize[] | null;
  results: SeasonResult[];
}

// Dossier progressif : énoncé clinique commun à une suite de QCM liés.
export interface CaseFile {
  id: string;
  bank_id: string | null;
  title: string;
  intro: string;
  image_url: string | null;
  source: string | null;
  // PDF de l'article étudié (TD de LCA), dans le bucket privé « fiches ».
  article_path?: string | null;
  // Épreuve blanche : date d'ouverture. Avant elle, le dossier et ses questions sont invisibles (verrou RLS).
  available_from?: string | null;
  // Fin de l'épreuve : après elle, le classement est figé (le dossier reste disponible pour s'entraîner).
  available_until?: string | null;
  // Durée maximale de l'épreuve en minutes (compte à rebours, envoi automatique à la fin du temps).
  time_limit_min?: number | null;
  // Pas d'ancrage pour les questions de ce dossier (TD de LCA).
  no_ancrage?: boolean;
  // Épreuve en plusieurs parties (DP 1, DP 2, questions isolées) : chaque partie a son énoncé, affiché
  // au-dessus de ses questions à la place de l'énoncé général (from = première étape de la partie).
  parts?: CasePart[] | null;
}

export interface CasePart { from: number; title: string; intro: string }

// Une ligne du classement d'une épreuve (fonction case_ranking). Classement anonyme : un étudiant ne reçoit
// que sa propre ligne (rang, participants), ou une ligne sans joueur (username null) s'il n'est pas classé ;
// l'admin et les rédacteurs reçoivent tout.
export interface CaseRank {
  username: string | null;
  display_name: string | null;
  promo: string | null;
  score: number | null;
  total: number;
  seconds: number | null; // null : temps non mesuré (épreuve finie avant l'enregistrement du temps)
  finished_at: string | null;
  rank?: number | null;
  participants?: number | null;
}

export interface InviteLink {
  code: string;
  label: string;
  promo_id: string | null;
  max_uses: number | null;
  uses: number;
  expires_at: string | null;
  active: boolean;
  created_at: string;
}

// Coffres (migration 20261124020000_chests.sql) : un par niveau atteint, un quand les 4 quêtes du jour sont réclamées.
export interface Chest {
  id: string;
  kind: "level" | "daily" | "gift";
  source: string;
  level: number | null;
  title?: string | null;
  rarity?: ChestRarity | null; // coffres du pass de combat (30/11)
  created_at: string;
}

/** Rareté des coffres du pass de combat, de la plus commune à la plus rare. */
export type ChestRarity = "bois" | "argent" | "or" | "legendaire";

export interface ChestReward {
  coins: number;
  jackpot?: boolean;
  gel?: boolean;
  gel_full?: boolean;
  skin?: { id: string; name: string; style: ShopItem["style"]; exclusive: boolean };
}
