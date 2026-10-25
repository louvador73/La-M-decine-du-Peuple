// Moteur d'ancrage : répétition espacée FSRS-4.5 (algorithme utilisé par Anki),
// avec les poids par défaut. Notes : 1 = raté, 2 = difficile, 3 = bien, 4 = facile.
(function (global) {
  "use strict";

  var W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031,
    1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
  var DECAY = -0.5;
  var FACTOR = 19 / 81;
  var RETENTION = 0.9;    // probabilité de se souvenir visée au moment de la révision
  var MAX_INTERVAL = 365; // jours
  var DAY = 86400000;

  // Un QCM est « ancré » après 3 réussites d'affilée avec un intervalle d'au moins 21 jours.
  var ANCHOR_STREAK = 3;
  var ANCHOR_INTERVAL = 21;

  function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }

  function startOfDay(t) {
    var d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function retrievability(elapsedDays, stability) {
    return Math.pow(1 + FACTOR * elapsedDays / stability, DECAY);
  }

  function intervalFor(stability) {
    var days = stability / FACTOR * (Math.pow(RETENTION, 1 / DECAY) - 1);
    return clamp(Math.round(days), 1, MAX_INTERVAL);
  }

  function initDifficulty(g) { return clamp(W[4] - (g - 3) * W[5], 1, 10); }

  function nextDifficulty(d, g) {
    var next = d - W[6] * (g - 3);
    return clamp(W[7] * initDifficulty(3) + (1 - W[7]) * next, 1, 10);
  }

  function recallStability(d, s, r, g) {
    var hard = g === 2 ? W[15] : 1;
    var easy = g === 4 ? W[16] : 1;
    return s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) *
      (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
  }

  function forgetStability(d, s, r) {
    var sf = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r));
    return Math.min(sf, s);
  }

  // Note automatique d'après le nombre de discordances (barème QCM de médecine).
  // hesitated / easy : ajustements manuels possibles quand il n'y a aucune discordance.
  function gradeFromAnswer(discordances, adjust) {
    if (discordances >= 2) return 1;
    if (discordances === 1) return 2;
    if (adjust === "hesitated") return 2;
    if (adjust === "easy") return 4;
    return 3;
  }

  // Applique une note à une carte et renvoie la nouvelle carte (sans modifier l'ancienne).
  function review(card, grade, now) {
    var c = Object.assign({}, card);
    var today = startOfDay(now);
    var interval;

    if (!c.stability) {
      c.stability = W[grade - 1];
      c.difficulty = initDifficulty(grade);
    } else {
      var elapsed = Math.max(0, (today - startOfDay(c.lastReview)) / DAY);
      var r = retrievability(elapsed, c.stability);
      c.difficulty = nextDifficulty(c.difficulty, grade);
      c.stability = grade === 1
        ? forgetStability(c.difficulty, c.stability, r)
        : recallStability(c.difficulty, c.stability, r, grade);
    }

    // Raté → on le revoit le lendemain, quelle que soit la stabilité.
    interval = grade === 1 ? 1 : intervalFor(c.stability);
    c.lastReview = now;
    c.due = today + interval * DAY;
    c.interval = interval;
    c.reps = (c.reps || 0) + 1;
    if (grade === 1) c.lapses = (c.lapses || 0) + 1;
    c.streak = grade >= 3 ? (c.streak || 0) + 1 : 0;
    c.state = c.streak >= ANCHOR_STREAK && interval >= ANCHOR_INTERVAL ? "ancre" : "ancrage";
    return c;
  }

  function isDue(card, now) {
    return card.state === "ancrage" && card.due <= startOfDay(now) + DAY - 1;
  }

  global.SRS = {
    review: review,
    gradeFromAnswer: gradeFromAnswer,
    isDue: isDue,
    startOfDay: startOfDay,
    DAY: DAY,
    ANCHOR_STREAK: ANCHOR_STREAK,
    ANCHOR_INTERVAL: ANCHOR_INTERVAL
  };
})(typeof window !== "undefined" ? window : globalThis);
