// Faux Supabase en mémoire pour les tests navigateur (Playwright).
// Il imite le sous-ensemble de l'API REST, Auth, Storage et Functions utilisé par le site,
// y compris les droits : seuls les admins et rédacteurs modifient le contenu, seuls les admins gèrent
// les comptes, chacun ne voit que sa progression.
const { randomUUID } = require("node:crypto");

// Noms des outils (comme my_reports(), migration 20261216100000_tool_reports.sql).
const TOOL_NAMES = { ecg: "Atlas ECG", gram: "Gram + ou Gram −", radio: "Atlas de radiologie", histo: "Histologie du sein et de la prostate", histodig: "Histologie digestive", imagerie: "Pointe l'anomalie" };

function createBackend() {
  const db = { profiles: [], banks: [], tags: [], questions: [], question_tags: [], cards: [], attempts: [], course_sheets: [], case_files: [], ecg_cards: [], question_reports: [], tool_reports: [], feedback: [], survey_responses: [], vocab_words: [], sheet_reads: [], quest_claims: [], bonuses: [], streak_freezes: [], friendships: [], duels: [], flash_decks: [], flash_cards: [], flash_reviews: [], flash_logs: [], flash_follows: [], flash_suspended: [], question_proposals: [],
    // Extrait du catalogue de la migration 20261025050000_shop.sql.
    shop_items: [
      // Boutique de la saison 2 : effet et son de bonne réponse, cadre animé, skin programmé (caché avant sa date).
      { id: "effet-bulles-o2", kind: "effect", name: "Bulles d'O₂", description: "Des bulles d'oxygène à chaque bonne réponse.", price: 100, style: { a: "#0ea5e9", b: "#e0f2fe", fx: "o2" }, available: true, position: 40 },
      { id: "son-battement", kind: "sound", name: "Battement", description: "Un boum-boum à chaque bonne réponse.", price: 60, style: { a: "#e11d48", b: "#ffe4e6", sound: "beat" }, available: true, position: 51 },
      { id: "cadre-anime-respiration", kind: "frame", name: "Cadre Respiration", description: "Cadre animé qui respire.", price: 100, style: { a: "#0ea5e9", b: "#e0f2fe", anim: "breath", emblem: "mini_poumons" }, available: true, position: 36 },
      { id: "cadre-dr-plaquette", kind: "frame", name: "Dr Plaquette", description: "Team Hémato · pass Légendaire, palier 6.", price: 0, style: { a: "#7c3aed", b: "#e9d5ff", emblem: "plaquette", emblemPos: "avatar", pass: true, exclusive: true }, available: false, position: 31 },
      { id: "cadre-mme-spirometre", kind: "frame", name: "Mme Spiromètre", description: "Team Pneumo · pass Légendaire, palier 6.", price: 0, style: { a: "#db2777", b: "#a5f3fc", emblem: "mme_spirometre", emblemPos: "avatar", pass: true, exclusive: true }, available: false, position: 34 },
      { id: "cadre-soutien", kind: "frame", name: "Soutien", description: "Offert aux personnes qui soutiennent le site par un don.", price: 0, style: { a: "#0f766e", b: "#5eead4", emblem: "soutien", exclusive: true }, available: false, position: 0 },
      { id: "cadre-cerebelleux", kind: "frame", name: "Le Cérébelleux", description: "Exclusif : ne s'obtient que dans un coffre 🎁", price: 0, style: { a: "#059669", b: "#a7f3d0", emblem: "cerebelleux", emblemPos: "avatar", exclusive: true, chest: true }, available: false, position: 20 },
      { id: "cadre-pionnier", kind: "frame", name: "Pionnier", description: "Offert aux membres arrivés avant la saison 1.", price: 0, style: { a: "#ca8a04", b: "#fde68a", emblem: "pionnier", exclusive: true }, available: false, position: 0 },
      { id: "cadre-kylian", kind: "frame", name: "Kylian", description: "Avatar cartoon de l'attaquant en bleu, n° 10 dans le dos.", price: 120, style: { a: "#1e3a8a", b: "#fbbf24", emblem: "kylian", emblemPos: "avatar" }, available: true, position: 5 },
      { id: "cadre-president-ecg", kind: "frame", name: "Président de l'ECG", description: "Cadre rouge qui bat comme un cœur.", price: 80, style: { a: "#dc2626", b: "#fca5a5", pulse: true, emblem: "faluche", emblemPos: "top" }, available: true, position: 2 },
      { id: "titre-rat-bump", kind: "title", name: "Rat de la BUMP", description: "Habite à la bibliothèque.", price: 5, style: { a: "#92400e" }, available: true, position: 6 },
      { id: "titre-67ers", kind: "title", name: "67ers", description: "Fierté du Bas-Rhin.", price: 30, style: { a: "#b91c1c" }, available: true, position: 8 },
      { id: "theme-crous", kind: "theme", name: "Abonné du Crous", description: "Bientôt disponible.", price: 150, style: { a: "#0369a1", b: "#7dd3fc" }, available: false, position: 2 },
    ],
    purchases: [], equipment: [], memberships: [], hessFrom: "2099-01-01T00:00:00Z", invite_links: [], user_achievements: [], chests: [], passClaims: [], seasonTeams: [], season_ends: [], season_results: [],
    promos: [{ id: randomUUID(), name: "D1 2026-2027", created_at: new Date().toISOString() }],
    agenda_events: [], agenda_sessions: [],
    leaderboard_prizes: [{ rank: 1, label: "Un Collège (livre de médecine) au choix", image: "/lots/college-neurologie.jpg" }, { rank: 2, label: "Lot surprise" }, { rank: 3, label: "Lot surprise" }] };
  const users = new Map(); // email → { id, password }
  const files = new Map();
  let attemptId = 1;

  // Comme en vrai, un compte créé doit choisir son mot de passe à la première connexion.
  function addUser(username, password, role, display_name = null, must_change_password = true) {
    const id = randomUUID();
    users.set(`${username}@ancrage.local`, { id, password });
    db.profiles.push({ id, username, display_name, role, must_change_password, promo_id: null, leaderboard_visible: true,
      first_name: null, last_name: null, contact_email: null, invite_code: null, created_at: new Date().toISOString() });
    return id;
  }

  // Quêtes du jour, comme la fonction SQL daily_quests() : on prend ici toujours les deux premières
  // quêtes XP et les deux premières quêtes pièces, pour des tests reproductibles.
  const QUESTS = [
    { id: "echauffement", title: "Échauffement", description: "Réponds à 10 QCM", metric: "answers", target: 10, xp: 50, coins: 0 },
    { id: "rat-de-bibliotheque", title: "Rat de bibliothèque", description: "Ouvre 3 fiches de cours", metric: "reads", target: 3, xp: 40, coins: 0 },
    { id: "petit-boulot", title: "Petit boulot", description: "Réponds à 15 QCM", metric: "answers", target: 15, xp: 0, coins: 10 },
    { id: "lecture-du-jour", title: "Lecture du jour", description: "Ouvre une fiche de cours", metric: "reads", target: 1, xp: 0, coins: 5 },
  ];
  const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
  const parisDay = (iso) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
  const shiftDay = (day, n) => { const d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  function balance(uid) {
    const sum = (rows, k) => rows.filter((r) => r.user_id === uid).reduce((n, r) => n + r[k], 0);
    return sum(db.quest_claims, "coins") + sum(db.bonuses, "coins") - sum(db.purchases, "price") - sum(db.streak_freezes, "price");
  }
  const nameOf = (id) => { const p = db.profiles.find((x) => x.id === id); return p ? (p.display_name || p.username) : null; };
  const pair = (a, b) => (a < b ? [a, b] : [b, a]);
  const friendship = (a, b) => { const [x, y] = pair(a, b); return db.friendships.find((f) => f.user_a === x && f.user_b === y); };
  const promoOf = (id) => db.profiles.find((x) => x.id === id)?.promo_id ?? null;
  const fail = (m) => { throw new Error(m); };
  const DAY_MS = 86400000;
  const SOCIAL = {
    // Questionnaire d'avis (migration 20261126000000_surveys.sql) : une réponse par compte, sans récompense.
    submit_survey: (me, b) => {
      if (b.p_survey !== "partiels-2026-11" && b.p_survey !== "partiels-p2-2026-12") fail("Questionnaire inconnu");
      if (db.survey_responses.some((r) => r.user_id === me && r.survey === b.p_survey)) return 0;
      db.survey_responses.push({ id: randomUUID(), survey: b.p_survey, user_id: me, answers: b.p_answers, created_at: new Date().toISOString() });
      return 1;
    },
    search_players: (me, b) => db.profiles.filter((p) => p.id !== me && p.leaderboard_visible !== false && (b.p_query || "").trim().length >= 2
      && [p.username, p.display_name].some((n) => n && n.toLowerCase().includes(b.p_query.trim().toLowerCase())))
      .slice(0, 10).map((p) => { const f = friendship(me, p.id);
        return { id: p.id, name: nameOf(p.id), promo: null, status: f ? (f.accepted ? "ami" : f.requested_by === me ? "envoyée" : "reçue") : "aucun" }; }),
    request_friend: (me, b) => {
      if (b.p_user === me || !db.profiles.some((p) => p.id === b.p_user)) fail("Joueur introuvable");
      const f = friendship(me, b.p_user);
      if (!f) { const [x, y] = pair(me, b.p_user); db.friendships.push({ user_a: x, user_b: y, requested_by: me, accepted: false }); }
      else if (!f.accepted && f.requested_by !== me) f.accepted = true;
      return null;
    },
    remove_friend: (me, b) => { db.friendships = db.friendships.filter((f) => f !== friendship(me, b.p_user)); return null; },
    my_friends: (me) => db.friendships.filter((f) => [f.user_a, f.user_b].includes(me)).map((f) => {
      const o = f.user_a === me ? f.user_b : f.user_a;
      return { id: o, name: nameOf(o), promo: null, status: f.accepted ? "ami" : f.requested_by === me ? "envoyée" : "reçue" };
    }),
    create_duel: (me, b) => {
      if (b.p_opponent && !friendship(me, b.p_opponent)?.accepted) fail("Tu ne peux défier directement que tes amis (ou envoie un lien de défi)");
      const ue = b.p_ue ? db.tags.find((t) => t.id === b.p_ue) : null;
      const src = b.p_source ? db.tags.find((t) => t.id === b.p_source && t.category === "Source") || fail("Origine inconnue") : null;
      const has = (q, t) => db.question_tags.some((qt) => qt.question_id === q.id && qt.tag_id === t.id);
      const pool = db.questions.filter((q) => !q.case_id && (!ue || has(q, ue)) && (!src || has(q, src)));
      if (pool.length < 10) fail(src ? "Pas assez de QCM de cette origine pour un duel (10 au moins)" : "Pas assez de QCM pour un duel dans cette UE");
      const srcLabel = src ? ({ "Faculté": "Annales des profs", Claude: "QCM IA", "SEPI présentiel": "SEPI présentiels" })[src.name] ?? src.name : null;
      const d = { id: "duel-" + (db.duels.length + 1), code: "code" + (db.duels.length + 1), challenger: me, opponent: b.p_opponent || null,
        ue_name: src ? `${ue?.name ?? "Toutes matières"} · ${srcLabel}` : ue?.name ?? null, question_ids: pool.slice(0, 10).map((q) => q.id), challenger_score: null, challenger_seconds: null,
        opponent_score: null, opponent_seconds: null, winner: null, created_at: new Date().toISOString(), finished_at: null,
        challenger_ready_at: null, opponent_ready_at: null, start_at: null, challenger_progress: 0, opponent_progress: 0 };
      db.duels.push(d);
      return d;
    },
    join_duel: (me, b) => {
      const d = db.duels.find((x) => x.code === b.p_code) || fail("Ce défi n'existe pas");
      if (!d.opponent && d.challenger !== me) {
        d.opponent = me;
        const f = friendship(me, d.challenger);
        if (f) f.accepted = true; else { const [x, y] = pair(me, d.challenger); db.friendships.push({ user_a: x, user_b: y, requested_by: d.challenger, accepted: true }); }
      }
      if (![d.challenger, d.opponent || d.challenger].includes(me)) fail("Ce défi a déjà été relevé par quelqu'un d'autre");
      return d;
    },
    submit_duel: (me, b) => {
      const d = db.duels.find((x) => x.id === b.p_duel && [x.challenger, x.opponent].includes(me)) || fail("Duel introuvable");
      const side = d.challenger === me ? "challenger" : "opponent";
      if (d[side + "_score"] !== null) fail("Tu as déjà joué ce duel");
      d[side + "_score"] = Math.min(Math.max(b.p_score, 0), d.question_ids.length); d[side + "_seconds"] = b.p_seconds;
      if (d.challenger_score !== null && d.opponent_score !== null) {
        d.finished_at = new Date().toISOString();
        d.winner = d.challenger_score > d.opponent_score ? d.challenger : d.opponent_score > d.challenger_score ? d.opponent
          : d.challenger_seconds < d.opponent_seconds ? d.challenger : d.opponent_seconds < d.challenger_seconds ? d.opponent : null;
      }
      return d;
    },
    my_duels: (me) => db.duels.filter((d) => [d.challenger, d.opponent].includes(me)).reverse().map((d) => {
      const mineC = d.challenger === me, my = mineC ? d.challenger_score : d.opponent_score;
      return { id: d.id, code: d.code, ue_name: d.ue_name, question_ids: d.question_ids, i_am_challenger: mineC,
        other_id: mineC ? d.opponent : d.challenger, other_name: nameOf(mineC ? d.opponent : d.challenger),
        my_score: my, my_seconds: mineC ? d.challenger_seconds : d.opponent_seconds,
        other_score: my === null ? null : mineC ? d.opponent_score : d.challenger_score,
        other_seconds: my === null ? null : mineC ? d.opponent_seconds : d.challenger_seconds,
        won: d.finished_at ? d.winner === me : null, tie: !!d.finished_at && !d.winner, finished: !!d.finished_at,
        expired: !d.finished_at && Date.now() - Date.parse(d.created_at) > 7 * DAY_MS, created_at: d.created_at };
    }),
    duel_feed: (me) => db.duels.filter((d) => d.finished_at && [promoOf(d.challenger), promoOf(d.opponent)].includes(promoOf(me))).reverse().map((d) => {
      const w = d.winner || d.challenger, l = w === d.challenger ? d.opponent : d.challenger;
      return { winner_name: nameOf(w), loser_name: nameOf(l), tie: !d.winner, ue_name: d.ue_name,
        winner_score: w === d.challenger ? d.challenger_score : d.opponent_score, loser_score: w === d.challenger ? d.opponent_score : d.challenger_score, finished_at: d.finished_at };
    }),
    // Salle d'attente des duels en direct : mêmes règles que la migration 20261110000000_duel_lobby.sql.
    duel_ready: (me, b) => {
      const d = db.duels.find((x) => x.id === b.p_duel && [x.challenger, x.opponent || x.challenger].includes(me)) || fail("Duel introuvable");
      const mineC = d.challenger === me, now = Date.now();
      d[mineC ? "challenger_ready_at" : "opponent_ready_at"] = b.p_ready === false ? null : new Date(now).toISOString();
      const otherAt = d[mineC ? "opponent_ready_at" : "challenger_ready_at"];
      const otherReady = !!d.opponent && !!otherAt && Date.parse(otherAt) > now - 15000;
      const otherPlayed = (mineC ? d.opponent_score : d.challenger_score) !== null;
      const myPlayed = (mineC ? d.challenger_score : d.opponent_score) !== null;
      if (b.p_ready !== false && otherReady && !otherPlayed && !myPlayed && !d.finished_at && (!d.start_at || Date.parse(d.start_at) < now - 60000)) {
        d.start_at = new Date(now + 5000).toISOString();
      }
      return { now: new Date(now).toISOString(), start_at: d.start_at && Date.parse(d.start_at) > now - 60000 ? d.start_at : null,
        other_ready: otherReady, other_played: otherPlayed, other_name: nameOf(mineC ? d.opponent : d.challenger) };
    },
    duel_waiting: (me) => db.duels.filter((d) => [d.challenger, d.opponent].includes(me) && d.opponent && !d.finished_at
      && (d.challenger === me ? d.challenger_score : d.opponent_score) === null
      && (() => { const at = d.challenger === me ? d.opponent_ready_at : d.challenger_ready_at; return at && Date.parse(at) > Date.now() - 15000; })())
      .map((d) => ({ code: d.code, other_name: nameOf(d.challenger === me ? d.opponent : d.challenger), ue_name: d.ue_name })),
    duel_live: (me, b) => {
      const d = db.duels.find((x) => x.id === b.p_duel && [x.challenger, x.opponent || x.challenger].includes(me)) || fail("Duel introuvable");
      const mineC = d.challenger === me;
      d[mineC ? "challenger_progress" : "opponent_progress"] = Math.min(Math.max(b.p_progress || 0, 0), d.question_ids.length);
      return { other_progress: d[mineC ? "opponent_progress" : "challenger_progress"] || 0,
        other_finished: (mineC ? d.opponent_score : d.challenger_score) !== null, total: d.question_ids.length };
    },
    // Pass de combat : même règle que my_pass() / claim_pass() (migration 20261130000000_battle_pass.sql). La saison commence
    // à db.passStart (la veille par défaut) ; l'XP = réponses depuis le début (sans le dédoublonnage par jour) + db.passBonusXp.
    // Saison 2 réservée aux D1 (migration 20261201000000_pass_d1_only.sql) : les P2 n'ont pas de pass.
    my_pass: (me) => (passAllowed(me) ? passOf(me) : null),
    choose_team: (me, b) => {
      if (!["hemato", "pneumo"].includes(b.p_team)) fail("Équipe inconnue");
      if (!passAllowed(me)) fail("Cette saison n'est pas ouverte à ta promo");
      if (Date.now() < Date.parse(passOf(me).starts_at)) fail("La saison n'a pas encore commencé");
      if (!db.seasonTeams.some((t) => t.user_id === me)) db.seasonTeams.push({ user_id: me, team: b.p_team });
      return db.seasonTeams.find((t) => t.user_id === me).team;
    },
    // Score des équipes (01/12, team_scores()) : XP des réponses depuis le début de la saison, comme le pass.
    team_scores: (me) => {
      if (!passAllowed(me) || !db.passStart) return null;
      const score = (team) => {
        const ids = db.seasonTeams.filter((t) => t.team === team).map((t) => t.user_id);
        const xp = db.attempts.filter((a) => ids.includes(a.user_id) && a.created_at >= db.passStart).reduce((n, a) => n + 10 + Math.round(10 * Number(a.score)), 0);
        return { xp, players: ids.length };
      };
      return { season: "saison-2", hemato: score("hemato"), pneumo: score("pneumo") };
    },
    team_counts: () => ({ hemato: db.seasonTeams.filter((t) => t.team === "hemato").length, pneumo: db.seasonTeams.filter((t) => t.team === "pneumo").length }),
    claim_pass: (me, b) => {
      if (!passAllowed(me)) fail("Ce pass de combat n'est pas ouvert à ta promo");
      const pass = passOf(me), track = b.p_track || "free";
      const t = pass.tiers.find((x) => x.tier === b.p_tier && x.track === track) || fail("Palier introuvable");
      if (track === "legend" && !pass.legend) fail("La voie Légendaire est réservée aux adhérents");
      if (pass.xp < t.xp) fail("Palier pas encore atteint");
      let item = t.reward.item;
      if (t.reward.team) { if (!pass.team) fail("Choisis ton équipe pour recevoir ce skin"); item = t.reward.team[pass.team]; }
      if (db.passClaims.some((c) => c.user_id === me && c.tier === t.tier && c.track === track)) return { ...t.reward, already: true };
      db.passClaims.push({ user_id: me, season: pass.id, tier: t.tier, track });
      const src = `pass-${pass.id}-${track}-${t.tier}`, at = new Date().toISOString();
      if (t.reward.type === "coins") db.bonuses.push({ user_id: me, id: src, label: `Pass de combat · palier ${t.tier}`, coins: t.reward.amount, created_at: at });
      else if (t.reward.type === "chest") db.chests.push({ id: randomUUID(), user_id: me, kind: "gift", source: src, rarity: t.reward.rarity ?? null,
        title: `${{ bois: "Coffre en bois", argent: "Coffre en argent", or: "Coffre en or", legendaire: "Coffre légendaire" }[t.reward.rarity] ?? "Coffre du pass"} · palier ${t.tier}`, level: null, created_at: at, opened_at: null, reward: null });
      else if (t.reward.type === "freeze") db.streak_freezes.push({ id: db.streak_freezes.length + 1, user_id: me, price: 0, bought_at: at, used_on: null });
      else db.purchases.push({ user_id: me, item_id: item, price: 0, created_at: at });
      return { ...t.reward, item };
    },
    // Passage de niveau : un coffre par niveau, même règle que claim_level_rewards() (migration 20261124020000_chests.sql).
    claim_level_rewards: (me) => {
      const xp = db.attempts.filter((a) => a.user_id === me).reduce((n, a) => n + 10 + Math.round(10 * a.score), 0)
        + db.quest_claims.filter((c) => c.user_id === me).reduce((n, c) => n + (c.xp || 0), 0)
        + db.flash_logs.filter((f) => f.user_id === me).reduce((n, f) => n + f.xp, 0)
        + db.duels.filter((d) => d.finished_at && [d.challenger, d.opponent].includes(me)).reduce((n, d) => n + (d.winner === me ? 30 : d.winner ? 5 : 10), 0);
      let lvl = 0, rest = xp;
      while (rest >= 100 * Math.max(1, lvl)) { rest -= 100 * Math.max(1, lvl); lvl++; }
      db.level_rewards = db.level_rewards || {};
      const last = db.level_rewards[me] ?? 0;
      let made = 0;
      for (let n = Math.max(1, last + 1); n <= lvl; n++) {
        if (!db.chests.some((c) => c.user_id === me && c.source === `niveau-${n}`)) {
          db.chests.push({ id: randomUUID(), user_id: me, kind: "level", source: `niveau-${n}`, level: n, created_at: new Date().toISOString(), opened_at: null, reward: null });
          made++;
        }
      }
      db.level_rewards[me] = Math.max(last, lvl);
      return made;
    },
    // Coffre du jour : quand les 4 quêtes du jour sont réclamées.
    claim_daily_chest: (me) => {
      const qs = dailyQuests(me);
      if (!qs.length || qs.some((q) => !q.claimed)) return 0;
      if (db.chests.some((c) => c.user_id === me && c.source === `quetes-${today()}`)) return 0;
      db.chests.push({ id: randomUUID(), user_id: me, kind: "daily", source: `quetes-${today()}`, level: null, created_at: new Date().toISOString(), opened_at: null, reward: null });
      return 1;
    },
    sync_chests: (me) => {
      SOCIAL.claim_level_rewards(me);
      SOCIAL.claim_daily_chest(me);
      // Coffre de bonne chance des P2 Med pour les partiels du 17/12 (comme la migration 20261216000000).
      const promo = db.promos.find((x) => x.id === db.profiles.find((p) => p.id === me)?.promo_id);
      if (promo?.level === "P2" && Date.now() < Date.parse("2026-12-18T00:00:00+01:00")
        && !db.chests.some((c) => c.user_id === me && c.source === "cadeau-partiels-p2-2026-12")) {
        db.chests.push({ id: randomUUID(), user_id: me, kind: "gift", source: "cadeau-partiels-p2-2026-12", title: "Coffre de bonne chance pour les partiels", level: null, rarity: null, created_at: new Date().toISOString(), opened_at: null, reward: null });
      }
      return db.chests.filter((c) => c.user_id === me && !c.opened_at);
    },
    // Ouverture : contenu fixe pour des tests reproductibles (pièces du niveau, ou 10 pour le coffre du jour) ;
    // un test peut imposer un skin ou un gel avec db.chestRig = { skin: "<id>" } ou { gel: true }.
    open_chest: (me, b) => {
      const c = db.chests.find((x) => x.id === b.p_chest && x.user_id === me) || fail("Coffre introuvable");
      if (c.opened_at) return c.reward;
      const coins = c.rarity ? { bois: 15, argent: 35, or: 80, legendaire: 200 }[c.rarity]
        : c.kind === "level" ? Math.min(10, 5 + Math.floor((c.level - 1) / 2)) : c.kind === "gift" ? 20 : 10;
      const reward = { coins, jackpot: false };
      const rig = db.chestRig; db.chestRig = null;
      if (rig?.skin) {
        const item = db.shop_items.find((i) => i.id === rig.skin);
        db.purchases.push({ user_id: me, item_id: item.id, price: 0, created_at: new Date().toISOString() });
        reward.skin = { id: item.id, name: item.name, style: item.style, exclusive: !!item.style.chest };
      } else if (rig?.gel) {
        db.streak_freezes.push({ id: db.streak_freezes.length + 1, user_id: me, price: 0, bought_at: new Date().toISOString(), used_on: null });
        reward.gel = true;
      }
      db.bonuses.push({ user_id: me, id: `coffre-${c.id}`, label: c.kind === "level" ? `Coffre du niveau ${c.level}` : c.kind === "gift" ? (c.title || "Coffre cadeau") : "Coffre du jour", coins, created_at: new Date().toISOString() });
      c.opened_at = new Date().toISOString(); c.reward = reward;
      return reward;
    },
    // Flashcards : mêmes règles que la migration 20261119010000_flashcards.sql.
    my_flash_xp: (me) => db.flash_logs.filter((f) => f.user_id === me).reduce((n, f) => n + f.xp, 0),
    flash_deck_stats: (me) => {
      const tomorrow = new Date(shiftDay(today(), 1) + "T00:00:00+01:00").getTime();
      return db.flash_decks.filter((d) => d.owner === null || d.owner === me || d.shared).map((d) => {
        const cards = db.flash_cards.filter((c) => c.deck_id === d.id && !db.flash_suspended.some((s) => s.user_id === me && s.card_id === c.id));
        const revs = cards.map((c) => db.flash_reviews.find((r) => r.user_id === me && r.card_id === c.id)).filter(Boolean);
        return { deck_id: d.id, cards: cards.length, seen: revs.length, due: revs.filter((r) => Date.parse(r.due) < tomorrow).length };
      });
    },
    flash_subdeck_stats: (me) => {
      const tomorrow = new Date(shiftDay(today(), 1) + "T00:00:00+01:00").getTime();
      const out = new Map();
      for (const c of db.flash_cards) {
        if (!c.subdeck || !db.flash_decks.some((d) => d.id === c.deck_id && (d.owner === null || d.owner === me || d.shared))) continue;
        if (db.flash_suspended.some((s) => s.user_id === me && s.card_id === c.id)) continue;
        const k = c.deck_id + "\u0000" + c.subdeck;
        const row = out.get(k) || { deck_id: c.deck_id, subdeck: c.subdeck, cards: 0, seen: 0, due: 0 };
        const r = db.flash_reviews.find((x) => x.user_id === me && x.card_id === c.id);
        row.cards++; if (r) { row.seen++; if (Date.parse(r.due) < tomorrow) row.due++; }
        out.set(k, row);
      }
      return [...out.values()];
    },
    flash_session: (me, b) => {
      const d = db.flash_decks.find((x) => x.id === b.p_deck && (x.owner === null || x.owner === me || x.shared));
      if (!d) return [];
      return db.flash_cards.filter((c) => c.deck_id === d.id).sort((x, y) => x.position - y.position).map((c) => {
        const r = db.flash_reviews.find((x) => x.user_id === me && x.card_id === c.id) || {};
        return { id: c.id, pos: c.position, front: c.front, back: c.back, stability: r.stability ?? null, difficulty: r.difficulty ?? null,
          due: r.due ?? null, last_review: r.last_review ?? null, ivl: r.interval ?? null, reps: r.reps ?? null, lapses: r.lapses ?? null,
          suspended: db.flash_suspended.some((s) => s.user_id === me && s.card_id === c.id), subdeck: c.subdeck ?? null };
      });
    },
    // Contributions des étudiants : mêmes règles que la migration 20261215100000_contributions.sql.
    submit_proposal: (me, b) => {
      const p = db.profiles.find((x) => x.id === me);
      const ue = db.tags.find((t) => t.id === b.p_ue && t.category === "UE");
      if (!ue) fail("Matière inconnue");
      const lv = db.promos?.find((x) => x.id === p.promo_id)?.level || "D1";
      const ueLv = String(ue.level || "").split(",");
      if (p.role !== "admin" && !ueLv.includes(lv) && !(p.extra_levels || []).some((l) => ueLv.includes(l))) fail("Tu ne peux proposer une question que dans une matière de ton année");
      const stem = (b.p_stem || "").trim();
      if (stem.length < 10) fail("Énoncé trop court");
      const opts = (b.p_options || []).filter((o) => (o.text || "").trim());
      if (opts.length < 2 || opts.length > 6) fail("Il faut de 2 à 6 propositions");
      const good = opts.filter((o) => o.correct).length;
      if (good < 1) fail("Coche au moins une proposition juste");
      if (b.p_type === "single" && good !== 1) fail("Une question à réponse unique a exactement une proposition juste");
      if (db.question_proposals.filter((x) => x.user_id === me && x.status === "pending").length >= 10) fail("Tu as déjà 10 propositions en attente de relecture");
      const row = { id: randomUUID(), user_id: me, ue_tag_id: ue.id, sepi_tag_id: b.p_sepi || null, type: b.p_type, stem,
        options: opts.map((o, i) => ({ key: "ABCDEF"[i], text: o.text.trim(), correct: !!o.correct, explanation: o.explanation || null })),
        explanation: b.p_explanation || null, anonymous: !!b.p_anonymous, status: "pending", review_note: null, question_id: null,
        reviewed_by: null, reviewed_at: null, created_at: new Date().toISOString() };
      db.question_proposals.push(row);
      return row.id;
    },
    my_proposals: (me) => db.question_proposals.filter((x) => x.user_id === me).sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((x) => ({ ...x, ue: db.tags.find((t) => t.id === x.ue_tag_id)?.name ?? "", sepi: db.tags.find((t) => t.id === x.sepi_tag_id)?.name ?? null })),
    list_proposals: (me, b) => {
      const p = db.profiles.find((x) => x.id === me);
      if (!["admin", "editor"].includes(p.role)) return [];
      const lv = db.promos?.find((x) => x.id === p.promo_id)?.level;
      return db.question_proposals.filter((x) => x.status === b.p_status).filter((x) => {
        if (p.role === "admin") return true;
        const ue = db.tags.find((t) => t.id === x.ue_tag_id);
        return !!lv && String(ue?.level || "").split(",").every((l) => l === lv);
      }).map((x) => {
        const a = db.profiles.find((y) => y.id === x.user_id);
        return { ...x, ue: db.tags.find((t) => t.id === x.ue_tag_id)?.name ?? "", sepi: db.tags.find((t) => t.id === x.sepi_tag_id)?.name ?? null,
          author: nameOf(x.user_id), author_level: db.promos?.find((y) => y.id === a?.promo_id)?.level ?? null };
      });
    },
    review_proposal: (me, b) => {
      const p = db.profiles.find((x) => x.id === me);
      const x = db.question_proposals.find((y) => y.id === b.p_id);
      if (!x || !["admin", "editor"].includes(p.role)) fail("Proposition introuvable");
      if (x.status !== "pending") fail("Proposition déjà relue");
      x.reviewed_by = me; x.reviewed_at = new Date().toISOString(); x.review_note = b.p_note || null;
      if (!b.p_accept) {
        if (!(b.p_note || "").trim()) fail("Explique pourquoi la proposition est refusée");
        x.status = "rejected"; return null;
      }
      const opts = (b.p_options || x.options).map((o, i) => ({ key: "ABCDEF"[i], text: o.text, correct: !!o.correct, explanation: o.explanation || null }));
      const ue = db.tags.find((t) => t.id === x.ue_tag_id);
      const q = { id: randomUUID(), bank_id: null, type: b.p_type || x.type, stem: b.p_stem || x.stem, options: opts, accepted_answers: [],
        explanation: b.p_explanation ?? x.explanation, image_url: null, source: `Proposition d'étudiant · ${ue.name}`, position: 0,
        case_id: null, case_step: null, created_by: me, proposed_by: x.anonymous ? null : x.user_id,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      db.questions.push(q);
      let src = db.tags.find((t) => t.name === "Proposé par les étudiants" && t.category === "Source");
      if (!src) { src = { id: randomUUID(), name: "Proposé par les étudiants", category: "Source", color: "#0f766e" }; db.tags.push(src); }
      const sepi = b.p_sepi !== undefined && b.p_sepi !== null ? b.p_sepi : x.sepi_tag_id;
      for (const t of [ue.id, sepi, src.id]) if (t) db.question_tags.push({ question_id: q.id, tag_id: t });
      x.status = "accepted"; x.question_id = q.id;
      return q.id;
    },
    question_credit: (me, b) => {
      const q = db.questions.find((x) => x.id === b.p_question);
      if (!q?.proposed_by) return null;
      const a = db.profiles.find((y) => y.id === q.proposed_by);
      return a ? { id: a.id, name: nameOf(a.id), level: db.promos?.find((y) => y.id === a.promo_id)?.level ?? null } : null;
    },
    community_decks: (me) => db.flash_decks.filter((d) => d.shared && d.owner).map((d) => {
      const a = db.profiles.find((y) => y.id === d.owner);
      return { id: d.id, title: d.title, description: d.description ?? null, ue_tag_id: d.ue_tag_id ?? null, author: nameOf(d.owner), author_id: d.owner,
        author_level: db.promos?.find((y) => y.id === a?.promo_id)?.level ?? null, cards: db.flash_cards.filter((c) => c.deck_id === d.id).length,
        followers: db.flash_follows.filter((f) => f.deck_id === d.id).length, shared_at: d.shared_at ?? null };
    }),
    set_deck_shared: (me, b) => {
      const p = db.profiles.find((x) => x.id === me);
      const d = db.flash_decks.find((x) => x.id === b.p_deck);
      if (!d || !d.owner) fail("Paquet introuvable");
      const editor = ["admin", "editor"].includes(p.role);
      if (d.owner !== me && !(editor && !b.p_shared)) fail("Ce paquet n'est pas à toi");
      if (b.p_shared) {
        if (db.flash_cards.filter((c) => c.deck_id === d.id).length < 10) fail("Il faut au moins 10 cartes pour partager un paquet");
        if (!b.p_ue) fail("Choisis la matière du paquet");
        d.ue_tag_id = b.p_ue; d.shared = true; d.shared_at = new Date().toISOString();
      } else {
        d.shared = false; d.shared_at = null;
        db.flash_follows = db.flash_follows.filter((f) => f.deck_id !== d.id);
      }
      return null;
    },
    team_page: () => {
      const info = (a) => ({ id: a.id, name: nameOf(a.id), promo: db.promos?.find((y) => y.id === a.promo_id)?.name ?? null,
        level: db.promos?.find((y) => y.id === a.promo_id)?.level ?? null });
      const people = db.profiles.filter((a) => a.role !== "admin");
      const reviewers = people.filter((a) => a.role === "editor").map(info);
      const contributors = people.map((a) => ({ ...info(a), questions: db.questions.filter((q) => q.proposed_by === a.id).length }))
        .filter((a) => a.questions > 0).sort((x, y) => y.questions - x.questions).slice(0, 30);
      const sharers = people.map((a) => {
        const decks = db.flash_decks.filter((d) => d.shared && d.owner === a.id);
        return { ...info(a), decks: decks.length, followers: db.flash_follows.filter((f) => decks.some((d) => d.id === f.deck_id)).length };
      }).filter((a) => a.decks > 0).sort((x, y) => y.followers - x.followers).slice(0, 30);
      return { reviewers, contributors, sharers };
    },
    my_reports: (me) => db.question_reports.filter((r) => r.user_id === me).sort((a, b) => b.created_at.localeCompare(a.created_at)).map((r) => {
      const q = db.questions.find((x) => x.id === r.question_id);
      const ue = db.question_tags.filter((qt) => qt.question_id === r.question_id).map((qt) => db.tags.find((t) => t.id === qt.tag_id)).find((t) => t?.category === "UE");
      return { id: r.id, question_id: r.question_id, reason: r.reason, comment: r.comment ?? null, status: r.status, created_at: r.created_at,
        resolved_at: r.resolved_at ?? null, stem: (q?.stem || "").replace(/\s+/g, " ").slice(0, 160), ue: ue?.name ?? null,
        coins: db.bonuses.find((b) => b.user_id === me && b.id === `signalement-${r.id}`)?.coins ?? null };
    }).concat(db.tool_reports.filter((r) => r.user_id === me).map((r) => ({
      // Signalements d'outils (migration 20261216100000_tool_reports.sql) : question_id null, stem = « <outil> · <élément> ».
      id: r.id, question_id: null, reason: r.reason, comment: r.comment ?? null, status: r.status, created_at: r.created_at,
      resolved_at: r.resolved_at ?? null, stem: `${TOOL_NAMES[r.tool] ?? r.tool} · ${r.item_label}`.slice(0, 160), ue: r.ue ?? null,
      coins: db.bonuses.find((b) => b.user_id === me && b.id === `signalement-${r.id}`)?.coins ?? null,
    }))).sort((a, b) => b.created_at.localeCompare(a.created_at)),
    my_duel_xp: (me) => db.duels.filter((d) => d.finished_at && [d.challenger, d.opponent].includes(me)).reduce((n, d) => n + (d.winner === me ? 30 : d.winner ? 5 : 10), 0),
  };
  function streakStatus(uid) {
    const t = today();
    const active = new Set([...db.attempts, ...db.flash_logs].filter((a) => a.user_id === uid).map((a) => parisDay(a.created_at)));
    const mine = db.streak_freezes.filter((f) => f.user_id === uid);
    const frozenOn = (d) => mine.some((f) => f.used_on === d);
    let d = active.has(t) ? t : shiftDay(t, -1), n = 0;
    for (let guard = 0; guard < 800; guard++) {
      if (active.has(d)) { n++; d = shiftDay(d, -1); continue; }
      if (frozenOn(d)) { d = shiftDay(d, -1); continue; }
      if (![...active].some((a) => a < d)) break;
      let len = 0, g = d;
      while (!active.has(g) && !frozenOn(g)) { len++; g = shiftDay(g, -1); }
      const first = shiftDay(d, 1 - len);
      const usable = mine.filter((f) => !f.used_on && parisDay(f.bought_at) <= first).sort((a, b) => a.bought_at.localeCompare(b.bought_at));
      if (usable.length < len) break;
      for (let i = 0; i < len; i++) usable[i].used_on = shiftDay(d, -i);
      d = shiftDay(d, -len);
    }
    const frozen = new Set(mine.filter((f) => f.used_on).map((f) => f.used_on));
    let best = 0, run = 0, prev = null;
    for (const x of [...new Set([...active, ...frozen])].sort()) {
      run = (prev && x === shiftDay(prev, 1) ? run : 0) + (active.has(x) ? 1 : 0);
      best = Math.max(best, run); prev = x;
    }
    const days = [6, 5, 4, 3, 2, 1, 0].map((i) => {
      const day = shiftDay(t, -i);
      return { day, state: active.has(day) ? "done" : frozen.has(day) ? "frozen" : day === t ? "today" : "missed" };
    });
    return { streak: n, today_done: active.has(t), best: Math.max(best, n), freezes: mine.filter((f) => !f.used_on).length, price: 40, days };
  }
  function passAllowed(uid) {
    const me = db.profiles.find((x) => x.id === uid) || {};
    const level = db.promos?.find((x) => x.id === me.promo_id)?.level || "D1";
    return ["admin", "editor"].includes(me.role) || level === "D1";
  }
  function exemptOf(uid) {
    const me = db.profiles.find((x) => x.id === uid) || {};
    const level = db.promos?.find((x) => x.id === me.promo_id)?.level;
    const m = db.memberships.find((x) => x.user_id === uid);
    return ["admin", "editor"].includes(me.role) ? "staff"
      : db.purchases.some((x) => x.user_id === uid && x.item_id === "cadre-soutien") ? "soutien"
      : level === "P2" ? "p2" : level === "K3" ? "k3" : level && level !== "D1" ? "beta"
      : m && Date.parse(m.until) > Date.now() ? "adherent" : null;
  }
  // Pass de combat v2 : même règle que la migration 20261130010000_battle_pass_v2.sql (50 paliers, voies gratuite et Légendaire).
  // Coffres de rareté croissante et skins de saison selon l'équipe (migration 20261130120000_skin_slot_pass_skins.sql).
  const PASS_CHESTS = { free: { 10: "bois", 20: "argent", 30: "or", 40: "legendaire" }, legend: { 5: "bois", 15: "argent", 25: "argent", 35: "or", 45: "legendaire" } };
  const PASS_SKINS = {
    free: { 12: { hemato: "cadre-globule-rouge", pneumo: "cadre-pneumologue-fou" }, 22: { hemato: "cadre-lymphocyte-t", pneumo: "cadre-macrophage" } },
    legend: { 6: { hemato: "cadre-dr-plaquette", pneumo: "cadre-mme-spirometre" }, 30: { hemato: "cadre-erythro-heros", pneumo: "cadre-alveo-heros" }, 38: { hemato: "cadre-hematologue-tenebres", pneumo: "cadre-plongeur-abysses" } },
  };
  function passReward(k, track) {
    if (PASS_CHESTS[track][k]) return { type: "chest", rarity: PASS_CHESTS[track][k] };
    if (PASS_SKINS[track][k]) return { type: "skin", team: PASS_SKINS[track][k] };
    if (track === "free") return k === 50 ? { type: "title", item: "titre-legende-s2" } : k === 25 ? { type: "title", item: "titre-survivant-s2" }
      : k % 10 === 0 ? { type: "chest" } : [15, 35].includes(k) ? { type: "freeze" } : { type: "coins", amount: 8 + 2 * Math.floor(k / 5) };
    return k === 50 ? { type: "skin", team: { hemato: "cadre-hemoglobine", pneumo: "cadre-souffle" } }
      : k === 20 ? { type: "title", item: "titre-chasseur-boss" } : k === 10 ? { type: "emote", item: "emote-inspire" } : k === 40 ? { type: "emote", item: "emote-saigne" }
      : k % 5 === 0 ? { type: "chest" } : [8, 28, 48].includes(k) ? { type: "freeze" } : { type: "coins", amount: 15 + 3 * Math.floor(k / 5) };
  }
  function passOf(me) {
    const start = db.passStart || "2099-01-01T00:00:00Z"; // saison pas commencée sauf si un test la lance
    const xp = db.attempts.filter((a) => a.user_id === me && a.created_at >= start).reduce((n, a) => n + 10 + Math.round(10 * Number(a.score)), 0) + (db.passBonusXp || 0);
    const tiers = [];
    for (let k = 1; k <= 50; k++) for (const track of ["free", "legend"]) {
      tiers.push({ tier: k, track, xp: Math.round(50000 * Math.pow(k / 50, 1.35) / 50) * 50, reward: passReward(k, track),
        claimed: db.passClaims.some((c) => c.user_id === me && c.tier === k && c.track === track) });
    }
    const team = db.seasonTeams.find((t) => t.user_id === me)?.team || null;
    return { id: "saison-2", title: "Pass de combat · Saison 2 (pneumo-hémato)", starts_at: start, ends_at: "2027-03-01T00:00:00+01:00", claim_until: "2027-03-08T00:00:00+01:00",
      xp, team, legend: exemptOf(me) !== null, tiers };
  }
  function dailyQuests(userId) {
    const isToday = (r) => r.user_id === userId && new Date(r.created_at).toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }) === today();
    const attempts = db.attempts.filter(isToday);
    const counts = {
      answers: attempts.length,
      perfect: attempts.filter((a) => Number(a.score) === 1).length,
      ancrage: attempts.filter((a) => a.mode === "ancrage").length,
      colle: attempts.filter((a) => a.mode === "colle").length,
      reads: db.sheet_reads.filter(isToday).length,
    };
    return QUESTS.map((q) => ({
      ...q,
      progress: Math.min(q.target, counts[q.metric]),
      claimed: db.quest_claims.some((c) => c.user_id === userId && c.day === today() && c.quest_id === q.id),
    }));
  }

  const view = () => db.questions.map((q) => ({
    ...q, tag_ids: db.question_tags.filter((qt) => qt.question_id === q.id).map((qt) => qt.tag_id),
  }));

  function parseValue(v) {
    if (v === "null") return null;
    if (v === "true") return true;
    if (v === "false") return false;
    return v.replace(/^"(.*)"$/, "$1");
  }

  function matcher(key, raw) {
    const dot = raw.indexOf(".");
    const op = raw.slice(0, dot);
    const val = raw.slice(dot + 1);
    if (op === "eq") return (r) => String(r[key]) === String(parseValue(val));
    if (op === "lt") return (r) => r[key] < parseValue(val);
    if (op === "in") {
      const list = val.replace(/^\(|\)$/g, "").split(",").map(parseValue);
      return (r) => list.includes(r[key]);
    }
    if (op === "ov") {
      const list = val.replace(/^\{|\}$/g, "").split(",").map(parseValue);
      return (r) => (r[key] || []).some((x) => list.includes(x));
    }
    if (op === "ilike") {
      const needle = val.replace(/^\*|\*$/g, "").replace(/%/g, "").toLowerCase();
      return (r) => String(r[key] ?? "").toLowerCase().includes(needle);
    }
    throw new Error(`Opérateur non géré : ${op}`);
  }

  function handleRest(method, table, params, headers, body, user) {
    const profile = user && db.profiles.find((p) => p.id === user.id);
    const canEdit = profile?.role === "admin" || profile?.role === "editor";
    const scoped = ["cards", "attempts", "vocab_words", "sheet_reads", "quest_claims", "bonuses", "purchases", "equipment", "streak_freezes", "user_achievements", "agenda_sessions"].includes(table);
    if (["friendships", "duels"].includes(table)) return [403, { message: `permission denied for table ${table}` }];
    if (table === "invite_links" && profile?.role !== "admin") return [method === "GET" ? 200 : 403, method === "GET" ? [] : { message: "permission denied" }];
    if (table === "invite_links" && method === "POST" && db.invite_links.some((x) => x.code === body?.code)) {
      return [409, { message: 'duplicate key value violates unique constraint "invite_links_pkey"' }];
    }
    if (["promos", "leaderboard_prizes"].includes(table) && method !== "GET" && profile?.role !== "admin") {
      return [403, { message: `new row violates row-level security policy for table "${table}"` }];
    }
    // Agenda (17/12) : planning de la fac écrit par l'admin, lu par sa promo (l'équipe lit tout).
    if (table === "agenda_events" && method !== "GET" && profile?.role !== "admin") {
      return [403, { message: 'new row violates row-level security policy for table "agenda_events"' }];
    }
    if (table === "promos" && method === "POST" && db.promos.some((x) => x.name === body?.name)) {
      return [409, { message: 'duplicate key value violates unique constraint "promos_name_key"' }];
    }
    if (["quest_claims", "bonuses", "purchases", "equipment", "shop_items", "streak_freezes"].includes(table) && method !== "GET") {
      return [403, { message: `permission denied for table ${table}` }];
    }
    const content = ["banks", "tags", "questions", "question_tags", "course_sheets", "case_files", "ecg_cards"].includes(table);
    if (!user) return [401, { message: "JWT manquant" }];
    if (method !== "GET" && content && !canEdit) {
      return [403, { message: 'new row violates row-level security policy for table "' + table + '"' }];
    }

    // Signalements : chacun voit les siens, les rédacteurs voient et traitent tout ; un seul ouvert par joueur et par QCM.
    if (table === "question_reports") {
      if (method === "PATCH" && !canEdit) return [403, { message: "permission denied" }];
      if (method === "POST") {
        if (db.question_reports.some((x) => x.question_id === body.question_id && x.user_id === user.id && x.status === "ouvert")) {
          return [409, { code: "23505", message: 'duplicate key value violates unique constraint "question_reports_open_once"' }];
        }
        db.question_reports.push({ id: randomUUID(), comment: null, ...body, user_id: user.id, status: "ouvert", created_at: new Date().toISOString() });
        return [201, null];
      }
    }

    // Signalements d'outils : même règle (un seul ouvert par joueur et par élément).
    if (table === "tool_reports") {
      if (method === "PATCH" && !canEdit) return [403, { message: "permission denied" }];
      if (method === "POST") {
        if (db.tool_reports.some((x) => x.tool === body.tool && x.item_id === body.item_id && x.user_id === user.id && x.status === "ouvert")) {
          return [409, { code: "23505", message: 'duplicate key value violates unique constraint "tool_reports_open_once"' }];
        }
        db.tool_reports.push({ id: randomUUID(), comment: null, ue: null, ...body, user_id: user.id, status: "ouvert", created_at: new Date().toISOString() });
        return [201, null];
      }
    }

    // Retours : un inscrit envoie (5 par heure au plus) et lit les siens, les rédacteurs lisent et traitent tout.
    if (table === "feedback") {
      if (method === "PATCH" && !canEdit) return [403, { message: "permission denied" }];
      if (method === "POST") {
        const recent = db.feedback.filter((x) => x.user_id === user.id && Date.now() - new Date(x.created_at).getTime() < 3600e3);
        if (recent.length >= 5) return [400, { message: "Trop de retours envoyés : réessaie dans une heure." }];
        // Comme la RLS : à l'envoi, pas de réponse (elle est écrite par un rédacteur).
        db.feedback.push({ id: randomUUID(), page: null, contact_email: null, ...body, reply: null, replied_at: null, user_id: user.id, status: "nouveau", created_at: new Date().toISOString() });
        return [201, null];
      }
    }

    // Flashcards : paquets officiels (owner null, rédacteurs) ou personnels ; XP fixée comme flash_log_xp().
    if (table.startsWith("flash_")) {
      const visibleDeck = (id) => db.flash_decks.find((d) => d.id === id && (d.owner === null || d.owner === user.id || d.shared));
      const writableDeck = (id) => db.flash_decks.find((d) => d.id === id && (d.owner === user.id || (d.owner === null && canEdit)));
      if (table === "flash_decks") {
        if (method === "POST") {
          const row = { id: randomUUID(), description: null, ue_tag_id: null, sepi_tag_id: null, source: null, created_at: new Date().toISOString(), ...body };
          if (!(row.owner === user.id || (row.owner === null && canEdit))) return [403, { message: 'new row violates row-level security policy for table "flash_decks"' }];
          db.flash_decks.push(row);
          return [201, (headers.accept || "").includes("vnd.pgrst.object") ? row : [row]];
        }
        if (method === "PATCH" || method === "DELETE") {
          const id = (new Map(params).get("id") || "").replace(/^eq\./, "");
          if (!writableDeck(id)) return [method === "DELETE" ? 204 : 200, method === "DELETE" ? null : []];
          if (method === "DELETE") {
            const cards = new Set(db.flash_cards.filter((c) => c.deck_id === id).map((c) => c.id));
            db.flash_cards = db.flash_cards.filter((c) => c.deck_id !== id);
            db.flash_reviews = db.flash_reviews.filter((r) => !cards.has(r.card_id));
            db.flash_decks = db.flash_decks.filter((d) => d.id !== id);
            return [204, null];
          }
        }
      }
      if (table === "flash_cards" && method === "POST") {
        const list = Array.isArray(body) ? body : [body];
        if (!list.every((c) => writableDeck(c.deck_id))) return [403, { message: 'new row violates row-level security policy for table "flash_cards"' }];
        const rows = list.map((c) => ({ id: randomUUID(), created_at: new Date().toISOString(), position: 0, ...c }));
        db.flash_cards.push(...rows);
        const accept = headers.accept || "";
        return [201, accept.includes("vnd.pgrst.object") ? { id: rows[0].id } : (new Map(params).get("select") ? rows.map((r) => ({ id: r.id })) : null)];
      }
      // Modifier / supprimer une carte : seulement dans un paquet qu'on peut écrire (sinon 0 ligne, comme la RLS).
      if (table === "flash_cards" && (method === "PATCH" || method === "DELETE")) {
        const id = (new Map(params).get("id") || "").replace(/^eq\./, "");
        const card = db.flash_cards.find((c) => c.id === id);
        if (card && writableDeck(card.deck_id)) {
          if (method === "PATCH") Object.assign(card, body.front !== undefined ? { front: body.front } : {}, body.back !== undefined ? { back: body.back } : {});
          else {
            db.flash_cards = db.flash_cards.filter((c) => c.id !== id);
            db.flash_reviews = db.flash_reviews.filter((r) => r.card_id !== id);
            db.flash_suspended = db.flash_suspended.filter((r) => r.card_id !== id);
          }
        }
        return [method === "DELETE" ? 204 : 200, method === "DELETE" ? null : []];
      }
      if (table === "flash_suspended") {
        if (method === "POST") {
          const card = db.flash_cards.find((c) => c.id === body.card_id);
          if (!card || !visibleDeck(card.deck_id)) return [403, { message: "new row violates row-level security policy" }];
          if (!db.flash_suspended.some((r) => r.user_id === user.id && r.card_id === body.card_id)) db.flash_suspended.push({ user_id: user.id, card_id: body.card_id, created_at: new Date().toISOString() });
          return [201, null];
        }
        if (method === "DELETE") {
          const id = (new Map(params).get("card_id") || "").replace(/^eq\./, "");
          db.flash_suspended = db.flash_suspended.filter((r) => !(r.user_id === user.id && r.card_id === id));
          return [204, null];
        }
      }
      if (table === "flash_reviews" && method === "POST") {
        const row = { ...body, user_id: user.id };
        const i = db.flash_reviews.findIndex((r) => r.user_id === user.id && r.card_id === row.card_id);
        if (i >= 0) db.flash_reviews[i] = { ...db.flash_reviews[i], ...row }; else db.flash_reviews.push(row);
        return [201, null];
      }
      if (table === "flash_logs" && method === "POST") {
        const card = db.flash_cards.find((c) => c.id === body.card_id);
        if (!card || !visibleDeck(card.deck_id)) return [400, { message: "Carte introuvable" }];
        const mineToday = db.flash_logs.filter((f) => f.user_id === user.id && parisDay(f.created_at) === today());
        const already = mineToday.some((f) => f.card_id === body.card_id && f.xp > 0);
        const used = mineToday.reduce((n, f) => n + f.xp, 0);
        const xp = already ? 0 : Math.max(0, Math.min(body.grade === 1 ? 1 : 3, 150 - used));
        const row = { id: db.flash_logs.length + 1, user_id: user.id, card_id: body.card_id, grade: body.grade, xp, created_at: new Date().toISOString() };
        db.flash_logs.push(row);
        return [201, (headers.accept || "").includes("vnd.pgrst.object") ? { xp } : [{ xp }]];
      }
      if (table === "flash_follows") {
        if (method === "GET") return [200, db.flash_follows.filter((f) => f.user_id === user.id)];
        if (method === "POST") {
          if (!db.flash_decks.some((d) => d.id === body.deck_id && (d.owner === null || (d.shared && d.owner !== user.id)))) return [403, { message: "new row violates row-level security policy" }];
          if (!db.flash_follows.some((f) => f.user_id === user.id && f.deck_id === body.deck_id)) db.flash_follows.push({ user_id: user.id, deck_id: body.deck_id, created_at: new Date().toISOString() });
          return [201, null];
        }
        if (method === "DELETE") {
          const id = (new Map(params).get("deck_id") || "").replace(/^eq\./, "");
          db.flash_follows = db.flash_follows.filter((f) => !(f.user_id === user.id && f.deck_id === id));
          return [204, null];
        }
      }
      if (method === "GET" && table === "flash_decks") {
        return [200, db.flash_decks.filter((d) => d.owner === null || d.owner === user.id || d.shared).sort((a, b) => a.title.localeCompare(b.title))];
      }
      if (["flash_reviews", "flash_logs", "flash_cards"].includes(table) && method === "GET") {
        return [200, db[table].filter((r) => table === "flash_cards" ? visibleDeck(r.deck_id) : r.user_id === user.id)];
      }
      return [403, { message: `opération non gérée sur ${table}` }];
    }
    let rows = table === "questions_with_tags" ? view() : db[table];
    if (!rows) return [404, { message: `table ${table} inconnue` }];
    // Comme la RLS : un dossier programmé et ses questions restent invisibles tant que l'heure
    // d'ouverture n'est pas passée (sauf rédacteurs et admins).
    if (method === "GET" && profile?.role !== "admin" && profile?.role !== "editor") {
      const closed = new Set(db.case_files.filter((c) => c.available_from && new Date(c.available_from) > new Date()).map((c) => c.id));
      if (closed.size) {
        if (table === "case_files") rows = rows.filter((r) => !closed.has(r.id));
        else if (table === "questions" || table === "questions_with_tags") rows = rows.filter((r) => !closed.has(r.case_id));
      }
    }
    const filters = [];
    let order = [];
    let limit = null;
    let offset = 0;
    for (const [k, v] of params) {
      if (k === "select" || k === "columns" || k === "on_conflict") continue;
      if (k === "order") order = v.split(",").map((s) => s.split("."));
      else if (k === "limit") limit = Number(v);
      else if (k === "offset") offset = Number(v);
      else filters.push(matcher(k, v));
    }
    if (scoped) filters.push((r) => r.user_id === user.id);
    if (table === "profiles" && profile?.role !== "admin") filters.push((r) => r.id === user.id);
    if ((table === "question_reports" || table === "tool_reports" || table === "feedback" || table === "survey_responses") && !canEdit) filters.push((r) => r.user_id === user.id);
    // Fin de saison (28/11) : comme la RLS, seulement la promo du joueur (tout pour les rédacteurs).
    if ((table === "season_ends" || table === "season_results") && !canEdit) filters.push((r) => r.promo_id === profile?.promo_id);
    if (table === "agenda_events" && !canEdit) filters.push((r) => r.promo_id === profile?.promo_id);
    const match = (r) => filters.every((f) => f(r));
    const wantsObject = (headers.accept || "").includes("vnd.pgrst.object");
    const returning = (headers.prefer || "").includes("return=representation");

    if (method === "GET") {
      let out = rows.filter(match);
      for (const [col, dir] of [...order].reverse()) {
        out = [...out].sort((a, b) => {
          const x = a[col], y = b[col];
          if (x === y) return 0;
          if (x === null || x === undefined) return 1;
          if (y === null || y === undefined) return -1;
          return (x < y ? -1 : 1) * (dir === "desc" ? -1 : 1);
        });
      }
      out = out.slice(offset, limit === null ? undefined : offset + limit);
      if (headers.range) {
        const [a, b] = headers.range.split("-").map(Number);
        out = out.slice(a, b + 1);
      }
      if (wantsObject) return out.length === 1 ? [200, out[0]] : [406, { message: "JSON object requested, multiple (or no) rows returned" }];
      return [200, out];
    }

    if (method === "POST") {
      const list = Array.isArray(body) ? body : [body];
      const upsert = (headers.prefer || "").includes("merge-duplicates");
      const created = [];
      for (const item of list) {
        const row = { ...item };
        if (scoped) row.user_id = user.id;
        if (table === "attempts") row.id = attemptId++;
        if (["banks", "tags", "questions", "course_sheets", "promos", "case_files", "ecg_cards"].includes(table)) row.id = row.id || randomUUID();
        if (table === "invite_links") Object.assign(row, { uses: 0, active: true, ...row });
        if (table === "agenda_sessions") Object.assign(row, { id: randomUUID(), start_time: null, end_time: null, note: null, kind: "revision", done: false, ...row, user_id: user.id });
        if (table === "agenda_events") Object.assign(row, { id: randomUUID(), ends_on: null, start_time: null, end_time: null, note: null, kind: "cours", ...row });
        if (table === "questions") {
          const nCorrect = (row.options || []).filter((o) => o.correct).length;
          if (row.type === "single" && nCorrect !== 1) return [400, { message: "Un QCM à réponse unique doit avoir exactement une bonne réponse" }];
          row.created_at = new Date().toISOString();
          row.options = row.options || [];
          row.accepted_answers = row.accepted_answers || [];
        }
        if (row.created_at === undefined) row.created_at = new Date().toISOString();
        if (table === "banks" && db.banks.some((b) => b.name === row.name)) {
          return [409, { message: 'duplicate key value violates unique constraint "banks_name_key"' }];
        }
        if (table === "tags" && db.tags.some((t) => t.name === row.name && t.category === row.category)) {
          return [409, { message: "duplicate key value violates unique constraint" }];
        }
        if (upsert && table === "leaderboard_prizes") {
          const i = db.leaderboard_prizes.findIndex((x) => x.rank === row.rank);
          if (i >= 0) { db.leaderboard_prizes[i] = { ...db.leaderboard_prizes[i], ...row }; created.push(db.leaderboard_prizes[i]); continue; }
        }
        if (table === "vocab_words") {
          if (db.vocab_words.some((x) => x.user_id === user.id && x.word === row.word)) {
            return [409, { code: "23505", message: 'duplicate key value violates unique constraint "vocab_words_user_id_word_key"' }];
          }
          row.id = randomUUID();
        }
        // Comme la clé primaire (user_id, id) avec ignoreDuplicates : un succès déjà enregistré est ignoré.
        if (table === "user_achievements") {
          if (!/^[a-z0-9-]{2,30}$/.test(row.id)) return [400, { message: "violates check constraint" }];
          if (db.user_achievements.some((x) => x.user_id === user.id && x.id === row.id)) continue;
          row.unlocked_at = new Date().toISOString();
        }
        if (upsert && table === "cards") {
          const i = db.cards.findIndex((c) => c.user_id === user.id && c.question_id === row.question_id);
          if (i >= 0) { db.cards[i] = { ...db.cards[i], ...row }; created.push(db.cards[i]); continue; }
        }
        db[table].push(row);
        created.push(row);
      }
      if (!returning) return [201, null];
      return [201, wantsObject ? created[0] : created];
    }

    if (method === "PATCH") {
      const changed = [];
      db[table].forEach((r, i) => { if (match(r)) {
        // Signalement corrigé : 10 pièces à son auteur, une fois (déclencheur report_resolved, migration 20261215110000).
        if ((table === "question_reports" || table === "tool_reports") && r.status === "ouvert" && body.status === "corrige" && r.user_id !== user.id
          && !db.bonuses.some((b) => b.user_id === r.user_id && b.id === `signalement-${r.id}`)) {
          db.bonuses.push({ user_id: r.user_id, id: `signalement-${r.id}`, label: "Merci pour ton signalement", coins: 10, created_at: new Date().toISOString() });
        }
        const extra = (table === "question_reports" || table === "tool_reports") && body.status && body.status !== "ouvert" ? { resolved_at: new Date().toISOString() } : {};
        db[table][i] = { ...r, ...extra, ...body }; changed.push(db[table][i]); } });
      if (!returning) return [204, null];
      return [200, wantsObject ? changed[0] : changed];
    }

    if (method === "DELETE") {
      const removed = db[table].filter(match);
      db[table] = db[table].filter((r) => !match(r));
      if (table === "case_files") {
        // Comme la clé étrangère « on delete cascade » : le dossier part avec ses questions.
        const ids = new Set(removed.map((r) => r.id));
        removed.push(...db.questions.filter((q) => ids.has(q.case_id)));
        db.questions = db.questions.filter((q) => !ids.has(q.case_id));
      }
      if (table === "questions" || table === "case_files") {
        const ids = new Set(removed.map((r) => r.id));
        db.question_tags = db.question_tags.filter((qt) => !ids.has(qt.question_id));
        db.cards = db.cards.filter((c) => !ids.has(c.question_id));
      }
      if (table === "tags") {
        const ids = new Set(removed.map((r) => r.id));
        db.question_tags = db.question_tags.filter((qt) => !ids.has(qt.tag_id));
      }
      return [204, null];
    }
    return [405, { message: "méthode" }];
  }

  function handleFunction(body, user) {
    const me = user && db.profiles.find((p) => p.id === user.id);
    if (me?.role !== "admin") return [403, { error: "Réservé aux administrateurs" }];
    if (body.action === "list") return [200, { users: db.profiles.map((p) => ({ ...p, last_sign_in_at: null })) }];
    if (body.action === "create") {
      if (db.profiles.some((p) => p.username === body.username)) return [400, { error: "Cet identifiant existe déjà" }];
      if ((body.password || "").length < 8) return [400, { error: "Mot de passe trop court (8 caractères minimum)" }];
      return [200, { id: addUser(body.username, body.password, body.role, body.display_name || null) }];
    }
    if (body.action === "update") {
      const p = db.profiles.find((x) => x.id === body.id);
      if (body.role) p.role = body.role;
      if ("promo_id" in body) {
        if (body.promo_id && !db.promos.some((x) => x.id === body.promo_id)) return [400, { error: "Promo introuvable" }];
        p.promo_id = body.promo_id || null;
      }
      if (body.password) {
        [...users.values()].find((u) => u.id === body.id).password = body.password;
        p.must_change_password = true;
      }
      return [200, { ok: true }];
    }
    if (body.action === "delete") {
      db.profiles = db.profiles.filter((p) => p.id !== body.id);
      return [200, { ok: true }];
    }
    return [400, { error: "Action inconnue" }];
  }

  async function route(r) {
    const req = r.request();
    const url = new URL(req.url());
    const headers = req.headers();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "*" };
    const reply = (status, body, type = "application/json") => r.fulfill({
      status, headers: { ...cors, "content-type": type },
      body: body === null ? "" : type === "application/json" ? JSON.stringify(body) : body,
    });
    if (req.method() === "OPTIONS") return reply(200, null);

    const token = (headers.authorization || "").replace("Bearer ", "");
    const user = [...users.values()].find((u) => `tok-${u.id}` === token) || null;
    const json = () => { try { return req.postDataJSON(); } catch { return null; } };
    const p = url.pathname;

    if (p === "/auth/v1/token") {
      // Rafraîchissement de session (après un changement de pseudo) : le jeton de rafraîchissement porte l'id.
      if (url.searchParams.get("grant_type") === "refresh_token") {
        const id = String((json() || {}).refresh_token || "").replace(/^r-/, "");
        const entry = [...users.entries()].find(([, v]) => v.id === id);
        if (!entry) return reply(400, { error: "invalid_grant", msg: "Invalid Refresh Token" });
        const authUser = { id, email: entry[0], aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
        return reply(200, { access_token: `tok-${id}`, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: `r-${id}`, user: authUser });
      }
      const { email, password } = json();
      const u = users.get(email);
      if (!u || u.password !== password) return reply(400, { error: "invalid_grant", error_description: "Invalid login credentials", msg: "Invalid login credentials", code: "invalid_credentials" });
      const authUser = { id: u.id, email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
      return reply(200, { access_token: `tok-${u.id}`, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: `r-${u.id}`, user: authUser });
    }
    if (p === "/auth/v1/user") {
      if (!user) return reply(401, { msg: "invalid" });
      if (req.method() === "PUT") {
        const { password } = json();
        if (password === user.password) return reply(422, { code: "same_password", msg: "New password should be different from the old password." });
        user.password = password;
      }
      const email = [...users.entries()].find(([, v]) => v === user)[0];
      return reply(200, { id: user.id, email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} });
    }
    if (p === "/auth/v1/logout") return reply(204, null);
    if (p.startsWith("/functions/v1/signup")) {
      // Comme la fonction « signup » : lien valide, champs vérifiés, compte créé sans changement de mot de passe.
      const body = json() || {};
      const link = db.invite_links.find((x) => x.code === body.code);
      const valid = link && link.active && (!link.expires_at || Date.parse(link.expires_at) > Date.now())
        && (link.max_uses == null || link.uses < link.max_uses);
      if (!valid) return reply(404, { error: "Ce lien d'invitation n'est plus valide. Demande un nouveau lien." });
      const openAll = db.promos.filter((x) => x.open !== false);
      // Lien rattaché à une promo fermée (K3) : promo imposée, pas de choix d'année.
      const open = link.promo_id && !openAll.some((x) => x.id === link.promo_id) ? [] : openAll;
      if (body.action === "check") {
        const filiere = db.promos.find((x) => x.id === link.promo_id)?.filiere ?? (link.promo_id ? "medecine" : null);
        return reply(200, { label: link.label, promo_id: link.promo_id, filiere,
          promos: open.map(({ id, name, level, filiere: f }) => ({ id, name, level, filiere: f ?? "medecine" })) });
      }
      const promoId = open.some((x) => x.id === body.promo_id) ? body.promo_id : link.promo_id;
      if (open.length && !promoId) return reply(400, { error: "Choisis ton année d'études" });
      const username = String(body.username || "").toLowerCase();
      if (!/^[a-z0-9._-]{3,32}$/.test(username)) return reply(400, { error: "Pseudo invalide" });
      if (!body.first_name || !body.last_name) return reply(400, { error: "Prénom et nom obligatoires" });
      if ((body.password || "").length < 8) return reply(400, { error: "Mot de passe trop court (8 caractères minimum)" });
      if (body.consent !== true) return reply(400, { error: "Merci d'accepter l'utilisation de tes données" });
      if (db.profiles.some((x) => x.username === username)) return reply(400, { error: "Ce pseudo est déjà pris" });
      if (db.profiles.some((x) => (x.contact_email || "") === String(body.email).toLowerCase())) {
        return reply(400, { error: "Un compte existe déjà avec cette adresse e-mail" });
      }
      link.uses++;
      const id = addUser(username, body.password, "user", null, false);
      Object.assign(db.profiles.find((x) => x.id === id), {
        first_name: body.first_name, last_name: body.last_name, contact_email: String(body.email).toLowerCase(),
        promo_id: promoId || null, invite_code: link.code,
      });
      return reply(200, { username });
    }
    // Paiement de l'adhésion (stripe-checkout) : le faux serveur simule aussi le webhook Stripe (adhésion enregistrée).
    if (p.startsWith("/functions/v1/stripe-checkout")) {
      if (!user) return reply(401, { error: "Connecte-toi pour adhérer" });
      const b = json() || {};
      if (!(b.amount >= 5 && b.amount <= 15)) return reply(400, { error: "Montant entre 5 et 15 €" });
      db.lastCheckout = { user_id: user.id, amount: b.amount };
      db.memberships = db.memberships.filter((x) => x.user_id !== user.id);
      db.memberships.push({ user_id: user.id, until: "2027-02-28T23:00:00Z" });
      return reply(200, { url: "/soutenir?paiement=ok" });
    }
    if (p.startsWith("/functions/v1/admin-users")) {
      const [s, b] = handleFunction(json(), user);
      return reply(s, b);
    }
    if (p.startsWith("/storage/v1/object/public/")) {
      const f = files.get(p.replace("/storage/v1/object/public/", ""));
      return f ? r.fulfill({ status: 200, headers: { ...cors, "content-type": f.type }, body: f.data }) : reply(404, {});
    }
    if (p.startsWith("/storage/v1/object/sign/")) {
      // Lien signé : création (POST) puis lecture (GET) du fichier privé.
      const key = p.replace("/storage/v1/object/sign/", "");
      if (req.method() === "POST") {
        if (!user) return reply(400, { message: "jwt manquant" });
        return reply(200, { signedURL: `/object/sign/${key}?token=t` });
      }
      const f = files.get(key);
      return f ? r.fulfill({ status: 200, headers: { ...cors, "content-type": f.type }, body: f.data }) : reply(404, {});
    }
    if (p.startsWith("/storage/v1/object/") && req.method() === "DELETE") {
      const bucket = p.replace("/storage/v1/object/", "");
      for (const prefix of json()?.prefixes ?? []) files.delete(`${bucket}/${prefix}`);
      return reply(200, []);
    }
    if (p.startsWith("/storage/v1/object/")) {
      const key = p.replace("/storage/v1/object/", "");
      const ownFlash = user && key.startsWith(`flashcards/${user.id}/`);
      if (!ownFlash && !["admin", "editor"].includes(db.profiles.find((x) => x.id === user?.id)?.role)) return reply(403, { message: "new row violates row-level security policy" });
      let data = req.postDataBuffer();
      let type = headers["content-type"] || "image/jpeg";
      const boundary = type.match(/boundary=(.+)$/);
      if (boundary) {
        // Envoi multipart : on garde la partie qui contient le fichier.
        const parts = data.toString("latin1").split(`--${boundary[1]}`);
        const filePart = parts.find((x) => /content-type:\s*(image\/|application\/pdf)/i.test(x)) || parts.find((x) => /filename=/i.test(x));
        const start = filePart.indexOf("\r\n\r\n") + 4;
        type = (filePart.match(/content-type:\s*([^\r\n]+)/i) || [])[1] || "image/jpeg";
        data = Buffer.from(filePart.slice(start, filePart.length - 2), "latin1");
      }
      files.set(key, { data, type });
      return reply(200, { Key: key, Id: randomUUID() });
    }
    if (p === "/rest/v1/rpc/daily_quests" || p === "/rest/v1/rpc/claim_quest") {
      if (!user) return reply(401, { message: "JWT manquant" });
      const quests = dailyQuests(user.id);
      if (p.endsWith("daily_quests")) return reply(200, quests);
      const q = quests.find((x) => x.id === json()?.p_quest);
      if (!q) return reply(400, { message: "Cette quête n'est pas une quête du jour" });
      if (q.claimed) return reply(400, { message: "Récompense déjà réclamée" });
      if (q.progress < q.target) return reply(400, { message: "Quête pas encore terminée" });
      const claim = { user_id: user.id, day: today(), quest_id: q.id, xp: q.xp, coins: q.coins, created_at: new Date().toISOString() };
      db.quest_claims.push(claim);
      return reply(200, claim);
    }
    // Amis et duels : mêmes règles que la migration 20261106020000_friends_duels.sql.
    if (p.startsWith("/rest/v1/rpc/") && SOCIAL[p.slice(13)]) {
      if (!user) return reply(401, { message: "JWT manquant" });
      try { return reply(200, SOCIAL[p.slice(13)](user.id, json() || {})); } catch (e) { return reply(400, { message: e.message }); }
    }
    // Carte joueur : mêmes droits que player_card() (migration 20261109020000_player_card.sql).
    if (p === "/rest/v1/rpc/player_card") {
      if (!user) return reply(401, { message: "JWT manquant" });
      const b = json() || {};
      const me = db.profiles.find((x) => x.id === user.id);
      const pl = db.profiles.find((x) => x.id === b.p_user);
      const f = pl && friendship(me.id, pl.id);
      if (!pl || !(pl.id === me.id || me.role === "admin" || (pl.leaderboard_visible !== false && pl.promo_id && pl.promo_id === me.promo_id) || f?.accepted)) return reply(200, null);
      const att = db.attempts.filter((a) => a.user_id === pl.id);
      const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
      const duels = db.duels.filter((d) => [d.challenger, d.opponent].includes(pl.id));
      const eq = db.equipment.find((e) => e.user_id === pl.id) || {};
      return reply(200, {
        id: pl.id, name: pl.display_name || pl.username, promo: db.promos.find((x) => x.id === pl.promo_id)?.name ?? null,
        is_me: pl.id === me.id, friend: f ? (f.accepted ? "ami" : f.requested_by === me.id ? "envoyée" : "reçue") : null,
        since: pl.created_at ?? new Date().toISOString(),
        xp: att.reduce((n, a) => n + 10 + Math.round(10 * Number(a.score)), 0) + db.quest_claims.filter((c) => c.user_id === pl.id).reduce((n, c) => n + c.xp, 0),
        answers: att.length, perfect: att.filter((a) => Number(a.score) >= 1).length,
        month_answers: att.filter((a) => Date.parse(a.created_at) >= monthStart.getTime()).length,
        active_days: new Set(att.map((a) => parisDay(a.created_at))).size, favorite_ue: null,
        duels_played: duels.filter((d) => d.finished_at).length, duels_won: duels.filter((d) => d.winner === pl.id).length,
        frame: eq.frame ?? null, skin: eq.skin ?? null, title: eq.title ?? null, color: eq.color ?? null,
        achievements: db.user_achievements.filter((x) => x.user_id === pl.id).map((x) => x.id),
        reviewer: pl.role === "editor", proposed: db.questions.filter((q) => q.proposed_by === pl.id).length,
        shared_decks: db.flash_decks.filter((d) => d.shared && d.owner === pl.id).length,
      });
    }
    // Adhésion libre et Mode Hess : même règle que la migration 20261128000000_memberships.sql.
    // db.hessFrom (début du Mode Hess) est très loin par défaut ; un test le met dans le passé pour l'essayer.
    if (p === "/rest/v1/rpc/my_access") {
      if (!user) return reply(401, { message: "JWT manquant" });
      const m = db.memberships.find((x) => x.user_id === user.id);
      return reply(200, { exempt: exemptOf(user.id), member_until: m ? m.until : null, hess_from: db.hessFrom });
    }
    if (p === "/rest/v1/rpc/member_list" || p === "/rest/v1/rpc/set_member") {
      if (!user) return reply(401, { message: "JWT manquant" });
      const admin = db.profiles.find((x) => x.id === user.id)?.role === "admin";
      if (p.endsWith("member_list")) return reply(200, admin ? db.memberships.map((m) => ({ user_id: m.user_id, until: m.until })) : []);
      if (!admin) return reply(400, { message: "Réservé aux administrateurs" });
      const b = json() || {};
      db.memberships = db.memberships.filter((x) => x.user_id !== b.p_user);
      if (b.p_on) db.memberships.push({ user_id: b.p_user, until: "2027-02-28T23:00:00Z" });
      return reply(200, null);
    }
    // Cadre « Soutien » : même règle que la migration 20261108000000_supporters.sql (admins seulement).
    if (p === "/rest/v1/rpc/supporter_ids" || p === "/rest/v1/rpc/set_supporter") {
      if (!user) return reply(401, { message: "JWT manquant" });
      const admin = db.profiles.find((x) => x.id === user.id)?.role === "admin";
      if (p.endsWith("supporter_ids")) return reply(200, admin ? db.purchases.filter((x) => x.item_id === "cadre-soutien").map((x) => x.user_id) : []);
      if (!admin) return reply(400, { message: "Réservé aux administrateurs" });
      const b = json() || {};
      db.purchases = db.purchases.filter((x) => !(x.user_id === b.p_user && x.item_id === "cadre-soutien"));
      if (b.p_on) db.purchases.push({ user_id: b.p_user, item_id: "cadre-soutien", price: 0, created_at: new Date().toISOString() });
      else db.equipment.forEach((e) => { if (e.user_id === b.p_user && e.frame === "cadre-soutien") e.frame = null; });
      return reply(200, null);
    }
    // Série et gels de série : même règle que streak_status() (migration 20261106000000_streak_freezes.sql).
    if (p === "/rest/v1/rpc/streak_status") {
      if (!user) return reply(401, { message: "JWT manquant" });
      return reply(200, streakStatus(user.id));
    }
    if (p === "/rest/v1/rpc/buy_streak_freeze") {
      if (!user) return reply(401, { message: "JWT manquant" });
      if (db.streak_freezes.filter((f) => f.user_id === user.id && !f.used_on).length >= 2) return reply(400, { message: "Tu as déjà 2 gels de série, le maximum" });
      if (balance(user.id) < 40) return reply(400, { message: "Pas assez de pièces" });
      const row = { id: db.streak_freezes.length + 1, user_id: user.id, price: 40, bought_at: new Date().toISOString(), used_on: null };
      db.streak_freezes.push(row);
      return reply(200, row);
    }
    if (p === "/rest/v1/rpc/buy_item" || p === "/rest/v1/rpc/equip_item") {
      if (!user) return reply(401, { message: "JWT manquant" });
      const body = json() || {};
      if (p.endsWith("buy_item")) {
        const item = db.shop_items.find((i) => i.id === body.p_item);
        if (!item || !item.available || (item.available_from && Date.parse(item.available_from) > Date.now())) return reply(400, { message: "Cet article n'est pas en vente" });
        const mine = db.purchases.filter((x) => x.user_id === user.id);
        if (mine.some((x) => x.item_id === item.id)) return reply(400, { message: "Tu possèdes déjà cet article" });
        if (balance(user.id) < item.price) return reply(400, { message: "Pas assez de pièces" });
        const row = { user_id: user.id, item_id: item.id, price: item.price, created_at: new Date().toISOString() };
        db.purchases.push(row);
        return reply(200, row);
      }
      // Skin (avatar) et badge (autre cadre) : deux emplacements pour des articles kind « frame » (30/11).
      const it = db.shop_items.find((i) => i.id === body.p_item);
      const isAvatar = it?.style?.emblemPos === "avatar";
      const owned = db.purchases.some((x) => x.user_id === user.id && x.item_id === body.p_item)
        && it?.kind === (body.p_kind === "skin" ? "frame" : body.p_kind)
        && !(body.p_kind === "skin" && !isAvatar) && !(body.p_kind === "frame" && isAvatar);
      if (body.p_item !== null && !owned) return reply(400, { message: "Tu ne possèdes pas cet article" });
      let eq = db.equipment.find((e) => e.user_id === user.id);
      if (!eq) { eq = { user_id: user.id, frame: null, skin: null, title: null, color: null, theme: null, effect: null, sound: null }; db.equipment.push(eq); }
      eq[body.p_kind] = body.p_item;
      return reply(200, eq);
    }
    if (["/rest/v1/rpc/set_my_promo", "/rest/v1/rpc/set_leaderboard_visible", "/rest/v1/rpc/leaderboard"].includes(p)) {
      const me = user && db.profiles.find((x) => x.id === user.id);
      if (!me) return reply(401, { message: "JWT manquant" });
      const body = json() || {};
      if (p.endsWith("set_my_promo")) {
        // Comme set_my_promo (09/11) : l'année se choisit une seule fois (sauf pour un admin).
        if (me.promo_id && me.role !== "admin") return reply(400, { message: "Ton année est déjà choisie : elle ne peut plus être modifiée." });
        if (!body.p_promo || !db.promos.some((x) => x.id === body.p_promo && x.open !== false)) return reply(400, { message: "Cette promo n'est pas ouverte" });
        me.promo_id = body.p_promo; return reply(204, null);
      }
      if (p.endsWith("set_leaderboard_visible")) { me.leaderboard_visible = body.p_visible; return reply(204, null); }
      // Comme la fonction SQL leaderboard() : XP depuis lundi (ou depuis toujours), ma promo ou tout le site.
      const monday = new Date(); monday.setHours(0, 0, 0, 0); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      const lastStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
      // Saison longue (17/12) : comme leaderboard_rows(), « month » compte depuis promos.season_from de ma promo,
      // et pas de gagnants du mois dernier tant que le mois dernier est dans la saison.
      const myP = db.promos.find((x) => x.id === me.promo_id);
      const longFrom = myP?.season_from && Date.parse(myP.season_from) <= now.getTime()
        && (!myP.season_until || now.getTime() < Date.parse(myP.season_until)) ? Date.parse(myP.season_from) : null;
      const since = { week: monday.getTime(), month: longFrom ?? monthStart,
        lastmonth: longFrom !== null && longFrom <= lastStart ? Infinity : lastStart }[body.p_period] ?? -Infinity;
      const until = body.p_period === "lastmonth" ? monthStart : Infinity;
      const inRange = (t) => Date.parse(t) >= since && Date.parse(t) < until;
      const players = db.profiles.filter((x) => (x.leaderboard_visible || x.id === me.id)
        && (body.p_scope === "all" || (me.promo_id && x.promo_id === me.promo_id)));
      const rows = players.map((x) => {
        // Comme en SQL : chaque QCM ne compte qu'une fois par jour, avec sa meilleure note.
        const best = new Map();
        db.attempts.filter((a) => a.user_id === x.id && inRange(a.created_at)).forEach((a) => {
          const key = `${a.question_id}|${new Date(a.created_at).toDateString()}`;
          best.set(key, Math.max(best.get(key) ?? 0, Number(a.score)));
        });
        const answers = [...best.values()].map((score) => ({ score }));
        const quests = db.quest_claims.filter((c) => c.user_id === x.id && inRange(c.created_at));
        const eq = db.equipment.find((e) => e.user_id === x.id) || {};
        return {
          is_me: x.id === me.id, name: x.display_name || x.username, player_id: x.id,
          team: db.seasonTeams.find((t) => t.user_id === x.id)?.team ?? null,
          promo: db.promos.find((pr) => pr.id === x.promo_id)?.name ?? null,
          xp: answers.reduce((n, a) => n + 10 + Math.round(10 * Number(a.score)), 0) + quests.reduce((n, c) => n + c.xp, 0),
          answers: answers.length, frame: eq.frame ?? null, skin: eq.skin ?? null, title: eq.title ?? null, color: eq.color ?? null,
          // XP totale (toutes les réponses + quêtes), comme total_xp en SQL : sert au grade affiché.
          total_xp: db.attempts.filter((a) => a.user_id === x.id).reduce((n, a) => n + 10 + Math.round(10 * Number(a.score)), 0)
            + db.quest_claims.filter((c) => c.user_id === x.id).reduce((n, c) => n + c.xp, 0),
        };
      }).filter((r) => body.p_period !== "lastmonth" || r.xp > 0).sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name));
      rows.forEach((r, i) => { r.rank = i > 0 && rows[i - 1].xp === r.xp ? rows[i - 1].rank : i + 1; });
      return reply(200, rows);
    }
    // Comme la fonction SQL case_ranking() : la première réponse de chaque joueur à chaque question
    // du dossier fait foi, départage au temps entre la première et la dernière réponse.
    if (p === "/rest/v1/rpc/case_ranking") {
      const me = user && db.profiles.find((x) => x.id === user.id);
      if (!me) return reply(401, { message: "JWT manquant" });
      const qs = db.questions.filter((q) => q.case_id === json().p_case);
      if (!qs.length) return reply(200, []);
      const qids = new Set(qs.map((q) => q.id));
      const cf = db.case_files.find((c) => c.id === json().p_case) || {};
      const from = cf.available_from ? new Date(cf.available_from) : null;
      const until = cf.available_until ? new Date(cf.available_until) : null;
      const byUser = new Map();
      for (const a of [...db.attempts].sort((x, y) => new Date(x.created_at) - new Date(y.created_at))) {
        if (!qids.has(a.question_id)) continue;
        const at = new Date(a.created_at);
        if ((from && at < from) || (until && at > until)) continue;   // hors de la fenêtre de l'épreuve
        let u = byUser.get(a.user_id);
        if (!u) byUser.set(a.user_id, (u = { seen: new Set(), score: 0, first: a.created_at, last: a.created_at }));
        if (u.seen.has(a.question_id)) continue;   // seule la première tentative compte
        u.seen.add(a.question_id); u.score += a.score; u.last = a.created_at;
        if (a.mode !== "colle") u.stepByStep = true;
        const el = a.answer && a.answer.elapsed_ms; if (el != null) u.elapsed = Math.max(u.elapsed || 0, el);
      }
      const rows = [];
      for (const [uid, u] of byUser) {
        const prof = db.profiles.find((x) => x.id === uid);
        if (!prof || !prof.leaderboard_visible || u.seen.size !== qs.length) continue;
        const promo = db.promos.find((x) => x.id === prof.promo_id);
        rows.push({ username: prof.username, display_name: prof.display_name || prof.username,
          promo: promo ? promo.name : null, score: u.score, total: qs.length,
          seconds: u.stepByStep ? Math.max(0, Math.round((new Date(u.last) - new Date(u.first)) / 1000)) : (u.elapsed != null ? Math.round(u.elapsed / 1000) : null),
          finished_at: u.last });
      }
      const sec = (x) => (x.seconds == null ? Infinity : x.seconds);
      rows.sort((a, b) => b.score - a.score || sec(a) - sec(b) || new Date(a.finished_at) - new Date(b.finished_at));
      rows.forEach((r, i) => { r.rank = i + 1; r.participants = rows.length; });
      // Classement anonyme : un étudiant ne reçoit que sa ligne, l'admin et les rédacteurs tout.
      if (me.role === "admin" || me.role === "editor") return reply(200, rows.length ? rows : [{ username: null, total: qs.length, participants: 0 }]);
      const mine = rows.filter((r) => r.username === me.username);
      return reply(200, mine.length ? mine : [{ username: null, display_name: null, promo: null, score: null, total: qs.length, seconds: null, finished_at: null, rank: null, participants: rows.length }]);
    }
    // Comme change_username() : une seule fois (sauf admin), pseudo libre, identifiant de connexion changé aussi.
    if (p === "/rest/v1/rpc/change_username") {
      const me = user && db.profiles.find((x) => x.id === user.id);
      if (!me) return reply(401, { message: "JWT manquant" });
      const next = String((json() || {}).p_new || "").trim().toLowerCase();
      if (me.username_changed_at && me.role !== "admin") return reply(400, { message: "Tu as déjà changé ton pseudo une fois : écris-nous via « Avis » si besoin" });
      if (!/^[a-z0-9._-]{3,32}$/.test(next)) return reply(400, { message: "Pseudo invalide : 3 à 32 caractères, lettres sans accent, chiffres, . _ -" });
      if (next === me.username) return reply(400, { message: "C'est déjà ton pseudo" });
      if (db.profiles.some((x) => x.username === next)) return reply(400, { message: "Ce pseudo est déjà pris" });
      const [oldEmail, u] = [...users.entries()].find(([, v]) => v.id === me.id);
      users.delete(oldEmail);
      users.set(`${next}@${oldEmail.split("@")[1]}`, u);
      Object.assign(me, { username: next, display_name: null, username_changed_at: new Date().toISOString() });
      return reply(200, next);
    }
    if (p === "/rest/v1/rpc/password_changed") {
      const me = user && db.profiles.find((x) => x.id === user.id);
      if (!me) return reply(401, { message: "JWT manquant" });
      me.must_change_password = false;
      return reply(204, null);
    }
    if (p.startsWith("/rest/v1/")) {
      const table = p.replace("/rest/v1/", "");
      try {
        const [s, b] = handleRest(req.method(), table, [...url.searchParams.entries()], headers, json(), user);
        return reply(s, b);
      } catch (e) {
        return reply(500, { message: String(e.message) });
      }
    }
    return reply(404, { message: `route inconnue ${p}` });
  }

  return { db, files, addUser, route };
}

module.exports = { createBackend };
