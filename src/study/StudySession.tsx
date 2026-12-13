import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { loadProgress, nextSchedule, recordAnswer, removeFromAncrage, toSchedule } from "../api/progress";
import { claimLevelRewards, loadWallet } from "../api/shop";
import { useAuth } from "../auth/AuthProvider";
import { answeredToday, HESS_DAILY, useAccess } from "../lib/access";
import { Link } from "react-router-dom";
import { Celebration, GoodBurst, XpPop } from "../components/Celebrate";
import { ArticleLink } from "../components/ArticleLink";
import { QuestionView } from "../components/QuestionView";
import { ErrorBox, Spinner } from "../components/ui";
import { clock, fmtScore, plural, whenLabel } from "../lib/format";
import { bestRun, COMBO_STEPS, comboLabel, play, playGoodSound, setSoundOn, soundOn } from "../lib/fx";
import { levelFor, rankFor, xpFor } from "../lib/game";
import { emptyAnswer, isAnswered, overrideCorrect, scoreAnswer, type Adjust, type AnswerValue, type Result } from "../lib/scoring";
import type { Schedule } from "../lib/srs";
import { shuffleOptions } from "../lib/shuffle";
import { partFor } from "../lib/caseParts";
import { useFullQuestions } from "../lib/useFullQuestions";
import { clearSession, markCommitted, saveSession, type SavedSlot } from "../lib/savedSession";
import type { CaseFile, GoodEffect, GoodSound, Question, StudyMode, Tag } from "../types";
import { useFiliere, useSiteName } from "../lib/filiere";

interface Props {
  mode: StudyMode;
  questions: Question[];
  tags: Map<string, Tag>;
  timed?: boolean;
  /** Dossier progressif : questions dans l'ordre, chacune débloquée par la validation de la précédente. */
  sequential?: boolean;
  /** Avec sequential et le mode colle : mode examen, réponses figées à la validation, correction à la fin. */
  exam?: boolean;
  /** Énoncés des dossiers, affichés au-dessus de leurs questions (aussi en ancrage). */
  caseById?: Map<string, CaseFile>;
  label?: string;
  /** Durée maximale (épreuves) : compte à rebours, puis envoi automatique des réponses à la fin du temps. */
  timeLimitMs?: number;
  /** Début réel de l'épreuve (mémorisé au premier lancement) : quitter puis revenir ne remet pas le chrono à zéro. */
  startedAtMs?: number;
  /** Appelé une fois les réponses enregistrées (mode examen) : total sur le nombre de QCM et durée (duels). */
  onFinish?: (score: number, ms: number) => Promise<void> | void;
  /** Duel en direct : nombre de QCM répondus, à chaque changement (pour l'afficher chez l'adversaire). */
  onProgress?: (answered: number) => void;
  /** Duel en direct : message d'arrêt ; dès qu'il est donné, les réponses sont envoyées telles quelles. */
  stopSignal?: string | null;
  /** Élément affiché dans l'en-tête (avancée de l'adversaire). */
  headExtra?: ReactNode;
  /** Sauvegarde de la session dans le navigateur (clé) : elle peut être reprise si on quitte la page. */
  resumeKey?: string;
  /** Session reprise : réponses, question en cours et début. */
  resume?: { slots: SavedSlot[]; idx: number; startedAt: number };
  onExit: () => void;
}

interface Slot {
  answer: AnswerValue;
  result: Result | null;   // défini une fois la question corrigée
  adjust: Adjust;
  committed: boolean;      // réponse enregistrée en base
  locked?: boolean;        // mode examen : réponse validée, plus modifiable, corrigée à la fin
  saved: Schedule | null;  // état d'ancrage après enregistrement
  skipped?: boolean;       // passé sans répondre : rien n'est enregistré (ni XP, ni ancrage)
  noAnchor?: boolean;      // « Pas besoin d'ancrage » : la réponse compte, mais le QCM ne part pas en ancrage
}

// « colle » est le mode examen (le nom est resté en base : attempts.mode, quête « Mode examen »).
const MODE_LABEL: Record<StudyMode, string> = { libre: "Session", colle: "Mode examen", ancrage: "Ancrage" };
const MODE_DONE: Record<StudyMode, string> = { libre: "Session terminée", colle: "Examen terminé", ancrage: "Ancrage terminé" };

// Moteur commun aux trois modes :
// - libre et ancrage : correction après chaque question, enregistrée en passant à la suivante ;
// - colle (mode examen) : aucune correction avant la fin, tout est enregistré en terminant.
// Mode Hess (src/lib/access.ts) : la session est coupée au nombre de QCM qui restent aujourd'hui (5 par jour),
// calculé une fois à l'ouverture d'après l'historique ; plus rien → écran « reviens demain ou adhère ».
export function StudySession(props: Props) {
  // La bibliothèque ne garde que la version légère des QCM : leur contenu complet est chargé ici, avant le début de la séance
  // (aussitôt si déjà en mémoire). Si un QCM a disparu entre-temps, la reprise d'une session gardée est abandonnée (créneaux décalés).
  const { questions, error } = useFullQuestions(props.questions);
  if (error) return <ErrorBox message={error} />;
  if (!questions) return <Spinner />;
  const resume = questions.length === props.questions.length ? props.resume : undefined;
  return <StudySessionGate {...props} questions={questions} resume={resume} />;
}

function StudySessionGate(props: Props) {
  const { hess } = useAccess();
  const { profile } = useAuth();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!hess) return;
    loadProgress(profile?.id)
      .then(({ attempts }) => setLeft((l) => l ?? Math.max(0, HESS_DAILY - answeredToday(attempts))))
      .catch(() => setLeft((l) => l ?? HESS_DAILY));
  }, [hess, profile?.id]);
  const questions = useMemo(() => (hess && left !== null ? props.questions.slice(0, left) : props.questions), [hess, left, props.questions]);
  const resume = useMemo(() => (hess && left !== null && props.resume
    ? { ...props.resume, slots: props.resume.slots.slice(0, left), idx: Math.min(props.resume.idx, Math.max(0, left - 1)) }
    : props.resume), [hess, left, props.resume]);
  if (!hess) return <StudySessionCore {...props} />;
  if (left === null) return <Spinner />;
  if (left === 0 || !questions.length) return (
    <section className="card hess-lock" data-hess-limit>
      <div className="hess-lock-icon" aria-hidden="true">🔒</div>
      <h1>Tes {HESS_DAILY} QCM du jour sont faits</h1>
      <p>En <strong>Mode Hess</strong>, tu as {HESS_DAILY} QCM d'annales par jour. Reviens demain, ou adhère au site
        (<strong>de 5 à 15 €</strong>, tu choisis la somme) pour tout débloquer jusqu'à la fin des partiels de février.</p>
      <div className="row-gap">
        <Link className="btn primary chunky" to="/soutenir">💚 Adhérer au site</Link>
        <button type="button" className="btn" onClick={props.onExit}>Retour</button>
      </div>
    </section>
  );
  return <StudySessionCore {...props} questions={questions} resume={resume}
    headExtra={<>{props.headExtra}<span className="hess-pill static" data-hess-left>🔒 Mode Hess · {questions.length} QCM</span></>} />;
}

function StudySessionCore({ mode, questions: rawQuestions, tags, timed, sequential, exam, caseById, label, timeLimitMs, startedAtMs, onFinish, onProgress, stopSignal, headExtra, resumeKey, resume, onExit }: Props) {
  const filiere = useFiliere().id;
  const site = useSiteName();
  const [schedules, setSchedules] = useState<Map<string, Schedule> | null>(null);
  const [slots, setSlots] = useState<Slot[]>(() => resume
    ? resume.slots.map((s) => ({ ...s, saved: null }))
    : rawQuestions.map(() => ({ answer: emptyAnswer(), result: null, adjust: null, committed: false, saved: null })));
  const [idx, setIdx] = useState(resume?.idx ?? 0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startedAt] = useState(resume?.startedAt ?? startedAtMs ?? Date.now());
  // Propositions mélangées (même ordre si la session est reprise), sauf dans les dossiers progressifs.
  const questions = useMemo(() => (sequential ? rawQuestions : rawQuestions.map((x) => shuffleOptions(x, startedAt))), [rawQuestions, sequential, startedAt]);
  const [timedOut, setTimedOut] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [duration, setDuration] = useState<number | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const { profile } = useAuth();
  // Effets de jeu : XP de départ (pour annoncer le passage de niveau), combo, sons.
  const [baseXp, setBaseXp] = useState<number | null>(null);
  const shownLevel = useRef(0);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [pop, setPop] = useState<{ amount: number; good: boolean; k: number } | null>(null);
  const [flash, setFlash] = useState<{ n: number; k: number } | null>(null);
  const [sound, setSound] = useState(soundOn);
  // Effet et son de bonne réponse équipés (boutique de la saison 2).
  const [goodFx, setGoodFx] = useState<{ effect?: GoodEffect; sound?: GoodSound }>({});

  useEffect(() => {
    // Historique et cartes : ceux déjà en mémoire (cache partagé avec les pages), sans retélécharger tout l'historique.
    Promise.all([loadProgress(profile?.id), loadWallet()])
      .then(([{ attempts }, wallet]) => {
        const xp = xpFor(attempts) + wallet.earnedXp;
        shownLevel.current = levelFor(xp).level;
        setBaseXp(xp);
        setGoodFx({ effect: wallet.equipped.effect?.style.fx, sound: wallet.equipped.sound?.style.sound });
      })
      .catch(() => undefined); // sans XP de départ, pas d'annonce de niveau : la session marche quand même
  }, []);

  const sessionXp = xpFor(slots.filter((s) => s.result && !s.skipped).map((s) => s.result!));
  // Pièces de niveau : demandées à la base dès qu'une réponse enregistrée fait passer un niveau.
  const claimedLevel = useRef<number | null>(null);
  const committedXp = xpFor(slots.filter((s) => s.committed && s.result && !s.skipped).map((s) => s.result!));
  useEffect(() => {
    if (baseXp === null) return;
    if (claimedLevel.current === null) claimedLevel.current = levelFor(baseXp).level;
    const lvl = levelFor(baseXp + committedXp).level;
    if (lvl <= claimedLevel.current) return;
    claimedLevel.current = lvl;
    claimLevelRewards().catch(() => undefined); // sinon versées au prochain chargement du portefeuille
  }, [baseXp, committedXp]);
  useEffect(() => {
    if (baseXp === null) return;
    const lvl = levelFor(baseXp + sessionXp).level;
    if (lvl > shownLevel.current) {
      shownLevel.current = lvl;
      setLevelUp(lvl);
      play("level");
    }
  }, [baseXp, sessionXp]);

  useEffect(() => {
    loadProgress(profile?.id)
      .then(({ cards }) => setSchedules(new Map(cards.map((c) => [c.question_id, toSchedule(c)]))))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if ((!timed && !timeLimitMs) || finished) return;
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, [timed, timeLimitMs, finished]);

  // Temps écoulé : les réponses sont envoyées telles quelles (une question sans réponse compte 0).
  const finishRef = useRef<() => Promise<void>>(async () => undefined);
  const autoSent = useRef(false);
  const left = timeLimitMs ? timeLimitMs - (now - startedAt) : null;
  useEffect(() => {
    if (left === null || left > 0 || finished || saving || autoSent.current || !schedules) return;
    autoSent.current = true;
    setTimedOut(true);
    finishRef.current().catch(() => undefined);
  }, [left, finished, saving, schedules]);

  // Duel en direct : l'adversaire a terminé, l'épreuve s'arrête aussi pour moi (réponses envoyées telles quelles).
  const [stopped, setStopped] = useState<string | null>(null);
  useEffect(() => {
    if (!stopSignal || finished || saving || autoSent.current || !schedules) return;
    autoSent.current = true;
    setStopped(stopSignal);
    finishRef.current().catch(() => undefined);
  }, [stopSignal, finished, saving, schedules]);
  const answeredCount = slots.filter((s, i) => !s.skipped && isAnswered(questions[i], s.answer)).length;
  useEffect(() => { onProgress?.(answeredCount); }, [answeredCount, onProgress]);

  // Session gardée dans le navigateur à chaque réponse ; effacée une fois terminée.
  useEffect(() => {
    if (!resumeKey) return;
    if (finished) { clearSession(resumeKey); return; }
    const touched = idx > 0 || slots.some((s) => s.result || s.locked || s.skipped || isAnswered(questions[slots.indexOf(s)], s.answer));
    if (!touched) return;
    saveSession(resumeKey, {
      v: 1, exam: mode === "colle", timed: !!timed, questionIds: questions.map((x) => x.id), idx, startedAt, savedAt: Date.now(),
      slots: slots.map(({ answer, result, adjust, committed, locked, skipped, noAnchor }) => ({ answer, result, adjust, committed, locked, skipped, noAnchor })),
    });
  }, [resumeKey, finished, slots, idx, questions, mode, timed, startedAt]);

  const q = questions[idx];
  const slot = slots[idx];
  const isColle = mode === "colle";

  function patch(i: number, p: Partial<Slot>) {
    setSlots((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x)));
  }

  // Questions de dossiers progressifs (23/11, demande de Lounis : sorties de leur dossier, elles n'ont pas de sens) :
  // la réponse compte (XP, stats, classement), mais la question ne part jamais en ancrage.
  const caseNoAnchor = (x: Question) => Boolean(x.case_id);

  async function commit(i: number, s: Slot = slots[i]): Promise<void> {
    if (s.committed || !s.result || !schedules) return;
    const question = questions[i];
    const saved = await recordAnswer(question, schedules.get(question.id) ?? null, s.answer, s.result, s.adjust, mode, Date.now() - startedAt, s.noAnchor || caseNoAnchor(question));
    if (resumeKey) markCommitted(resumeKey, question.id);
    if (saved) setSchedules((m) => new Map(m!).set(question.id, saved));
    else if (s.noAnchor) setSchedules((m) => { const n = new Map(m!); n.delete(question.id); return n; });
    patch(i, { committed: true, saved });
  }

  // « Pas besoin d'ancrage » : avant l'enregistrement, simple bascule ; après (bilan du mode examen), le QCM sort de l'ancrage.
  async function dropAnchor() {
    if (!slot.committed) { patch(idx, { noAnchor: !slot.noAnchor }); return; }
    try {
      await removeFromAncrage(q.id);
      setSchedules((m) => { const n = new Map(m!); n.delete(q.id); return n; });
      patch(idx, { noAnchor: true, saved: null });
    } catch (e) {
      setError(`Impossible de retirer ce QCM de l'ancrage : ${(e as Error).message}`);
    }
  }

  // En dossier progressif, on ne peut pas aller au-delà de la première question non validée.
  const validated = (s: Slot) => Boolean(s.result || s.locked);
  const firstOpen = slots.findIndex((s) => !validated(s));
  const unlocked = sequential && firstOpen >= 0 ? firstOpen : questions.length;
  const allDone = slots.every(validated);

  async function go(to: number) {
    if (sequential && to > unlocked && !allDone) return;
    setError(null);
    try {
      if (!isColle) await commit(idx);
    } catch (e) {
      setError(`Réponse non enregistrée : ${(e as Error).message}`);
      return;
    }
    setPop(null);
    if (to >= questions.length) await finish();
    else {
      setIdx(to);
      topRef.current?.scrollIntoView({ block: "start" });
    }
  }

  // « Passer » : on laisse ce QCM de côté sans répondre, plutôt que de cocher au hasard.
  // Rien n'est enregistré : pas de mauvaise réponse dans les statistiques, et en ancrage il reste à revoir.
  async function skip() {
    patch(idx, { skipped: true, answer: emptyAnswer(), result: null });
    if (idx < questions.length - 1) await go(idx + 1);
    else await finish(idx);
  }

  // Mode libre : arrêter avant la fin et voir le bilan des QCM déjà corrigés (les autres ne comptent pas).
  async function endSession() {
    setError(null);
    try {
      await commit(idx);
    } catch (e) {
      setError(`Réponse non enregistrée : ${(e as Error).message}`);
      return;
    }
    await finish();
  }

  function validate() {
    const result = scoreAnswer(q, slot.answer);
    patch(idx, { result });
    setPop({ amount: 10 + Math.round(10 * result.score), good: result.correct, k: Date.now() });
    if (result.correct) {
      const n = combo + 1;
      setCombo(n);
      if (COMBO_STEPS.includes(n)) { setFlash({ n, k: Date.now() }); play("combo"); }
      else if (goodFx.sound) playGoodSound(goodFx.sound);
      else play("good");
    } else {
      setCombo(0);
      play("bad");
    }
  }

  // Ctrl + Entrée dans une QROC : le bouton principal, sans jamais terminer la session d'un coup
  // (la fin d'un examen ou d'un dossier demande toujours un clic).
  function submitShortcut() {
    if (saving) return;
    const last = idx >= questions.length - 1;
    if (exam) {
      if (!slot.locked) { if (isAnswered(q, slot.answer)) patch(idx, { locked: true }); }
      else if (!last) void go(idx + 1);
    } else if (isColle) {
      if (!last) void go(idx + 1);
    } else if (corrected) {
      void go(idx + 1);
    } else if (isAnswered(q, slot.answer)) {
      validate();
    }
  }

  async function finish(skippedNow?: number) {
    setSaving(true);
    setError(null);
    try {
      if (isColle) {
        const scored = slots.map((s, i) => (s.skipped || i === skippedNow
          ? { ...s, skipped: true, result: null }
          : { ...s, result: scoreAnswer(questions[i], s.answer) }));
        setSlots(scored);
        // Enregistrement en série pour que chaque QCM parte de l'état d'ancrage à jour.
        const elapsed = timeLimitMs ? Math.min(Date.now() - startedAt, timeLimitMs) : Date.now() - startedAt;
        let map = new Map(schedules!);
        const done: Slot[] = [];
        for (let i = 0; i < scored.length; i++) {
          const question = questions[i];
          if (!scored[i].result) { done.push(scored[i]); continue; }
          const saved = await recordAnswer(question, map.get(question.id) ?? null, scored[i].answer, scored[i].result!, null, mode, elapsed);
          if (resumeKey) markCommitted(resumeKey, question.id);
          if (saved) map = new Map(map).set(question.id, saved);
          done.push({ ...scored[i], committed: true, saved });
        }
        setSchedules(map);
        setSlots(done);
        setDuration(Date.now() - startedAt);
        await onFinish?.(done.reduce((n, x) => n + (x.result?.score ?? 0), 0), Date.now() - startedAt);
      }
      setFinished(true);
      window.scrollTo(0, 0);
    } catch (e) {
      setError(`Enregistrement impossible : ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  finishRef.current = () => finish();

  if (!schedules) return error ? <div className="alert bad">{error}</div> : <Spinner />;

  const name = profile?.display_name || profile?.username || "Je";
  const levelUpView = levelUp !== null && (
    <Celebration
      pill="Niveau supérieur"
      big={<span className="celebrate-level">{levelUp}</span>}
      title={rankFor(levelUp, filiere) !== rankFor(levelUp - 1, filiere) ? `Nouveau grade : ${rankFor(levelUp, filiere)} !` : `Niveau ${levelUp} !`}
      text={rankFor(levelUp, filiere) !== rankFor(levelUp - 1, filiere)
        ? <>Tu passes <strong>{rankFor(levelUp, filiere)}</strong>. Continue comme ça 💪</>
        : <>Tu es toujours <strong>{rankFor(levelUp, filiere)}</strong>, encore un peu pour le grade suivant 💪</>}
      reward={<>🎁 Un coffre t'attend sur l'accueil</>}
      share={{ pill: "NIVEAU SUPÉRIEUR", big: String(levelUp), title: rankFor(levelUp, filiere), subtitle: `${name} vient de passer niveau ${levelUp} sur ${site} 🔥` }}
      message={`🔥 Je viens de passer niveau ${levelUp} (${rankFor(levelUp, filiere)}) sur ${site} ! Viens réviser avec moi et me défier en duel ⚔️`}
      fileName={`niveau-${levelUp}.png`}
      onClose={() => setLevelUp(null)}
    />
  );

  if (finished) {
    return (
      <>
        {timedOut && <div className="alert">⏱️ Temps écoulé : tes réponses ont été envoyées automatiquement (une question sans réponse compte 0).</div>}
        {stopped && <div className="alert duel-stopped">🏁 {stopped}</div>}
        <Summary mode={mode} label={label} questions={questions} slots={slots} tags={tags} caseById={caseById} duration={duration} onExit={onExit} />
        {levelUpView}
      </>
    );
  }

  const corrected = !isColle && slot.result !== null;
  // Questions de dossier : leur vrai numéro dans le dossier (étape), même à la reprise où seules les questions restantes sont chargées.
  const num = (q: Question, i: number) => (q.case_id && q.case_step ? q.case_step : i + 1);
  const total = questions.length && questions[questions.length - 1].case_id ? Math.max(questions.length, ...questions.map((x, i) => num(x, i))) : questions.length;

  return (
    <div className="session" ref={topRef}>
      <div className="session-head">
        <span className="badge">{label ?? MODE_LABEL[mode]}</span>
        <span className="muted">{num(q, idx)} / {total}</span>
        {left !== null
          ? <span className={"timer" + (left < 5 * 60000 ? " timer-low" : "")} title="Temps restant">⏳ {clock(Math.max(0, left))}</span>
          : timed && <span className="timer">{clock(now - startedAt)}</span>}
        {headExtra}
        {!isColle && combo >= 2 && (
          <span key={combo} className={"combo-pill" + (combo >= 5 ? " hot" : "")} title="Bonnes réponses d'affilée">🔥 x{combo}</span>
        )}
        <button type="button" className={"link sound-btn" + (mode === "libre" && !sequential ? "" : " push")}
          aria-label={sound ? "Couper les sons" : "Activer les sons"} title={sound ? "Couper les sons" : "Activer les sons"}
          onClick={() => { setSoundOn(!sound); setSound(!sound); }}>{sound ? "🔊" : "🔇"}</button>
        {mode === "libre" && !sequential && (
          <button type="button" className="btn end-btn push" disabled={saving} onClick={endSession}
            title="Arrêter ici et voir le bilan des QCM déjà corrigés">
            Fin de la session
          </button>
        )}
        <button type="button" className="link" onClick={() => {
          const leave = exam ? confirm(timeLimitMs
            ? "Quitter l'épreuve ? Tes réponses ne seront pas enregistrées, et le chrono continue de tourner si tu reviens."
            : "Quitter le dossier ? En mode examen, tes réponses ne seront pas enregistrées.")
            : isColle ? confirm(resumeKey
              ? "Quitter l'examen ? Tes réponses sont gardées : tu pourras le reprendre là où tu en es depuis S'entraîner (le chrono continue)."
              : "Quitter l'examen ? Tes réponses ne seront pas enregistrées.")
            : sequential && !allDone ? confirm("Quitter le dossier ? Tes réponses déjà validées sont gardées : tu pourras le reprendre là où tu en es.")
            : true;
          if (leave) {
            if (!isColle) commit(idx).catch(() => undefined);
            onExit();
          }
        }}>Quitter</button>
      </div>
      <div className="progress"><span style={{ width: `${(100 * idx) / questions.length}%` }} /></div>

      {q.case_id && caseById?.get(q.case_id) && <CaseIntro file={caseById.get(q.case_id)!} step={q.case_step} />}

      {flash && (
        <div key={flash.k} className="combo-flash" aria-live="polite" onAnimationEnd={() => setFlash(null)}>
          <span className="combo-n">🔥 x{flash.n}</span>
          <span className="combo-word">{comboLabel(flash.n)} !</span>
        </div>
      )}

      <div className={"card fx-card" + (corrected && pop ? (pop.good ? " fx-good" : " fx-bad") : "")}>
        {corrected && pop && <XpPop key={pop.k} amount={pop.amount} good={pop.good} />}
        {corrected && pop?.good && goodFx.effect && <GoodBurst key={`b${pop.k}`} effect={goodFx.effect} />}
        <QuestionView
          question={q}
          answer={slot.answer}
          onChange={slot.locked ? undefined : (a) => patch(idx, { answer: a, skipped: false })}
          corrected={corrected}
          result={slot.result}
          tags={tags}
          meta={[q.source, q.position ? `Q${q.position}` : null].filter(Boolean).join(" · ")}
          reportable
          onSkip={!sequential && !corrected ? skip : undefined}
          skipDisabled={saving}
          onSubmit={submitShortcut}
        />

        {corrected && slot.result && (
          <Feedback
            question={q}
            result={slot.result}
            adjust={slot.adjust}
            committed={slot.committed}
            preview={slot.committed ? slot.saved
              : nextSchedule(q, schedules.get(q.id) ?? null, slot.result, slot.adjust, mode)}
            current={schedules.get(q.id) ?? null}
            noAnchor={Boolean(slot.noAnchor)}
            caseNoAnchor={caseNoAnchor(q)}
            onNoAnchor={dropAnchor}
            onAdjust={(a) => patch(idx, { adjust: slot.adjust === a ? null : a })}
            onOverride={() => patch(idx, { result: overrideCorrect() })}
          />
        )}

        {slot.skipped && !corrected && <div className="alert">QCM passé : il ne compte pas. Tu peux encore y répondre si tu veux.</div>}
        {exam && slot.locked && <div className="alert">Réponse validée. La correction sera donnée à la fin du dossier.</div>}
        {error && <div className="alert bad">{error}</div>}

        <div className="actions">
          {idx > 0 && <button type="button" className="btn" onClick={() => go(idx - 1)}>Précédente</button>}
          {exam ? (
            !slot.locked
              ? <button type="button" className="btn primary" onClick={() => patch(idx, { locked: true })} disabled={!isAnswered(q, slot.answer)}>
                Valider ma réponse
              </button>
              : idx < questions.length - 1
                ? <button type="button" className="btn primary" onClick={() => go(idx + 1)}>Question suivante</button>
                : <button type="button" className="btn primary" disabled={saving} onClick={() => finish()}>
                  {saving ? "Correction…" : "Terminer et voir la correction"}
                </button>
          ) : isColle ? (
            idx < questions.length - 1
              ? <button type="button" className="btn primary" onClick={() => go(idx + 1)}>Suivante</button>
              : <button type="button" className="btn primary" disabled={saving} onClick={() => {
                const missing = slots.filter((s, i) => !s.skipped && !isAnswered(questions[i], s.answer)).length;
                if (!missing || confirm(`${plural(missing, "QCM")} sans réponse. Terminer quand même ?`)) finish();
              }}>{saving ? "Correction…" : "Terminer l'examen"}</button>
          ) : corrected ? (
            <button type="button" className="btn primary" onClick={() => go(idx + 1)}>
              {idx < questions.length - 1 ? "Question suivante" : "Terminer"}
            </button>
          ) : (
            <button type="button" className="btn primary" onClick={validate} disabled={!isAnswered(q, slot.answer)}>
              Valider
            </button>
          )}
        </div>
      </div>

      {levelUpView}

      <nav className="strip" aria-label="Aller à la question">
        {questions.map((qq, i) => {
          const s = slots[i];
          const state = !isColle && s.result ? (s.result.correct ? "g" : s.result.score > 0 ? "o" : "r")
            : isAnswered(qq, s.answer) ? "a" : s.skipped ? "s" : "";
          const locked = sequential && i > unlocked;
          return (
            <button type="button" key={qq.id} className={`strip-n ${state}${i === idx ? " cur" : ""}${locked ? " locked" : ""}`}
              onClick={() => go(i)} disabled={locked} title={locked ? "Valide la question précédente pour débloquer" : undefined}>
              {locked ? "🔒" : num(qq, i)}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function Feedback({ question, result, adjust, committed, preview, current, noAnchor, caseNoAnchor, onNoAnchor, onAdjust, onOverride }: {
  question: Question;
  result: Result;
  adjust: Adjust;
  committed: boolean;
  preview: Schedule | null;
  current: Schedule | null;
  noAnchor: boolean;
  caseNoAnchor?: boolean;
  onNoAnchor: () => void;
  onAdjust: (a: Adjust) => void;
  onOverride: () => void;
}) {
  let line: React.ReactNode;
  const target = preview ?? current;
  if (caseNoAnchor) line = "Les questions de dossier ne partent pas en ancrage.";
  else if (noAnchor) line = "Pas d'ancrage pour ce QCM : il ne reviendra pas en révision.";
  else if (preview?.state === "ancre") line = <>QCM <strong>ancré</strong> ✓ Il sort de l'ancrage.</>;
  else if (preview) line = <>{current?.state === "ancrage" ? "Prochaine révision" : "Part en ancrage · prochaine révision"} <strong>{whenLabel(preview.due)}</strong>.</>;
  else if (target?.state === "ancrage") line = <>Déjà en ancrage · prochaine révision <strong>{whenLabel(target.due)}</strong>.</>;
  else line = "Réussi : pas besoin d'ancrage.";

  return (
    <div className="feedback">
      <div>
        {result.correct
          ? <strong className="good">{result.overridden ? "Validée" : "Sans faute"}</strong>
          : <strong className="badtxt">{question.type === "multiple" ? plural(result.discordances, "discordance") : "Faux"}</strong>}
        <span className="muted"> · {fmtScore(result.score)} / 1 pt</span>
      </div>
      <div className="fb-line">
        <span>{line}</span>
        {!noAnchor && !caseNoAnchor && target?.state === "ancrage" && (
          <button type="button" className="chip no-anchor" onClick={onNoAnchor}
            title="Erreur d'inattention ou QCM sans intérêt : il ne sera pas proposé en ancrage">Pas besoin d'ancrage</button>
        )}
        {noAnchor && !caseNoAnchor && !committed && <button type="button" className="chip no-anchor" onClick={onNoAnchor}>Annuler</button>}
      </div>
      {!committed && (
        <div className="adjust">
          {result.correct && (
            <>
              <button type="button" className={"chip" + (adjust === "hesitated" ? " on" : "")} onClick={() => onAdjust("hesitated")}>J'ai hésité</button>
              <button type="button" className={"chip" + (adjust === "easy" ? " on" : "")} onClick={() => onAdjust("easy")}>Trop facile</button>
            </>
          )}
          {question.type === "qroc" && !result.correct && (
            <button type="button" className="chip" onClick={onOverride}>Ma réponse était juste (synonyme)</button>
          )}
        </div>
      )}
    </div>
  );
}

// Énoncé commun du dossier progressif, rappelé au-dessus de chaque question.
// Plusieurs figures possibles : adresses séparées par « | » dans case_files.image_url.
function caseImages(url: string | null | undefined): string[] {
  return (url ?? "").split("|").map((u) => u.trim()).filter(Boolean);
}

export function CaseIntro({ file, step, recall }: { file: CaseFile; step?: number | null; recall?: boolean }) {
  const [zoom, setZoom] = useState<string | null>(null);
  const p = partFor(file, step);
  return (
    <section className={"card case-intro" + (recall ? " case-recall" : "")}>
      <div className="eyebrow">{recall ? "📋 Énoncé du cas · " : ""}{p ? `${file.title} · partie ${p.index + 1}/${p.count}` : recall ? file.title : "Dossier progressif"}{step && !recall ? ` · question ${step}` : ""}</div>
      {!recall && p && p.index > 0 && step === p.part.from && <div className="case-new-part" role="status">🆕 Nouveau dossier : lis bien ce nouvel énoncé</div>}
      <h3 className="case-title">{p ? p.part.title : file.title}</h3>
      <p className="case-text">{p ? p.part.intro : file.intro}</p>
      {file.article_path && <ArticleLink caseId={file.id} />}
      {caseImages(file.image_url).map((src, i, all) => (
        <button key={src} type="button" className="q-img" onClick={() => setZoom(src)}>
          <img src={src} alt={all.length > 1 ? `Figure ${i + 1} du dossier` : "Image du dossier"} />
          <span className="zoom-hint">Agrandir</span>
        </button>
      ))}
      {zoom && (
        <div className="lightbox" onClick={() => setZoom(null)} role="dialog" aria-label="Image agrandie">
          <img src={zoom} alt="" />
        </div>
      )}
    </section>
  );
}

function Summary({ mode, label, questions, slots, tags, caseById, duration, onExit }: {
  mode: StudyMode;
  caseById?: Map<string, CaseFile>;
  label?: string;
  questions: Question[];
  slots: Slot[];
  tags: Map<string, Tag>;
  duration: number | null;
  onExit: () => void;
}) {
  const done = useMemo(() => slots.map((s, i) => ({ s, q: questions[i] })).filter((x) => x.s.result), [slots, questions]);
  const total = done.reduce((sum, x) => sum + x.s.result!.score, 0);
  const perfect = done.filter((x) => x.s.result!.correct).length;
  const toAncrage = done.filter((x) => x.s.saved?.state === "ancrage").length;
  const skipped = slots.filter((s) => s.skipped && !s.result).length;
  const best = bestRun(done.map((x) => x.s.result!.correct));
  const xp = xpFor(done.map((x) => x.s.result!));
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="session">
      <section className="card hero">
        <div>
          <div className="eyebrow">{label ? `${label} terminé` : MODE_DONE[mode]}</div>
          <div className="big">{fmtScore(total)} / {done.length}</div>
          <div className="muted">
            {perfect} sans faute · {plural(toAncrage, "QCM")} {mode === "ancrage" ? "encore en ancrage" : "envoyé" + (toAncrage > 1 ? "s" : "") + " en ancrage"}
            {skipped ? ` · ${plural(skipped, "QCM")} passé${skipped > 1 ? "s" : ""}` : ""}
            {duration ? ` · ${clock(duration)}` : ""}
          </div>
          <div className="summary-fx">
            <span className="summary-xp">+{xp} XP</span>
            {best >= 2 && <span className="summary-combo">🔥 Meilleur combo : x{best}</span>}
          </div>
        </div>
        <button type="button" className="btn primary" onClick={onExit}>Terminer</button>
      </section>

      <section className="card">
        <h2>Correction</h2>
        {done.map(({ s, q }, i) => (
          <div key={q.id} className="res">
            <button type="button" className="res-head" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <span className={"dot " + (s.result!.correct ? "g" : s.result!.score > 0 ? "o" : "r")} />
              <span className="res-title">{q.case_id && q.case_step ? q.case_step : i + 1}. {q.stem}</span>
              <span className="muted small">{fmtScore(s.result!.score)}</span>
            </button>
            {open === i && (
              <div className="res-body">
                {q.case_id && caseById?.get(q.case_id) && <CaseIntro file={caseById.get(q.case_id)!} step={q.case_step} recall />}
                <QuestionView question={q} answer={s.answer} corrected result={s.result} tags={tags} reportable />
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
