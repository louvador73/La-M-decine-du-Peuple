(function () {
  "use strict";

  var BANK = window.QCM_BANK || [];
  var BY_ID = {};
  BANK.forEach(function (q) { BY_ID[q.id] = q; });
  var LETTERS = ["A", "B", "C", "D", "E"];
  var STORE_KEY = "qcm-ancrage-v1";
  var app = document.getElementById("app");

  // ---------- Stockage (navigateur) ----------

  var storageOk = true;
  var store = load();

  function emptyStore() { return { version: 1, cards: {}, attempts: [] }; }

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return emptyStore();
      var data = JSON.parse(raw);
      return data && data.cards ? data : emptyStore();
    } catch (e) {
      storageOk = false;
      return emptyStore();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
      storageOk = true;
    } catch (e) {
      storageOk = false;
    }
  }

  // ---------- Utilitaires ----------

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function notions() {
    var seen = [];
    BANK.forEach(function (q) { if (seen.indexOf(q.notion) < 0) seen.push(q.notion); });
    return seen;
  }

  function sources() {
    var seen = [];
    BANK.forEach(function (q) { if (seen.indexOf(q.source) < 0) seen.push(q.source); });
    return seen;
  }

  function discordances(q, selected) {
    return LETTERS.filter(function (l) {
      return (q.answer.indexOf(l) >= 0) !== (selected.indexOf(l) >= 0);
    }).length;
  }

  // Barème classique des QCM de médecine.
  function points(disc) { return [1, 0.5, 0.2][disc] || 0; }

  function daysFromToday(t) {
    return Math.round((SRS.startOfDay(t) - SRS.startOfDay(Date.now())) / SRS.DAY);
  }

  function whenLabel(t) {
    var d = daysFromToday(t);
    if (d <= 0) return "aujourd'hui";
    if (d === 1) return "demain";
    if (d < 30) return "dans " + d + " jours";
    if (d < 60) return "dans 1 mois";
    return "dans " + Math.round(d / 30) + " mois";
  }

  // « QCM » est invariable.
  function plural(n, word) { return n + " " + word + (n > 1 && word !== "QCM" ? "s" : ""); }

  function cardsIn(state) {
    return Object.keys(store.cards).filter(function (id) {
      return BY_ID[id] && store.cards[id].state === state;
    });
  }

  function dueIds() {
    var now = Date.now();
    return cardsIn("ancrage").filter(function (id) { return SRS.isDue(store.cards[id], now); })
      .sort(function (a, b) { return store.cards[a].due - store.cards[b].due; });
  }

  function lastAttempt(id) {
    for (var i = store.attempts.length - 1; i >= 0; i--) {
      if (store.attempts[i].id === id) return store.attempts[i];
    }
    return null;
  }

  // ---------- Logique d'ancrage ----------

  // Enregistre une réponse et met à jour l'ancrage. Renvoie un résumé pour l'affichage.
  function applyResult(id, disc, adjust, mode) {
    var now = Date.now();
    var card = store.cards[id];
    var grade = SRS.gradeFromAnswer(disc, adjust);
    var inAncrage = card && card.state === "ancrage";
    var next = null;

    if (inAncrage) {
      // Hors session d'ancrage, une carte pas encore due n'est replanifiée que si elle est ratée.
      if (mode === "ancrage" || SRS.isDue(card, now) || grade === 1) next = SRS.review(card, grade, now);
    } else if (grade <= 2) {
      next = SRS.review(card && card.state === "ancre" ? card : {}, grade, now);
    }

    if (next) store.cards[id] = next;
    store.attempts.push({ id: id, t: now, disc: disc, mode: mode });
    save();
    return { card: store.cards[id], changed: !!next, grade: grade };
  }

  function addToAncrage(id) {
    store.cards[id] = { state: "ancrage", due: SRS.startOfDay(Date.now()) };
    save();
  }

  function removeFromAncrage(id) {
    delete store.cards[id];
    save();
  }

  // ---------- Session de QCM ----------

  var session = null;
  var timerHandle = null;

  function startSession(mode, ids) {
    if (!ids.length) return;
    session = {
      mode: mode, queue: ids, idx: 0, answers: {}, selected: [],
      startedAt: Date.now(), finished: false
    };
    location.hash = "#/session";
    render();
  }

  function currentQ() { return BY_ID[session.queue[session.idx]]; }

  function toggleOption(l) {
    var a = session.answers[currentQ().id];
    if (a && a.validated) return;
    var i = session.selected.indexOf(l);
    if (i >= 0) session.selected.splice(i, 1); else session.selected.push(l);
    render();
  }

  function validate() {
    var q = currentQ();
    var sel = session.selected.slice().sort();
    var disc = discordances(q, sel);
    if (session.mode === "exam") {
      session.answers[q.id] = { selected: sel, disc: disc };
      next();
      return;
    }
    var snapshot = store.cards[q.id] ? Object.assign({}, store.cards[q.id]) : null;
    var res = applyResult(q.id, disc, null, session.mode);
    session.answers[q.id] = { selected: sel, disc: disc, validated: true, snapshot: snapshot, result: res, adjust: null };
    render();
  }

  // « J'ai hésité » / « Trop facile » : on rejoue la réponse depuis l'état d'avant.
  function adjust(kind) {
    var q = currentQ();
    var a = session.answers[q.id];
    if (!a || a.disc !== 0) return;
    kind = a.adjust === kind ? null : kind;
    if (a.snapshot) store.cards[q.id] = a.snapshot; else delete store.cards[q.id];
    store.attempts.pop();
    a.result = applyResult(q.id, 0, kind, session.mode);
    a.adjust = kind;
    render();
  }

  function next() {
    if (session.idx < session.queue.length - 1) {
      session.idx++;
      var a = session.answers[currentQ().id];
      session.selected = a ? a.selected.slice() : [];
      render();
      window.scrollTo(0, 0);
    } else {
      finishSession();
    }
  }

  function finishSession() {
    if (session.mode === "exam" && !session.finished) {
      session.queue.forEach(function (id) {
        var a = session.answers[id];
        if (!a) {
          a = session.answers[id] = { selected: [], disc: discordances(BY_ID[id], []) };
        }
        a.result = applyResult(id, a.disc, null, "exam");
      });
      session.duration = Date.now() - session.startedAt;
    }
    session.finished = true;
    location.hash = "#/resultats";
    render();
    window.scrollTo(0, 0);
  }

  // ---------- Vues ----------

  function nav(active) {
    var due = dueIds().length;
    var items = [
      ["#/", "Accueil"],
      ["#/entrainement", "S'entraîner"],
      ["#/ancrage", "Ancrage" + (due ? ' <span class="pill">' + due + "</span>" : "")],
      ["#/ancres", "Ancrés"],
      ["#/banque", "Banque"],
      ["#/reglages", "Réglages"]
    ];
    return '<nav class="nav">' + items.map(function (it) {
      return '<a href="' + it[0] + '"' + (it[0] === active ? ' class="active"' : "") + ">" + it[1] + "</a>";
    }).join("") + "</nav>";
  }

  function storageWarning() {
    return storageOk ? "" :
      '<div class="alert warn">Ton navigateur bloque l\'enregistrement local : ta progression sera perdue en fermant la page (navigation privée ?).</div>';
  }

  function viewHome() {
    var due = dueIds();
    var inA = cardsIn("ancrage");
    var anchored = cardsIn("ancre");
    var done = BANK.filter(function (q) { return lastAttempt(q.id); });
    var succeeded = done.filter(function (q) { return lastAttempt(q.id).disc === 0; });

    // Points faibles : au moins 2 QCM de la même notion en ancrage.
    var weak = {};
    inA.forEach(function (id) { var n = BY_ID[id].notion; weak[n] = (weak[n] || 0) + 1; });
    var weakList = Object.keys(weak).filter(function (n) { return weak[n] >= 2; })
      .sort(function (a, b) { return weak[b] - weak[a]; })
      .slice(0, 3);

    // Prévision sur 7 jours.
    var forecast = [0, 0, 0, 0, 0, 0, 0];
    inA.forEach(function (id) {
      var d = Math.max(0, daysFromToday(store.cards[id].due));
      if (d < 7) forecast[d]++;
    });
    var maxF = Math.max.apply(null, forecast.concat([1]));
    var dayNames = ["Auj.", "Dem."];
    for (var i = 2; i < 7; i++) {
      dayNames.push(new Date(Date.now() + i * SRS.DAY).toLocaleDateString("fr-FR", { weekday: "short" }));
    }

    var html = '<section class="hero card">' +
      '<div><div class="eyebrow">Ancrage du jour</div>' +
      '<div class="big">' + due.length + '</div><div class="muted">' +
      (due.length ? plural(due.length, "QCM") + " à revoir aujourd'hui" : "Rien à revoir aujourd'hui") + "</div></div>" +
      (due.length
        ? '<button class="btn primary" data-act="start-ancrage">Lancer l\'ancrage</button>'
        : '<a class="btn primary" href="#/entrainement">S\'entraîner</a>') +
      "</section>";

    html += '<section class="stats">' +
      stat(inA.length, "en ancrage") +
      stat(anchored.length, "ancrés") +
      stat(done.length + " / " + BANK.length, "QCM faits") +
      stat(done.length ? Math.round(100 * succeeded.length / done.length) + " %" : "—", "réussis sans faute") +
      "</section>";

    if (weakList.length) {
      html += '<section class="card"><h2>Points faibles</h2>' + weakList.map(function (n) {
        return '<div class="alert">Tu as <strong>' + plural(weak[n], "QCM") + "</strong> en ancrage sur <strong>" +
          esc(n) + "</strong> : relis ce passage du cours avant ta prochaine session.</div>";
      }).join("") + "</section>";
    }

    html += '<section class="card"><h2>Révisions des 7 prochains jours</h2><div class="forecast">' +
      forecast.map(function (n, i) {
        return '<div class="fc"><div class="fc-bar"><span style="height:' + Math.round(100 * n / maxF) +
          '%"></span></div><div class="fc-n">' + n + '</div><div class="fc-d">' + dayNames[i] + "</div></div>";
      }).join("") + "</div></section>";

    html += '<section class="card"><h2>Réussite par notion</h2>' + notions().map(function (n) {
      var qs = BANK.filter(function (q) { return q.notion === n; });
      var tried = qs.filter(function (q) { return lastAttempt(q.id); });
      var ok = tried.filter(function (q) { return lastAttempt(q.id).disc === 0; }).length;
      var pct = tried.length ? Math.round(100 * ok / tried.length) : 0;
      return '<div class="bar-row"><div class="bar-label">' + esc(n) +
        '<span class="muted"> · ' + tried.length + "/" + qs.length + ' faits</span></div>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div><div class="bar-val">' +
        (tried.length ? pct + " %" : "—") + "</div></div>";
    }).join("") + "</section>";

    return html;
  }

  function stat(v, label) {
    return '<div class="card stat"><div class="stat-v">' + v + '</div><div class="muted">' + label + "</div></div>";
  }

  var setup = { notion: "all", source: "all", order: "annale", mode: "train" };

  function setupIds() {
    var ids = BANK.filter(function (q) {
      return (setup.notion === "all" || q.notion === setup.notion) &&
        (setup.source === "all" || q.source === setup.source);
    }).map(function (q) { return q.id; });
    return setup.order === "random" ? shuffle(ids) : ids;
  }

  function chips(name, current, values) {
    return '<div class="chips">' + values.map(function (v) {
      return '<button class="chip' + (v[0] === current ? " on" : "") + '" data-act="setup" data-k="' + name +
        '" data-v="' + esc(v[0]) + '">' + esc(v[1]) + "</button>";
    }).join("") + "</div>";
  }

  function viewSetup() {
    var count = setupIds().length;
    return '<section class="card"><h2>S\'entraîner</h2>' +
      '<h3>Mode</h3>' + chips("mode", setup.mode, [
        ["train", "Entraînement corrigé"], ["exam", "Annale blanche chronométrée"]]) +
      '<p class="muted small">' + (setup.mode === "train"
        ? "Correction après chaque question. Chaque QCM raté part en ancrage."
        : "Pas de correction avant la fin, comme le jour de l'examen. Les QCM ratés partent en ancrage à la fin.") + "</p>" +
      '<h3>Annale</h3>' + chips("source", setup.source, [["all", "Toutes"]].concat(sources().map(function (s) { return [s, s]; }))) +
      '<h3>Notion</h3>' + chips("notion", setup.notion, [["all", "Toutes"]].concat(notions().map(function (n) { return [n, n]; }))) +
      '<h3>Ordre</h3>' + chips("order", setup.order, [["annale", "Ordre de l'annale"], ["random", "Aléatoire"]]) +
      '<div class="actions"><button class="btn primary" data-act="start-setup"' + (count ? "" : " disabled") +
      ">Commencer (" + plural(count, "QCM") + ")</button></div></section>";
  }

  function viewSession() {
    if (!session) { location.hash = "#/"; return ""; }
    var q = currentQ();
    var a = session.answers[q.id];
    var corrected = a && a.validated;
    var modeLabel = { train: "Entraînement", exam: "Annale blanche", ancrage: "Ancrage" }[session.mode];

    var html = '<div class="session-head"><span class="badge">' + modeLabel + "</span>" +
      '<span class="muted">' + (session.idx + 1) + " / " + session.queue.length + "</span>" +
      (session.mode === "exam" ? '<span class="timer" id="timer">' + clock(Date.now() - session.startedAt) + "</span>" : "") +
      '<button class="link" data-act="quit">Quitter</button></div>' +
      '<div class="progress"><span style="width:' + Math.round(100 * session.idx / session.queue.length) + '%"></span></div>';

    html += '<article class="card q">' +
      '<div class="q-meta">' + esc(q.source) + " · Q" + q.num + " · " + esc(q.notion) + "</div>" +
      '<h2 class="stem">' + esc(q.stem) + "</h2>" +
      (q.image ? '<button class="q-img" data-act="zoom" data-src="' + esc(q.image) + '"><img src="' + esc(q.image) +
        '" alt="Image de la question ' + q.num + '"><span class="zoom-hint">Agrandir</span></button>' : "") +
      '<div class="options">' + LETTERS.map(function (l) {
        var sel = session.selected.indexOf(l) >= 0;
        var cls = "opt" + (sel ? " sel" : "");
        var tag = "";
        if (corrected) {
          var good = q.answer.indexOf(l) >= 0;
          if (good && sel) { cls += " ok"; tag = "Juste"; }
          else if (good && !sel) { cls += " miss"; tag = "Oubliée"; }
          else if (!good && sel) { cls += " bad"; tag = "Fausse"; }
          else { cls += " neutral"; }
        }
        return '<button class="' + cls + '" data-act="opt" data-l="' + l + '"' + (corrected ? " disabled" : "") + ">" +
          '<span class="opt-l">' + l + '</span><span class="opt-t">' + esc(q.options[l]) +
          (corrected && q.why && q.why[l] ? '<span class="why">' + esc(q.why[l]) + "</span>" : "") +
          "</span>" + (tag ? '<span class="opt-tag">' + tag + "</span>" : "") + "</button>";
      }).join("") + "</div>";

    if (corrected) {
      html += feedback(q, a);
      html += '<div class="actions"><button class="btn primary" data-act="next">' +
        (session.idx < session.queue.length - 1 ? "Question suivante" : "Terminer") + "</button></div>";
    } else {
      html += '<div class="actions">' + (session.mode === "exam" && session.idx > 0
        ? '<button class="btn" data-act="prev">Précédente</button>' : "") +
        '<button class="btn primary" data-act="validate">' +
        (session.mode === "exam" ? (session.idx < session.queue.length - 1 ? "Suivante" : "Terminer l'annale") : "Valider") +
        "</button></div>";
    }
    html += "</article>";
    return html;
  }

  function feedback(q, a) {
    var res = a.result;
    var card = res.card;
    var head = a.disc === 0
      ? '<strong class="good">Sans faute</strong>'
      : '<strong class="badtxt">' + plural(a.disc, "discordance") + "</strong>";
    head += ' <span class="muted">· ' + points(a.disc) + " / 1 pt · Réponse : " + q.answer.join("") + "</span>";

    var line;
    if (card && card.state === "ancre" && res.changed) {
      line = "QCM <strong>ancré</strong> ✓ Il sort de la section ancrage.";
    } else if (card && card.state === "ancrage" && res.changed) {
      line = (session.mode === "ancrage" ? "Prochaine révision " : "Ajouté à l'ancrage · prochaine révision ") +
        "<strong>" + whenLabel(card.due) + "</strong>.";
    } else if (card && card.state === "ancrage") {
      line = "Déjà en ancrage · prochaine révision <strong>" + whenLabel(card.due) + "</strong>.";
    } else {
      line = "Réussi : pas besoin d'ancrage.";
    }

    var adj = a.disc === 0
      ? '<div class="adjust"><button class="chip' + (a.adjust === "hesitated" ? " on" : "") +
        '" data-act="adjust" data-k="hesitated">J\'ai hésité</button>' +
        '<button class="chip' + (a.adjust === "easy" ? " on" : "") + '" data-act="adjust" data-k="easy">Trop facile</button></div>'
      : "";
    return '<div class="feedback">' + head + '<div class="fb-line">' + line + "</div>" + adj + "</div>";
  }

  function clock(ms) {
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60);
    return (m < 10 ? "0" : "") + m + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  function viewResults() {
    if (!session || !session.finished) { location.hash = "#/"; return ""; }
    var ids = session.queue.filter(function (id) { return session.answers[id]; });
    var total = ids.reduce(function (sum, id) { return sum + points(session.answers[id].disc); }, 0);
    var perfect = ids.filter(function (id) { return session.answers[id].disc === 0; }).length;
    var toAncrage = ids.filter(function (id) {
      var c = store.cards[id];
      return c && c.state === "ancrage";
    }).length;

    var html = '<section class="card hero"><div><div class="eyebrow">Session terminée</div>' +
      '<div class="big">' + (Math.round(total * 10) / 10) + " / " + ids.length + "</div>" +
      '<div class="muted">' + perfect + " sans faute · " + plural(toAncrage, "QCM") + " en ancrage" +
      (session.duration ? " · " + clock(session.duration) : "") + "</div></div>" +
      '<a class="btn primary" href="#/">Tableau de bord</a></section>';

    html += '<section class="card"><h2>Détail</h2>' + ids.map(function (id) {
      var q = BY_ID[id], a = session.answers[id];
      return '<details class="res"><summary><span class="dot ' + (a.disc === 0 ? "g" : a.disc === 1 ? "o" : "r") + '"></span>' +
        "Q" + q.num + " · " + esc(q.notion) + '<span class="muted"> · ta réponse : ' + (a.selected.join("") || "aucune") +
        " · attendu : " + q.answer.join("") + "</span></summary>" +
        '<p class="stem-small">' + esc(q.stem) + "</p><ul class=\"why-list\">" + LETTERS.map(function (l) {
          var good = q.answer.indexOf(l) >= 0;
          return '<li class="' + (good ? "w-ok" : "w-no") + '"><strong>' + l + ".</strong> " + esc(q.options[l]) +
            (q.why && q.why[l] ? '<br><span class="muted">' + esc(q.why[l]) + "</span>" : "") + "</li>";
        }).join("") + "</ul></details>";
    }).join("") + "</section>";
    return html;
  }

  function viewAncrage() {
    var due = dueIds();
    var all = cardsIn("ancrage").sort(function (a, b) { return store.cards[a].due - store.cards[b].due; });
    var html = '<section class="card hero"><div><div class="eyebrow">Ancrage</div>' +
      '<div class="big">' + due.length + '</div><div class="muted">à revoir aujourd\'hui sur ' + all.length + " en ancrage</div></div>" +
      (due.length ? '<button class="btn primary" data-act="start-ancrage">Réviser maintenant</button>' : "") + "</section>";

    html += '<section class="card"><h2>Comment ça marche</h2><p class="muted small">Un QCM raté (ou réussi en hésitant) entre en ancrage. ' +
      "Raté → tu le revois le lendemain. 1 discordance → l'intervalle augmente un peu. Sans faute → l'intervalle s'allonge nettement. " +
      "Le calcul utilise FSRS, l'algorithme d'Anki. Après " + SRS.ANCHOR_STREAK + " réussites d'affilée avec un intervalle d'au moins " +
      SRS.ANCHOR_INTERVAL + " jours, le QCM est considéré comme ancré.</p></section>";

    html += '<section class="card"><h2>QCM en ancrage</h2>' + (all.length ? list(all, function (id) {
      var c = store.cards[id];
      return '<span class="when' + (SRS.isDue(c, Date.now()) ? " due" : "") + '">' + whenLabel(c.due) + "</span>" +
        '<button class="link" data-act="remove" data-id="' + id + '">Retirer</button>';
    }) : '<p class="muted">Aucun QCM en ancrage pour l\'instant. Lance un entraînement : les QCM ratés arriveront ici.</p>') + "</section>";
    return html;
  }

  function viewAnchored() {
    var all = cardsIn("ancre");
    return '<section class="card"><h2>QCM ancrés</h2><p class="muted small">Ces QCM sont intégrés. Tu peux les remettre en ancrage si tu veux les retravailler.</p>' +
      (all.length ? list(all, function (id) {
        return '<button class="link" data-act="readd" data-id="' + id + '">Remettre en ancrage</button>';
      }) : '<p class="muted">Aucun QCM ancré pour l\'instant.</p>') + "</section>";
  }

  function viewBank() {
    return notions().map(function (n) {
      var ids = BANK.filter(function (q) { return q.notion === n; }).map(function (q) { return q.id; });
      return '<section class="card"><h2>' + esc(n) + "</h2>" + list(ids, function (id) {
        var c = store.cards[id];
        var last = lastAttempt(id);
        var status = c && c.state === "ancrage" ? '<span class="tag t-a">Ancrage</span>'
          : c && c.state === "ancre" ? '<span class="tag t-ok">Ancré</span>'
          : last ? (last.disc === 0 ? '<span class="tag t-ok">Réussi</span>' : '<span class="tag t-a">Raté</span>')
          : '<span class="tag">Jamais fait</span>';
        var btn = !c || c.state !== "ancrage"
          ? '<button class="link" data-act="readd" data-id="' + id + '">Ancrer</button>' : "";
        return status + btn;
      }) + "</section>";
    }).join("");
  }

  function list(ids, extra) {
    return '<ul class="qlist">' + ids.map(function (id) {
      var q = BY_ID[id];
      return '<li><button class="qlink" data-act="one" data-id="' + id + '"><span class="muted">' + esc(q.source) +
        " · Q" + q.num + "</span> " + esc(q.stem) + '</button><span class="qx">' + extra(id) + "</span></li>";
    }).join("") + "</ul>";
  }

  function viewSettings() {
    return '<section class="card"><h2>Sauvegarde</h2><p class="muted small">Ta progression est enregistrée dans ce navigateur, sur cet appareil. ' +
      "Exporte-la régulièrement, et importe le fichier pour la retrouver sur un autre appareil.</p>" +
      '<div class="actions left"><button class="btn" data-act="export">Exporter ma progression</button>' +
      '<label class="btn">Importer<input type="file" accept="application/json" id="import" hidden></label></div></section>' +
      '<section class="card"><h2>Réinitialiser</h2><p class="muted small">Efface tout l\'historique et l\'ancrage sur cet appareil.</p>' +
      '<div class="actions left"><button class="btn danger" data-act="reset">Tout effacer</button></div></section>' +
      '<section class="card"><h2>À propos</h2><p class="muted small">' + plural(BANK.length, "QCM") + " · " + sources().join(", ") +
      ". Les réponses viennent du corrigé de l'annale. Les explications ont été rédigées par Claude : vérifie-les avec ton cours.</p></section>";
  }

  // ---------- Rendu ----------

  function route() { return location.hash.replace(/^#/, "") || "/"; }

  function render() {
    var r = route();
    var body;
    clearInterval(timerHandle);
    if (r === "/session") body = viewSession();
    else if (r === "/resultats") body = viewResults();
    else if (r === "/entrainement") body = viewSetup();
    else if (r === "/ancrage") body = viewAncrage();
    else if (r === "/ancres") body = viewAnchored();
    else if (r === "/banque") body = viewBank();
    else if (r === "/reglages") body = viewSettings();
    else body = viewHome();

    var inSession = r === "/session";
    app.innerHTML = (inSession ? "" : nav("#" + r)) + storageWarning() + body;

    if (inSession && session && session.mode === "exam") {
      timerHandle = setInterval(function () {
        var el = document.getElementById("timer");
        if (el) el.textContent = clock(Date.now() - session.startedAt);
      }, 1000);
    }
    var imp = document.getElementById("import");
    if (imp) imp.addEventListener("change", importFile);
  }

  function importFile(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (!data.cards || !data.attempts) throw new Error("format");
        store = data;
        save();
        alert("Progression importée.");
        location.hash = "#/";
        render();
      } catch (err) {
        alert("Fichier invalide : choisis un fichier exporté depuis ce site.");
      }
    };
    reader.readAsText(file);
  }

  function exportFile() {
    var blob = new Blob([JSON.stringify(store, null, 1)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ancrage-qcm-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function zoom(src) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = '<img src="' + esc(src) + '" alt="">';
    box.addEventListener("click", function () { box.remove(); });
    document.body.appendChild(box);
  }

  app.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) return;
    var act = el.getAttribute("data-act");
    var id = el.getAttribute("data-id");
    if (act === "opt") toggleOption(el.getAttribute("data-l"));
    else if (act === "validate") validate();
    else if (act === "next") next();
    else if (act === "prev") {
      session.answers[currentQ().id] = { selected: session.selected.slice().sort(), disc: discordances(currentQ(), session.selected) };
      session.idx--;
      session.selected = session.answers[currentQ().id] ? session.answers[currentQ().id].selected.slice() : [];
      render();
    }
    else if (act === "adjust") adjust(el.getAttribute("data-k"));
    else if (act === "quit") {
      if (session.mode !== "exam" || confirm("Quitter l'annale ? Tes réponses ne seront pas comptées.")) {
        session = null;
        location.hash = "#/";
      }
    }
    else if (act === "zoom") zoom(el.getAttribute("data-src"));
    else if (act === "setup") { setup[el.getAttribute("data-k")] = el.getAttribute("data-v"); render(); }
    else if (act === "start-setup") startSession(setup.mode, setupIds());
    else if (act === "start-ancrage") startSession("ancrage", dueIds());
    else if (act === "one") startSession("train", [id]);
    else if (act === "remove") { removeFromAncrage(id); render(); }
    else if (act === "readd") { addToAncrage(id); render(); }
    else if (act === "export") exportFile();
    else if (act === "reset") {
      if (confirm("Effacer toute ta progression sur cet appareil ?")) { store = emptyStore(); save(); render(); }
    }
  });

  window.addEventListener("hashchange", render);
  render();
})();
