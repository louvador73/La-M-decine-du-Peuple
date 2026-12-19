// Parcours complet dans un vrai navigateur, contre le faux Supabase en mémoire.
// Usage : npm run build:test && node tests/e2e.cjs [dossier-captures]
const { chromium } = require("playwright");

// S'entraîner → QCM : les étapes se dévoilent une à une (06/12). trainTo choisit la valeur par défaut
// (« Toutes », « QCM », « Tous »…) de chaque étape pas encore choisie, jusqu'à l'étape demandée incluse.
const TRAIN_STAGES = [
  ["ue", ".train-step:has(h3:has-text('Matière'))", ".subject-tile", ".subject-tile.on"],
  ["source", ".train-step:has(h3:has-text('Origine'))", ".pick", ".pick.on"],
  ["format", ".train-step:has(h3:has-text('Format'))", ".pick:has-text('QCM') >> nth=0", ".pick.on"],
  ["sepi", ".train-step:has(h3:has-text('SEPI'))", ".chip", ".chip.on"],
  ["difficulty", ".train-step:has(h3:has-text('Difficulté'))", ".chip", ".chip.on"],
];
async function trainTo(page, upto = "difficulty") {
  await page.waitForSelector(".subject-grid");
  for (const [name, step, option, chosen] of TRAIN_STAGES) {
    await page.waitForTimeout(80);
    const s = page.locator(step);
    if (await s.count() && !(await s.locator(chosen).count())) await s.locator(option).first().click();
    if (name === upto) break;
  }
  await page.waitForTimeout(80);
}
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { createBackend } = require("./fake-supabase.cjs");

const OUT = process.argv[2] || "test-results";
const PORT = 4179;
const BASE = `http://localhost:${PORT}`;
const ROOT = path.join(__dirname, "..");

function check(cond, msg) {
  if (!cond) throw new Error(`ÉCHEC : ${msg}`);
  console.log(`✓ ${msg}`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { cwd: ROOT, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));

  const backend = createBackend();
  backend.addUser("lounis", "motdepasse1", "admin", "Lounis", false);

  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route("http://fake.supabase.test/**", backend.route);
  // Écrans de fête (passage de niveau, nouveau succès) : on les ferme dès qu'ils recouvrent la page, et on les compte.
  const celebrations = [];
  let noticeSeen = 0;
  const rewards = [];
  // Pop-up « Adhésion libre » (à chaque connexion d'un compte sans adhésion) : fermé par « Plus tard ».
  // Message « Version bêta » (09/12) : une fois par compte pour les promos hors D1, fermé par « C'est parti ».
  let betaSeen = 0;
  const closeBeta = (p) => p.addLocatorHandler(p.locator("[data-beta-notice]"), async () => {
    betaSeen++;
    if (betaSeen === 1) await p.waitForTimeout(600).then(() => p.screenshot({ path: path.join(OUT, "00-version-beta.png") }));
    await p.click(".beta-ok");
  });
  const closeNotice = (p) => closeBeta(p).then(() => p.addLocatorHandler(p.locator(".support-notice:not([data-beta-notice])"), async () => {
    noticeSeen++;
    if (noticeSeen === 1) await p.waitForTimeout(600).then(() => p.screenshot({ path: path.join(OUT, "00-adhesion-libre.png") }));
    await p.click(".adhesion-later");
  }));
  const closeFx = (p) => p.addLocatorHandler(p.locator(".celebrate:not(.support-notice)"), async () => {
    celebrations.push(await p.textContent(".celebrate-title").catch(() => ""));
    if (await p.isVisible(".celebrate-reward")) rewards.push(await p.textContent(".celebrate-reward"));
    if (celebrations.length <= 2) await p.waitForTimeout(900).then(() => p.screenshot({ path: path.join(OUT, `23-fete-${celebrations.length}.png`) }));
    // Plusieurs écrans peuvent s'enchaîner (succès débloqués ensemble) : on les ferme tous.
    for (let i = 0; i < 10 && await p.isVisible(".celebrate"); i++) {
      if (i) celebrations.push(await p.textContent(".celebrate-title").catch(() => ""));
      await p.click(".celebrate >> text=Continuer");
      await p.waitForTimeout(250);
    }
  });
  const page = await ctx.newPage();
  await closeFx(page); await closeNotice(page);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  // Liste légère des QCM (04/12) : la bibliothèque ne demande ni propositions ni corrigés ; une séance charge le contenu complet par identifiants.
  const qwtRequests = [];
  page.on("request", (r) => { if (r.url().includes("/questions_with_tags")) qwtRequests.push(decodeURIComponent(r.url())); });
  const shot = (name) => page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true });

  try {
    // Connexion
    await page.goto(BASE);
    await shot("01-connexion");
    await page.fill("input[autocomplete=username]", "lounis");
    await page.fill("input[type=password]", "mauvais");
    await page.click("button:has-text('Se connecter')");
    await page.waitForSelector(".alert.bad");
    check((await page.textContent(".alert.bad")).includes("incorrect"), "mauvais mot de passe refusé");
    await page.fill("input[type=password]", "motdepasse1");
    await page.click("button:has-text('Se connecter')");
    await page.waitForSelector("text=Bonjour Lounis");
    check(await page.isVisible(".nav >> text=Admin"), "un admin voit le menu Admin");

    // Import de l'annale avec ses images
    await page.click(".nav >> text=Admin");
    await page.click(".tabs >> text=Importer");
    await page.fill("textarea.mono", fs.readFileSync(path.join(ROOT, "seed/sqi-2024.json"), "utf8"));
    const imgs = fs.readdirSync(path.join(ROOT, "seed/images")).map((f) => path.join(ROOT, "seed/images", f));
    await page.setInputFiles("input[type=file][multiple]", imgs);
    await page.waitForSelector("text=23 QCM prêts");
    check(!(await page.isVisible("text=Images manquantes")), "les 4 images sont reconnues");
    await page.click(".res-head >> nth=6");
    await shot("02-import-apercu");
    await page.click("button:has-text('Importer 23 QCM')");
    await page.waitForSelector("text=23 QCM importés", { timeout: 15000 });
    check(backend.db.questions.length === 23, "23 QCM enregistrés en base");
    check(backend.db.questions.filter((q) => q.image_url).length === 4, "4 QCM avec image");
    check(backend.db.tags.some((t) => t.name === "UE 2 - Cardio" && t.category === "UE"), "tag UE créé");
    check(backend.db.tags.some((t) => t.name === "ECG" && t.category === "Matière"), "tag Matière créé");

    // Liste des QCM et création d'une QROC
    await page.click(".tabs >> text=QCM");
    await page.waitForSelector("text=23 QCM");
    await shot("03-admin-liste");

    // Tags en sélection multiple : ajout d'un nouveau tag aux 23 QCM, puis retrait
    const linksTo = (name) => {
      const tag = backend.db.tags.find((t) => t.name === name);
      return tag ? backend.db.question_tags.filter((qt) => qt.tag_id === tag.id).length : 0;
    };
    const ecgBefore = linksTo("ECG");
    await page.click(".select-all input");
    await page.click("text=Modifier les tags (23)");
    check(await page.isVisible(".bulk-tags .chip.partial:has-text('ECG')"), "un tag présent sur une partie des QCM est signalé");
    await page.fill(".bulk-tags input", "Item 232");
    await page.click(".bulk-tags >> text=Créer");
    await page.waitForSelector(".bulk-tags .chip.on:has-text('Item 232')");
    await shot("03b-admin-tags-multiples");
    await page.click(".bulk-tags >> text=Appliquer");
    await page.waitForSelector(".bulk-tags", { state: "detached" });
    check(linksTo("Item 232") === 23, "tag ajouté aux 23 QCM sélectionnés");
    await page.waitForSelector(".qlink-tags >> text=Item 232");
    await page.click("text=Modifier les tags (23)");
    await page.click(".bulk-tags .chip:has-text('Item 232')");
    await page.click(".bulk-tags >> text=Appliquer");
    await page.waitForSelector(".bulk-tags", { state: "detached" });
    check(linksTo("Item 232") === 0 && linksTo("ECG") === ecgBefore, "tag retiré des 23 QCM, les autres tags intacts");

    // Dossier progressif : import d'un cas clinique à 3 questions liées
    await page.click(".tabs >> text=Importer");
    await page.fill("textarea.mono", JSON.stringify({"banque": "Dossiers SQI", "dossiers": [{"titre": "Douleur thoracique", "enonce": "M. D., 62 ans, fumeur, consulte pour une douleur thoracique constrictive depuis 40 minutes.", "questions": [{"type": "unique", "enonce": "Quel examen réalisez-vous en premier ?", "propositions": {"A": "ECG 18 dérivations", "B": "Scanner thoracique", "C": "Échographie abdominale"}, "reponses": ["A"]}, {"type": "unique", "enonce": "L'ECG montre un sus-décalage du segment ST en DII, DIII, aVF. Quel territoire ?", "propositions": {"A": "Antérieur", "B": "Inférieur", "C": "Latéral"}, "reponses": ["B"]}, {"type": "multiple", "enonce": "Quelle prise en charge immédiate ?", "propositions": {"A": "Aspirine", "B": "Coronarographie en urgence", "C": "Retour à domicile"}, "reponses": ["A", "B"]}]}]}));
    await page.waitForSelector("text=1 dossier progressif");
    await page.click("button:has-text('Importer 3 QCM')");
    await page.waitForSelector(".alert.ok:has-text('dossier progressif')");
    const dpQs = backend.db.questions.filter((q) => q.case_id);
    check(backend.db.case_files.length === 1 && dpQs.length === 3 && dpQs.map((q) => q.case_step).join() === "1,2,3",
      "dossier progressif importé avec ses 3 questions dans l'ordre");
    await page.click(".tabs >> text=Dossiers");
    await page.waitForSelector("li:has-text('Douleur thoracique') >> text=3 questions");
    check(true, "le dossier apparaît dans Admin → Dossiers");
    await page.click(".tabs >> text=QCM");
    await page.waitForSelector(".select-all input");
    await page.click(".select-all input");
    await page.click("text=Nouveau QCM");
    await page.click("button.chip:has-text('QROC')");
    await page.fill("textarea >> nth=0", "Quel diurétique de l'anse est le plus prescrit en France ?");
    await page.fill("textarea[placeholder*='furosémide']", "Furosémide\nLasilix");
    await page.fill("input[placeholder^='Nouveau tag']", "Matière: Pharmacologie cardiovasculaire");
    await page.click("button:has-text('Ajouter')");
    await page.waitForTimeout(300);
    await shot("04-admin-editeur-qroc");
    await page.click(".sticky-actions >> text=Enregistrer >> nth=-1");
    await page.waitForSelector("text=QCM créé");
    const qroc = backend.db.questions.find((q) => q.type === "qroc");
    check(qroc && qroc.accepted_answers.length === 2, "QROC créée avec 2 réponses acceptées");
    check(backend.db.question_tags.some((qt) => qt.question_id === qroc.id), "QROC taguée");

    // Validation : un QCM à réponse unique avec 0 bonne réponse est refusé
    await page.click("text=← Tous les QCM");
    await page.click("text=Nouveau QCM");
    await page.click("button.chip:has-text('Réponse unique')");
    await page.fill("textarea >> nth=0", "Test");
    for (let i = 0; i < 5; i++) await page.fill(`input[placeholder='Proposition ${"ABCDE"[i]}']`, `p${i}`);
    await page.click(".sticky-actions >> text=Enregistrer >> nth=-1");
    check(await page.isVisible("text=exactement une bonne réponse"), "QCM unique sans bonne réponse refusé");

    // Création d'un compte étudiant
    await page.click(".tabs >> text=Comptes");
    await page.click("text=Nouveau compte");
    await page.fill("input[placeholder='prenom.nom']", "amine");
    await page.fill("input[placeholder='Prénom']", "Amine");
    await page.fill("input.mono", "secret123");
    await page.click("text=Créer le compte");
    await page.waitForSelector("text=Identifiants à transmettre");
    await shot("05-admin-comptes");
    check(backend.db.profiles.some((p) => p.username === "amine" && p.role === "user"), "compte étudiant créé");
    // Cadre « Soutien » offert par l'admin à un donateur
    await page.click("[data-supporter=amine]");
    await page.waitForSelector("[data-supporter=amine]:has-text('Retirer le cadre Soutien')");
    const amineId = backend.db.profiles.find((p) => p.username === "amine").id;
    check(backend.db.purchases.some((x) => x.user_id === amineId && x.item_id === "cadre-soutien"), "soutien : cadre offert par l'admin");
    // Changement de promo par l'admin (15/12)
    await page.selectOption("[data-promo-of=amine]", { label: backend.db.promos[0].name });
    await page.waitForFunction((id) => document.querySelector("[data-promo-of=amine]")?.value === id, backend.db.promos[0].id);
    check(backend.db.profiles.find((p) => p.id === amineId).promo_id === backend.db.promos[0].id, "promo changée par l'admin");
    await page.selectOption("[data-promo-of=amine]", { value: "" });
    await page.waitForFunction(() => document.querySelector("[data-promo-of=amine]")?.value === "");
    check(!backend.db.profiles.find((p) => p.id === amineId).promo_id, "promo retirée par l'admin");

    // Création d'un compte rédacteur
    await page.click("text=Nouveau compte");
    await page.fill("input[placeholder='prenom.nom']", "karim");
    await page.fill("input[placeholder='Prénom']", "Karim");
    await page.fill("input.mono", "secret456");
    await page.click("button.chip:has-text('Rédacteur')");
    await page.click("text=Créer le compte");
    await page.waitForSelector("text=Identifiants à transmettre");
    check(backend.db.profiles.some((p) => p.username === "karim" && p.role === "editor"), "compte rédacteur créé");
    // Un rédacteur ne rédige que le contenu de l'année de sa promo (11/12) : karim est rédacteur des D1.
    backend.db.promos[0].level = "D1";
    backend.db.profiles.find((p) => p.username === "karim").promo_id = backend.db.promos[0].id;
    if (!backend.db.tags.some((t) => t.name === "Cardiologie" && t.category === "UE")) backend.db.tags.push({ id: "ue-Cardiologie", name: "Cardiologie", category: "UE", color: null, level: "D1" });
    await page.click("text=Nouveau compte");
    await page.fill("input[placeholder='prenom.nom']", "oubli");
    await page.click("text=Créer le compte");
    await page.waitForSelector("text=Identifiants à transmettre");
    await page.fill(".users-search", "oubli");
    await page.click(".qlist li:has-text('@oubli') >> text=Nouveau mot de passe");
    await page.waitForSelector(".qlist li:has-text('@oubli') .reset-done code");
    check(/^[a-z0-9]{10}$/.test(await page.textContent(".reset-done code")), "nouveau mot de passe affiché sous l'étudiant");
    await page.fill(".users-search", "");

    // Tags
    await page.click(".tabs >> text=Tags");
    await page.waitForSelector("h2:has-text('Matière')");
    await shot("06-admin-tags");

    // Difficulté : tags de la catégorie « Difficulté », choisis à part (pas dans les dossiers de tags)
    {
      const facile = { id: "tag-facile", name: "Facile", category: "Difficulté", color: null, level: null };
      backend.db.tags.push(facile, { id: "tag-difficile", name: "Difficile", category: "Difficulté", color: null, level: null });
      backend.db.questions.filter((q) => !q.case_id).slice(0, 2).forEach((q) => backend.db.question_tags.push({ question_id: q.id, tag_id: facile.id }));
    }
    await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')");
    await trainTo(page, "source");
    check(!(await page.isVisible(".train-step:has(h3:has-text('SEPI'))")) && !(await page.isVisible("text=Commencer (")), "S'entraîner : les SEPI n'apparaissent qu'une fois le format choisi");
    await trainTo(page);
    await page.waitForSelector(".level-chips");
    check(!(await page.isVisible(".level-chips button:has-text('Difficile')")), "difficulté : un niveau sans QCM n'est pas proposé");
    await page.click(".level-chips button:has-text('Facile')");
    await page.waitForSelector("text=Commencer (2 QCM)");
    check(!(await page.isVisible(".folder:has-text('Difficulté')")), "difficulté : choisie à part, pas dans les tags");
    await shot("06a-libre-difficulte");
    await page.click(".level-chips button:has-text('Toutes')");

    // Mode libre filtré sur le tag ECG
    {
      // Les 3 QCM ECG rangés dans un SEPI : on filtre par SEPI (plus de filtre par chapitre).
      const ecg = backend.db.tags.find((t) => t.name === "ECG");
      const sepi = { id: "tag-sepi4", name: "Cardio · SEPI 4", category: "SEPI", color: null, level: null };
      backend.db.tags.push(sepi);
      backend.db.question_tags.filter((x) => x.tag_id === ecg.id && !backend.db.questions.find((q) => q.id === x.question_id)?.case_id)
        .forEach((x) => backend.db.question_tags.push({ question_id: x.question_id, tag_id: sepi.id }));
    }
    await page.reload();
    await page.waitForSelector(".subject-grid");
    await trainTo(page, "format");
    await page.click(".train-step:has(h3:has-text('SEPI')) .chip:has-text('Cardio · SEPI 4')");
    await trainTo(page);
    await page.waitForSelector("text=Commencer (3 QCM)");
    check(true, "filtre par SEPI : 3 QCM ECG");
    if (!(await page.isVisible("button.chip:text-is('Réponses multiples')"))) await page.click("summary:has-text(\"Plus d'options\")");
    await shot("06b-libre-dossiers");
    check(await page.isVisible("button.chip.on:has-text('Aléatoire')"), "mode libre : ordre aléatoire par défaut");
    await page.click("button.chip:has-text('Ordre des annales')"); // la suite du parcours suit l'ordre des annales
    await page.click("text=Commencer (3 QCM)");
    await page.waitForSelector(".session-head");
    await page.click(".opt >> text=Bloc atrio-ventriculaire du 1er degré");
    await page.click("button:has-text('Valider')");
    await page.waitForSelector(".feedback");
    check((await page.textContent(".feedback")).includes("demain"), "QCM raté → ancrage demain");
    await shot("07-libre-correction");
    // Signaler un QCM : motif + précision, enregistré pour les rédacteurs
    await page.click("text=Signaler ce QCM");
    await page.click("button.chip:has-text('Information inexacte')");
    await page.fill(".report-box textarea", "L'item B est faux d'après la diapo 12");
    await shot("07b-signaler");
    await page.click("text=Envoyer le signalement");
    await page.waitForSelector("text=Merci, c'est noté");
    check(backend.db.question_reports.length === 1 && backend.db.question_reports[0].reason === "inexact"
      && backend.db.question_reports[0].comment.includes("diapo 12"), "QCM signalé avec motif et précision");
    await page.click("text=Question suivante");
    for (const l of ["A", "B", "C"]) await page.click(`.opt[data-key='${l}']`);
    await page.click("button:has-text('Valider')");
    check((await page.textContent(".feedback")).includes("Sans faute") && await page.isVisible(".xp-pop.good"), "QCM juste → sans faute, +XP animé");
    await page.screenshot({ path: path.join(OUT, "07c-xp-pop.png") });
    await page.click("button.chip:has-text(\"J'ai hésité\")");
    check((await page.textContent(".feedback")).includes("ancrage"), "« J'ai hésité » → part en ancrage");
    await page.click("text=Question suivante");
    await page.click(".strip-n >> nth=0");
    check(await page.isVisible(".opt.bad"), "retour sur une question corrigée : correction conservée");
    await page.click(".strip-n >> nth=2");
    for (const l of ["A", "B"]) await page.click(`.opt[data-key='${l}']`);
    await page.click("button:has-text('Valider')");
    // « Pas besoin d'ancrage » à côté du message d'ancrage : bascule, annulable avant l'enregistrement
    await page.click(".fb-line button:has-text(\"Pas besoin d'ancrage\")");
    check((await page.textContent(".fb-line")).includes("Pas d'ancrage pour ce QCM"), "« Pas besoin d'ancrage » → message affiché");
    await page.click(".fb-line button:has-text('Annuler')");
    check((await page.textContent(".fb-line")).includes("ancrage ·"), "« Pas besoin d'ancrage » annulé → repart en ancrage");
    await page.click("text=Terminer");
    await page.waitForSelector("text=Session terminée");
    await shot("08-libre-resultats");
    check(/\+\d+ XP/.test(await page.textContent(".summary-xp")), "bilan : XP gagnée dans la session");
    check(backend.db.attempts.length === 3, "3 réponses enregistrées");
    check(backend.db.cards.filter((c) => c.state === "ancrage").length === 3, "3 QCM en ancrage");
    await page.click("button:has-text('Terminer')");

    // « Passer » : un QCM laissé de côté n'est pas enregistré (ni réponse fausse, ni XP)
    {
      const before = backend.db.attempts.length;
      await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
      await page.click("button:has-text('Commencer (')"); // sélection ECG gardée
      await page.waitForSelector(".session-head");
      const n = Number((await page.textContent(".session-head .muted")).split("/")[1]);
      await page.click("button.skip-btn");
      check(n === 1 || await page.isVisible(".strip-n.s"), "passer : le QCM passé est marqué dans la barre");
      for (let i = 1; i < n; i++) await page.click("button.skip-btn");
      await page.waitForSelector("text=Session terminée");
      check(backend.db.attempts.length === before && (await page.textContent(".hero")).includes("passé"),
        "passer : aucun QCM passé n'est enregistré");
      await page.click("button:has-text('Terminer')");
    }

    // « Fin de la session » (mode libre) : arrêt en cours de route, bilan des QCM déjà corrigés
    {
      const before = backend.db.attempts.length;
      // La suite du parcours compte les réponses du jour : on remet l'état d'avant après ce test.
      const savedCards = JSON.parse(JSON.stringify(backend.db.cards));
      await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
      await page.click("button:has-text('Commencer (')");
      await page.waitForSelector(".session-head");
      await page.click(".opt >> nth=0");
      await page.click("button:has-text('Valider')");
      await page.waitForSelector(".feedback");
      await page.click("button.end-btn");
      await page.waitForSelector("text=Session terminée");
      check(backend.db.attempts.length === before + 1 && (await page.textContent(".hero .big")).trim().endsWith("/ 1"),
        "fin de la session : bilan des seuls QCM corrigés, réponse enregistrée");
      await page.click("button:has-text('Terminer')");
      backend.db.attempts.length = before;
      backend.db.cards = savedCards;
    }

    // « Pas besoin d'ancrage » : la réponse est enregistrée, mais le QCM sort de l'ancrage
    {
      const before = backend.db.attempts.length;
      const savedCards = JSON.parse(JSON.stringify(backend.db.cards));
      const inAncrage = () => backend.db.cards.filter((c) => c.state === "ancrage").length;
      const ancrageBefore = inAncrage();
      await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
      await page.click("button:has-text('Commencer (')");
      await page.waitForSelector(".session-head");
      await page.click(".opt >> nth=0");
      await page.click("button:has-text('Valider')");
      await page.waitForSelector(".feedback");
      await page.click(".fb-line button:has-text(\"Pas besoin d'ancrage\")");
      await page.click("button.end-btn");
      await page.waitForSelector("text=Session terminée");
      check(backend.db.attempts.length === before + 1 && inAncrage() === ancrageBefore - 1,
        "« Pas besoin d'ancrage » : réponse enregistrée, QCM retiré de l'ancrage");
      await page.click("button:has-text('Terminer')");
      backend.db.attempts.length = before;
      backend.db.cards = savedCards;
    }

    // Boutique de la saison 2 : effet de bonne réponse équipé (bulles d'O₂) → joué à la correction d'une bonne réponse
    {
      const uid = await page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes("auth-token")))).user.id);
      for (const id of ["effet-bulles-o2", "son-battement"]) backend.db.purchases.push({ user_id: uid, item_id: id, price: 0, created_at: new Date().toISOString() });
      let eq = backend.db.equipment.find((e) => e.user_id === uid);
      if (!eq) { eq = { user_id: uid, frame: null, title: null, color: null, theme: null }; backend.db.equipment.push(eq); }
      eq.effect = "effet-bulles-o2"; eq.sound = "son-battement";
      await page.reload(); // le porte-monnaie est gardé 2 minutes en mémoire
    }
    // QROC : tolérance aux accents et majuscules
    await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page, "format");
    await page.click(".train-step:has(h3:has-text('SEPI')) .chip >> nth=0");
    await trainTo(page);
    if (!(await page.isVisible("button.chip:text-is('Réponses multiples')"))) await page.click("summary:has-text(\"Plus d'options\")");
    await page.click("button.chip:has-text('QROC')");
    await page.click("text=Commencer (1 QCM)");
    await page.fill(".qroc-input", "FUROSEMIDE");
    await page.press(".qroc-input", "Control+Enter"); // Ctrl + Entrée valide la réponse
    await page.waitForSelector(".feedback");
    check((await page.textContent(".feedback")).includes("Sans faute"), "QROC « FUROSEMIDE » acceptée, validée par Ctrl + Entrée");
    check(await page.isVisible("[data-good-burst=o2]"), "boutique saison 2 : l'effet « Bulles d'O₂ » équipé se joue à la bonne réponse");
    await shot("09-qroc");
    await page.click("text=Terminer");
    await page.click("button:has-text('Terminer')");

    // Mode examen (ex-colle) de 10 QCM, chronométré, corrigé à la fin : choisi avant la session
    const attemptsBeforeColle = backend.db.attempts.length;
    await page.click(".nav >> text=S'entraîner");
    check((await page.locator(".nav-sub .nav-sub-name").allTextContents()).join() === "QCM,Flashcards,Ancrage,Partiels,Duels",
      "S'entraîner : sous-menu QCM, Flashcards, Ancrage, Partiels et Duels");
    await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
    if (!(await page.isVisible("button.chip:text-is('Réponses multiples')"))) await page.click("summary:has-text(\"Plus d'options\")");
    await page.click("button.chip:text-is('Réponses multiples')");
    await page.click("button.chip:text-is('Mode examen (à la fin)')");
    await page.click("button.chip:text-is('10')");
    await page.click(".settings >> nth=0 >> button.chip:text-is('Oui')");
    await page.click("text=Commencer (10 QCM)");
    await page.waitForSelector(".session-head");
    check(await page.isVisible(".timer"), "chronomètre affiché");
    check(!(await page.isVisible(".feedback")), "pas de correction pendant le mode examen");
    await page.click(".opt >> nth=0");
    await shot("10-colle");
    for (let i = 0; i < 9; i++) await page.click("button:has-text('Suivante')");
    await page.click("text=Terminer l'examen");
    await page.waitForSelector("text=Examen terminé", { timeout: 15000 });
    await page.click(".res-head >> nth=0");
    await shot("11-colle-resultats");
    check(backend.db.attempts.length === attemptsBeforeColle + 10 && backend.db.attempts.slice(-10).every((a) => a.mode === "colle"), "10 réponses du mode examen enregistrées");
    await page.click("button:has-text('Terminer')");

    // Reprendre où j'en étais : la session laissée en cours (page quittée) se reprend, sans réenregistrer les réponses
    {
      // Le QCM signalé plus haut reviendrait dans le tirage sans être dans la reprise : signalement clos le temps du test.
      const reportStatus = backend.db.question_reports[0].status;
      backend.db.question_reports[0].status = "corrige";
      await page.click(".nav >> text=Accueil");
      await page.waitForSelector(".quests");
      const before = backend.db.attempts.length;
      const savedCards = JSON.parse(JSON.stringify(backend.db.cards));
      await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
      check(!(await page.isVisible(".resume-card")), "pas de session en cours au départ");
      await page.click("button:has-text('Commencer (')");
      await page.waitForSelector(".session-head");
      const total = (await page.textContent(".session-head .muted")).split("/ ")[1].trim();
      if (await page.locator(".opt").count()) await page.click(".opt >> nth=0"); else await page.fill(".qroc-input", "test");
      await page.click("button:has-text('Valider')");
      await page.waitForSelector(".feedback");
      await page.click("button:has-text('suivante')");
      await page.waitForFunction(() => document.querySelector(".session-head .muted")?.textContent?.startsWith("2 /"));
      // 2e QCM commencé mais pas validé
      if (await page.locator(".opt").count()) await page.click(".opt >> nth=0"); else await page.fill(".qroc-input", "test");
      await page.click(".nav >> text=Accueil");
      await page.waitForSelector(".quests");
      await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
      await page.waitForSelector(".resume-card");
      check((await page.textContent(".resume-card")).includes(`1 / ${total} QCM faits`), "S'entraîner : session en cours proposée (1 QCM fait)");
      await shot("09b-reprendre-session");
      await page.click("button:has-text(\"Reprendre où j'en étais\")");
      await page.waitForSelector(".session-head");
      check((await page.textContent(".session-head .muted")).startsWith("2 /")
        && (await page.locator(".opt[aria-pressed=true]").count() >= 1 || (await page.locator(".qroc-input").count() > 0 && await page.inputValue(".qroc-input") === "test")),
        "reprise : au 2e QCM, avec la réponse commencée gardée");
      check(backend.db.attempts.length === before + 1, "reprise : la 1re réponse n'est pas enregistrée deux fois");
      await page.click("button.link:has-text('Quitter')");
      await page.waitForSelector(".resume-card");
      await page.click(".resume-card button:has-text('Abandonner')");
      await page.waitForSelector(".resume-card", { state: "detached" });
      check(backend.db.attempts.length === before + 1, "abandonner : la session en cours disparaît, la réponse corrigée reste");
      backend.db.question_reports[0].status = reportStatus;
      backend.db.attempts.length = before;
      backend.db.cards = savedCards;
    }

    // Ancrage : on avance le temps en rendant toutes les cartes dues
    backend.db.cards.forEach((c) => { c.due = new Date(Date.now() - 86400000).toISOString(); });
    // Partiel dans 2 jours pour les UE (compte à rebours de « Prêt pour le partiel ? », vérifié plus bas).
    backend.db.tags.filter((t) => t.category === "UE").forEach((t) => { t.exam_at = new Date(Date.now() + 2 * 86400000 + 3600000).toISOString(); });
    await page.reload(); // modification faite directement en base : le cache en mémoire du navigateur repart de zéro
    await page.click(".nav >> text=Accueil");
    await page.waitForSelector("[data-quest=ancrage] .quest-count");
    const due = Number(await page.textContent("[data-quest=ancrage] .quest-count"));
    check(due > 0, `accueil : ${due} QCM à revoir`);
    const lounisCards = backend.db.cards.filter((c) => c.user_id === backend.db.question_reports[0].user_id && c.state === "ancrage");
    check(lounisCards.some((c) => c.question_id === backend.db.question_reports[0].question_id) && due === lounisCards.length - 1,
      "le QCM signalé (non traité) est retiré de l'ancrage du joueur");
    check((await page.textContent("[data-testid=next-card]")).includes("Revois tes erreurs"), "l'accueil met l'ancrage en avant quand des QCM sont dus");
    // Écran titre (12/12) : le texte reste affiché avec « Commencer », puis choix de la quête façon jeu vidéo.
    await page.goto(`${BASE}/?intro=1`);
    await page.waitForSelector("#splash.ready #sp-start");
    await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, "02a-ecran-titre.png") });
    check(await page.isVisible("#splash .sp-tagline") && await page.isVisible("#splash .sp-med"), "écran titre : le texte reste affiché avec le bouton Commencer");
    await page.evaluate(() => {
      const sp = document.getElementById("splash");
      new MutationObserver(() => {
        if (sp.classList.contains("out") && window.__pickerAtOut === undefined) window.__pickerAtOut = !!document.querySelector("[data-testid=quest-picker]");
      }).observe(sp, { attributes: true });
    });
    await page.keyboard.press("Enter");
    await page.waitForSelector("[data-testid=quest-picker] .qp-card.sel");
    await page.waitForTimeout(1200); await page.screenshot({ path: path.join(OUT, "02b-choix-quete.png") });
    await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "02c-choix-quete-ordi.png") });
    await page.setViewportSize({ width: 390, height: 844 });
    check(await page.locator("[data-testid=quest-picker] .qp-card").count() === 4, "choix de la quête : 4 quêtes");
    check(await page.evaluate(() => window.__pickerAtOut === true),
      "choix de la quête : l'écran titre s'efface par-dessus (le site n'apparaît pas entre les deux)");
    check(await page.getAttribute("[data-testid=quest-picker] .qp-card.sel", "data-quest") === "ancrage"
      && await page.isVisible("[data-testid=quest-picker] .qp-card.sel .qp-ribbon"), "choix de la quête : la quête conseillée est présélectionnée");
    await page.keyboard.press("ArrowLeft");
    check(await page.getAttribute("[data-testid=quest-picker] .qp-card.sel", "data-quest") === "qcm", "choix de la quête : les flèches changent de quête");
    await page.keyboard.press("Escape");
    await page.waitForSelector("[data-testid=quest-picker]", { state: "detached" });
    await page.waitForSelector("#splash", { state: "detached", timeout: 3000 });
    check(await page.isVisible("[data-testid=next-card]"), "choix de la quête : Échap mène à l'accueil");
    await page.goto(`${BASE}/?intro=1`);
    await page.click("#splash.ready #sp-start");
    await page.click("[data-testid=quest-picker] [data-quest=fiches]");
    await page.waitForURL(/\/fiches/);
    check(!(await page.$("[data-testid=quest-picker]")), "choix de la quête : toucher une carte lance la quête");
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
    check(!(await page.$("#splash")), "rechargement : plus d'écran de chargement une fois vu dans la session");
    await page.waitForSelector("[data-testid=next-card]");
    await page.waitForSelector("#splash", { state: "detached", timeout: 3000 });
    check(Number(await page.textContent(".player-badge")) >= 0, "niveau du joueur affiché");
    // « Prêt pour le partiel ? » (25/11) : jauge par UE sur l'accueil, détail par SEPI sur /pret, session « point faible ».
    await page.waitForSelector("[data-testid=readiness-card]");
    check(await page.isVisible("[data-testid=readiness-card] .ready-bar"), "accueil : jauge « Prêt pour le partiel ? » par UE");
    check(/Maîtrisée|À consolider|Pas maîtrisée/.test(await page.textContent("[data-testid=readiness-card] [data-testid=ready-verdict] >> nth=0")),
      "accueil : verdict en clair par UE (maîtrisée, à consolider, pas maîtrisée)");
    const cd1 = await page.textContent("[data-testid=exam-countdown] .exam-cd-digits");
    await page.waitForTimeout(1200);
    const cd2 = await page.textContent("[data-testid=exam-countdown] .exam-cd-digits");
    check(/^2jours/.test(cd1.replace(/\s/g, "")) && cd1 !== cd2, `compte à rebours du partiel (jours, heures, minutes, secondes) qui avance : ${cd1.replace(/\s+/g, " ")}`);
    await shot("09a-accueil-compte-a-rebours");
    await page.click("[data-testid=readiness-card] >> text=Détail par SEPI");
    await page.waitForSelector("[data-testid=readiness-ue] .ready-part");
    check((await page.locator("[data-testid=readiness-ue] .ready-part").count()) > 0, "page « Prêt pour le partiel ? » : une jauge par SEPI");
    await shot("09b-pret-pour-le-partiel");
    await page.click("[data-testid=readiness-ue] .ready-part .btn >> nth=0");
    await page.waitForSelector(".stem");
    check((await page.textContent("body")).includes("Point faible ·"), "« Travailler » lance une session point faible");
    await page.click(".nav >> text=Accueil");
    await page.waitForSelector("[data-quest=ancrage] .quest-count");
    // Partiel passé : la jauge laisse la place à « Changement du site » (adhésion libre), masquable.
    backend.db.tags.filter((t) => t.category === "UE").forEach((t) => { t.exam_at = new Date(Date.now() - 3 * 3600000).toISOString(); });
    await page.reload();
    await page.waitForSelector("[data-testid=after-exam]");
    check(!(await page.isVisible("[data-testid=readiness-card]")) && (await page.textContent("[data-testid=after-exam]")).includes("adhésion libre, de 5 à 15 €"),
      "après le partiel : « Changement du site » à la place de la jauge");
    await shot("09c-apres-partiel");
    await page.click("[data-testid=after-exam] .after-exam-close");
    await page.reload();
    await page.waitForSelector("[data-quest=ancrage] .quest-count");
    check(!(await page.isVisible("[data-testid=after-exam]")), "après le partiel : message masqué, il ne revient pas");
    // Pass de combat (30/11, remplace le Parcours) : paliers débloqués par l'XP de la saison, récompenses à réclamer.
    check(!(await page.isVisible(".pass-zone")), "accueil : le pass n'encombre pas l'accueil");
    // Cache en mémoire : changer de page ne retélécharge ni la bibliothèque de QCM ni la progression (cartes, historique).
    const refetch = { library: 0, cards: 0, attempts: 0 };
    const onRequest = (r) => {
      const u = r.url();
      if (u.includes("/questions_with_tags")) refetch.library++;
      else if (u.includes("/rest/v1/cards")) refetch.cards++;
      else if (u.includes("/rest/v1/attempts")) refetch.attempts++;
    };
    page.on("request", onRequest);
    backend.db.passStart = new Date(Date.now() - 86400000).toISOString();
    backend.db.passBonusXp = 4500; // de quoi atteindre le palier 8 (4 200 XP : gel de la voie Légendaire)
    const freezesBefore = [...backend.db.streak_freezes];
    // Ouverture de la saison : écran « Hémato vs Pneumo » sur l'accueil tant qu'aucune équipe n'est choisie (« Plus tard » pour la session).
    page.off("request", onRequest);
    await page.reload();
    await page.waitForSelector("[data-season-start] [data-pick-team=hemato]");
    await shot("12a-ouverture-saison");
    await page.click(".season-start-later");
    await page.waitForSelector("[data-season-start]", { state: "detached" });
    check(true, "saison 2 : écran d'ouverture avec le choix du camp, repoussable");
    await page.waitForTimeout(1500); // la page d'accueil finit de charger (bibliothèque, progression) avant la mesure du cache
    await page.waitForSelector(".nav [data-testid=pass-dot]");
    check(/^([1-9]|9\+)$/.test(await page.textContent(".nav [data-testid=pass-dot]")), "pass de combat : pastille rouge sur l'onglet « Pass » quand une récompense est à récupérer");
    await shot("12-pastille-pass");
    page.on("request", onRequest);
    await page.click(".nav >> text=Pass");
    await page.waitForSelector(".pass-zone");
    check(await page.locator(".pass-zone").count() === 5 && await page.isVisible(".pass-zone[data-zone='1'] >> text=Trachée")
      && await page.isVisible(".pass-zone[data-zone='5'] >> text=Moelle osseuse"), "pass de combat : carte en 5 zones (Trachée → Moelle osseuse)");
    check(await page.locator(".pass-reward[data-track=free][data-state=ready]").count() >= 3
      && await page.locator(".pass-reward[data-track=legend][data-state=ready]").count() >= 3, "pass de combat : paliers atteints à récupérer dans les deux voies (compte adhérent)");
    // Choix de l'équipe depuis la page du pass (définitif), puis tout récupérer.
    await page.click("[data-team-picker] [data-pick-team=pneumo]");
    await page.waitForSelector(".pass-team[data-team=pneumo]");
    check(backend.db.seasonTeams.some((t) => t.team === "pneumo"), "pass de combat : équipe Pneumo choisie");
    check(await page.evaluate(() => localStorage.getItem("lmdp-theme-souffle-sang")) === "pneumo", "pass de combat : choisir son équipe applique son thème");
    check(await page.isVisible(".pass-zone[data-zone='5'] >> text=Plèvre") && await page.isVisible(".pass-zone[data-zone='4'] >> text=L'Embolie pulmonaire"),
      "pass de combat : les zones suivent l'équipe (Team Pneumo : Trachée → Plèvre)");
    check(await page.isVisible(".pass-row[data-tier='6'] [data-track=legend] >> text=Mme Spiromètre")
      && await page.isVisible(".pass-row[data-tier='5'] [data-track=legend] >> text=Coffre en bois"), "pass de combat : skin de l'équipe Pneumo et coffre en bois sur la carte");
    await shot("12-pass-de-combat");
    await page.click("[data-claim-all]");
    await page.waitForSelector("[data-pass-toast]");
    await page.waitForSelector(".nav [data-testid=pass-dot]", { state: "detached" });
    check(true, "pass de combat : la pastille de l'onglet disparaît une fois tout récupéré");
    const mine = backend.db.passClaims.length;
    check(mine >= 6 && backend.db.passClaims.some((c) => c.track === "legend") && backend.db.streak_freezes.length > freezesBefore.length,
      `pass de combat : « Tout récupérer » verse les récompenses des deux voies (${mine} paliers)`);
    check(backend.db.purchases.some((x) => x.item_id === "cadre-mme-spirometre") && backend.db.chests.some((c) => c.rarity === "bois"),
      "pass de combat : skin Mme Spiromètre (team Pneumo) et coffre en bois reçus");
    // Classement : camp de chaque joueur (pseudo en couleur) et score des équipes en haut de Communauté (01/12).
    page.off("request", onRequest);
    const meId = await page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes("auth-token")))).user.id);
    const meProfile = backend.db.profiles.find((x) => x.id === meId);
    const promoBefore = meProfile.promo_id;
    meProfile.promo_id = promoBefore || backend.db.promos[0].id; // le classement de la promo a besoin d'une promo
    await page.goto(BASE + "/classement");
    await page.waitForSelector("[data-team-score]");
    await page.waitForSelector(".board-row");
    check(await page.isVisible("[data-team-xp=pneumo]") && await page.locator(".board-name[data-team=pneumo]").count() >= 1,
      "classement : score des équipes en haut de Communauté, pseudo des joueurs à la couleur de leur camp");
    await shot("12b-classement-equipes");
    // Saison longue jusqu'aux partiels (17/12) et Agenda : planning de la fac de la promo + sessions personnelles.
    {
      const pr = backend.db.promos.find((x) => x.id === meProfile.promo_id);
      const dayIso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("sv-SE"); };
      pr.season_from = new Date(Date.now() - 40 * 86400e3).toISOString();
      pr.season_until = new Date(Date.now() + 20 * 86400e3).toISOString();
      await page.goto(BASE + "/classement");
      await page.waitForSelector("[data-testid=long-season]");
      check((await page.textContent("[data-testid=season-countdown]")).includes("Fin dans 20 jours")
        && await page.isVisible(".board-filters >> text=Cette saison"), "classement : saison longue jusqu'à la fin des partiels (pas de remise à zéro au 1er)");
      backend.db.agenda_events.push(
        { id: "ev-partiel", promo_id: pr.id, starts_on: dayIso(10), ends_on: dayIso(11), start_time: "09:00:00", end_time: null, title: "Partiels de neuro", kind: "partiel", note: null },
        { id: "ev-cours", promo_id: pr.id, starts_on: dayIso(0), ends_on: null, start_time: "08:00:00", end_time: "10:00:00", title: "Cours d'anatomie", kind: "cours", note: "Amphi A" },
        { id: "ev-autre-promo", promo_id: "autre", starts_on: dayIso(0), ends_on: null, start_time: null, end_time: null, title: "Cours d'une autre promo", kind: "cours", note: null });
      check(!(await page.isVisible(".nav a[href='/agenda']")), "agenda : pas dans la barre d'onglets du téléphone");
      await page.setViewportSize({ width: 1280, height: 800 });
      check(await page.isVisible(".nav a[href='/agenda']"), "agenda : dans la barre latérale de l'ordinateur");
      await page.click(".nav a[href='/agenda']"); await page.waitForSelector("[data-testid=agenda-grid]");
      check(await page.isVisible(".nav a[href='/agenda'].active"), "agenda : onglet allumé");
      await page.setViewportSize({ width: 390, height: 844 }); await page.goto(BASE + "/");
      await page.click(".nav >> text=Moi"); await page.click(".me-row[href='/agenda']");
      await page.waitForSelector("[data-testid=agenda-grid]");
      check((await page.textContent("[data-testid=agenda-next-exam]")).includes("Dans 10 jours"), "agenda : compte à rebours du prochain partiel");
      const dayText = await page.textContent("[data-testid=agenda-day]");
      check(dayText.includes("Cours d'anatomie") && dayText.includes("Amphi A") && !dayText.includes("autre promo"),
        "agenda : planning de la fac de sa promo seulement, détail du jour");
      await page.click("button:has-text('+ Ajouter une session')");
      await page.click("[data-testid=agenda-form] >> text=Travail autonome");
      await page.fill("[data-testid=agenda-form] input[placeholder^='Ex.']", "Fiches de neuro");
      await page.fill("[data-testid=agenda-form] input[type=time] >> nth=0", "14:00");
      await page.selectOption("[data-testid=agenda-form] select", "2");
      await page.click("[data-testid=agenda-form] button[type=submit]");
      await page.waitForSelector("[data-testid=agenda-mine] >> text=Fiches de neuro");
      const mineRows = backend.db.agenda_sessions.filter((x) => x.user_id === meId);
      check(mineRows.length === 2 && mineRows.every((x) => x.kind === "autonome" && x.start_time === "14:00") && mineRows[1].day === dayIso(7),
        "agenda : ajouter une session de travail autonome, répétée chaque semaine");
      await page.click("[data-testid=agenda-mine] input[type=checkbox]");
      await page.waitForSelector("[data-testid=agenda-mine] .agenda-item.done");
      check(backend.db.agenda_sessions.filter((x) => x.done).length === 1, "agenda : cocher une session faite");
      await shot("12c-agenda");
      await page.click(".agenda-toolbar >> text=À venir");
      await page.waitForSelector("[data-testid=agenda-upcoming]");
      const up = await page.textContent("[data-testid=agenda-upcoming]");
      check(up.includes("Partiels de neuro") && up.includes("Fiches de neuro") && up.includes("Fin de la saison"), "agenda : liste « À venir » (fac, sessions, fin de saison)");
      await page.click(".agenda-toolbar >> text=Mois");
      await page.click("[data-testid=agenda-mine] .agenda-del");
      await page.waitForFunction(() => !document.querySelector("[data-testid=agenda-mine]"));
      check(backend.db.agenda_sessions.length === 1, "agenda : supprimer une session");
      backend.db.agenda_events = []; backend.db.agenda_sessions = [];
      pr.season_from = null; pr.season_until = null;
    }
    meProfile.promo_id = promoBefore;
    await page.click(".nav >> text=Pass");
    await page.waitForSelector(".pass-zone");
    page.on("request", onRequest);
    await page.click(".nav >> text=Accueil");
    page.off("request", onRequest);
    check(refetch.library === 0 && refetch.cards === 0 && refetch.attempts === 0,
      `cache : Accueil → Pass → Accueil sans retélécharger la bibliothèque ni la progression (${JSON.stringify(refetch)})`);
    backend.db.passBonusXp = 0;
    backend.db.passStart = null;
    // On retire ce que le pass a versé : la suite du parcours compte les gels, coffres et pièces du joueur.
    backend.db.streak_freezes = backend.db.streak_freezes.filter((f) => !(f.price === 0 && freezesBefore.indexOf(f) === -1));
    backend.db.chests = backend.db.chests.filter((c) => !String(c.source).startsWith("pass-"));
    backend.db.bonuses = backend.db.bonuses.filter((x) => !String(x.id).startsWith("pass-"));
    await page.waitForSelector("[data-daily]");
    // Quêtes du jour : 14 réponses aujourd'hui → « Échauffement » (10 QCM) est terminée, pas « Petit boulot » (15).
    check(await page.isVisible("[data-daily=petit-boulot] >> text=14 / 15"), "progression d'une quête du jour");
    const xpBefore = await page.textContent(".player-meta");
    await page.click("[data-daily=echauffement] >> text=Réclamer");
    await page.waitForSelector("[data-daily=echauffement] >> text=Réclamée");
    check(backend.db.quest_claims.length === 1 && backend.db.quest_claims[0].xp === 50, "récompense de quête réclamée (+50 XP)");
    check(await page.textContent(".player-meta") !== xpBefore, "l'XP de la quête s'ajoute au profil");
    await shot("12-accueil");
    await page.click(".nav >> text=Moi"); await page.click(".me-row[href='/classement']");
    await page.click(".modes >> text=Statistiques");
    await page.waitForSelector(".hero .big");
    check(await page.locator(".nav a.active").textContent() === "Moi", "classement, rang et statistiques rangés sous l'onglet Moi");
    check(Number(await page.textContent(".hero .big")) === due, "la page Progression reprend l'ancrage du jour");
    await page.click(".nav >> text=Accueil");
    await page.click("text=Lancer l'ancrage");
    await page.waitForSelector(".badge:has-text('Ancrage')");
    check(true, "le bouton de l'accueil lance directement l'ancrage");
    await page.click("text=Quitter");
    await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
    await page.click(".train-tabs >> text=Ancrage");
    await page.waitForSelector("text=Réviser maintenant");
    await shot("13-ancrage");
    // Filtre de l'ancrage par matière puis SEPI (25/11) : « Toutes les matières » par défaut, une matière réduit les QCM à revoir.
    {
      const ueTags = backend.db.tags.filter((t) => t.category === "UE");
      check(!(await page.isVisible("[data-testid=anchor-filter]")) || ueTags.length > 1, "ancrage : pas de filtre avec une seule matière en ancrage");
      // Un QCM dû passe provisoirement dans une 2e matière, avec un SEPI : le filtre apparaît.
      const me = backend.db.question_reports[0].user_id; // Lounis
      const card = backend.db.cards.find((c) => c.user_id === me && c.state === "ancrage" && new Date(c.due) <= new Date()
        && c.question_id !== backend.db.question_reports[0].question_id);
      const ue2 = { id: "ue-test-ancrage", name: "Zoologie test", category: "UE", color: null, level: "D1" };
      const sepi2 = { id: "sepi-test-ancrage", name: "Zoologie · SEPI 7", category: "SEPI", color: null };
      backend.db.tags.push(ue2, sepi2);
      const oldLinks = backend.db.question_tags.filter((qt) => qt.question_id === card.question_id && ueTags.some((t) => t.id === qt.tag_id));
      backend.db.question_tags = backend.db.question_tags.filter((qt) => !oldLinks.includes(qt));
      backend.db.question_tags.push({ question_id: card.question_id, tag_id: ue2.id }, { question_id: card.question_id, tag_id: sepi2.id });
      await page.reload();
      await page.waitForSelector("text=Réviser maintenant");
      await page.waitForSelector("[data-testid=anchor-filter]");
      const total = Number(await page.textContent(".hero .big"));
      check(await page.isVisible("[data-testid=anchor-filter] .chip.on:has-text('Toutes les matières')"), "ancrage : « Toutes les matières » par défaut");
      await page.click("[data-testid=anchor-filter] .chip:has-text('Zoologie test')");
      check(Number(await page.textContent(".hero .big")) === 1 && (await page.textContent(".hero .eyebrow")).includes("Zoologie test"),
        `ancrage filtré sur une matière : 1 QCM à revoir sur ${total}`);
      check(await page.isVisible("[data-testid=anchor-filter] .anchor-sepis") === false, "une seule catégorie de SEPI : pas de 2e ligne");
      await page.click("text=Réviser maintenant");
      await page.waitForSelector(".badge:has-text('Ancrage')");
      check((await page.locator(".strip-n").count()) === 1, "« Réviser maintenant » ne lance que les QCM de la matière choisie");
      await page.click("text=Quitter");
      await page.waitForSelector("[data-testid=anchor-filter]");
      await page.click("[data-testid=anchor-filter] .chip:has-text('Toutes les matières')");
      check(Number(await page.textContent(".hero .big")) === total, "ancrage : retour à toutes les matières");
      await shot("13b-ancrage-filtre");
      // Retirer d'un coup les QCM d'une matière (30/11) : confirmation, cartes supprimées, les autres matières restent.
      const savedCard = { ...backend.db.cards.find((c) => c.user_id === me && c.question_id === card.question_id) };
      await page.click("[data-testid=anchor-filter] .chip:has-text('Zoologie test')");
      await page.click("[data-testid=anchor-clear]");
      await page.waitForFunction(() => !document.querySelector("[data-testid=anchor-filter]") || document.querySelector("[data-testid=anchor-filter] .chip.on")?.textContent?.includes("Toutes"));
      await page.waitForTimeout(300);
      check(!backend.db.cards.some((c) => c.user_id === me && c.question_id === card.question_id) && Number(await page.textContent(".hero .big")) === total - 1,
        "ancrage : « Retirer de l'ancrage » vide une matière, les autres restent");
      backend.db.cards.push(savedCard);
      backend.db.question_tags = backend.db.question_tags.filter((qt) => qt.question_id !== card.question_id || (qt.tag_id !== ue2.id && qt.tag_id !== sepi2.id));
      backend.db.question_tags.push(...oldLinks);
      backend.db.tags = backend.db.tags.filter((t) => t !== ue2 && t !== sepi2);
      await page.reload();
      // Tout retirer d'un coup (02/12) : toutes matières, les QCM ancrés restent.
      const savedAll = backend.db.cards.filter((c) => c.user_id === me).map((c) => ({ ...c }));
      const anchoredBefore = savedAll.filter((c) => c.state === "ancre").length;
      await page.waitForSelector("[data-testid=anchor-clear-all]");
      await page.click("[data-testid=anchor-clear-all]");
      await page.waitForSelector("[data-testid=anchor-clear-all]", { state: "detached" });
      const left = backend.db.cards.filter((c) => c.user_id === me);
      check(!left.some((c) => c.state === "ancrage") && left.filter((c) => c.state === "ancre").length === anchoredBefore,
        "ancrage : « Retirer tout mon ancrage » vide tout l'ancrage, les QCM ancrés restent");
      backend.db.cards = backend.db.cards.filter((c) => c.user_id !== me).concat(savedAll);
      await page.reload();
    }

    // Classement : Lounis rejoint sa promo, et l'admin ajoute une promo
    await page.click(".nav >> text=Moi"); await page.click(".me-row[href='/classement']");
    await page.waitForSelector("text=Choisis ta promo");
    await page.selectOption(".board-settings select", { label: "D1 2026-2027" });
    await page.waitForSelector(".board-row.me:has-text('Lounis')");
    check(await page.locator(".board-row.me .board-grade .rank-icon").count() === 1, "classement : le grade de chaque joueur est affiché à côté de son nom");
    check(await page.isVisible(".podium .medal-or:has-text('Lounis')"), "classement : Lounis premier de sa promo");
    // Récap du mois : diapos à faire défiler, matière n°1, classement, partage à la fin
    await page.goto(`${BASE}/recap`);
    await page.waitForSelector(".recap-story[data-slide=intro]");
    check(/Ton mois de/.test(await page.textContent(".recap-slide")), "récap : diapo d'ouverture du mois");
    await page.click(".recap-tap.next");
    await page.waitForSelector(".recap-story[data-slide=qcm]");
    check(/\d+/.test(await page.textContent(".recap-big")), "récap : nombre de QCM du mois");
    await page.screenshot({ path: path.join(OUT, "24-recap.png") });
    for (let k = 0; k < 10 && !(await page.isVisible(".recap-story[data-slide=fin]")); k++) await page.click(".recap-tap.next");
    check(await page.isVisible("text=Partager mon récap à mes amis") && await page.locator(".recap-bars span").count() >= 6, "récap : dernière diapo avec le partage à ses amis");
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.click("text=Partager mon récap à mes amis");
    await page.waitForSelector("text=Message copié");
    const sent = await page.evaluate(() => navigator.clipboard.readText());
    check(/Mon mois de .* QCM/.test(sent) && sent.includes("/rejoindre/inscription"), "récap : message pour les amis avec le lien d'inscription");
    await page.goto(`${BASE}/classement`);
    await page.waitForSelector(".board-row.me");
    await page.goto(`${BASE}/admin/promos`);
    await page.fill("input[placeholder='D1 2026-2027']", "D1 2027-2028");
    await page.click("button:has-text('Ajouter')");
    await page.waitForSelector("li:has-text('D1 2027-2028')");
    check(backend.db.promos.length === 2, "l'admin ajoute une promo");
    await page.fill(".field:has-text('2e') input", "Un stéthoscope");
    await page.click("text=Enregistrer les lots");
    await page.waitForSelector("text=Lots enregistrés");
    check(backend.db.leaderboard_prizes.find((x) => x.rank === 2).label === "Un stéthoscope", "l'admin modifie les lots du mois");
    await page.goto(`${BASE}/admin/invitations`);
    await page.fill("input[placeholder='Instagram']", "Instagram");
    await page.selectOption(".field:has-text('Promo attribuée') select", { label: "D1 2026-2027" });
    await page.click("button:has-text('Créer le lien')");
    await page.waitForSelector("li:has-text('/rejoindre/instagram')");
    check(backend.db.invite_links.length === 1 && backend.db.invite_links[0].code === "instagram", "l'admin crée un lien d'inscription");

    // Étudiant : pas d'accès admin
    await page.goto(`${BASE}/moi`); await page.click("button:has-text('Déconnexion')");
    await page.fill("input[autocomplete=username]", "amine");
    await page.fill("input[type=password]", "secret123");
    await page.click("button:has-text('Se connecter')");
    // Première connexion : choix du mot de passe obligatoire
    await page.waitForSelector("text=choisis ton propre mot de passe");
    check(!(await page.isVisible(".nav")), "première connexion : le site reste caché tant que le mot de passe n'est pas choisi");
    await page.fill("input[autocomplete=new-password] >> nth=0", "amine-perso1");
    await page.fill("input[autocomplete=new-password] >> nth=1", "amine-perso2");
    await page.click("text=Enregistrer le mot de passe");
    check(await page.isVisible("text=pas identiques"), "confirmation différente refusée");
    await page.fill("input[autocomplete=new-password] >> nth=1", "amine-perso1");
    await page.click("text=Enregistrer le mot de passe");
    await page.waitForSelector("text=Bonjour Amine");
    await shot("17-premiere-connexion");
    check([...backend.db.profiles].find((x) => x.username === "amine").must_change_password === false, "mot de passe choisi à la première connexion");
    check(!(await page.isVisible(".nav >> text=Admin")), "un étudiant ne voit pas le menu Admin");
    await page.goto(`${BASE}/admin`);
    await page.waitForSelector("text=Bonjour Amine");
    check(true, "/admin redirige un étudiant vers l'accueil");
    check((await page.textContent("[data-quest=ancrage] .quest-count")).trim() === "0", "la progression de Lounis n'est pas visible par Amine");
    await page.goto(`${BASE}/classement`);
    // Un étudiant choisit sa promo une seule fois : confirmation, puis plus de liste de choix.
    let promoDialog = "";
    page.once("dialog", (d) => { promoDialog = d.message(); });
    await page.selectOption(".board-settings select", { label: "D1 2026-2027" });
    await page.waitForSelector(".board-row.me:has-text('Amine')");
    await page.waitForSelector(".board-settings .my-promo");
    check(/définitif/.test(promoDialog) && !(await page.isVisible(".board-settings select")), "promo : choix définitif confirmé, plus de liste pour l'étudiant");
    const amine = backend.db.profiles.find((x) => x.username === "amine");
    const lockRes = await page.evaluate(async ([url, key]) => {
      const token = JSON.parse(Object.entries(localStorage).find(([k]) => k.includes("auth-token"))[1]).access_token;
      const r = await fetch(url + "/rest/v1/rpc/set_my_promo", { method: "POST", headers: { apikey: key, Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ p_promo: null }) });
      return r.status;
    }, ["http://fake.supabase.test", "test"]);
    check(lockRes === 400 && amine.promo_id, "promo : impossible d'en changer une fois choisie (" + lockRes + ")");
    check(await page.isVisible(".board-row:has-text('Lounis')"), "Amine voit Lounis dans le classement de sa promo");
    // Carte joueur : en cliquant sur Lounis, son niveau, ses stats et ses succès, et le bouton pour l'ajouter en ami
    await page.click(".board-row:has-text('Lounis') .player-link");
    await page.waitForSelector(".player-card[data-player=Lounis]");
    check(/QCM répondus/.test(await page.textContent(".player-stats")) && await page.locator(".pc-badge").count() >= 1
      && await page.isVisible("text=Ajouter en ami"), "carte joueur : stats, succès enregistrés et ajout en ami");
    await page.screenshot({ path: path.join(OUT, "25-carte-joueur.png"), fullPage: true });
    await page.goBack();
    await page.waitForSelector(".board-row:has-text('Lounis')");
    check(await page.isVisible(".prize-banner:has-text('Collège')"), "les lots du mois sont affichés");
    check(await page.isVisible(".prize-list img.prize-img[src='/lots/college-neurologie.jpg']"), "le lot du 1er est illustré par son image");
    if (await page.isVisible(".prize-banner.warmup")) {
      // Avant la saison 1 (novembre 2026) : échauffement, sans lots sur le podium.
      check(await page.isVisible(".prize-banner:has-text('Saison 1 dans')") && !(await page.isVisible(".podium-prize")),
        "échauffement avant la saison 1 : compte à rebours, pas de lot sur le podium");
    } else {
      check(await page.isVisible(".podium .medal-or .podium-prize:has-text('Collège')"), "le 1er du mois voit son lot sur le podium");
    }
    check(!(await page.isVisible(".podium:has-text('Amine')")), "un joueur à 0 XP ne monte pas sur le podium");
    await shot("18-classement");
    await page.click(".chip:has-text('Tout le site')");
    await page.waitForSelector(".board-promo:has-text('D1 2026-2027')");
    check(true, "classement de tout le site, avec la promo de chacun");
    check(!(await page.isVisible("text=Apparaître dans le classement")) && await page.isVisible(".board-row:has-text('Amine')"),
      "tout le monde apparaît au classement, même à 0 XP, sans option pour se masquer");
    const lounis = backend.db.profiles.find((x) => x.username === "lounis");
    lounis.leaderboard_visible = false;
    await page.click(".chip:has-text('Cette semaine')");
    await page.click(".chip:has-text('Depuis toujours')");
    await page.waitForFunction(() => !document.querySelector(".board")?.innerText.includes("Lounis"));
    check(true, "un compte retiré par l'admin (démo) n'apparaît plus au classement");
    lounis.leaderboard_visible = true;

    // Dossier progressif fait par Amine : questions débloquées une à une
    // Dossiers rangés par matière : un second dossier, rattaché à une UE, fait apparaître le tri.
    const ueCardio = backend.db.tags.find((t) => t.name === "UE 2 - Cardio" && t.category === "UE");
    const model = backend.db.questions.find((q) => q.case_id);
    const extraCase = { id: "dp-tri-matiere", bank_id: null, title: "Syncope à l'effort", intro: "Mme S., 70 ans.", image_url: null, source: null, created_at: new Date().toISOString() };
    const extraQ = { ...model, id: "q-tri-matiere", case_id: extraCase.id, case_step: 1 };
    backend.db.case_files.push(extraCase);
    // Lien vers l'article du TD (PDF privé, lien signé)
    const dp = backend.db.case_files.find((c) => c.title.includes("Douleur thoracique"));
    dp.article_path = "lca/td-article-test.pdf";
    dp.no_ancrage = true; // dossier sans ancrage (TD de LCA), vérifié plus bas
    backend.db.questions.push(extraQ);
    backend.db.question_tags.push({ question_id: extraQ.id, tag_id: ueCardio.id });
    await page.click(".nav >> text=S'entraîner"); await page.click(".nav-sub .nav-sub-name:text-is('QCM')"); await trainTo(page);
    await page.goto(`${BASE}/dossiers`);
    await page.waitForSelector(".case-group-title:has-text('UE 2 - Cardio')");
    check(await page.isVisible(".case-group-title:has-text('Autres')"), "dossiers rangés par matière (dossier sans UE dans « Autres »)");
    await page.click(".case-filter button.chip:has-text('UE 2 - Cardio')");
    check(await page.locator(".case-tile").count() === 1 && await page.isVisible(".case-tile:has-text('Syncope')"), "filtre des dossiers par matière");
    // S'entraîner → Format « Dossiers progressifs » : liste des dossiers, ouverture directe, « Retour » garde les choix.
    await page.goto(`${BASE}/libre`);
    await trainTo(page, "source");
    await page.click(".pick:has-text('Dossiers progressifs')");
    await page.waitForSelector(".train-case");
    await shot("06c-entrainer-dossiers");
    await page.click(".train-case:has-text('Syncope')");
    await page.waitForSelector(".correction-choice:has-text('Syncope')");
    check(true, "S'entraîner : un dossier choisi s'ouvre directement");
    await page.click(".correction-choice button:text-is('Retour')");
    await page.waitForSelector(".train-case");
    check(await page.isVisible(".pick.on:has-text('Dossiers progressifs')"), "S'entraîner : retour d'un dossier, le format choisi est gardé");
    // S'entraîner → Format « Annales par sujet » : une annale (tag « Annales ») se lance en entier, dans son ordre.
    {
      const sqi = { id: "tag-sqi-2022", name: "SQI Test 2022", category: "Annales", color: null, level: null };
      backend.db.tags.push(sqi);
      const iso = backend.db.questions.filter((q) => !q.case_id).slice(0, 3);
      iso.forEach((q) => backend.db.question_tags.push({ question_id: q.id, tag_id: sqi.id }));
      await page.goto(`${BASE}/libre`); await page.reload();
      await trainTo(page, "source");
      await page.click(".pick:has-text('Annales par sujet')");
      await page.waitForSelector(".train-case:has-text('SQI Test 2022')");
      check(/3 QCM/.test(await page.textContent(".train-case:has-text('SQI Test 2022')")), "annales par sujet : nombre de QCM de l'annale");
      await page.click(".train-case:has-text('SQI Test 2022')");
      await shot("06d-entrainer-annales");
      await page.click(".start-btn:has-text('annale')");
      await page.waitForSelector(".badge:has-text('SQI Test 2022')");
      check(await page.locator(".strip button").count() === 3, "annales par sujet : toute l'annale est lancée");
      await page.click(".session button.link:has-text('Quitter')");
      await page.waitForSelector(".train-case");
      backend.db.tags = backend.db.tags.filter((t) => t.id !== sqi.id);
      backend.db.question_tags = backend.db.question_tags.filter((qt) => qt.tag_id !== sqi.id);
    }
    await page.goto(`${BASE}/dossiers`);
    await page.waitForSelector(".case-filter");
    await shot("17b-dossiers-matieres");
    await page.click(".case-filter button.chip:has-text('Toutes les matières')");
    backend.db.case_files = backend.db.case_files.filter((c) => c.id !== extraCase.id);
    backend.db.questions = backend.db.questions.filter((q) => q.id !== extraQ.id);
    backend.db.question_tags = backend.db.question_tags.filter((qt) => qt.question_id !== extraQ.id);
    await page.click(".case-tile:has-text('Douleur thoracique')");
    await page.waitForSelector("text=Comment veux-tu être corrigé ?");
    await page.waitForSelector(`a.article-link[href='/lecture/${dp.id}']`);
    check(true, "dossier de TD : lien vers l'article");

    // Lecteur d'article : PDF affiché, traduction au clic, liste de vocabulaire, export Anki
    {
      const maker = await browser.newPage();
      await closeFx(maker); await closeNotice(maker);
      await maker.setContent("<p style='font:20px Arial'>The adjusted odds ratio was striking for the banana cohort.</p><p style='font:20px Arial'>Acute myocar-<br>dial infarction was ruled out.</p><p style='font:20px Arial'>Smoking increases severe pulmonary fibrosis (PF). PF risk was high (NPV 99%).</p>");
      backend.files.set("fiches/lca/td-article-test.pdf", { data: await maker.pdf({ format: "A5" }), type: "application/pdf" });
      await maker.close();
      await ctx.route("https://api.mymemory.translated.net/**", (r) => r.fulfill({ status: 200, contentType: "application/json",
        headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ responseData: { translatedText: "Banana Republic" }, responseStatus: 200,
          matches: [{ segment: "banana", translation: "Banana Republic", quality: 80, "created-by": "Wikipedia" }, { segment: "banana", translation: "banane", quality: 70, "created-by": "MT!" }] }) }));
      const reader = await ctx.newPage();
      await closeFx(reader); await closeNotice(reader);
      reader.on("pageerror", (e) => errors.push(e.message));
      await reader.goto(`${BASE}/lecture/${dp.id}`);
      await reader.waitForSelector(".article-page canvas");
      await reader.waitForSelector(".textLayer span.w:text-is('banana')");
      check(true, "lecteur : l'article s'affiche, découpé en mots");
      await reader.hover(".textLayer span.w:text-is('odds')");
      await reader.waitForTimeout(600);
      check(await reader.locator(".word-pop").count() === 0, "lecteur : rien au simple survol, la traduction vient au clic");
      await reader.click(".textLayer span.w:text-is('odds')");
      await reader.waitForSelector(".word-pop .word-fr");
      check((await reader.textContent(".word-pop")).includes("odds ratio (rapport de cotes)"), "lecteur : glossaire LCA et expression « odds ratio »");
      // Mot coupé en fin de ligne : les deux morceaux donnent le mot entier
      await reader.click(".textLayer span.w:text-is('dial')");
      await reader.waitForSelector(".word-pop .word-en:text-is('myocardial')");
      check((await reader.textContent(".word-pop")).includes("myocardique") && await reader.locator(".textLayer span.w.on").count() === 2,
        "lecteur : mot coupé par un retour à la ligne lu en entier");
      // Abréviations : définie dans l'article (PF) ou courante (NPV)
      await reader.click(".textLayer span.w:text-is('PF') >> nth=1");
      await reader.waitForSelector(".word-pop .word-long");
      const pf = await reader.textContent(".word-pop");
      await reader.click(".textLayer span.w:text-is('NPV')");
      await reader.waitForSelector(".word-pop .word-long:has-text('negative predictive value')");
      check(pf.includes("pulmonary fibrosis") && pf.includes("définie dans l'article") && (await reader.textContent(".word-pop")).includes("valeur prédictive négative"),
        "lecteur : abréviations de l'article et abréviations courantes");
      await reader.click(".textLayer span.w:text-is('banana')");
      await reader.waitForSelector(".word-pop .word-fr:text-is('banane')");
      await reader.click(".word-add");
      await reader.waitForSelector(".word-saved");
      check(backend.db.vocab_words.some((w) => w.word === "banana" && w.translation === "banane"), "lecteur : « + Ma liste » enregistre le mot");
      // Un mot cherché 2 fois (à plus d'une minute d'écart) est ajouté tout seul
      await reader.evaluate(() => localStorage.setItem("lmdp-mots-cherches", JSON.stringify({ cohort: { n: 1, t: 0 } })));
      await reader.click(".textLayer span.w:text-is('cohort')");
      await reader.waitForSelector(".word-saved:has-text('tout seul')");
      check(backend.db.vocab_words.some((w) => w.word === "cohort" && w.translation === "cohorte"), "lecteur : mot cherché 2 fois ajouté tout seul");
      await reader.screenshot({ path: path.join(OUT, "17c-lecteur-article.png") });
      await reader.goto(`${BASE}/outils/vocabulaire`);
      await reader.waitForSelector(".vocab-list li:has-text('banana')");
      const [dl] = await Promise.all([reader.waitForEvent("download"), reader.click(".vocab-export button")]);
      const txt = fs.readFileSync(await dl.path(), "utf8");
      check(txt.includes("#deck:La Médecine du Peuple::Vocabulaire anglais") && txt.includes("banana\tbanane"), "vocabulaire : export Anki");
      await reader.close();
    }

    // Jeu Gram + / Gram − : 20 germes, correction à chaque réponse, score final
    {
      const game = await ctx.newPage();
      await closeFx(game); await closeNotice(game);
      game.on("pageerror", (e) => errors.push(e.message));
      await game.goto(`${BASE}/outils`);
      await game.click(".tool-card:has-text('Gram + ou Gram')");
      await game.waitForSelector(".gram-name");
      await game.click(".gram-btn.pos");
      await game.waitForSelector(".gram-feedback");
      check(/Gram [+−]/.test(await game.textContent(".gram-feedback")), "jeu Gram : correction après la réponse");
      // Signaler une erreur dans un outil (16/12) : motif + précision ; taper dans le champ ne déclenche pas les raccourcis du jeu.
      const germ = await game.textContent(".gram-name");
      await game.click("[data-testid=tool-report] >> text=Signaler une erreur");
      await game.click("[data-testid=tool-report] .chip:has-text('Information inexacte')");
      await game.fill("[data-testid=tool-report] textarea", "");
      await game.type("[data-testid=tool-report] textarea", "Forme fausse - cf. SEPI 3 ");
      await game.keyboard.press("Enter");
      check(await game.textContent(".gram-name") === germ, "outils : écrire un signalement ne passe pas au germe suivant");
      await game.click("[data-testid=tool-report] >> text=Envoyer le signalement");
      await game.waitForSelector("[data-testid=tool-report] .report-done");
      const tr = backend.db.tool_reports[0];
      check(backend.db.tool_reports.length === 1 && tr.tool === "gram" && tr.item_id === germ.trim() && tr.reason === "inexact"
        && tr.ue === "Infectiologie" && tr.comment.includes("SEPI 3") && tr.item_label.startsWith(germ.trim()), "outils : élément signalé avec l'outil, l'UE, le motif et la précision");
      await game.click(".gram-next");
      for (let i = 1; i < 20; i++) { await game.click(".gram-btn.neg"); await game.click(".gram-next"); }
      await game.waitForSelector(".gram-end");
      check(/\d+ \/ 20/.test(await game.textContent(".gram-end .big")), "jeu Gram : score sur 20 en fin de partie");
      await game.screenshot({ path: path.join(OUT, "17d-jeu-gram.png") });
      await game.close();
    }

    // Partiels de novembre 2026 : refaire l'épreuve (note au barème) et correction des profs (auto-notation)
    {
      const pt = await ctx.newPage();
      await closeFx(pt); await closeNotice(pt);
      pt.on("pageerror", (e) => errors.push(e.message));
      pt.on("dialog", (d) => d.accept());
      await pt.goto(`${BASE}/libre`);
      await pt.click(".train-tab:has-text('Partiels')");
      await pt.waitForSelector(".partiel-card");
      check(await pt.locator(".partiel-card").count() === 5, "partiels : 5 épreuves (cardio, infectio, LCA, santé publique, médecine légale)");
      await pt.screenshot({ path: path.join(OUT, "17f-partiels.png"), fullPage: true });
      await pt.click("[data-partiel=cardio] >> text=Refaire l'épreuve");
      await pt.waitForSelector("[data-qid=cardio-1]");
      await pt.click("[data-qid=cardio-1] [data-key=B]");
      await pt.click("[data-qid=cardio-1] [data-key=C]");
      await pt.click("button:has-text('Suivante')");
      await pt.waitForSelector("[data-qid=cardio-2]");
      await pt.click("[data-qid=cardio-2] [data-key=B]"); // 1 discordance (C oubliée) → 0,5
      await pt.screenshot({ path: path.join(OUT, "17g-partiel-refaire.png"), fullPage: true });
      await pt.click("text=Rendre ma copie maintenant");
      await pt.waitForSelector("[data-testid=partiel-score]");
      const score = await pt.textContent("[data-testid=partiel-score]");
      check(score.includes("1,5 points sur 39") && score.includes("0,77"), `partiels : note calculée au barème (${score.slice(0, 60)})`);
      check(await pt.isVisible(".partiel-grade.g05"), "partiels : 0,5 point avec 1 discordance");
      await pt.screenshot({ path: path.join(OUT, "17h-partiel-note.png"), fullPage: true });
      await pt.goto(`${BASE}/partiels/lca/correction`);
      await pt.waitForSelector("[data-qid=lca-1]");
      await pt.screenshot({ path: path.join(OUT, "17j-partiel-stats.png") });
      check(await pt.isVisible(".partiel-stats img[src='/partiels-2026/stats-lca.jpg']"), "partiels : répartition des notes de la promo (diapo) dans la correction");
      await pt.click(".partiel-stats button");
      await pt.waitForSelector(".lightbox img[src='/partiels-2026/stats-lca.jpg']");
      await pt.click(".lightbox");
      await pt.click("[data-qid=lca-1] .partiel-self button:has-text('+1')");
      await pt.click("[data-qid=lca-2] .partiel-self button:has-text('+0,5')");
      check((await pt.textContent("[data-testid=partiel-self]")).includes("1,5 pt sur 14"), "partiels : auto-notation de la correction des profs");
      check(await pt.isVisible("[data-qid=lca-5] .opt-tag:has-text('Valide')") && await pt.isVisible(".article-link"), "partiels : correction affichée, lien vers l'article");
      await pt.screenshot({ path: path.join(OUT, "17i-partiel-correction.png") });
      await pt.reload();
      await pt.waitForSelector("[data-qid=lca-1] .partiel-self .chip.on");
      check((await pt.textContent("[data-testid=partiel-self]")).includes("1,5 pt"), "partiels : notes gardées après rechargement");
      await pt.goto(`${BASE}/partiels/cardio/correction`);
      await pt.waitForSelector("[data-qid=cardio-1]");
      check(await pt.locator(".ep-plan .ep-plan-row").count() === 3, "partiels : plan de l'épreuve (2 DP + questions isolées)");
      await pt.click(".ep-plan [data-part='1']");
      await pt.waitForTimeout(1500);
      const partTop = await pt.evaluate(() => Math.round(document.getElementById("part-1").getBoundingClientRect().top));
      check(Math.abs(partTop) < 200, `partiels : le plan mène au DP choisi (${partTop} px du haut)`);
      await pt.evaluate(() => window.scrollTo(0, 0));
      await pt.screenshot({ path: path.join(OUT, "17k-partiel-plan.png"), fullPage: true });
      await pt.close();
    }

    // Atlas de radiologie : images du cours par thème, schéma explicatif pour les cas importants, quiz
    {
      const rx = await ctx.newPage();
      await closeFx(rx); await closeNotice(rx);
      rx.on("pageerror", (e) => errors.push(e.message));
      await rx.goto(`${BASE}/outils`);
      await rx.click(".tool-card:has-text('Atlas de radiologie')");
      await rx.waitForSelector(".radio-img-card");
      await rx.selectOption(".radio-family", { label: "Radiologie interventionnelle (35)" });
      await rx.waitForSelector("[data-image=interv-27]");
      await rx.click("[data-image=interv-27] .radio-schema-btn");
      await rx.waitForSelector("[data-image=interv-27] .radio-schema .ct-slice");
      await rx.click("[data-image=interv-27] .radio-legend button:has-text('Vrai chenal (aorte ascendante)')");
      check(/plus petit/.test(await rx.textContent("[data-image=interv-27] .radio-current")), "radio : schéma explicatif à côté de l'image du cours");
      await rx.screenshot({ path: path.join(OUT, "17e-radio-atlas.png") });
      await rx.click(".chip:has-text('Quiz')");
      await rx.click(".chip:has-text('Deviner la pathologie')");
      check((await rx.textContent(".ecg-title")) === "Quel est le diagnostic ?", "radio : le diagnostic est caché avant la réponse");
      check(await rx.isDisabled(".ecg-validate"), "radio : Valider grisé sans choix");
      await rx.click(".ecg-choice >> nth=0");
      await rx.click(".ecg-validate");
      await rx.waitForSelector(".ecg-verdict");
      await rx.screenshot({ path: path.join(OUT, "17f-radio-quiz.png") });
      await rx.click(".chip:has-text('Repérer une structure')");
      check(/Que désigne le repère/.test(await rx.textContent(".ecg-title")), "radio : quiz « repérer une structure »");
      check((await rx.textContent(".ecg-title")) === "Que désigne le repère « ? » ?" && await rx.isVisible(".radio-marked .radio-mark")
        && /\/radio-quiz\//.test(await rx.getAttribute(".radio-marked img", "src")), "radio : repère sans sa légende, sur l'image aux légendes masquées");
      await rx.screenshot({ path: path.join(OUT, "17g-radio-repere.png") });
      const n = await rx.evaluate(() => Number(document.querySelector(".ecg-quiz-head .muted")?.textContent?.split("/ ")[1]));
      for (let k = 0; k < n; k++) { await rx.click(".ecg-choice >> nth=1"); await rx.click(".ecg-validate"); await rx.click(".radio-next"); }
      check(/\d+ \/ \d+/.test(await rx.textContent(".radio-end .big")), "radio : score en fin de partie");
      await rx.close();
    }

    // Histologie (SEPI 2 hémato) : figures à faire défiler d'un toucher, devinette, quiz sur les coupes sans légende
    {
      const hx = await ctx.newPage();
      await closeFx(hx); await closeNotice(hx);
      hx.on("pageerror", (e) => errors.push(e.message));
      await hx.goto(`${BASE}/outils`);
      await hx.click(".tool-card:has-text('Histologie du sein')");
      await hx.waitForSelector(".histo-slide[data-fig=fig-06]");
      check(await hx.locator(".histo-slide[data-fig=fig-01]").count() === 0, "histologie : coupes seulement, pas de schéma");
      const top = () => hx.evaluate(() => document.querySelector("[data-testid=histo-feed]").scrollTop);
      await hx.click(".histo-slide[data-fig=fig-06] .histo-img img");
      await hx.waitForFunction(() => document.querySelector("[data-testid=histo-feed]").scrollTop > 100);
      check((await top()) > 100, "histologie : toucher l'image fait défiler jusqu'à la suivante");
      await hx.screenshot({ path: path.join(OUT, "17h-histo-apprentissage.png") });
      await hx.waitForTimeout(800); // fin du défilement animé avant de changer de mode
      await hx.click(".histo-check:has-text('Devinette')");
      await hx.waitForFunction(() => document.querySelector("[data-testid=histo-feed]").scrollTop === 0);
      const first = hx.locator(".histo-slide >> nth=0");
      check(await first.locator(".histo-hint").isVisible() && (await first.getAttribute("data-fig")) === "fig-06", "histologie : devinette sur les coupes, légende cachée");
      await first.click();
      check(await first.locator(".histo-text h2").isVisible(), "histologie : le 1er toucher révèle la légende");
      await hx.click(".chip:has-text('Quiz')");
      check((await hx.textContent(".ecg-title")) === "Qu'est-ce que cette coupe ?" && /\/histo\/quiz\//.test(await hx.getAttribute(".histo-quiz-img img", "src")), "histologie : quiz sur une coupe sans légende");
      await hx.click(".ecg-choice >> nth=0"); await hx.click(".ecg-validate");
      await hx.waitForSelector(".ecg-verdict");
      await hx.screenshot({ path: path.join(OUT, "17i-histo-quiz.png") });
      await hx.click(".radio-next");
      for (let k = 1; k < 15; k++) { await hx.click(".ecg-choice >> nth=1"); await hx.click(".ecg-validate"); await hx.click(".radio-next"); }
      check(/\d+ \/ 15/.test(await hx.textContent("[data-testid=histo-score] .big")), "histologie : score sur 15 en fin de partie");
      await hx.close();
    }

    // Histologie digestive (P2) : figures en grand et zoomables, quiz « quelle coupe ? » et « élément pointé »
    {
      const hd = await ctx.newPage();
      await closeFx(hd); await closeNotice(hd);
      hd.on("pageerror", (e) => errors.push(e.message));
      await hd.goto(`${BASE}/outils/histologie-dig`);
      // Étudiant : pas de mode « Défiler les coupes », seulement les deux quiz (12/12).
      await hd.waitForSelector(".ecg-choice");
      check(await hd.locator(".chip:has-text('Défiler')").count() === 0 && await hd.locator("[data-testid=hd-count]").count() === 0,
        "histo dig : pas de mode « Défiler les coupes » pour un étudiant, le quiz s'ouvre directement");
      await hd.goto(`${BASE}/outils/histologie-dig?mode=atlas`);
      await hd.waitForSelector(".ecg-choice");
      check(await hd.locator("[data-testid=hd-count]").count() === 0, "histo dig : ?mode=atlas ne rouvre pas le défilement pour un étudiant");
      await hd.screenshot({ path: path.join(OUT, "17l-histo-dig-atlas.png") });
      await hd.click(".chip:has-text('Quiz : quelle coupe ?')");
      await hd.waitForSelector(".ecg-choice");
      check(await hd.locator(".ecg-choice").count() === 4, "histo dig : quatre organes proposés");
      await hd.keyboard.press("1"); await hd.keyboard.press("Enter");
      await hd.waitForSelector(".ecg-verdict");
      for (let k = 1; k < 15; k++) { await hd.click(".radio-next"); await hd.click(".ecg-choice >> nth=1"); await hd.click(".ecg-validate"); }
      await hd.click(".radio-next");
      check(/\d+ \/ 15/.test(await hd.textContent("[data-testid=hd-score] .big")), "histo dig : score sur 15 en fin de partie");
      await hd.click(".chip:has-text('Quiz : élément pointé')");
      await hd.waitForSelector("[data-testid=hd-mark]", { state: "attached" });
      check(!(await hd.isVisible("[data-testid=hd-mark] b")), "histo dig : structure pointée sans son nom");
      await hd.click(".ecg-choice >> nth=0"); await hd.click(".ecg-validate");
      await hd.waitForSelector("[data-testid=hd-mark] b");
      check(await hd.locator(".hd-occ").count() === 0, "histo dig : après la réponse, nom affiché et légendes du cours dévoilées");
      // Filtre par organe (16/12) : œsophage et estomac séparés, plusieurs organes cochables.
      check(await hd.locator("[data-testid=hd-organs] .chip").count() === 9, "histo dig : « Tous les organes » + 8 organes");
      await hd.click("[data-testid=hd-organs] .chip:has-text('Œsophage')");
      await hd.waitForSelector("[data-testid=hd-organs] .chip.on:has-text('Œsophage')");
      const oeso = await hd.getAttribute("[data-quiz]", "data-quiz");
      check(/^oeso_estomac-0\d\d-0(0\d|1[0-8])-/.test(oeso), "histo dig : « Œsophage » seul → repère d'une figure de l'œsophage (" + oeso + ")");
      await hd.click("[data-testid=hd-organs] .chip:has-text('Estomac')");
      check(await hd.locator("[data-testid=hd-organs] .chip.on").count() === 2, "histo dig : œsophage + estomac cochés ensemble");
      await hd.click(".chip:has-text('Quiz : quelle coupe ?')");
      await hd.click("[data-testid=hd-organs] .chip:has-text('Foie')");
      await hd.waitForSelector("[data-testid=hd-single]");
      check(true, "histo dig : un seul organe à réponse unique → message « ajoute un autre organe »");
      await hd.screenshot({ path: path.join(OUT, "17m-histo-dig-pointe.png") });
      await hd.close();
    }

    // Pointe l'anomalie (P2, dig et loco) : toucher la zone de l'anomalie sur la coupe, puis correction
    {
      const CASES = require("../src/data/imagerieCases.json");
      const ix = await ctx.newPage();
      await closeFx(ix); await closeNotice(ix);
      ix.on("pageerror", (e) => errors.push(e.message));
      await ix.goto(`${BASE}/outils`);
      await ix.click(".tool-card:has-text(\"Pointe l'anomalie\")");
      await ix.waitForSelector("[data-testid=imag-frame] img");
      check(await ix.isDisabled(".ecg-validate"), "imagerie : Valider grisé tant qu'aucun point n'est posé");
      const tapCase = async (good) => {
        const id = await ix.getAttribute("[data-imag]", "data-imag");
        const c = CASES.find((x) => x.id === id);
        const img = ix.locator("[data-testid=imag-frame] img");
        await img.evaluate((el) => el.complete || new Promise((r) => { el.onload = r; }));
        await img.evaluate((el) => el.scrollIntoView({ block: "center" }));
        const box = await img.boundingBox();
        const [cx, cy] = c.targets[0];
        const far = c.targets.every(([tx, ty]) => Math.hypot(tx - 0.02, ty - 0.02) > 0.3) ? [0.02, 0.02] : [0.98, 0.98];
        const [x, y] = good ? [cx, cy] : far;
        await ix.mouse.click(box.x + x * box.width, box.y + y * box.height);
        await ix.click(".ecg-validate");
        await ix.waitForSelector(".ecg-verdict");
        return c;
      };
      const c1 = await tapCase(true);
      check((await ix.textContent(".ecg-verdict")) === "Bien vu !" && (await ix.textContent(".ecg-title")) === c1.title && await ix.isVisible(".imag-zone")
        && /-r\.jpg$/.test(await ix.getAttribute(".histo-quiz-img img", "src")), "imagerie : un toucher dans la zone est juste, avec la zone, le diagnostic et l'image fléchée du cours");
      await ix.screenshot({ path: path.join(OUT, "17j-imagerie-quiz.png") });
      await ix.click(".radio-next");
      await tapCase(false);
      check((await ix.textContent(".ecg-verdict")).startsWith("Raté"), "imagerie : un toucher hors de la zone est faux");
      await ix.click(".radio-next");
      for (let k = 2; k < 15; k++) await tapCase(true).then(() => ix.click(".radio-next"));
      check((await ix.textContent("[data-testid=imag-score] .big")) === "14 / 15", "imagerie : score sur 15 en fin de partie");
      await ix.click(".chip:has-text('Atlas')");
      const STRUCTS = require("../src/data/imagerieStructures.json");
      check(await ix.locator("[data-atlas]").count() === CASES.length + STRUCTS.length, "imagerie : l'atlas montre toutes les coupes et les images de structures");
      // Quelle structure ? : un repère sur une image normale du SEPI de loco, choisir la structure
      await ix.click(".chip:has-text('Quelle structure ?')");
      await ix.waitForSelector("[data-imag-st]");
      const pickStructure = async (good) => {
        const [sid, k] = (await ix.getAttribute("[data-imag-st]", "data-imag-st")).split(":");
        const s = STRUCTS.find((x) => x.id === sid);
        const answer = s.marks[Number(k)][2];
        const choice = good ? answer : s.choices.find((c) => c !== answer);
        await ix.click(`.ecg-choice:text-is("${choice}")`);
        await ix.waitForSelector(".ecg-verdict");
        return s;
      };
      check(await ix.locator("[data-imag-st] .imag-mark").count() === 1, "structure : un seul repère affiché pendant la question");
      const s1 = await pickStructure(true);
      check((await ix.textContent(".ecg-verdict")) === "Bien vu !" && await ix.locator("[data-imag-st] .imag-mark").count() === s1.marks.length
        && await ix.locator(".imag-legend li").count() === s1.marks.length && (await ix.textContent(".radio-caption")) === s1.caption,
        "structure : bonne réponse, puis tous les repères, la légende et la description de l'image");
      await ix.screenshot({ path: path.join(OUT, "17k-imagerie-structure.png") });
      await ix.click(".radio-next");
      await pickStructure(false);
      check((await ix.textContent(".ecg-verdict")).startsWith("Raté : c'est"), "structure : mauvaise réponse corrigée");
      await ix.click(".radio-next");
      for (let k = 2; k < 15; k++) await pickStructure(true).then(() => ix.click(".radio-next"));
      check((await ix.textContent("[data-testid=imag-st-score] .big")) === "14 / 15", "structure : score sur 15 en fin de partie");
      await ix.close();
    }

    // Chimie thérapeutique (pharma, 19/12) : atelier de pharmacomodulation et jeu « Quelle famille ? »
    {
      const ch = await ctx.newPage();
      await closeFx(ch); await closeNotice(ch);
      ch.on("pageerror", (e) => errors.push(e.message));
      await ch.goto(`${BASE}/outils`);
      // L'outil est rattaché à la filière, pas à une UE : invisible en médecine.
      check(await ch.locator(".tool-card:has-text('Chimie thérapeutique')").count() === 0, "chimie : l'outil n'est pas proposé en médecine");
      await ch.evaluate(() => localStorage.setItem("lmdp-filiere-apercu", "pharma"));
      await ch.goto(`${BASE}/outils`);
      await ch.click(".tool-card:has-text('Chimie thérapeutique')");
      await ch.waitForSelector(".tool-card:has-text('Antibiotiques')");
      await ch.click(".tool-card:has-text('Antibiotiques')");
      await ch.waitForSelector(".chem-stage svg");
      // Atelier : le noyau de base est la pénicilline G, et les jauges disent pourquoi.
      check((await ch.textContent(".chem-mol")).includes("Pénicilline G"), "chimie : le noyau péname + benzyle est reconnu comme la pénicilline G");
      check(await ch.locator(".chem-stage line").count() > 10 && !(await ch.innerHTML(".chem-stage")).includes("NaN"), "chimie : la structure est dessinée (liaisons, pas de coordonnée invalide)");
      const voBase = await ch.locator(".chem-gauge:has-text('Absorption digestive') .chem-gauge-bar span.on").count();
      await ch.click(".chem-opt:has-text('α-amino-p-hydroxybenzyle')");
      await ch.waitForSelector(".chem-mol:has-text('Amoxicilline')");
      const voAmox = await ch.locator(".chem-gauge:has-text('Absorption digestive') .chem-gauge-bar span.on").count();
      check(voAmox > voBase, "chimie : l'amoxicilline monte la jauge d'absorption digestive (" + voBase + " → " + voAmox + ")");
      await ch.click(".chem-gauge:has-text('Absorption digestive') .chem-gauge-head");
      check((await ch.textContent(".chem-gauge:has-text('Absorption digestive') .chem-why")).includes("tyrosine"), "chimie : la jauge touchée cite la phrase du cours (analogie avec la tyrosine)");
      await ch.click(".chem-opt:has-text('+ acide clavulanique')");
      check((await ch.textContent(".chem-mol")).includes("AUGMENTIN"), "chimie : amoxicilline + acide clavulanique = AUGMENTIN®");
      // Numérotation des carbones à la demande.
      check(await ch.locator(".chem-stage text.chem-num").count() === 0, "chimie : pas de numérotation tant qu'elle n'est pas demandée");
      await ch.click(".chem-check input");
      await ch.waitForSelector(".chem-stage text.chem-num");
      check(await ch.locator(".chem-stage text.chem-num").count() === 7, "chimie : la numérotation du péname affiche ses 7 positions");
      await ch.screenshot({ path: path.join(OUT, "17n-chimie-atelier.png"), fullPage: true });
      // Céphalosporines et quinolones : autres noyaux, autres positions.
      await ch.click(".chem-familles .chip:has-text('Céphalosporines')");
      await ch.waitForSelector(".chem-pos:has-text('Position 7α')");
      check(await ch.locator(".chem-pos").count() === 3, "chimie : les céphalosporines ont trois zones de pharmacomodulation");
      await ch.click(".chem-opt:has-text('Oxime + aminothiazole')");
      await ch.click(".chem-opt:has-text('Ammonium quaternaire')");
      check((await ch.textContent(".chem-mol")).includes("Céfépime"), "chimie : oxime en 7 + ammonium quaternaire en 3 = céfépime (C4G)");
      await ch.click(".chem-familles .chip:has-text('Quinolones')");
      await ch.waitForSelector(".chem-verrou");
      check((await ch.textContent(".chem-verrou")).includes("3 et 4"), "chimie : les positions 3 et 4 des quinolones sont annoncées verrouillées");
      await ch.click(".chem-opt:has-text('Fluor') >> nth=0");
      await ch.click(".chem-opt:has-text('Pipérazine') >> nth=0");
      await ch.click(".chem-opt:has-text('Cyclopropyle')");
      check((await ch.textContent(".chem-mol")).includes("Ciprofloxacine"), "chimie : F en 6 + pipérazine en 7 + cyclopropyle en 1 = ciprofloxacine");
      await ch.click(".btn-ghost:has-text('Revenir au noyau de base')");
      check((await ch.textContent(".chem-mol")).includes("nalidixique"), "chimie : retour au noyau de base = acide nalidixique");
      // Jeu « Quelle famille ? » : 13 structures, sans légende qui donne la réponse.
      await ch.click(".chem-modes .chip:has-text('Quelle famille ?')");
      await ch.waitForSelector(".chem-choix");
      check(await ch.locator(".chem-choice").count() === 13, "chimie : 13 sous-familles proposées");
      check(await ch.locator(".chem-notes").count() === 0, "chimie : aucune légende sous la structure du quiz (elle donnerait la réponse)");
      for (let k = 0; k < 13; k++) {
        await ch.click(".chem-choice >> nth=0");
        await ch.waitForSelector(".chem-correc");
        check(await ch.locator(".chem-choice.ok").count() === 1, "chimie : la bonne réponse est mise en vert" + (k ? " (" + (k + 1) + ")" : ""));
        await ch.click(".chem-correc .chunky");
      }
      await ch.waitForSelector(".chem-fin");
      check(/\d+ \/ 13/.test(await ch.textContent(".chem-fin h2")), "chimie : score sur 13 en fin de partie");
      check(await ch.evaluate(() => localStorage.getItem("lmdp-familles-record") !== null), "chimie : le record est gardé dans le navigateur");
      await ch.screenshot({ path: path.join(OUT, "17o-chimie-quiz.png"), fullPage: true });
      // Succès « Pharmacomodulateur » : propre à la pharma, décroché par un sans-faute.
      await ch.evaluate(() => localStorage.setItem("lmdp-familles-record", "13"));
      await ch.goto(`${BASE}/succes`);
      await ch.waitForSelector(".ach");
      check(await ch.locator("[data-ach=familles].on").count() === 1
        && (await ch.textContent("[data-ach=familles]")).includes("Pharmacomodulateur"), "chimie : succès « Pharmacomodulateur » débloqué à 13 / 13");
      await ch.evaluate(() => { localStorage.removeItem("lmdp-filiere-apercu"); localStorage.removeItem("lmdp-familles-record"); });
      await ch.goto(`${BASE}/succes`);
      await ch.waitForSelector(".ach");
      check(await ch.locator("[data-ach=familles]").count() === 0, "chimie : le succès n'existe pas en médecine");
      await ch.close();
    }
    delete dp.article_path;
    // Épreuve en plusieurs parties : chaque partie affiche son propre énoncé au-dessus de ses questions.
    dp.parts = [{ from: 1, title: "Partie A : arrivée aux urgences", intro: dp.intro }, { from: 2, title: "Partie B : la suite", intro: dp.intro + " Suite du dossier." }];
    await page.goto(`${BASE}/dossiers`); await page.reload();
    await page.click(".case-tile:has-text('Douleur thoracique')");
    await page.waitForSelector("text=Comment veux-tu être corrigé ?");
    await page.click("button:has-text('Commencer le dossier')");
    await page.waitForSelector(".case-intro:has-text('62 ans')");
    check(await page.isDisabled(".strip-n >> nth=1") && await page.isDisabled(".strip-n >> nth=2"), "questions 2 et 3 verrouillées au départ");
    await shot("19-dossier-progressif");
    await page.click(".opt >> text=ECG 18 dérivations");
    await page.click("button:has-text('Valider')");
    check(!(await page.isDisabled(".strip-n >> nth=1")) && await page.isDisabled(".strip-n >> nth=2"), "la question 2 se débloque après validation de la 1");
    await page.click("text=Question suivante");
    await page.waitForSelector("text=Quel territoire");
    check(await page.isVisible(".case-intro:has-text('62 ans')"), "l'énoncé du dossier reste affiché");
    check(await page.isVisible(".case-intro .case-title:text-is('Partie B : la suite')") && (await page.textContent(".case-intro .eyebrow")).includes("partie 2/2"),
      "épreuve en parties : la question 2 affiche l'énoncé de la partie 2");
    check(await page.isVisible(".case-new-part:has-text('Nouveau dossier')"), "épreuve en parties : repère « Nouveau dossier » au début de la partie 2");
    // Questions de dossier : jamais en ancrage, même après une réponse fausse
    await page.click(".opt >> text=Antérieur");
    await page.click("button:has-text('Valider')");
    check((await page.textContent(".fb-line")).includes("ne partent pas en ancrage") && !(await page.isVisible(".fb-line button:has-text(\"Pas besoin d'ancrage\")")),
      "dossier sans ancrage : message et pas de bouton « Pas besoin d'ancrage »");
    await page.click("text=Question suivante");
    check(!backend.db.cards.some((c) => c.question_id === dpQs[1].id), "dossier sans ancrage : aucune carte créée pour la réponse fausse");
    delete dp.no_ancrage;
    await page.click(".opt >> text=Aspirine");
    await page.click(".opt >> text=Coronarographie en urgence");
    await page.click("button:has-text('Valider')");
    await page.click("text=Terminer");
    await page.waitForSelector("text=Dossier progressif terminé");
    check(backend.db.attempts.filter((a) => dpQs.some((q) => q.id === a.question_id)).length === 3, "les 3 réponses du dossier sont enregistrées");
    await page.click("button:has-text('Terminer')");
    await page.waitForSelector(".case-tile:has-text('Dernier score : 2 / 3')");
    check(true, "le dossier affiche le dernier score");

    // Même dossier en mode examen : réponses figées, aucune correction avant la fin
    const before = backend.db.attempts.length;
    await page.click(".case-tile:has-text('Douleur thoracique')");
    await page.waitForSelector("text=Dossier terminé le");
    check(await page.isVisible("button:has-text('Voir la correction')") && await page.isVisible("button:has-text('Refaire le dossier')"),
      "dossier terminé : voir la correction ou refaire le dossier");
    await page.click("button:has-text('Voir la correction')");
    await page.waitForSelector(".res-head");
    check((await page.textContent(".hero .big")).includes("2 / 3") && await page.locator(".res-head").count() === 3,
      "dossier terminé : correction du dernier essai (2 / 3, 3 questions)");
    await page.click(".res-head >> nth=0");
    await page.waitForSelector(".res-body .case-recall");
    check(/Énoncé du cas/.test(await page.textContent(".res-body .case-recall")) && /62 ans/.test(await page.textContent(".res-body .case-recall")),
      "correction d'un dossier : l'énoncé du cas est rappelé au-dessus de la question");
    await page.click("button:has-text('Retour')");
    await page.click(".choice:has-text('Mode examen')");
    await page.click("button:has-text('Refaire le dossier')");
    await page.waitForSelector(".badge:has-text('mode examen')");
    await page.click(".opt >> text=ECG 18 dérivations");
    await page.click("button:has-text('Valider ma réponse')");
    check(!(await page.isVisible(".feedback")) && !(await page.isVisible(".opt.ok")), "mode examen : pas de correction après la question");
    check(await page.isDisabled(".opt >> nth=1") && !(await page.isDisabled(".strip-n >> nth=1")), "mode examen : réponse figée, question suivante débloquée");
    await page.click("text=Question suivante");
    await page.click(".opt >> text=Inférieur");
    await page.click("button:has-text('Valider ma réponse')");
    await page.click("text=Question suivante");
    await page.click(".opt >> text=Aspirine");
    await page.click(".opt >> text=Coronarographie en urgence");
    await page.click("button:has-text('Valider ma réponse')");
    await shot("20-dossier-examen");
    await page.click("text=Terminer et voir la correction");
    await page.waitForSelector("text=mode examen terminé");
    check(backend.db.attempts.length === before + 3 && (await page.textContent(".hero .big")).includes("3 / 3"),
      "mode examen : correction et enregistrement à la fin (3 / 3)");
    await page.click("button:has-text('Terminer')");
    // Notes des essais précédents du dossier
    await page.click(".case-tile:has-text('Douleur thoracique')");
    await page.waitForSelector(".case-runs li");
    const runs = await page.locator(".case-runs li").allTextContents();
    check(runs.length === 2 && runs[0].includes("3 / 3") && runs[0].includes("Mode examen") && runs[1].includes("2 / 3"),
      "historique des essais du dossier (le plus récent en premier)");
    check(await page.isVisible(".case-runs h3:has-text('meilleure note 3 / 3')"), "meilleure note du dossier affichée");
    await shot("20b-dossier-essais");
    // Dossier interrompu : reprise là où on en était, ou recommencer depuis le début
    await page.click(".choice:has-text('Question après question')");
    await page.click("button:has-text('Refaire le dossier')");
    await page.click(".opt >> text=ECG 18 dérivations");
    await page.click("button:has-text('Valider')");
    await page.click("button.link:has-text('Quitter')");
    await page.waitForSelector(".case-tile:has-text('Douleur thoracique') .case-go:has-text('Reprendre')");
    await page.click(".case-tile:has-text('Douleur thoracique')");
    await page.waitForSelector("button:has-text('Reprendre à la question 2')");
    check(await page.isVisible("button:has-text('Recommencer depuis le début')") && await page.isVisible("text=tu t'es arrêté à la question 1 / 3"),
      "dossier en cours : reprendre ou recommencer");
    await page.click("button:has-text('Reprendre à la question 2')");
    await page.waitForSelector("text=Quel territoire");
    check(await page.isVisible(".badge:has-text('reprise')") && await page.isVisible(".case-intro:has-text('62 ans')"), "reprise du dossier à la question 2, avec l'énoncé");
    { const strip = await page.locator(".strip-n").allTextContents(); const head = await page.locator(".session-head").textContent();
      check(strip.length === 2 && strip[0].trim() === "2" && head.includes("2 / 3"),
        "reprise : les questions gardent leur numéro dans le dossier (2 / 3, et 2 en bas) "); }
    await page.click(".opt >> text=Antérieur");
    await page.click("button:has-text('Valider')");
    await page.click("text=Question suivante");
    await page.click(".opt >> text=Aspirine");
    await page.click(".opt >> text=Coronarographie en urgence");
    await page.click("button:has-text('Valider')");
    await page.click("text=Terminer");
    await page.click("button:has-text('Terminer')");
    await page.click(".case-tile:has-text('Douleur thoracique')");
    await page.waitForSelector(".case-runs li");
    { const r = await page.locator(".case-runs li").allTextContents();
      check(r.length === 3 && r[0].includes("2 / 3") && await page.isVisible("button:has-text('Voir la correction')"), "le dossier repris compte comme un seul essai terminé"); }
    await page.click("button:has-text('Retour')");

    // Épreuve classante : mode examen imposé, durée maximale, envoi automatique à la fin du temps, classement
    {
      // Les essais déjà faits sur ce dossier datent d'avant l'ouverture de l'épreuve.
      for (const a of backend.db.attempts) if (dpQs.some((q) => q.id === a.question_id)) a.created_at = new Date(Date.parse(a.created_at) - 3600000).toISOString();
      const t0 = Date.now();
      dp.available_from = new Date(t0 - 1000).toISOString();
      dp.available_until = new Date(t0 + 86400000).toISOString();
      dp.time_limit_min = 90;
      await page.reload();
      await page.goto(`${BASE}/dossiers`);
      await page.click(".case-tile:has-text('Douleur thoracique')");
      await page.waitForSelector("button:has-text(\"Commencer l'épreuve\")");
      check(!(await page.isVisible("text=Comment veux-tu être corrigé ?")), "épreuve : seul le mode examen est proposé");
      check(await page.isVisible("text=Durée maximale : 1 h 30"), "épreuve : durée maximale annoncée");
      // Début mémorisé il y a 91 minutes : le temps est déjà écoulé, les réponses partent seules.
      await page.evaluate(([id, t]) => localStorage.setItem(`epreuve.debut.${id}`, String(t)), [dp.id, t0 - 91 * 60000]);
      const n0 = backend.db.attempts.length;
      await page.click("button:has-text(\"Commencer l'épreuve\")");
      await page.waitForSelector("text=Temps écoulé");
      const sent = backend.db.attempts.slice(n0);
      check(sent.length === 3 && sent.every((a) => a.mode === "colle" && a.answer.elapsed_ms === 90 * 60000),
        "épreuve : réponses envoyées automatiquement à la fin du temps, durée plafonnée à 1 h 30");
      await page.click("button:has-text('Terminer')");
      await page.click(".case-tile:has-text('Douleur thoracique')");
      await page.waitForSelector(".case-rank li");
      const rankRow = await page.textContent(".case-rank li");
      check(rankRow.includes("90 min 00 s"), "épreuve : classement avec le temps mesuré (" + rankRow + ")");
      // Classement anonyme : un 2e participant (meilleur) → l'étudiant ne voit que sa place, pas les autres.
      {
        const other = backend.db.profiles.find((x) => x.username !== "amine" && x.leaderboard_visible && x.role === "user")
          || backend.db.profiles.find((x) => x.username !== "amine" && x.leaderboard_visible);
        const at = new Date(t0 + 5000).toISOString();
        for (const q of dpQs) backend.db.attempts.push({ id: "anon-" + q.id, user_id: other.id, question_id: q.id, score: 1, correct: true, mode: "colle", created_at: at, answer: { selected: [], elapsed_ms: 60000 } });
        await page.click("button:has-text('Retour')").catch(() => {});
        await page.goto(`${BASE}/dossiers`);
        await page.click(".case-tile:has-text('Douleur thoracique')");
        await page.waitForSelector("[data-testid=case-my-rank]");
        const box = await page.textContent(".case-runs:has([data-testid=case-my-rank])");
        check(box.includes("Ta place : 2e sur 2") && box.includes("2 participants") && !box.includes(other.display_name || other.username),
          "épreuve : classement anonyme, l'étudiant voit sa place sans les autres (" + box + ")");
        backend.db.attempts = backend.db.attempts.filter((a) => !String(a.id).startsWith("anon-"));
        await page.goto(`${BASE}/dossiers`);
        await page.click(".case-tile:has-text('Douleur thoracique')");
        await page.waitForSelector(".case-rank li");
      }
      await shot("20c-epreuve-classement");
      // Copie rendue : correction consultable, et le dossier se refait librement (plus de chrono qui renverrait une copie vide).
      check(await page.isVisible("button:has-text('Voir ma correction')"), "épreuve rendue : bouton « Voir ma correction »");
      check(await page.isVisible("button:has-text('Refaire le dossier')") && await page.isVisible("text=Comment veux-tu être corrigé ?"),
        "épreuve rendue : le dossier se refait hors classement, au choix de correction");
      await page.click("button:has-text('Voir ma correction')");
      await page.waitForSelector("text=tes réponses de l'épreuve");
      { const big = await page.textContent(".hero .big"); check(/\/ 3/.test(big), "correction de la copie : note de la copie classée (" + big + ")"); }
      await page.click(".res-head >> nth=0");
      await page.waitForSelector(".res-body");
      await shot("20d-epreuve-correction");
      await page.click("button:has-text('Retour')");
      await page.click("button:has-text('Retour')");
      delete dp.available_from; delete dp.available_until; delete dp.time_limit_min;
      await page.evaluate((id) => localStorage.removeItem(`epreuve.debut.${id}`), dp.id);
    }

    // Rédacteur : gère le contenu, pas les comptes
    await page.goto(`${BASE}/moi`); await page.click("button:has-text('Déconnexion')");
    await page.fill("input[autocomplete=username]", "karim");
    await page.fill("input[type=password]", "secret456");
    await page.click("button:has-text('Se connecter')");
    await page.waitForSelector("text=choisis ton propre mot de passe");
    await page.fill("input[autocomplete=new-password] >> nth=0", "karim-perso1");
    await page.fill("input[autocomplete=new-password] >> nth=1", "karim-perso1");
    await page.click("text=Enregistrer le mot de passe");
    await page.waitForSelector("text=Bonjour Karim");
    // Changement volontaire depuis « Mon compte »
    await page.click(".nav >> text=Moi"); await page.click(".me-row[href='/mot-de-passe']");
    await page.waitForSelector("text=Changer mon mot de passe");
    await page.fill("input[autocomplete=current-password]", "mauvais");
    await page.fill("input[autocomplete=new-password] >> nth=0", "karim-perso2");
    await page.fill("input[autocomplete=new-password] >> nth=1", "karim-perso2");
    await page.click("text=Enregistrer le mot de passe");
    await page.waitForSelector("text=Mot de passe actuel incorrect");
    check(true, "mauvais mot de passe actuel refusé");
    await page.fill("input[autocomplete=current-password]", "karim-perso1");
    await page.click("text=Enregistrer le mot de passe");
    await page.waitForSelector("text=Mot de passe modifié");
    await shot("18-mon-compte");
    check(true, "mot de passe changé depuis Mon compte");
    await page.goto(`${BASE}/moi`); await page.click("button:has-text('Déconnexion')");
    await page.fill("input[autocomplete=username]", "karim");
    await page.fill("input[type=password]", "karim-perso2");
    await page.click("button:has-text('Se connecter')");
    await page.waitForSelector("text=Bonjour Karim");
    check(true, "reconnexion avec le nouveau mot de passe");
    await page.click(".nav >> text=Admin");
    await page.waitForSelector(".tabs >> text=Importer");
    check(!(await page.isVisible(".tabs >> text=Comptes")), "un rédacteur ne voit pas l'onglet Comptes");
    await page.click(".tabs >> text=Banques");
    await page.waitForSelector("text=Annale SQI 2024");
    const banks = backend.db.banks.length;
    await page.click("text=Nouvelle banque");
    await page.fill(".field:has-text('Nom') input", "Banque de Karim");
    await page.click(".actions >> text=Enregistrer");
    await page.waitForSelector("text=Banque de Karim");
    check(backend.db.banks.length === banks + 1, "un rédacteur peut ajouter du contenu");
    await page.click(".tabs >> text=Signalements");
    await page.waitForSelector(".report-item:has-text('Information inexacte · 1')");
    check(await page.isVisible("text=« L'item B est faux d'après la diapo 12 »"), "le rédacteur voit le signalement et sa précision");
    await shot("15b-admin-signalements");
    await page.click("text=Marquer corrigé");
    await page.waitForSelector("text=Aucun signalement de QCM à traiter");
    // Signalements des outils : même onglet, section « Outils », même récompense.
    await page.waitForSelector("[data-testid=tool-reports-admin] .report-item:has-text('Information inexacte · 1')");
    check(await page.isVisible("[data-testid=tool-reports-admin] >> text=Gram + ou Gram −"), "le rédacteur voit le signalement d'outil et l'outil concerné");
    await page.click("[data-testid=tool-reports-admin] >> text=Marquer corrigé");
    await page.waitForSelector("text=Aucun signalement d'outil à traiter");
    check(backend.db.tool_reports[0].status === "corrige"
      && backend.db.bonuses.some((b) => b.user_id === backend.db.tool_reports[0].user_id && b.id === `signalement-${backend.db.tool_reports[0].id}` && b.coins === 10),
      "signalement d'outil corrigé : 10 pièces pour son auteur");
    check(backend.db.question_reports[0].status === "corrige", "signalement marqué corrigé");
    check(backend.db.bonuses.some((b) => b.user_id === backend.db.question_reports[0].user_id && b.id === `signalement-${backend.db.question_reports[0].id}` && b.coins === 10),
      "signalement corrigé : 10 pièces pour son auteur");
    // Retours des inscrits : vus et traités par le rédacteur (envoyés plus loin par un étudiant)
    backend.db.feedback.push({ id: "fb-test", user_id: backend.db.question_reports[0].user_id, kind: "bug", message: "Le classement ne charge pas", page: "Classement", contact_email: "etu@test.fr", status: "nouveau", created_at: new Date().toISOString() });
    await page.click(".tabs >> text=Retours");
    await page.waitForSelector(".report-item:has-text('Le classement ne charge pas')");
    check(await page.isDisabled("button:has-text('Envoyer la réponse')"), "retours : « Envoyer la réponse » inactif tant que rien n'est écrit");
    await page.fill(".report-item textarea", "Merci, c'est corrigé !");
    await page.click("button:has-text('Envoyer la réponse')");
    await page.waitForSelector(".feedback-reply:has-text('Merci, c\\'est corrigé !')");
    check(backend.db.feedback[0].reply === "Merci, c'est corrigé !" && !!backend.db.feedback[0].replied_at, "retours : réponse enregistrée par le rédacteur");
    await page.click("text=Marquer traité");
    await page.waitForSelector("text=Aucun retour ici");
    check(backend.db.feedback[0].status === "traite", "retour marqué traité par le rédacteur");
    backend.db.feedback.length = 0;
    // Fiches de cours : envoi de deux PDF par un rédacteur, puis lecture
    const pdf = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n");
    await page.click(".tabs >> text=Fiches");
    await page.fill("input[placeholder='Cardiologie']", "Cardiologie");
    await page.fill("input[placeholder='SEPI 1']", "SEPI 1");
    await page.setInputFiles("input[type=file]", [
      { name: "Physiologie cardiaque.pdf", mimeType: "application/pdf", buffer: pdf },
      { name: "Pathologie vasculaire.pdf", mimeType: "application/pdf", buffer: pdf },
    ]);
    await page.click("text=Envoyer les 2 fiches");
    await page.waitForSelector("text=2 fiches ajoutées");
    check(backend.db.course_sheets.length === 2 && backend.db.course_sheets[0].chapter === "SEPI 1", "2 fiches de cours enregistrées");
    await shot("15-admin-fiches");
    // Rédacteur D1 : les UE des autres années n'apparaissent pas dans Admin → Tags (11/12).
    backend.db.tags.push({ id: "ue-tmp-p2", name: "UE P2 cachée", category: "UE", color: null, level: "P2" });
    await page.click(".tabs >> text=Tags");
    await page.waitForSelector(".tag:has-text('Cardiologie')");
    check(await page.locator(".tag:has-text('UE P2 cachée')").count() === 0, "rédacteur D1 : UE de P2 absente des tags");
    check(await page.locator(".tabs >> text=ECG").count() === 1, "rédacteur D1 : onglet ECG présent");
    backend.db.tags = backend.db.tags.filter((t) => t.id !== "ue-tmp-p2");
    await page.click(".nav >> text=Cours");
    await page.click(".folder:has-text('Cardiologie')");
    await page.waitForSelector(".folder:has-text('SEPI 1')");
    await shot("16-fiches-dossiers");
    await page.click(".folder:has-text('SEPI 1')");
    await page.waitForSelector("text=Pathologie vasculaire");
    check(true, "navigation par dossiers matière › chapitre");
    await shot("16-fiches");
    await page.click(".nav >> text=Outils");
    await page.waitForSelector(".tool-card");
    check(page.url().endsWith("/outils") && await page.isVisible(".nav a.active:has-text('Outils')"), "onglet Outils dans la barre de navigation");
    await page.click(".nav >> text=Cours");
    await page.click(".folder:has-text('Cardiologie')");
    await page.click(".folder:has-text('SEPI 1')");
    await page.waitForSelector("text=Pathologie vasculaire");
    await page.click("text=Physiologie cardiaque");
    await page.waitForSelector("iframe.pdf-frame");
    const src = await page.getAttribute("a:has-text('Ouvrir le PDF')", "href");
    const served = await page.evaluate((u) => fetch(u).then((r) => r.text()), src);
    check(served.startsWith("%PDF"), "la fiche s'ouvre en PDF via un lien signé");
    await page.click(".nav >> text=Accueil");
    await page.click("[data-daily=lecture-du-jour] >> text=Réclamer");
    await page.waitForSelector(".coins:has-text('5 pièces')");
    check(true, "ouvrir une fiche valide la quête de lecture et rapporte des pièces");
    await shot("16b-quetes");
    // Boutique : avec 5 pièces, on peut acheter le titre à 5 mais pas le cadre à 80.
    await page.click(".coins:has-text('5 pièces')");
    await page.waitForSelector("h1:has-text('Boutique')");
    await page.click(".chip:has-text('Badges')");
    check(await page.isDisabled("[data-item=cadre-president-ecg] .shop-buy"), "un article trop cher ne peut pas être acheté");
    await page.click(".chip:has-text('Titres')");
    await page.click("[data-item=titre-rat-bump] .shop-buy");
    await page.waitForSelector("text=Rat de la BUMP acheté et équipé");
    await page.waitForSelector(".shop-wallet:has-text('0 pièce')");
    check(backend.db.purchases.filter((x) => x.item_id === "titre-rat-bump").length === 1, "achat d'un titre avec les pièces des quêtes");
    check(await page.isVisible(".shop-preview .title-chip:has-text('Rat de la BUMP')"), "le titre acheté est équipé");
    await page.click(".chip:has-text('Thèmes')");
    check(await page.isVisible("[data-item=theme-crous] >> text=Bientôt"), "les thèmes sont annoncés pour bientôt");
    await page.click(".chip:has-text('Effets')");
    await page.click("[data-item=effet-bulles-o2] .fx-preview");
    check(await page.isVisible("[data-item=effet-bulles-o2] [data-good-burst=o2]"), "boutique saison 2 : onglet Effets avec aperçu à toucher");
    await page.click(".chip:has-text('Sons')");
    check(await page.isVisible("[data-item=son-battement] button:has-text('Écouter')"), "boutique saison 2 : onglet Sons avec bouton Écouter");
    await page.click(".chip:has-text('Badges')");
    check(await page.isVisible("[data-item=cadre-anime-respiration] .player-badge.anim-breath") && !(await page.isVisible("[data-item=cadre-kylian]")),
      "boutique saison 2 : cadre animé dans les badges, les skins à part");
    await page.click(".chip:has-text('Skins')");
    check(await page.isVisible("[data-item=cadre-dr-plaquette] >> text=Pass de combat") && await page.isVisible("[data-item=cadre-kylian]"),
      "boutique saison 2 : onglet Skins, les skins de saison se débloquent dans le pass de combat");
    check(await page.getAttribute(".shop-section >> nth=0", "data-section") === "pass" && await page.isVisible(".shop-section[data-section=autres] [data-item=cadre-kylian]"),
      "boutique : rayons, le pass de combat en premier");
    await page.click(".chip:has-text('Badges')");
    check(!(await page.isVisible("[data-item=cadre-pionnier]")), "boutique : cadre Pionnier masqué pour qui ne l'a pas");
    await page.click(".chip:has-text('Skins')");
    await shot("16c-boutique");
    await page.click(".nav >> text=Accueil");
    await page.waitForSelector(".player .title-chip:has-text('Rat de la BUMP')");
    check(true, "le titre équipé s'affiche sur l'accueil");
    await page.goto(`${BASE}/boutique`);
    await page.click(".chip:has-text('Titres')");
    await page.click("[data-item=titre-rat-bump] >> text=Retirer");
    await page.waitForSelector("[data-item=titre-rat-bump] >> text=Équiper");
    check(backend.db.equipment[0].title === null, "un cosmétique peut être retiré");
    await page.goto(`${BASE}/admin/fiches`);
    await page.click("li:has-text('Pathologie vasculaire') >> text=Supprimer");
    await page.waitForFunction(() => !document.body.innerText.includes("Pathologie vasculaire"));
    check(backend.db.course_sheets.length === 1, "une fiche peut être supprimée");

    await page.goto(`${BASE}/admin/comptes`);
    await page.waitForSelector(".tabs >> text=Importer");
    check(!(await page.isVisible("text=Nouveau compte")), "/admin/comptes redirige un rédacteur");
    const res = await page.evaluate(async () => {
      const key = Object.keys(localStorage).find((k) => k.includes("auth-token"));
      const token = JSON.parse(localStorage.getItem(key)).access_token;
      const r = await fetch("http://fake.supabase.test/functions/v1/admin-users", {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list" }),
      });
      return r.status;
    });
    check(res === 403, "la fonction des comptes refuse un rédacteur");

    // Inscription gratuite par le lien d'invitation
    await page.goto(`${BASE}/moi`); await page.click("button:has-text('Déconnexion')");
    await page.waitForSelector("button:has-text('Se connecter')");
    await page.goto(`${BASE}/rejoindre/inconnu`);
    await page.waitForSelector("text=plus valide");
    check(true, "un lien inconnu est refusé");
    await page.goto(`${BASE}/rejoindre/instagram`);
    await page.waitForSelector("text=Crée ton compte gratuitement");
    await shot("21-inscription");
    await page.fill(".signup-card input[autocomplete=username]", "Lounis");
    await page.fill("input[autocomplete=given-name]", "Sara");
    await page.fill("input[autocomplete=family-name]", "Benali");
    await page.fill("input[type=email]", "sara@example.com");
    await page.fill("input[autocomplete=new-password] >> nth=0", "sara-secret1");
    await page.fill("input[autocomplete=new-password] >> nth=1", "sara-secret1");
    await page.check(".consent input");
    await page.click("button:has-text('Créer mon compte')");
    await page.waitForSelector("text=Ce pseudo est déjà pris");
    check(true, "un pseudo déjà pris est refusé");
    await page.fill(".signup-card input[autocomplete=username]", "sara.b");
    await page.click("button:has-text('Créer mon compte')");
    await page.waitForSelector("text=Bonjour sara.b");
    const sara = backend.db.profiles.find((x) => x.username === "sara.b");
    check(sara && sara.first_name === "Sara" && sara.contact_email === "sara@example.com" && sara.promo_id === backend.db.promos[0].id
      && backend.db.invite_links[0].uses === 1, "compte créé par le lien, connecté directement, dans la bonne promo");

    // Changer son pseudo une seule fois (c'est aussi l'identifiant de connexion).
    await page.goto(`${BASE}/mot-de-passe`);
    await page.fill(".username-form input", "Sara.Pseudo");
    await page.click(".username-form button:has-text('Changer mon pseudo')");
    await page.waitForSelector(".username-form .alert.ok");
    check(sara.username === "sara.pseudo" && sara.username_changed_at && !(await page.isVisible(".username-form input")),
      "pseudo changé (en minuscules), plus de second changement proposé");
    await shot("17b-pseudo-change");
    await page.goto(`${BASE}/moi`); await page.click("button:has-text('Déconnexion')");
    await page.waitForSelector("input[autocomplete=username]");
    await page.fill("input[autocomplete=username]", "sara.b");
    await page.fill("input[type=password]", "sara-secret1");
    await page.click("button:has-text('Se connecter')");
    await page.waitForSelector(".alert.bad");
    await page.fill("input[autocomplete=username]", "sara.pseudo");
    await page.click("button:has-text('Se connecter')");
    await page.waitForSelector("text=Bonjour sara.pseudo");
    check(true, "connexion avec le nouveau pseudo (l'ancien ne marche plus)");

    // Espaces par année : le lien P2 range en P2, et chaque promo ne voit que les QCM et les outils de ses UE.
    {
      const now = new Date().toISOString();
      for (const t of backend.db.tags) if (t.category === "UE") t.level = "D1";
      backend.db.promos[0].level = "D1";
      const promoP2 = { id: "promo-p2", name: "P2 2026-2027", level: "P2", open: true, created_at: now, prize_note: "De vrais lots quand vous serez plus nombreux.",
        prizes: [{ rank: 1, label: "Lot surprise P2" }, { rank: 2, label: "Lot surprise" }, { rank: 3, label: "Lot surprise" }] };
      backend.db.promos.push(promoP2);
      const ueP2 = { id: "ue-p2", name: "Endocrinologie", category: "UE", color: null, level: "P2" };
      backend.db.tags.push(ueP2);
      const ueDig = { id: "ue-dig", name: "Appareil digestif", category: "UE", color: null, level: "P2" };
      backend.db.tags.push(ueDig);
      // UE de D1 des outils (atlas ECG et radio : cardio ; Gram : infectio ; vocabulaire : LCA).
      for (const name of ["Hémato-Cancéro", "Cardiologie", "Infectiologie", "LCA", "Santé publique", "Médecine légale"]) if (!backend.db.tags.some((t) => t.id === `ue-${name}`)) backend.db.tags.push({ id: `ue-${name}`, name, category: "UE", color: null, level: "D1" });
      const ueD1 = backend.db.tags.find((t) => t.category === "UE" && t.level === "D1");
      const modelQ = backend.db.questions.find((q) => !q.case_id);
      const qP2 = { ...modelQ, id: "q-p2", stem: "Quelle hormone est sécrétée par la thyroïde (question P2) ?", case_id: null, case_step: null };
      backend.db.questions.push(qP2);
      backend.db.question_tags.push({ question_id: qP2.id, tag_id: ueP2.id });
      backend.db.invite_links.push({ code: "p2-2026", label: "P2 2026-2027", promo_id: promoP2.id, max_uses: null, uses: 0, expires_at: null, active: true, created_at: now });
      // Sara (D1) : ses UE, pas celles de P2.
      await page.goto(`${BASE}/libre`);
      await page.waitForSelector(`text=${ueD1.name}`);
      check(!(await page.isVisible("text=Endocrinologie")), "D1 : les UE de P2 sont masquées");
      // Matières du semestre passé archivées (« D1-archive », comme en base depuis décembre) : les partiels restent visibles des D1.
      const archived = backend.db.tags.filter((t) => t.category === "UE" && ["Cardiologie", "Infectiologie", "LCA", "Santé publique", "Médecine légale"].includes(t.name) && t.level === "D1");
      archived.forEach((t) => { t.level = "D1-archive"; });
      await page.goto(`${BASE}/partiels`);
      await page.waitForSelector(".partiel-card");
      check(await page.locator(".partiel-card").count() === 5, "D1 : les 5 partiels restent visibles quand leurs matières sont archivées");
      archived.forEach((t) => { t.level = "D1"; });
      await page.goto(`${BASE}/outils`);
      await page.waitForSelector("text=Atlas ECG");
      await page.goto(`${BASE}/moi`); await page.click("button:has-text('Déconnexion')");
      await page.waitForSelector("button:has-text('Se connecter')");
      // Le lien P2 présélectionne P2 ; le lien « instagram » présélectionne D1, mais on peut choisir son année.
      await page.goto(`${BASE}/rejoindre/p2-2026`);
      await page.waitForSelector(".year-choice [aria-checked=true]");
      check((await page.textContent(".year-choice [aria-checked=true]")).includes("P2"), "inscription : le lien P2 présélectionne l'année P2");
      // Lien K3 (promo fermée) : promo imposée, pas de choix d'année (06/12).
      const promoK3 = { id: "promo-k3", name: "K3 Kiné 2026-2027", level: "K3", open: false, filiere: "kine", created_at: now };
      backend.db.promos.push(promoK3);
      backend.db.invite_links.push({ code: "k3-kine", label: "K3 Kiné", promo_id: promoK3.id, max_uses: null, uses: 0, expires_at: null, active: true, created_at: now });
      await page.goto(`${BASE}/rejoindre/k3-kine`);
      await page.waitForSelector(".signup-card input[autocomplete=username]");
      check(!(await page.isVisible(".year-choice")), "inscription : le lien K3 range d'office en K3, sans choix d'année");
      // Filières (09/12) : le lien kiné donne au site ses couleurs, son logo et son nom.
      await page.waitForSelector("html[data-filiere=kine]");
      check((await page.textContent(".big-brand")).includes("Les Kinés du Peuple"), "filière : le lien K3 affiche « Les Kinés du Peuple »");
      check((await page.getAttribute(".big-brand img", "src")) === "/logo-kine.svg", "filière : logo kiné sur l'inscription");
      check((await page.title()) === "Les Kinés du Peuple", "filière : titre de l'onglet kiné");
      // Promo de pharma ouverte : la page propose d'abord la filière, et le site passe au vert en choisissant Pharma.
      const promoPh = { id: "promo-ph", name: "Pharma 2 2026-2027", level: "PH2", open: true, filiere: "pharma", created_at: now };
      backend.db.promos.push(promoPh);
      await page.goto(`${BASE}/rejoindre/instagram`);
      await page.waitForSelector("[data-filiere-choice=pharma]");
      check(!(await page.isVisible("html[data-filiere]")) && (await page.textContent(".big-brand")).includes("La Médecine du Peuple"), "filière : le lien D1 reste en médecine");
      check(!(await page.textContent(".year-choice >> nth=1")).includes("PH2"), "filière : les années de pharma ne sont pas proposées en médecine");
      await page.click("[data-filiere-choice=pharma]");
      await page.waitForSelector("html[data-filiere=pharma]");
      check((await page.textContent(".big-brand")).includes("La Pharma du Peuple"), "filière : choisir Pharma affiche « La Pharma du Peuple »");
      check((await page.textContent(".year-choice >> nth=1")).includes("PH2") && !(await page.textContent(".year-choice >> nth=1")).includes("D1"), "filière : seules les années de pharma sont proposées");
      await shot("21d-filiere-pharma");
      backend.db.promos.splice(backend.db.promos.indexOf(promoPh), 1);
      await page.goto(`${BASE}/rejoindre/instagram`);
      await page.waitForSelector(".year-choice [aria-checked=true]");
      check(!(await page.textContent(".year-choice")).includes("K3"), "inscription : la promo K3 (fermée) n'est pas proposée aux autres");
      check((await page.textContent(".year-choice [aria-checked=true]")).includes("D1"), "inscription : le lien D1 présélectionne l'année D1");
      await page.click(".year-choice .choice:has-text('P2')");
      await shot("21c-choix-annee");
      await page.fill(".signup-card input[autocomplete=username]", "lea.p2");
      await page.fill("input[autocomplete=given-name]", "Léa");
      await page.fill("input[autocomplete=family-name]", "Martin");
      await page.fill("input[type=email]", "lea@example.com");
      await page.fill("input[autocomplete=new-password] >> nth=0", "lea-secret12");
      await page.fill("input[autocomplete=new-password] >> nth=1", "lea-secret12");
      await page.check(".consent input");
      await page.click("button:has-text('Créer mon compte')");
      await page.waitForSelector("text=Bonjour lea.p2");
      if (!betaSeen) await page.waitForSelector("[data-beta-notice]", { timeout: 5000 }).catch(() => {});
      check(betaSeen > 0 || (await page.isVisible("[data-beta-notice]") && (await page.textContent("[data-beta-notice]")).includes("version bêta de test")),
        "version bêta : un P2 voit le message « version bêta de test, gratuit »");
      check(!(await page.isVisible("[data-adhesion-notice]")), "version bêta : pas de pop-up d'adhésion libre pour un P2");
      check(backend.db.profiles.find((x) => x.username === "lea.p2")?.promo_id === promoP2.id, "inscription : l'année choisie (P2) l'emporte sur celle du lien");
      await page.goto(`${BASE}/libre`);
      await page.waitForSelector("text=Endocrinologie");
      check(!(await page.isVisible(`text=${ueD1.name}`)), "P2 : seules les UE de P2 sont proposées");
      // « 📄 Revoir dans le cours » (12/12) : un QCM de dig ouvre la fiche de son chapitre à la page qui en parle.
      {
        const sepiDig = { id: "sepi-dig3", name: "Dig · SEPI 3", category: "SEPI", color: null, level: null };
        const chapDig = { id: "chap-estomac", name: "Physiologie de l'estomac", category: "Chapitre", color: null, level: null };
        backend.db.tags.push(sepiDig, chapDig);
        const qDig = { ...modelQ, id: "q-dig-cours", type: "single", case_id: null, case_step: null, position: null, image_url: null,
          stem: "Quelles cellules gastriques sécrètent l'acide chlorhydrique ?", explanation: "Pompe H+/K+ ATPase des cellules pariétales, stimulée par la gastrine et l'histamine.",
          options: [{ key: "A", text: "Les cellules pariétales (bordantes)", correct: true, explanation: "Vrai. Elles sécrètent HCl et facteur intrinsèque." },
            { key: "B", text: "Les cellules principales", correct: false, explanation: "Faux : elles sécrètent le pepsinogène." }] };
        backend.db.questions.push(qDig);
        for (const t of [ueDig, sepiDig, chapDig]) backend.db.question_tags.push({ question_id: qDig.id, tag_id: t.id });
        const maker = await browser.newPage();
        const pg = (t) => `<div style="page-break-after:always;font:18px Arial">${t}</div>`;
        await maker.setContent(pg("<h1>Physiologie de l'estomac</h1><p>Plan du cours : motricité, sécrétions, régulation.</p>")
          + pg("<h2>Motricité gastrique</h2><p>Vidange gastrique, ondes péristaltiques et rôle du pylore.</p>")
          + pg("<h2>Sécrétion acide</h2><p>Les cellules pariétales (bordantes) sécrètent l'acide chlorhydrique HCl grâce à la pompe H+/K+ ATPase, et le facteur intrinsèque. La gastrine et l'histamine stimulent la sécrétion acide.</p>")
          + "<div style='font:18px Arial'><h2>Sécrétion enzymatique</h2><p>Les cellules principales sécrètent le pepsinogène.</p></div>");
        backend.files.set("fiches/dig/test-estomac.pdf", { data: await maker.pdf({ format: "A5" }), type: "application/pdf" });
        await maker.close();
        backend.db.course_sheets.push({ id: "sheet-estomac", subject: "Appareil digestif", chapter: "SEPI 3", title: "Physiologie de l'estomac", file_path: "dig/test-estomac.pdf", file_size: 1000, created_at: now });
        await page.reload();
        await page.waitForSelector(".subject-grid");
        await page.click(".subject-tile:has-text('Appareil digestif')");
        await trainTo(page);
        await page.click("button:has-text('Commencer (')");
        await page.waitForSelector(".session-head");
        await page.click(".opt[data-key='B']");
        await page.click("button:has-text('Valider')");
        await page.waitForSelector("[data-testid=course-link]");
        check(await page.getAttribute("[data-testid=course-link]", "target") === "_blank", "revoir dans le cours : s'ouvre dans un nouvel onglet");
        const [coursTab] = await Promise.all([page.context().waitForEvent("page"), page.click("[data-testid=course-link]")]);
        await coursTab.waitForSelector("[data-testid=course-lookup] .cl-page canvas", { timeout: 20000 });
        check(await coursTab.getAttribute(".cl-page", "data-page") === "3" && (await coursTab.textContent(".cl-where")).includes("Physiologie de l'estomac"),
          "revoir dans le cours : la fiche du chapitre s'ouvre à la page de la sécrétion acide (p. 3)");
        await coursTab.screenshot({ path: path.join(OUT, "21e-revoir-cours.png"), fullPage: true });
        await coursTab.click(".cl-nav button:has-text('Suivante')");
        await coursTab.waitForSelector(".cl-page[data-page='4'] canvas");
        check(true, "revoir dans le cours : page suivante");
        await coursTab.close();
        check(await page.isVisible(".feedback"), "revoir dans le cours : la correction reste ouverte dans le premier onglet");
        await page.goto(`${BASE}/libre`);
      }
      await shot("21b-p2-entrainement");
      await page.goto(`${BASE}/outils`);
      await page.waitForSelector(".tool-card:has-text(\"Pointe l'anomalie\")");
      check(!(await page.isVisible("text=Atlas ECG")) && await page.locator(".tool-card").count() === 2 && await page.isVisible(".tool-card:has-text(\"Histologie de l'appareil digestif\")"), "P2 : les outils de D1 sont masqués, seuls les outils de P2 (imagerie, histologie digestive) sont proposés");
      await page.goto(`${BASE}/partiels`);
      await page.waitForSelector("text=Les partiels de ton année arrivent bientôt");
      check(await page.locator(".partiel-card").count() === 0, "P2 : les partiels de D1 sont masqués");
      await page.goto(`${BASE}/classement`);
      await page.waitForSelector(".prize-list");
      check((await page.textContent(".prize-list")).includes("Lot surprise P2") && await page.isVisible(".prize-note:has-text('plus nombreux')"),
        "P2 : lots et message propres à la promo au classement");
      await page.goto(`${BASE}/parcours`);
      await page.waitForSelector("h1:has-text('Parcours')");
      check(!(await page.isVisible(".pass-zone")), "P2 : pas de pass Hémato vs Pneumo (réservé aux D1), le Parcours à la place");
      // Soutenir : le site est gratuit pour les P2, mais ils peuvent faire un don (lien « 💚 Don » et carte sur l'accueil).
      await page.goto(`${BASE}/`);
      // Bonne chance pour les partiels du 17/12 (16/12) : message puis coffre de bonne chance, avant la carte de don.
      if (Date.now() < Date.parse("2026-12-18T00:00:00+01:00")) {
        await page.waitForSelector("[data-testid=p2-luck-card]:has-text('InshAllah')");
        const luck = backend.db.chests.filter((c) => c.source === "cadeau-partiels-p2-2026-12");
        check(luck.length === 1, "P2 : message de bonne chance et coffre de bonne chance des partiels");
        await page.click("[data-testid=p2-luck-card] button");
        check(!(await page.isVisible("[data-testid=p2-luck-card]")), "P2 : le message de bonne chance se ferme");
        for (const c of luck) c.opened_at = new Date().toISOString();
        await page.reload();
      }
      // Questionnaire des P2 après les partiels du 17/12 : carte sur l'accueil → /avis, puis la carte disparaît.
      if (Date.now() < Date.parse("2027-01-11T00:00:00+01:00")) {
        await page.waitForSelector("[data-survey-card]");
        await page.click("[data-survey-card] a.btn");
        await page.waitForSelector(".survey-q:has-text('Appareil locomoteur')");
        check((await page.textContent("[data-pricing-intro]")).includes("5 € par partiel") && await page.isVisible("[data-feature=imagerie]"),
          "P2 : questionnaire avec l'explication des dons et les outils de P2");
        await page.click("[data-choice=formule] [data-value=juste]");
        await page.click("[data-scale=note] button:has-text('9')");
        await page.click("[data-choice=aide] [data-value=beaucoup]");
        await page.click("[data-feature=histo] [data-stars='5']");
        await page.click("[data-choice=anat_jeu] [data-value=les-deux]");
        await page.fill("[data-field=polys]", "Des coupes du genou");
        await page.click(".survey-send");
        await page.waitForSelector("[data-survey=done]");
        const sr = backend.db.survey_responses.find((r) => r.survey === "partiels-p2-2026-12");
        check(sr && sr.answers.note === 9 && sr.answers.features.histo.stars === 5 && sr.answers.choix.anat_jeu === "les-deux"
          && sr.answers.polys_attentes === "Des coupes du genou" && sr.answers.prix.formule === "juste", "P2 : questionnaire envoyé et enregistré");
        await page.goto(`${BASE}/`);
      }
      await page.waitForSelector("[data-testid=p2-don-card]");
      check(await page.isVisible("[data-p2-don-link]:has-text('Don')"), "P2 : lien « 💚 Don » visible en haut sur téléphone");
      await page.click("[data-testid=p2-don-card] a.btn");
      await page.waitForSelector("[data-p2-lead]");
      await page.waitForSelector("[data-p2-don] .adhesion-go:has-text('Faire un don')");
      check(await page.isVisible("[data-member-status=p2]"), "P2 : statut « version bêta gratuite » sur Soutenir");
      check((await page.textContent("[data-member-status=p2]")).includes("version bêta de test"), "P2 : le statut parle de la version bêta");
      await page.click("[data-p2-don] .adhesion-go");
      await page.waitForSelector("[data-payment=active]:has-text('Merci pour ton don')");
      check(await page.isVisible("[data-p2-donated]") && await page.isVisible("[data-p2-don] .adhesion-go"), "P2 : don enregistré, la jauge reste pour redonner");
      await page.goto(`${BASE}/`);
      await page.waitForSelector("text=Bonjour lea.p2");
      check(!(await page.isVisible("[data-testid=p2-don-card]")), "P2 : plus de carte de don sur l'accueil après un don");
      // Le reste du parcours suppose que ces UE n'existent pas (annonces filtrées par UE).
      for (const name of ["Hémato-Cancéro", "Cardiologie", "Infectiologie", "LCA"]) backend.db.tags.splice(backend.db.tags.findIndex((t) => t.id === `ue-${name}`), 1);
    }
    await page.goto(`${BASE}/moi`); await page.click("button:has-text('Déconnexion')");
    await page.fill("input[autocomplete=username]", "karim");
    await page.fill("input[type=password]", "karim-perso2");
    await page.click("button:has-text('Se connecter')");
    await page.waitForSelector("text=Bonjour Karim");

    // Largeur : pas de défilement horizontal sur mobile
    for (const p of ["/", "/libre", "/colle", "/ancrage", "/partiels", "/partiels/cardio/refaire", "/partiels/lca/correction", "/outils", "/outils/ecg", "/outils/radio", "/outils/histologie", "/outils/histologie-dig", "/outils/imagerie", "/fiches", "/progression", "/rangs", "/boutique", "/classement", "/dossiers", "/rejoindre/instagram"]) {
      await page.goto(BASE + p);
      await page.waitForTimeout(400);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      check(w <= 390, `pas de débordement horizontal sur ${p} (${w}px)`);
    }
    // Atlas ECG : les tracés dessinés en révision, puis le mode « Devine »
    await page.goto(`${BASE}/outils`);
    await shot("29-outils");
    await page.click("text=Atlas ECG");
    await page.waitForSelector(".ecg-slide");
    check(await page.locator(".ecg-slide").count() === 33, "atlas ECG : 33 pathologies en diapos");
    await shot("30-atlas-diapo");
    await page.selectOption(".ecg-picker select", { label: "Flutter atrial" });
    await page.waitForFunction(() => document.querySelector(".ecg-nav span")?.textContent?.startsWith("24 /"));
    await page.waitForTimeout(600);
    check(true, "atlas ECG : le menu amène à la pathologie choisie");
    await page.screenshot({ path: path.join(OUT, "30b-atlas-flutter.png") });
    await page.locator("#ecg-flutter .ecg-trace").click();
    await page.waitForSelector(".ecg-zoom");
    check(true, "atlas ECG : le tracé s'agrandit");
    await page.screenshot({ path: path.join(OUT, "30c-atlas-zoom.png") });
    await page.click(".ecg-zoom >> text=Fermer");
    await page.click(".chip:has-text('Devine')");
    await page.waitForSelector("text=Quel est ce tracé ?");
    check(await page.locator(".ecg-card").count() === 1 && await page.isDisabled(".ecg-validate"), "atlas ECG Devine : un tracé à la fois, Valider grisé sans choix");
    await page.locator(".ecg-choice").first().click();
    check(await page.locator(".ecg-verdict").count() === 0, "atlas ECG Devine : pas de correction avant Valider");
    check((await page.textContent(".ecg-family")) === "Tracé à identifier", "atlas ECG Devine : famille cachée avant la validation");
    await page.click(".ecg-validate");
    await page.waitForSelector(".ecg-verdict");
    check(await page.locator(".ecg-card .ecg-signs li").count() > 0, "atlas ECG : correction après validation en mode Devine");
    await shot("31-atlas-ecg-devine");
    await page.click("button:has-text('Tracé suivant')");
    await page.waitForSelector(".ecg-quiz-head >> text=2 /");
    check(await page.locator(".ecg-verdict").count() === 0, "atlas ECG Devine : tracé suivant");
    await page.goto(`${BASE}/rangs`);
    await page.waitForSelector(".my-rank-name");
    check(await page.locator(".rank-tile").count() === 10 && await page.locator(".rank-tile.current").count() === 1,
      "page Rangs : les 10 grades, le mien mis en avant");

    // « Supportez-nous » : lien dans l'en-tête, page de dons, cadre exclusif renvoyant vers la page depuis la boutique
    await page.click("a.support-link[href='/soutenir']");
    await page.waitForSelector(".support-hero");
    check(await page.isVisible(".support-reward .badge-emblem") && /Soutien/.test(await page.textContent(".support-reward h2")), "soutien : page avec le cadre exclusif");
    await page.screenshot({ path: path.join(OUT, "21-soutenir.png") });
    // Donner son avis : type + message, enregistré pour les rédacteurs, visible dans « Mes retours »
    await page.click("a.support-link[href='/retours']");
    await page.waitForSelector(".feedback-form");
    await page.click("text=Envoyer mon retour");
    check(await page.isVisible("text=Choisis le type de retour"), "avis : type obligatoire");
    await page.click(".feedback-kind:has-text('Une idée')");
    await page.fill(".feedback-form textarea", "Ajoutez un mode sombre");
    await page.fill("input[type=email]", "etu@test.fr");
    await page.click("text=Envoyer mon retour");
    await page.waitForSelector("text=ton retour est bien parti");
    check(backend.db.feedback.length === 1 && backend.db.feedback[0].kind === "idee" && backend.db.feedback[0].contact_email === "etu@test.fr", "avis : retour enregistré");
    await page.waitForSelector(".report-item:has-text('Ajoutez un mode sombre')");
    await page.screenshot({ path: path.join(OUT, "21b-retours.png") });
    // Réponse de l'équipe : pastille sur le bouton Avis à la prochaine ouverture, puis visible sous le retour
    check(!(await page.isVisible(".avis-dot")), "avis : pas de pastille sans réponse");
    backend.db.feedback[0].reply = "Bonne idée, on y réfléchit.";
    backend.db.feedback[0].replied_at = new Date().toISOString();
    await page.goto(`${BASE}/boutique`);
    await page.waitForSelector(".avis-dot");
    check((await page.textContent(".avis-dot")).trim() === "1", "avis : pastille « 1 » quand l'équipe a répondu");
    await page.click("a.avis-link");
    await page.waitForSelector(".feedback-reply:has-text('Bonne idée, on y réfléchit.')");
    check(await page.isVisible(".feedback-reply .new-reply") && /Médecine du Peuple/.test(await page.textContent(".feedback-reply strong")),
      "avis : la réponse apparaît, signée La Médecine du Peuple, marquée « Nouvelle »");
    await page.waitForSelector(".avis-dot", { state: "detached" });
    check(true, "avis : la pastille s'éteint une fois la réponse vue");
    await page.reload();
    await page.waitForSelector(".feedback-reply");
    // Questionnaire des D1 retiré (27/11) ; une réponse ancienne reste lisible dans l'admin (onglet D1).
    const me = backend.db.profiles.find((x) => x.username === "karim");
    backend.db.survey_responses.push({ id: "sr-test", survey: "partiels-2026-11", user_id: me.id, created_at: new Date().toISOString(), answers: {
      note: 8, aide: "beaucoup", ue: { Infectiologie: "tres" }, features: { fiches: { stars: 4, comment: "Les synthèses de parasito sont top" }, coffres: { stars: 0, comment: "" } },
      choix: { saison: "partiel" }, polys_attentes: "", prix: { formule: "freemium", budget: "3", comment: "" }, remarque: "Plus de dossiers de cardio", reco: 9 } });
    // Cadre « Soutien » offert après un don : remerciement sur l'accueil, puis équipement
    const donor = backend.db.survey_responses.find((r) => r.survey === "partiels-2026-11").user_id;
    backend.db.purchases.push({ user_id: donor, item_id: "cadre-soutien", price: 0, created_at: new Date().toISOString() });
    await page.goto(BASE + "/");
    await page.reload();
    await page.waitForSelector("[data-testid=supporter-gift] >> text=Merci pour ton don");
    await page.click("[data-testid=supporter-gift] >> text=Équiper mon cadre");
    await page.waitForSelector("[data-testid=supporter-gift]", { state: "detached" });
    check(backend.db.equipment.some((e) => e.user_id === donor && e.frame === "cadre-soutien"), "soutien : remerciement sur l'accueil et cadre équipé");
    // Skin + badge en même temps (30/11) : le skin Kylian s'équipe sans retirer le badge Soutien.
    backend.db.purchases.push({ user_id: donor, item_id: "cadre-kylian", price: 0, created_at: new Date().toISOString() });
    await page.goto(`${BASE}/boutique`);
    await page.click("[data-item=cadre-kylian] button:has-text('Équiper')");
    await page.waitForSelector("[data-item=cadre-kylian] .shop-on");
    check(backend.db.equipment.some((e) => e.user_id === donor && e.skin === "cadre-kylian" && e.frame === "cadre-soutien")
      && await page.isVisible(".shop-preview .player-badge.avatar") && await page.isVisible(".shop-preview .badge-emblem"),
      "skin + badge : le skin Kylian et le badge Soutien sont portés ensemble");
    await page.screenshot({ path: path.join(OUT, "21c-skin-badge.png") });
    backend.db.purchases = backend.db.purchases.filter((x) => !(x.user_id === donor && x.item_id === "cadre-kylian"));
    backend.db.equipment.forEach((e) => { if (e.user_id === donor) e.skin = null; });
    // On retire le cadre : la suite du test vérifie la boutique d'un joueur qui ne l'a pas.
    backend.db.purchases = backend.db.purchases.filter((x) => !(x.user_id === donor && x.item_id === "cadre-soutien"));
    backend.db.equipment.forEach((e) => { if (e.user_id === donor && e.frame === "cadre-soutien") e.frame = null; });
    check(!(await page.isVisible(".feedback-reply .new-reply")) && !(await page.isVisible(".avis-dot")), "avis : plus de « Nouvelle » ni de pastille à la visite suivante");
    await page.goto(`${BASE}/boutique?onglet=badges`);
    await page.waitForSelector("[data-item=cadre-soutien]");
    check(await page.isVisible("[data-item=cadre-soutien] >> text=Soutenir"), "soutien : la boutique renvoie vers la page de dons");

    // Appli mobile (PWA) : manifeste et icônes servis, encart « Installe l'appli » sur téléphone
    {
      const man = await page.evaluate(() => fetch("/manifest.webmanifest").then((r) => r.json()));
      const icon = await page.evaluate(() => fetch("/icons/icon-512.png").then((r) => r.status));
      check(man.display === "standalone" && man.icons.length === 3 && icon === 200, "appli : manifeste et icônes en ligne");
      // Pharma (19/12) : son propre manifeste, ses icônes, et le logo posé sur l'onglet et l'écran d'accueil.
      const manPh = await page.evaluate(() => fetch("/manifest-pharma.webmanifest").then((r) => r.json()));
      const iconsPh = await page.evaluate(() => Promise.all(
        ["/icons/pharma-192.png", "/icons/pharma-512.png", "/icons/pharma-maskable-512.png", "/icons/pharma-apple-touch-icon.png",
           "/logo-pharma.svg", "/logo-pharma-app.svg", "/favicon-pharma.svg"]
          .map((u) => fetch(u).then((r) => r.status))));
      check(manPh.name === "La Pharma du Peuple" && manPh.icons.every((i) => i.src.includes("pharma")) && iconsPh.every((s) => s === 200),
        "appli : manifeste et icônes de La Pharma du Peuple en ligne");
      await page.evaluate(() => localStorage.setItem("lmdp-filiere-apercu", "pharma"));
      await page.goto(BASE + "/");
      await page.waitForSelector("html[data-filiere=pharma]");
      const links = await page.evaluate(() => [
        document.querySelector('link[rel="manifest"]').getAttribute("href"),
        document.querySelector('link[rel="apple-touch-icon"]').getAttribute("href"),
        document.querySelector('link[rel="icon"]').getAttribute("href"),
      ]);
      check(links[0] === "/manifest-pharma.webmanifest" && links[1] === "/icons/pharma-apple-touch-icon.png" && links[2] === "/favicon-pharma.svg",
        "pharma : manifeste, icône d'écran d'accueil et favicon de la filière");
      // Trois dessins selon la taille (19/12) : l'onglet et l'interface n'ont ni halo ni détails fins.
      const svgs = await page.evaluate(() => Promise.all(["/logo-pharma-app.svg", "/logo-pharma.svg", "/favicon-pharma.svg"]
        .map((u) => fetch(u).then((r) => r.text()))));
      check(svgs[0].includes("filter=\"url(#glow-k1)\"") && !svgs[1].includes("glow-k1\")") && !svgs[2].includes("glow-k1\")")
        && svgs[1].includes("scale(0.94)") && (svgs[1].match(/y1="228"/g) || []).length === 1 && !svgs[2].includes('y1="228"'),
        "pharma : logo d'appli avec halo, logo d'interface sans halo, favicon encore simplifié");
      await page.evaluate(() => localStorage.removeItem("lmdp-filiere-apercu"));
      await page.goto(BASE + "/");
      await page.waitForSelector(".player");
      check(await page.evaluate(() => document.querySelector('link[rel="manifest"]').getAttribute("href")) === "/manifest.webmanifest",
        "médecine : manifeste d'origine conservé");
      await page.goto(BASE + "/");
      await page.waitForSelector(".install-app");
      await page.click(".install-app >> text=Plus tard");
      await page.reload();
      await page.waitForSelector(".player");
      check(await page.locator(".install-app").count() === 0, "appli : l'encart d'installation se ferme");
    }

    // Succès : 21 badges, débloqués selon les réponses, les cachés sans leur nom ; écrans de fête déjà passés
    await page.goto(BASE + "/succes");
    await page.waitForSelector(".ach-grid");
    check(await page.locator(".ach").count() === 21 && /0 \/ 21/.test(await page.textContent(".ach-head"))
      && /0 \/ 100/.test(await page.textContent("[data-ach=centurion]")), "succès : 21 badges et leur progression (compte sans réponse)");
    check(/Succès caché/.test(await page.textContent("[data-ach=noctambule]")) || await page.isVisible("[data-ach=noctambule].on"), "succès : les succès cachés gardent leur secret");
    await page.screenshot({ path: path.join(OUT, "22-succes.png"), fullPage: true });
    check(celebrations.some((t) => /Niveau|grade/.test(t)), `écran de passage de niveau affiché (${celebrations.join(" | ")})`);
    check(rewards.some((t) => /coffre/i.test(t)), `écran de niveau : un coffre annoncé (${rewards.join(" | ")})`);
    check(backend.db.chests.some((c) => c.kind === "level" && /^niveau-\d+$/.test(c.source)), "passage de niveau : un coffre de niveau créé (plus de pièces directes)");

    // Coffres : carte sur l'accueil, ouverture à toucher, gains versés (pièces, skin exclusif imposé par le test)
    {
      // Compte connecté ici : karim. On lui donne un coffre de niveau et un coffre du jour en plus des siens.
      const karim = backend.db.profiles.find((x) => x.username === "karim").id;
      for (const [kind, source, level, title] of [["gift", "cadeau-test", null, "Coffre de bonne chance pour les partiels de jeudi"], ["level", "niveau-99", 99, null], ["daily", "quetes-test", null, null]])
        backend.db.chests.push({ id: require("crypto").randomUUID(), user_id: karim, kind, source, level, title, created_at: new Date().toISOString(), opened_at: null, reward: null });
      const mine = backend.db.chests.filter((c) => c.user_id === karim && !c.opened_at);
      const coinsBefore = backend.db.bonuses.filter((x) => x.id.startsWith("coffre-")).length;
      backend.db.chestRig = { skin: "cadre-cerebelleux" };
      await page.goto(BASE + "/");
      await page.waitForSelector(".chest-card");
      check(Number(await page.getAttribute(".chest-card", "data-chests")) === mine.length, `coffres : ${mine.length} à ouvrir sur l'accueil`);
      await page.click(".chest-card button");
      await page.waitForSelector(".chest-screen .chest-hint:has-text('Touche le coffre')");
      await page.click(".chest-tap");
      await page.waitForSelector(".chest-reward .chest-gain.coins");
      await page.screenshot({ path: path.join(OUT, "23-coffre.png") });
      check(/bonne chance/.test(await page.textContent(".chest-screen .celebrate-pill")), "coffres : le coffre cadeau s'ouvre avec son nom");
      check(/Cérébelleux/.test(await page.textContent(".chest-reward")) && /Exclusif coffre/.test(await page.textContent(".chest-reward")),
        "coffres : skin exclusif gagné et affiché");
      check(backend.db.purchases.some((x) => x.item_id === "cadre-cerebelleux"), "coffres : le skin gagné est possédé");
      for (let k = 1; k < mine.length; k++) {
        await page.click(".chest-screen button:has-text('Coffre suivant')");
        await page.click(".chest-tap");
        await page.waitForSelector(".chest-reward .chest-gain.coins");
      }
      await page.click(".chest-screen button:has-text('Super')");
      await page.waitForSelector(".chest-screen", { state: "detached" });
      await page.waitForSelector(".chest-card", { state: "detached", timeout: 5000 }).catch(() => {});
      check(backend.db.bonuses.filter((x) => x.id.startsWith("coffre-")).length === coinsBefore + mine.length && await page.locator(".chest-card").count() === 0,
        "coffres : tous ouverts, pièces versées, la carte disparaît");
      await page.goto(BASE + "/boutique");
      await page.waitForSelector("[data-item=cadre-cerebelleux]");
      check(await page.isVisible("[data-item=cadre-cerebelleux] button:has-text('Équiper')"), "coffres : le skin gagné s'équipe dans la boutique");
    }

    // Fin de saison (28/11) : cérémonie en 4 étapes sur l'accueil, une seule fois, puis résultats figés au classement
    {
      const karim = backend.db.profiles.find((x) => x.username === "karim");
      const promo = backend.db.promos[0].id;
      karim.promo_id = karim.promo_id || promo;
      const ended = new Date(Date.now() - 3600_000).toISOString(), next = new Date(Date.now() + 2 * 86_400_000).toISOString();
      backend.db.season_ends.push({ season: 1, promo_id: karim.promo_id, ended_at: ended, next_start: next, players: 4, answers: 321 });
      [["shb", 900, 50, null], ["nahanouk", 700, 40, null], ["karim", 500, 30, karim.id], ["clara", 100, 5, null]].forEach(([name, xp, answers, id], i) =>
        backend.db.season_results.push({ season: 1, promo_id: karim.promo_id, rank: i + 1, player_id: id ?? require("crypto").randomUUID(), name, xp, answers, frame: null, title: null, color: null }));
      await page.goto(BASE + "/");
      await page.waitForSelector(".season-end");
      check(/Fin de la saison 1/.test(await page.textContent(".season-end")), "fin de saison : la cérémonie s'ouvre sur l'accueil");
      await page.click(".season-end");
      await page.waitForSelector(".season-podium .season-step >> nth=2");
      const names = await page.locator(".season-name").allTextContents();
      check(names.join(",") === "nahanouk,shb,karim", `fin de saison : podium 2e-1er-3e (${names})`);
      await page.waitForTimeout(1900);
      await page.screenshot({ path: path.join(OUT, "24-fin-saison-podium.png") });
      check(/Collège/.test(await page.textContent(".season-podium")), "fin de saison : les lots sont rappelés sur le podium");
      check(await page.isVisible(".season-podium img.season-prize-img"), "fin de saison : l'image du lot est sur le podium");
      await page.click(".season-end");
      await page.waitForSelector(".season-rank");
      check(/#3/.test(await page.textContent(".season-rank")) || /Tu termines/.test(await page.textContent(".season-rank")), "fin de saison : ma place finale");
      await page.click(".season-end");
      await page.waitForSelector(".season-actions");
      check(/Saison 2/.test(await page.textContent(".season-end")), "fin de saison : la saison 2 est annoncée");
      await page.click(".season-actions button:has-text('Terminer')");
      await page.waitForSelector(".season-end", { state: "detached" });
      await page.reload();
      await page.waitForSelector(".player");
      await page.waitForTimeout(800);
      check(await page.locator(".season-end").count() === 0, "fin de saison : la cérémonie ne revient pas une fois vue");
      await page.goto(BASE + "/classement");
      await page.waitForSelector("[data-testid=season-over]");
      await page.waitForSelector(".podium");
      check(/shb/.test(await page.textContent(".podium")) && /clara/.test(await page.textContent("main")), "fin de saison : le classement du mois montre les résultats figés");
      await page.click("[data-testid=season-over] button");
      await page.waitForSelector(".season-end");
      await page.click(".season-skip");
      await page.waitForSelector(".season-end", { state: "detached" });
      check(true, "fin de saison : la cérémonie se revoit depuis le classement");
      // Les autres comptes des tests suivants ne doivent pas tomber sur la cérémonie.
      backend.db.season_ends.length = 0;
      backend.db.season_results.length = 0;
    }

    // Onglet « Nouveautés » : un bouton avec le nombre d'annonces nouvelles, la liste s'ouvre au clic
    await page.goto(BASE + "/");
    await page.waitForSelector(".news-chip");
    check(await page.locator(".news").count() === 0, "nouveautés : accueil épuré, liste fermée");
    await page.click(".news-chip");
    await page.waitForSelector(".news");
    // Le faux serveur n'a pas les UE Cardiologie, Infectiologie ni LCA : seules les annonces générales s'affichent.
    check(await page.locator(".news .news-item").count() === 5, "nouveautés : les 5 dernières annonces seulement");
    check(await page.locator(".news-more").count() === 0, "nouveautés : pas de bouton pour déplier les anciennes");
    check(await page.locator(".news >> text=Atlas ECG").count() === 0, "nouveautés : pas d'annonce d'une UE que l'étudiant ne voit pas");
    await page.reload();
    await page.waitForSelector(".news-chip");
    check(await page.locator(".news-chip .chip-badge").count() === 0, "nouveautés : plus de compteur une fois ouvertes");

    // Welcome pack : 67 pièces et le cadre exclusif Pionnier, à équiper depuis l'accueil
    const karimId = backend.db.profiles.find((x) => x.username === "karim").id;
    backend.db.bonuses.push({ user_id: karimId, id: "welcome-pack", label: "Welcome pack", coins: 67, created_at: new Date().toISOString() });
    backend.db.purchases.push({ user_id: karimId, item_id: "cadre-pionnier", price: 0, created_at: new Date().toISOString() });
    await page.goto(BASE + "/");
    await page.waitForSelector(".welcome-pack");
    await page.click(".welcome-pack >> text=Équiper mon cadre");
    await page.click("[data-item=cadre-pionnier] >> text=Équiper");
    await page.waitForSelector("[data-item=cadre-pionnier] >> text=Équipé");
    check(backend.db.equipment.find((e) => e.user_id === karimId)?.frame === "cadre-pionnier", "welcome pack : cadre Pionnier offert et équipé");
    await page.goto(BASE + "/");
    await page.click(".welcome-pack >> text=Fermer");
    await page.reload();
    await page.waitForSelector(".player");
    check(await page.locator(".welcome-pack").count() === 0, "welcome pack : la bannière fermée ne revient pas");

    // Série façon Duolingo : un jour manqué est sauvé par un gel acheté avant, puis achat d'un gel en boutique
    {
      const day = (n) => new Date(Date.now() - n * 86400000 + 0).toISOString();
      const qid = backend.db.questions[0].id;
      backend.db.attempts = backend.db.attempts.filter((a) => a.user_id !== karimId);
      for (const n of [0, 2, 3]) backend.db.attempts.push({ id: 900000 + n, user_id: karimId, question_id: qid, mode: "libre", score: 1, discordances: 0, answer: null, created_at: day(n) });
      backend.db.streak_freezes.push({ id: 1, user_id: karimId, price: 40, bought_at: day(5), used_on: null });
      await page.goto(BASE + "/");
      await page.waitForSelector(".streak-chip");
      check((await page.textContent(".streak-chip")).includes("3") && await page.locator(".streak-card").count() === 0, "série : pastille 🔥 sur l'accueil, détail fermé");
      await page.screenshot({ path: path.join(OUT, "31-accueil-epure.png") });
      await page.click(".streak-chip");
      await page.waitForSelector(".streak-card");
      check((await page.textContent(".streak-count")).includes("3 jours de série") && await page.locator(".streak-day.frozen").count() === 1,
        "série : le jour manqué d'hier est sauvé par le gel (3 jours, 1 jour gelé)");
      check(backend.db.streak_freezes[0].used_on !== null && (await page.textContent(".streak-freezes")).includes("0/2"), "série : le gel est consommé");
      await shot("32-serie");
      backend.db.bonuses.push({ user_id: karimId, id: "test-gel", label: "Test", coins: 100, created_at: new Date().toISOString() });
      await page.click(".streak-freezes");
      await page.waitForSelector("[data-item=gel-serie]");
      const before = Number((await page.textContent(".shop-wallet")).replace(/\D/g, ""));
      await page.click("[data-item=gel-serie] .shop-buy");
      await page.waitForSelector("[data-item=gel-serie] >> text=1/2");
      const after = Number((await page.textContent(".shop-wallet")).replace(/\D/g, ""));
      check(after === before - 40 && backend.db.streak_freezes.filter((f) => f.user_id === karimId && !f.used_on).length === 1, "boutique : gel de série acheté (40 pièces)");
      await page.click("[data-item=gel-serie] .shop-buy");
      await page.waitForSelector("[data-item=gel-serie] >> text=Stock plein");
      check(backend.db.streak_freezes.filter((f) => f.user_id === karimId && !f.used_on).length === 2, "boutique : 2 gels au plus en stock");
      await shot("33-gels");
    }

    // Duels : Karim ajoute Lounis en ami, le défie, chacun joue les mêmes 10 QCM ; puis un défi par lien
    {
      const playDuel = async (pg, started = false) => {
        if (!started) await pg.click(".duel-go");
        await pg.waitForSelector(".session-head");
        await pg.click(".opt >> nth=0");
        for (let i = 0; i < 9; i++) await pg.click("button:has-text('Suivante')");
        await pg.click("text=Terminer l'examen");
        await pg.waitForSelector("text=Duel terminé", { timeout: 15000 });
        await pg.click("button:has-text('Terminer')");
        await pg.waitForSelector(".duel-result");
      };
      await page.goto(BASE + "/duels");
      await page.fill(".friend-search input", "loun");
      await page.click(".friend-search button");
      await page.click(".friends .duel-row:has-text('Lounis') >> text=Ajouter");
      await page.waitForSelector(".friends >> text=En attente de réponse : Lounis");
      const lctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await lctx.route("http://fake.supabase.test/**", backend.route);
      const lp = await lctx.newPage();
      await closeFx(lp); await closeNotice(lp);
      lp.on("pageerror", (e) => errors.push(e.message));
      lp.on("dialog", (d) => d.accept());
      await lp.goto(BASE + "/duels");
      await lp.fill("input[autocomplete=username]", "lounis");
      await lp.fill("input[type=password]", "motdepasse1");
      await lp.click("button:has-text('Se connecter')");
      // Accueil : la demande d'ami s'accepte depuis la carte « Mes amis », et la quête « Duel » est proposée.
      await lp.waitForSelector(".friends");
      await lp.goto(BASE + "/");
      await lp.waitForSelector(".home-friends .friend-request");
      check(await lp.isVisible("[data-quest=duel] .quest-icon") && await lp.isVisible("[data-quest=duel] >> text=1 demande d'ami à accepter"),
        "accueil : quête Duel avec les demandes d'ami en attente");
      await lp.click(".home-friends .friend-request >> button:has-text('Accepter')");
      await lp.waitForSelector(".home-friends .duel-row:has-text('Karim') >> button:has-text('Défier')");
      check(backend.db.friendships.length === 1 && backend.db.friendships[0].accepted, "amis : demande envoyée puis acceptée depuis l'accueil");
      await lp.screenshot({ path: path.join(OUT, "33b-accueil-amis.png"), fullPage: true });
      // Admin → Questionnaire : synthèse des réponses
      await lp.goto(BASE + "/admin/questionnaire");
      await lp.click("[data-survey-tab=partiels-2026-11]");
      await lp.waitForSelector("[data-survey-admin='1']");
      check(await lp.isVisible("text=8,0 / 10") && /4,0/.test(await lp.textContent("[data-feature-row=fiches]"))
        && await lp.isVisible(".survey-text:has-text('Les synthèses de parasito sont top')") && await lp.isVisible("text=Freemium : 1")
        && /Une saison par partiel : 1/.test(await lp.textContent("[data-choice-row=saison]")), "admin : synthèse du questionnaire");
      await lp.goto(BASE + "/duels");
      await lp.waitForSelector(".friends >> text=Amis (1)");
      await page.reload();
      await page.click(".duel-new button.chip:has-text('Lounis')");
      await page.click(".duel-launch");
      await page.waitForSelector(".duel-lobby");
      // Notification en haut à droite chez Lounis (mode allégé du 25/11 : bandeau « t'attend » sur les pages des duels).
      await lp.goto(BASE + "/duels");
      await lp.waitForSelector(".duel-bell .bell-count");
      check((await lp.textContent(".duel-bell .bell-count")).trim() === "1", "duel : notification du défi en haut à droite");
      // Duel en direct : Karim se déclare prêt, Lounis est prévenu et le rejoint, compte à rebours commun.
      await page.click(".duel-ready");
      await lp.waitForSelector(".bell-toast >> text=Karim", { timeout: 30000 });
      check(true, "duel : bandeau « Karim t'attend » chez Lounis");
      await lp.screenshot({ path: path.join(OUT, "35-duel-notification.png") });
      await lp.click(".bell-toast >> text=Rejoindre");
      await lp.waitForSelector(".duel-intro >> text=Karim te défie");
      await lp.waitForSelector(".lobby-player[data-other-ready='1']");
      await lp.screenshot({ path: path.join(OUT, "35b-duel-salle-attente.png") });
      await lp.click(".duel-ready");
      await Promise.all([page.waitForSelector(".duel-countdown"), lp.waitForSelector(".duel-countdown")]);
      check(true, "duel : compte à rebours lancé chez les deux joueurs");
      await page.screenshot({ path: path.join(OUT, "36-duel-compte-a-rebours.png") });
      const [t1, t2] = await Promise.all([page, lp].map((pg) => pg.waitForSelector(".session-head", { timeout: 15000 }).then(() => Date.now())));
      check(Math.abs(t1 - t2) < 1500, `duel : départ en même temps pour les deux (écart ${Math.abs(t1 - t2)} ms)`);
      // Avancée de l'adversaire en direct : Lounis répond à 2 QCM, Karim le voit.
      await lp.click(".opt >> nth=0");
      await lp.click("button:has-text('Suivante')");
      await lp.click(".opt >> nth=0");
      await page.waitForSelector(".duel-rival[data-rival='2']", { timeout: 10000 });
      check((await page.textContent(".duel-rival")).includes("2/10"), "duel en direct : avancée de l'adversaire affichée (2/10)");
      await page.screenshot({ path: path.join(OUT, "37-duel-avancee.png") });
      // Karim termine : le duel s'arrête aussi pour Lounis, ses réponses partent telles quelles.
      await playDuel(page, true);
      await lp.waitForSelector(".duel-stopped", { timeout: 15000 });
      check((await lp.textContent(".duel-stopped")).includes("Karim a terminé"), "duel en direct : quand l'un finit, le duel s'arrête pour l'autre");
      await lp.click("button:has-text('Terminer')");
      await lp.waitForSelector(".duel-result");
      check(backend.db.duels[0].opponent_score !== null && backend.db.duels[0].finished_at !== null, "duel en direct : copie de Lounis envoyée automatiquement, duel terminé");
      check(backend.db.duels[0].finished_at !== null && /Égalité|battu|l'emporte/.test(await lp.textContent(".duel-result")), "duel : les deux ont joué, résultat affiché");
      {
        const res = await lp.textContent(".duel-result");
        const d0 = backend.db.duels[0];
        const lounisId = backend.db.profiles.find((x) => x.username === "lounis").id;
        const expected = !d0.winner ? "+10 XP chacun" : d0.winner === lounisId ? "+30 XP pour toi" : "+5 XP pour avoir participé";
        check(res.includes(expected), `duel : XP du résultat (gagnant 30, perdant 5, égalité 10) → « ${expected} »`);
      }
      await lp.goto(BASE + "/duels");
      await lp.waitForSelector(".duel-feed-item");
      check(/a battu .+ !!!|à égalité/.test(await lp.textContent(".duel-feed-item")), "duel : le fil annonce « X a battu Y »");
      await lp.screenshot({ path: path.join(OUT, "34-duels.png"), fullPage: true });
      // Duel ciblé sur une origine (11/12) : « Annales des profs » → 10 QCM tous de cette origine, libellé « · Annales des profs ».
      {
        const fac = { id: "src-faculte", name: "Faculté", category: "Source", color: null, level: null };
        const ia = { id: "src-claude", name: "Claude", category: "Source", color: null, level: null };
        backend.db.tags.push(fac, ia);
        const facIds = backend.db.duels[0].question_ids.slice(0, 10);
        for (const id of facIds) backend.db.question_tags.push({ question_id: id, tag_id: fac.id });
        for (const q of backend.db.questions.filter((x) => !x.case_id)) backend.db.question_tags.push({ question_id: q.id, tag_id: ia.id });
        await page.goto(BASE + "/duels");
        await page.reload();
        await page.waitForSelector("[data-testid=duel-source]");
        await page.click("[data-testid=duel-source] button.chip:has-text('Annales des profs')");
        await page.click(".duel-launch");
        await page.waitForURL(/\/duel\/code2$/);
        const d = backend.db.duels[1];
        check(d.ue_name === "Toutes matières · Annales des profs" && d.question_ids.every((id) => facIds.includes(id)),
          "duel : origine choisie (annales des profs), 10 QCM de cette origine seulement");
        backend.db.duels.pop();
        backend.db.tags = backend.db.tags.filter((t) => t !== fac && t !== ia);
        backend.db.question_tags = backend.db.question_tags.filter((qt) => qt.tag_id !== fac.id && qt.tag_id !== ia.id);
        await page.reload();
      }
      // Défi par lien, relevé par un joueur qui n'est pas encore ami
      await page.goto(BASE + "/duels");
      await page.click(".duel-launch");
      await playDuel(page);
      const link = await page.textContent(".duel-url");
      check(/\/duel\/code2$/.test(link), "duel par lien : lien à partager après avoir joué");
      const gctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await gctx.route("http://fake.supabase.test/**", backend.route);
      const gp = await gctx.newPage();
      await closeFx(gp); await closeNotice(gp);
      await gp.goto(BASE + "/duel/code2");
      await gp.waitForSelector(".duel-invite");
      check(/rejoindre\/inscription\?suite=\/duel\/code2/.test(await gp.getAttribute(".duel-invite a", "href")), "duel par lien : invitation à s'inscrire si pas connecté");
      await gctx.close();
      backend.db.friendships = [];
      await lp.goto(BASE + "/duel/code2");
      await lp.waitForSelector(".duel-intro");
      check(backend.db.duels[1].opponent && backend.db.friendships.some((f) => f.accepted), "duel par lien : relever le défi rend amis");
      await lctx.close();
    }

    // Mode Hess (28/11) : un compte sans adhésion, une fois le Mode Hess commencé.
    {
      backend.addUser("hessien", "secret789", "user", null, false);
      backend.db.hessFrom = new Date(Date.now() - 3600_000).toISOString();
      const hctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await hctx.route("http://fake.supabase.test/**", backend.route);
      const hp = await hctx.newPage();
      await closeFx(hp);
      hp.on("pageerror", (e) => errors.push(e.message));
      await hp.goto(BASE + "/");
      await hp.fill("input[autocomplete=username]", "hessien");
      await hp.fill("input[type=password]", "secret789");
      await hp.click("button:has-text('Se connecter')");
      await hp.waitForSelector("[data-adhesion-notice] >> text=Continuer en Mode Hess");
      check(await hp.isVisible("[data-adhesion-notice] >> text=5 QCM d'annales par jour"), "mode Hess : pop-up « Adhésion libre » à la connexion");
      await hp.screenshot({ path: path.join(OUT, "00-hess-popup.png") });
      await hp.click(".adhesion-later");
      await hp.waitForSelector("[data-hess-pill=inline]");
      check(!(await hp.isVisible(".duel-bell")), "mode Hess : pastille en haut de l'écran à la place de la cloche des duels");
      for (const url of ["/classement", "/outils", "/ancrage", "/dossiers", "/flashcards", "/boutique", "/duels"]) {
        await hp.goto(BASE + url);
        await hp.waitForSelector("[data-hess-lock]");
      }
      check(true, "mode Hess : classement, outils, ancrage, dossiers, flashcards, boutique et duels verrouillés");
      // Le pass reste ouvert en Mode Hess (voie gratuite), la voie Légendaire est réservée aux adhérents.
      await hp.goto(BASE + "/parcours");
      await hp.waitForSelector("[data-pass-locked]");
      check(true, "pass de combat : verrouillé avant l'ouverture de la saison (pas de paliers ni de choix d'équipe)");
      backend.db.passStart = new Date(Date.now() - 86400000).toISOString();
      await hp.reload();
      await hp.waitForSelector(".pass-legend-cta");
      backend.db.passStart = null;
      check(!(await hp.isVisible("[data-hess-lock]")), "mode Hess : le pass de combat reste ouvert (voie gratuite), la voie Légendaire proposée à l'adhésion");
      await hp.goto(BASE + "/libre");
      await hp.waitForSelector("[data-hess-banner] >> text=5 QCM d'annales restants aujourd'hui");
      await hp.screenshot({ path: path.join(OUT, "00-hess-libre.png") });
      // Sur ordinateur, la pastille est à côté de la cloche des duels (avant le début des blocages aussi).
      backend.db.hessFrom = "2099-01-01T00:00:00Z";
      await hp.setViewportSize({ width: 1280, height: 900 });
      await hp.goto(BASE + "/"); await hp.reload();
      await hp.waitForSelector("[data-hess-pill=fixed]");
      check(await hp.isVisible(".duel-bell"), "adhésion : pastille « Mode Hess » à côté de la cloche des duels pour un compte sans adhésion");
      await hp.screenshot({ path: path.join(OUT, "00-hess-bureau.png") });
      await hp.click("[data-hess-pill=fixed]");
      await hp.waitForSelector("[data-adhesion-slider]");
      await hp.setViewportSize({ width: 390, height: 844 });
      // Adhésion depuis le site : jauge à 8 €, paiement (simulé), retour sur /soutenir, tout se débloque.
      await hp.goto(BASE + "/soutenir");
      await hp.locator("[data-adhesion-slider] input[type=range]").fill("8");
      await hp.waitForSelector("[data-amount='8']");
      await hp.screenshot({ path: path.join(OUT, "00-hess-jauge.png") });
      await hp.click(".adhesion-go");
      await hp.waitForSelector("[data-payment=active]");
      check(backend.db.lastCheckout?.amount === 8, "adhésion : jauge, paiement au montant choisi et accès activé au retour");
      await hp.goto(BASE + "/classement");
      await hp.waitForSelector(".duel-bell");
      check(!(await hp.isVisible("[data-hess-pill]")) && !(await hp.isVisible("[data-hess-lock]")), "mode Hess : levé après l'adhésion");
      await hctx.close();
      backend.db.hessFrom = "2099-01-01T00:00:00Z";
    }

    // Bureau
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${BASE}/libre`);
    await trainTo(page);
    await page.click("button:has-text('Commencer')");
    await page.waitForSelector(".session-head");
    // L'ordre est tiré au hasard : la première question peut être une QROC (sans propositions à cocher).
    if (await page.isVisible(".opt")) await page.click(".opt >> nth=1");
    else await page.fill("[placeholder='Ta réponse']", "furosémide");
    await page.click("button:has-text('Valider')");
    await shot("14-bureau-libre");
    await page.click("button.end-btn").catch(() => {});
    await page.goto(`${BASE}/libre`);
    await page.waitForSelector(".subject-grid");
    await page.click(".nav >> text=S'entraîner");
    await page.waitForSelector(".nav-sub");
    await shot("14b-bureau-sous-menu");
    await page.keyboard.press("Escape");
    // Plus de colonne de droite (05/12) : tout est au centre de l'accueil.
    await page.goto(`${BASE}/`);
    await page.waitForSelector("[data-testid=next-card]");
    check(!(await page.locator(".rail").count()), "accueil sans colonne de droite");

    // Flashcards : paquet officiel, import d'un paquet Anki (.apkg ancien format, image + texte à trous), révision et XP.
    {
      const initSqlJs = require("sql.js");
      const { zipSync, strToU8 } = require("fflate");
      const SQL = await initSqlJs();
      const adb = new SQL.Database();
      adb.run("create table col (decks text); create table notes (id integer primary key, flds text); create table cards (id integer, nid integer, did integer);");
      adb.run("insert into col values (?)", [JSON.stringify({ 7: { id: 7, name: "Cardio::SEPI 4 test::1. Onde P" }, 8: { id: 8, name: "Cardio::SEPI 4 test::2. Nœud sinusal" } })]);
      adb.run("insert into notes values (1, ?)", ["Quelle onde ?<img src=\"onde p.png\">\x1fL'onde <b>P</b><script>alert(1)</script>"]);
      adb.run("insert into notes values (2, ?)", ["Le {{c1::nœud sinusal}} est le {{c2::pacemaker}}\x1fCours ECG"]);
      adb.run("insert into notes values (3, ?)", ["2024 · DP1 Q2 Quel germe ?<br>A. Pneumocoque<br>B. Listeria\x1f<b>Réponse : A</b><br>✔ A. Pneumocoque"]);
      adb.run("insert into cards values (1, 1, 7), (2, 2, 8), (3, 2, 8), (4, 3, 7)");
      const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
      const apkg = path.join(OUT, "test.apkg");
      fs.writeFileSync(apkg, zipSync({ "collection.anki2": adb.export(), media: strToU8(JSON.stringify({ 0: "onde p.png" })), 0: new Uint8Array(png) }));
      const ue = backend.db.tags.find((t) => t.category === "UE");
      backend.db.flash_decks.push({ id: "11111111-1111-4111-8111-111111111111", owner: null, title: "Paquet officiel test", description: null, ue_tag_id: ue ? ue.id : null, sepi_tag_id: null, source: "Corpo", created_at: new Date().toISOString() });
      backend.db.flash_cards.push({ id: "22222222-2222-4222-8222-222222222222", deck_id: "11111111-1111-4111-8111-111111111111", position: 0, front: "Recto officiel", back: "Verso officiel", created_at: new Date().toISOString() });

      await page.goto(`${BASE}/flashcards`);
      await page.waitForSelector(".flash-deck:has-text('Paquet officiel test')");
      check(await page.isVisible(".train-tabs >> text=Flashcards"), "flashcards : onglet dans S'entraîner, paquet officiel affiché");
      const titles = await page.locator(".flash-section > h2, .flash-section-head > h2").allTextContents();
      check(titles.join() === "Mes paquets,Paquets suggérés,Paquets de la communauté"
        && await page.isVisible(".flash-section:has(h2:text-is('Paquets suggérés')) .flash-deck:has-text('Paquet officiel test')"),
        "flashcards : « Mes paquets » en premier, paquet officiel dans « Paquets suggérés »");
      await shot("29-flash-suggeres");
      await page.click(".flash-deck:has-text('Paquet officiel test') button:has-text('+ Ajouter à mes paquets')");
      await page.waitForSelector(".flash-section:has(.flash-section-head h2:text-is('Mes paquets')) .flash-deck:has-text('Paquet officiel test')");
      check(backend.db.flash_follows.length === 1, "paquet suggéré ajouté à « Mes paquets »");
      await page.click(".flash-deck:has-text('Paquet officiel test') button:has-text('Retirer de mes paquets')");
      await page.waitForSelector(".flash-section:has(h2:text-is('Paquets suggérés')) .flash-deck:has-text('Paquet officiel test')");
      check(backend.db.flash_follows.length === 0, "« Retirer de mes paquets » : le paquet repart dans les suggestions");
      await page.click("button:has-text(\"+ Importer d'Anki\")");
      await page.waitForSelector(".anki-guide");
      await page.setInputFiles(".anki-import input[type=file]", apkg);
      await page.waitForSelector(".anki-preview");
      check((await page.textContent(".anki-preview")).includes("4 cartes") && await page.inputValue(".anki-preview input.input") === "SEPI 4 test"
        && await page.isChecked(".anki-preview label:has-text('Ne pas importer la carte QCM') input"),
        "import Anki : 4 cartes lues (1 basique + 2 trous + 1 QCM d'annale écarté par défaut), nom du paquet repris");
      await shot("30-flash-import");
      await page.click(".anki-preview button:has-text('Importer 3 cartes')");
      await page.waitForSelector(".flash-card");
      const mineDeck = backend.db.flash_decks.find((d) => d.title === "SEPI 4 test");
      const imported = backend.db.flash_cards.filter((c) => c.deck_id === mineDeck?.id);
      check(imported.length === 3 && !imported.some((c) => /script|alert/.test(c.front + c.back))
        && imported[0].front.includes("/storage/v1/object/public/flashcards/"), `import Anki : cartes nettoyées, image envoyée dans l'espace flashcards (${imported.length} ${JSON.stringify(imported.map((c) => c.front)).slice(0, 400)})`);
      check(imported.some((c) => c.front.includes('<span class="cloze">[…]</span> est le pacemaker')), "import Anki : texte à trous converti");
      check(imported.filter((c) => c.subdeck === "2. Nœud sinusal").length === 2 && imported.filter((c) => c.subdeck === "1. Onde P").length === 1,
        `import Anki : sous-paquets gardés (${JSON.stringify(imported.map((c) => c.subdeck))})`);
      const countsText = () => page.textContent(".flash-counts");
      check(/3\s*nouvelles.*0\s*en cours.*0\s*à revoir.*0\s*faite/.test(await countsText()), `compteurs du bas : 3 nouvelles, 0 en cours, 0 à revoir, 0 faite (${await countsText()})`);
      await page.click(".flash-card .card-menu-btn");
      check(await page.isVisible(".flash-card .card-menu-list button:has-text('Modifier')") && await page.isVisible(".card-menu-list button:has-text('Suspendre')")
        && !(await page.isVisible(".flash-grades")), "menu ⚙️ de la carte : Modifier, Suspendre… sans retourner la carte");
      await shot("31-flash-menu");
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector(".card-menu-list"));
      await shot("31-flash-recto");
      await page.click(".flash-card");
      await page.waitForSelector(".flash-grades");
      await shot("32-flash-verso");
      const logs0 = backend.db.flash_logs.length;
      await page.click(".flash-grade.good");
      await page.waitForFunction(() => document.querySelector(".flash-card") && !document.querySelector(".flash-grades"));
      check(backend.db.flash_logs.length === logs0 + 1 && backend.db.flash_logs.at(-1).xp === 3
        && backend.db.flash_reviews.some((r) => r.card_id === backend.db.flash_logs.at(-1).card_id), "révision « Bien » : +3 XP et prochaine date enregistrée");
      await page.keyboard.press(" ");
      await page.keyboard.press("1");
      await page.waitForFunction(() => !document.querySelector(".flash-grades"));
      check(backend.db.flash_logs.at(-1).xp === 1, "« À revoir » (touche 1) : +1 XP, la carte revient dans la séance");
      check(/1\s*nouvelle.*2\s*en cours.*0\s*à revoir.*2\s*faites/.test(await countsText()), `compteurs du bas après « Bien » puis « À revoir » sur deux nouvelles : 1 nouvelle, 2 en cours (étapes d'apprentissage), 2 faites (${await countsText()})`);
      const gradesKb = [];
      for (let i = 0; i < 8 && !(await page.isVisible(".flash-done")); i++) {
        const n0 = backend.db.flash_logs.length;
        if (i < 2) {
          // Clavier : espace retourne la carte, puis espace = « Bien » (3) ; P = « Facile » (4).
          await page.keyboard.press(" ");
          await page.waitForSelector(".flash-grades");
          if (i === 0) {
            const when = (await page.locator(".flash-grade-when").allTextContents()).join("|");
            check(when === "< 1 min|< 6 min|< 10 min|5 j", `nouvelle carte : délais comme Anki (${when})`);
          }
          await page.keyboard.press(i === 0 ? " " : "p");
          await page.waitForFunction((n) => !document.querySelector(".flash-grades"), null);
          await page.waitForTimeout(150);
          gradesKb.push(backend.db.flash_logs.length > n0 ? backend.db.flash_logs.at(-1).grade : null);
        } else {
          await page.click(".flash-card");
          await page.click(".flash-grade.easy");
          await page.waitForTimeout(150);
        }
      }
      check(gradesKb[0] === 3 && (gradesKb.length < 2 || gradesKb[1] === 4), `clavier : espace sur le verso = Bien, P = Facile (${JSON.stringify(gradesKb)})`);
      await page.waitForSelector(".flash-done");
      check((await page.textContent(".flash-done")).includes("Séance terminée"), "flashcards : bilan de fin de séance");
      await shot("33-flash-fin");
      const newLogs = backend.db.flash_logs.slice(logs0);
      const byCard = [...new Set(newLogs.map((f) => f.card_id))].map((id) => newLogs.filter((f) => f.card_id === id));
      check(byCard.length === 3 && newLogs.length > 3 && byCard.every((l) => l.filter((f) => f.xp > 0).length === 1),
        `étapes d'apprentissage : les cartes reviennent dans la séance, chaque carte ne rapporte de l'XP qu'une fois par jour (${newLogs.length} révisions)`);
      await page.click("button:has-text('Retour aux paquets')");
      await page.waitForSelector(".flash-deck:has-text('SEPI 4 test')");
      // Sous-paquets : liste dépliable, réviser un sous-paquet seul ou une sélection.
      await page.click(".flash-deck:has-text('SEPI 4 test') .flash-subdecks-toggle");
      await page.waitForSelector(".flash-subdeck");
      check((await page.locator(".flash-deck:has-text('SEPI 4 test') .flash-subdeck-name").allTextContents()).join("|") === "1. Onde P|2. Nœud sinusal",
        "sous-paquets du paquet listés dans l'ordre");
      await shot("33b-flash-sous-paquets");
      await page.check(".flash-subdeck:has-text('Onde P') input");
      check((await page.textContent(".flash-subdeck-actions button")).includes("1 sous-paquet"), "sélection de sous-paquets");
      const logsBefore = backend.db.flash_logs.length;
      await page.click(".flash-subdeck-name:has-text('Nœud sinusal')");
      await page.waitForSelector(".flash-done, .flash-card");
      check(page.url().includes("sous=") && (await page.textContent(".flash-deck-name, .flash-done-deck")).includes("Nœud sinusal"), "réviser un seul sous-paquet");
      check(backend.db.flash_logs.length === logsBefore, "ouvrir un sous-paquet n'enregistre rien");
      await page.click("button:has-text('Retour aux paquets'), button:has-text('✕ Quitter')");
      await page.waitForSelector(".flash-deck:has-text('SEPI 4 test')");
      // Liste des cartes, comme le « Parcourir » d'Anki : modifier, suspendre, supprimer, ajouter.
      await page.click(".flash-deck:has-text('SEPI 4 test') .flash-deck-cards");
      await page.waitForSelector(".flash-browser-card");
      check(await page.locator(".flash-browser-card").count() === 3, "liste des cartes du paquet : 3 cartes");
      await page.click(".flash-browser-card:has-text('Quelle onde') .card-menu-btn");
      await page.click(".flash-browser-card:has-text('Quelle onde') .card-menu-list button:has-text('Modifier')");
      await page.locator(".card-editor-input[data-field=front]").fill("Quelle onde reflète la dépolarisation auriculaire ?");
      await page.click(".card-editor-save");
      await page.waitForSelector(".flash-browser-card:has-text('dépolarisation auriculaire')");
      check(imported.some((c) => c.front === "Quelle onde reflète la dépolarisation auriculaire ?"), "modifier une carte : recto enregistré");
      await page.click(".flash-browser-card:has-text('pacemaker') >> nth=0 >> .card-menu-btn");
      await page.click(".card-menu-list button:has-text('Suspendre')");
      await page.waitForSelector(".flash-browser-card.suspended");
      check(backend.db.flash_suspended.length === 1, "suspendre une carte");
      await page.click(".flash-browser-card.suspended .card-menu-btn");
      await page.click(".card-menu-list button:has-text('Réactiver')");
      await page.waitForFunction(() => !document.querySelector(".flash-browser-card.suspended"));
      check(backend.db.flash_suspended.length === 0, "réactiver une carte suspendue");
      await page.click(".flash-browser-card:has-text('dépolarisation') .card-menu-btn");
      await page.click(".card-menu-list button:has-text('Supprimer')");
      await page.waitForFunction(() => document.querySelectorAll(".flash-browser-card").length === 2);
      check(backend.db.flash_cards.filter((c) => c.deck_id === mineDeck.id).length === 2, "supprimer une carte du paquet");
      await page.click("button:has-text('+ Ajouter une carte')");
      await page.locator(".card-editor-input[data-field=front]").fill("Durée normale du PR ?");
      await page.locator(".card-editor-input[data-field=back]").fill("0,12 à 0,20 s");
      await page.click(".card-editor-save");
      await page.waitForFunction(() => document.querySelectorAll(".flash-browser-card").length === 3);
      check(backend.db.flash_cards.some((c) => c.deck_id === mineDeck.id && c.front === "Durée normale du PR ?" && c.back === "0,12 à 0,20 s"), "ajouter une carte au paquet");
      await shot("34-flash-cartes");
      await page.click("button:has-text('← Mes paquets')");
      await page.waitForSelector(".flash-deck:has-text('SEPI 4 test')");
      await page.click(".flash-deck:has-text('SEPI 4 test') .flash-deck-del");
      await page.waitForFunction(() => !document.body.textContent.includes("SEPI 4 test"));
      check(!backend.db.flash_decks.some((d) => d.title === "SEPI 4 test") && backend.db.flash_logs.length >= logs0 + 3,
        "supprimer son paquet : cartes retirées, XP gardée");
    }

    // Signalements suivis (15/12) : un QCM que j'ai signalé est corrigé → « merci » sur l'accueil et « Mes signalements ».
    {
      const me = backend.db.profiles.find((x) => x.username === "karim");
      const q = backend.db.questions.find((x) => !x.case_id);
      const rid = require("crypto").randomUUID();
      const now = new Date().toISOString();
      backend.db.question_reports.push({ id: rid, question_id: q.id, user_id: me.id, reason: "correction", comment: "Item C faux", status: "corrige", created_at: now, resolved_at: now });
      backend.db.bonuses.push({ user_id: me.id, id: `signalement-${rid}`, label: "Merci pour ton signalement", coins: 10, created_at: now });
      backend.db.tool_reports.push({ id: require("crypto").randomUUID(), tool: "ecg", item_id: "fa", item_label: "Troubles du rythme · Fibrillation atriale",
        ue: "Cardiologie", user_id: me.id, reason: "image", comment: null, status: "ouvert", created_at: now });
      await page.evaluate((id) => localStorage.removeItem(`lmdp-signalements-merci.${id}`), me.id);
      await page.goto(`${BASE}/`);
      await page.waitForSelector("[data-testid=report-thanks]", { state: "attached" });
      check((await page.textContent("[data-testid=report-thanks]")).includes("+10 pièces"), "accueil : « Ta correction a été prise en compte, merci ! » avec les pièces");
      await page.goto(`${BASE}/retours#signalements`);
      await page.waitForSelector("[data-testid=my-reports] .report-item:has-text('Corrigé, merci')");
      check(await page.isVisible("[data-testid=my-reports] .tag:has-text('+10 pièces')"), "Avis → « Mes signalements » : statut et pièces");
      check(await page.isVisible("[data-testid=my-reports] .report-item:has-text('Atlas ECG · Troubles du rythme · Fibrillation atriale'):has-text('Image illisible')"),
        "Avis → « Mes signalements » : signalements d'outils aussi");
    }

    // Contributions (15/12) : proposer une question → relecture → crédit ; paquet partagé avec la communauté ; page « L'équipe ».
    {
      const me = backend.db.profiles.find((x) => x.username === "karim");
      const lv = backend.db.promos.find((x) => x.id === me.promo_id)?.level || "D1";
      await page.goto(`${BASE}/proposer`);
      await page.waitForSelector("[data-testid=propose-ue] option >> nth=1", { state: "attached" });
      const ueIds = await page.$$eval("[data-testid=propose-ue] option", (os) => os.map((o) => o.value).filter(Boolean));
      const ueId = ueIds[0];
      await page.selectOption("[data-testid=propose-ue]", ueId);
      await page.fill("[data-testid=propose-stem]", "Concernant le nœud sinusal, quelle(s) proposition(s) est (sont) exacte(s) ?");
      await page.fill("[data-testid=propose-opt-0]", "Il est situé dans l'oreillette droite");
      await page.check("[data-testid=propose-good-0]");
      await page.fill("[data-testid=propose-opt-1]", "Il est situé dans le ventricule gauche");
      await page.click("[data-testid=propose-send]");
      await page.waitForSelector("[data-testid=proposal-sent]");
      const prop = backend.db.question_proposals.find((x) => x.user_id === me.id);
      check(prop && prop.status === "pending" && prop.options.length === 2 && prop.options[0].key === "A",
        "proposer une question : proposition enregistrée en attente de relecture");
      await shot("40-proposer");
      // Relecture : le rédacteur de l'année publie la question.
      const ueTag = backend.db.tags.find((t) => t.id === prop.ue_tag_id);
      ueTag.level = ueTag.level || lv;
      if (!String(ueTag.level).split(",").every((l) => l === lv)) me.role = "admin";
      await page.goto(`${BASE}/admin/propositions`);
      await page.waitForSelector("[data-testid=proposal-accept]");
      await page.click("[data-testid=proposal-accept]");
      await page.waitForFunction(() => !document.querySelector("[data-testid=proposal-accept]"));
      const q = backend.db.questions.find((x) => x.id === prop.question_id);
      const qTags = backend.db.question_tags.filter((x) => x.question_id === q?.id).map((x) => backend.db.tags.find((t) => t.id === x.tag_id)?.name);
      check(q && q.proposed_by === me.id && qTags.includes("Proposé par les étudiants") && qTags.includes(ueTag.name),
        `relecture : question publiée, créditée à son auteur, tag « Proposé par les étudiants » (${qTags})`);
      me.role = "editor";
      // Paquet partagé par un autre étudiant : visible dans « Paquets de la communauté », ajout possible.
      const other = backend.db.profiles.find((x) => x.id !== me.id && x.role === "user") || backend.db.profiles.find((x) => x.id !== me.id);
      const shared = { id: "33333333-3333-4333-8333-333333333333", owner: other.id, title: "Paquet de la promo", description: null, ue_tag_id: ueTag.id,
        sepi_tag_id: null, source: null, shared: true, shared_at: new Date().toISOString(), created_at: new Date().toISOString() };
      backend.db.flash_decks.push(shared);
      for (let i = 0; i < 10; i++) backend.db.flash_cards.push({ id: require("crypto").randomUUID(), deck_id: shared.id, position: i, front: `Recto ${i}`, back: `Verso ${i}`, created_at: new Date().toISOString() });
      // Son propre paquet de 10 cartes, à partager.
      const own = { id: "44444444-4444-4444-8444-444444444444", owner: me.id, title: "Mon paquet à partager", description: null, ue_tag_id: null,
        sepi_tag_id: null, source: null, created_at: new Date().toISOString() };
      backend.db.flash_decks.push(own);
      for (let i = 0; i < 10; i++) backend.db.flash_cards.push({ id: require("crypto").randomUUID(), deck_id: own.id, position: i, front: `R ${i}`, back: `V ${i}`, created_at: new Date().toISOString() });
      await page.goto(`${BASE}/flashcards`);
      await page.waitForSelector("[data-testid=community-decks] .flash-deck:has-text('Paquet de la promo')");
      await page.click("[data-testid=community-decks] .flash-deck:has-text('Paquet de la promo') button:has-text('+ Ajouter à mes paquets')");
      await page.waitForFunction(() => !document.querySelector("[data-testid=community-decks] .flash-deck"));
      check(backend.db.flash_follows.some((f) => f.user_id === me.id && f.deck_id === shared.id), "paquet de la communauté ajouté à « Mes paquets »");
      await page.click(".flash-deck:has-text('Mon paquet à partager') button:has-text('🌍 Partager')");
      await page.selectOption(".flash-share-box select", ueTag.id);
      await page.click(".flash-share-box button:has-text('Partager avec ma promo')");
      await page.waitForSelector(".flash-deck:has-text('Mon paquet à partager') .flash-shared-on");
      check(backend.db.flash_decks.find((d) => d.id === own.id)?.shared === true, "partager son paquet avec sa promo");
      await shot("41-flash-communaute");
      // Page « L'équipe » : karim est relecteur et contributeur.
      await page.goto(`${BASE}/equipe`);
      await page.waitForSelector("text=karim");
      check((await page.textContent("main, .page")).includes("Relecteur"), "page « L'équipe » : relecteurs et contributeurs");
      await page.goto(`${BASE}/joueur/${me.id}`);
      await page.waitForSelector("[data-testid=contrib-badges]");
      check((await page.textContent("[data-testid=contrib-badges]")).includes("Relecteur"), "carte joueur : badge Relecteur et contributions");
      backend.db.flash_decks = backend.db.flash_decks.filter((d) => ![shared.id, own.id].includes(d.id));
      backend.db.flash_follows = backend.db.flash_follows.filter((f) => ![shared.id, own.id].includes(f.deck_id));
    }

    const listReqs = qwtRequests.filter((u) => !/[?&]id=(in|eq)\./.test(u));
    const fullReqs = qwtRequests.filter((u) => /[?&]id=in\./.test(u));
    const lightReqs = listReqs.filter((u) => /select=id,\s?bank_id/.test(u));
    check(lightReqs.length > 0 && lightReqs.length >= listReqs.length / 2 && lightReqs.every((u) => !/options|explanation|accepted_answers/.test(u.split("select=")[1].split("&")[0])),
      `bibliothèque : liste légère sans propositions ni corrigés (${lightReqs.length} sur ${listReqs.length} requêtes de liste ; le reste = pages d'admin)`);
    check(fullReqs.length > 0, `séances : contenu complet chargé par identifiants au lancement (${fullReqs.length} requêtes)`);
    check(noticeSeen > 0, `pop-up « Adhésion libre » affiché à la connexion (${noticeSeen} fois)`);
    check(errors.length === 0, `aucune erreur JavaScript (${errors.join(" | ")})`);
    console.log("\nTOUS LES TESTS PASSENT");
  } catch (e) {
    await shot("zz-echec");
    console.error(e.message, errors);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.kill();
  }
})();
