import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { caseQuestions, caseRanking } from "../api/content";
import { attemptsFor } from "../api/progress";
import { ArticleLink } from "../components/ArticleLink";
import { QuestionView } from "../components/QuestionView";
import { TrainingHeader } from "../components/TrainingHeader";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { caseRuns, type CaseRun } from "../lib/caseRuns";
import { fmtScore, plural } from "../lib/format";
import { scoreAnswer, type AnswerValue, type Result } from "../lib/scoring";
import { useFullQuestions } from "../lib/useFullQuestions";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { CaseIntro, StudySession } from "../study/StudySession";
import type { Attempt, CaseFile, CaseRank, Question, Tag } from "../types";

type Correction = "each" | "exam";

const CHOICE_KEY = "dossiers.correction";
const OTHER = "Autres";
const ALL = "Toutes";

function lastChoice(): Correction {
  try {
    return localStorage.getItem(CHOICE_KEY) === "exam" ? "exam" : "each";
  } catch {
    return "each";
  }
}

const runDate = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const openDate = (iso: string) => new Date(iso).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

// Épreuve classante en cours : seul le mode examen est proposé, sinon la correction après chaque question fausserait le classement.
const examRunning = (f: CaseFile, now = Date.now()) =>
  !!f.available_from && new Date(f.available_from).getTime() <= now && (!f.available_until || now <= new Date(f.available_until).getTime());

// Pendant la fenêtre d'une épreuve (ou à tout moment pour un dossier sans dates).
const inWindow = (f: CaseFile, iso: string) => {
  const t = new Date(iso).getTime();
  return (!f.available_from || t >= new Date(f.available_from).getTime()) && (!f.available_until || t <= new Date(f.available_until).getTime());
};

// Épreuve rendue : une réponse à chacune de ses questions pendant la fenêtre (c'est la copie classée).
const epreuveDone = (f: CaseFile, questions: Question[], attempts: Attempt[]) => {
  if (!f.available_from) return false;
  const ids = new Set(questions.map((q) => q.id));
  const answered = new Set(attempts.filter((a) => ids.has(a.question_id) && inWindow(f, a.created_at)).map((a) => a.question_id));
  return answered.size === ids.size;
};

const fmtDuration = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, "0")}` : ""}` : `${min} min`);

const mmss = (s: number) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;

// Classement d'une épreuve : chargé à la demande, la première tentative de chacun fait foi.
function CaseRanking({ caseId }: { caseId: string }) {
  const [rows, setRows] = useState<CaseRank[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    caseRanking(caseId).then((r) => alive && setRows(r)).catch((e) => alive && setError(String(e)));
    return () => { alive = false; };
  }, [caseId]);

  if (error) return <p className="muted small">Classement indisponible pour l'instant.</p>;
  if (!rows) return <p className="muted small">Chargement du classement…</p>;
  const players = rows.filter((r) => r.username != null);
  const count = rows[0]?.participants ?? players.length;
  if (!count) return <p className="muted small">Personne n'a encore terminé l'épreuve. À toi d'ouvrir le classement 🏆</p>;
  const medal = (n: number) => (n === 1 ? "🥇" : n === 2 ? "🥈" : n === 3 ? "🥉" : `${n}.`);
  // Classement anonyme : un étudiant ne reçoit que sa ligne (ou aucune s'il n'est pas classé).
  if (players.length < count) {
    const me = players[0];
    return (
      <div className="case-runs">
        <h3>Classement de l'épreuve <span className="muted small nowrap">· {plural(count, "participant")}</span></h3>
        {me ? (
          <ol className="case-rank" data-testid="case-my-rank">
            <li className={me.rank === 1 ? "best" : ""}>
              <span className="case-rank-pos">{medal(me.rank ?? 0)}</span>
              <span className="case-rank-name">Ta place : {me.rank}{me.rank === 1 ? "re" : "e"} sur {count}</span>
              <span className="case-run-score">{fmtScore(me.score ?? 0)} / {me.total}</span>
              <span className="muted small nowrap">{me.seconds == null ? "temps non mesuré" : mmss(me.seconds)}</span>
            </li>
          </ol>
        ) : (
          <p className="muted small">Termine l'épreuve pour connaître ta place.</p>
        )}
        <p className="muted small">Classement anonyme : tu vois ta place, pas celle des autres.</p>
      </div>
    );
  }
  return (
    <div className="case-runs">
      <h3>Classement de l'épreuve <span className="muted small nowrap">· {plural(count, "participant")}</span></h3>
      <ol className="case-rank">
        {players.map((r, i) => (
          <li key={r.username} className={i === 0 ? "best" : ""}>
            <span className="case-rank-pos">{medal(r.rank ?? i + 1)}</span>
            <span className="case-rank-name">{r.display_name}</span>
            <span className="case-run-score">{fmtScore(r.score ?? 0)} / {r.total}</span>
            <span className="muted small nowrap">{r.seconds == null ? "temps non mesuré" : mmss(r.seconds)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Correction d'une copie : la première réponse à chaque question parmi les réponses retenues (`keep`),
// corrigée avec le corrigé actuel (explication de chaque proposition). Sert à la copie classée d'une épreuve
// (réponses pendant la fenêtre) et au dernier essai terminé d'un dossier.
type Review = { file: CaseFile; questions: Question[]; keep: (iso: string) => boolean; what: string };

function CaseCorrection({ file, questions, tags, keep, what, onExit }: Review & { tags: Map<string, Tag>; onExit: () => void }) {
  const [rows, setRows] = useState<{ q: Question; answer: AnswerValue; result: Result }[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const full = useFullQuestions(questions); // le corrigé n'est pas dans la liste légère de la bibliothèque

  useEffect(() => {
    if (!full.questions) return;
    const fq = full.questions;
    let alive = true;
    attemptsFor(fq.map((q) => q.id)).then((list) => {
      const first = new Map<string, AnswerValue>();
      list.forEach((a) => { if (a.mode !== "ancrage" && keep(a.created_at) && !first.has(a.question_id)) first.set(a.question_id, { selected: a.answer?.selected ?? [], text: a.answer?.text ?? "" }); });
      const out = fq.filter((q) => first.has(q.id)).map((q) => ({ q, answer: first.get(q.id)!, result: scoreAnswer(q, first.get(q.id)!) }));
      if (alive) setRows(out);
    }).catch((e) => alive && setError(String(e)));
    return () => { alive = false; };
  }, [file, full.questions, keep]);

  if (error || full.error) return <ErrorBox message={error ?? full.error ?? ""} />;
  if (!rows) return <Spinner />;
  const total = rows.reduce((n, r) => n + r.result.score, 0);
  return (
    <div className="session">
      <section className="card hero">
        <div>
          <div className="eyebrow">Correction · {file.title}</div>
          <div className="big">{fmtScore(total)} / {questions.length}</div>
          <div className="muted">{rows.filter((r) => r.result.correct).length} sans faute · {what}, avec le corrigé et l'explication de chaque proposition</div>
        </div>
        <button type="button" className="btn primary" onClick={onExit}>Retour</button>
      </section>
      {file.article_path && <ArticleLink caseId={file.id} />}
      <section className="card">
        <h2>Correction</h2>
        {rows.map(({ q, answer, result }, i) => (
          <div key={q.id} className="res">
            <button type="button" className="res-head" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <span className={"dot " + (result.correct ? "g" : result.score > 0 ? "o" : "r")} />
              <span className="res-title">{(q.case_step ?? i + 1)}. {q.stem}</span>
              <span className="muted small">{fmtScore(result.score)}</span>
            </button>
            {open === i && (
              <div className="res-body">
                <CaseIntro file={file} step={q.case_step} recall />
                <QuestionView question={q} answer={answer} corrected result={result} tags={tags} reportable />
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

// Notes des essais précédents d'un dossier, du plus récent au plus ancien.
function RunHistory({ runs }: { runs: CaseRun[] }) {
  if (!runs.length) return <p className="muted small">Pas encore d'essai sur ce dossier.</p>;
  const done = runs.filter((r) => r.answered === r.total);
  const best = done.length ? Math.max(...done.map((r) => r.score)) : null;
  return (
    <div className="case-runs">
      <h3>Tes essais précédents{best !== null && <span className="muted small nowrap"> · meilleure note {fmtScore(best)} / {runs[0].total}</span>}</h3>
      <ol>
        {[...runs].reverse().map((r) => (
          <li key={r.start} className={r.answered === r.total && r.score === best ? "best" : ""}>
            <span className="muted small">{runDate(r.start)}</span>
            <span className="case-run-score">
              {r.answered === r.total ? `${fmtScore(r.score)} / ${r.total}` : `Interrompu · ${r.answered} / ${r.total} questions (${fmtScore(r.score)} pt)`}
            </span>
            <span className="muted small">{r.exam ? "Mode examen" : "Question après question"}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Dossiers progressifs : on choisit un dossier et la façon d'être corrigé, puis ses questions se débloquent une à une.
export function CasesPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [running, setRunning] = useState<{ file: CaseFile; questions: Question[]; correction: Correction; limitMs?: number; startedAt?: number; resumed?: boolean } | null>(null);
  const [choosing, setChoosing] = useState<{ file: CaseFile; questions: Question[] } | null>(null);
  const [correction, setCorrection] = useState<Correction>(lastChoice);
  const [subject, setSubject] = useState(ALL);
  const [review, setReview] = useState<Review | null>(null);
  // Dossier choisi depuis S'entraîner (/dossiers?dossier=<id>) : on l'ouvre directement, « Retour » y ramène.
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [fromTraining, setFromTraining] = useState(false);
  // Choix faits dans S'entraîner (état de navigation), gardés avant que l'adresse ne soit nettoyée.
  const location = useLocation();
  const [trainState] = useState(() => location.state as { train?: unknown } | null);
  useEffect(() => {
    const id = params.get("dossier");
    if (!lib || !id) return;
    const file = lib.cases.find((f) => f.id === id);
    const questions = file ? caseQuestions(lib.questions, id) : [];
    if (file && questions.length) { setChoosing({ file, questions }); setFromTraining(true); }
    setParams({}, { replace: true });
  }, [lib, params, setParams]);

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  if (running) {
    return (
      <StudySession
        key={running.file.id}
        mode={running.correction === "exam" ? "colle" : "libre"} exam={running.correction === "exam"}
        timed={running.correction === "exam"} timeLimitMs={running.limitMs} startedAtMs={running.startedAt}
        label={(running.correction === "exam" ? "Dossier · mode examen" : "Dossier progressif") + (running.resumed ? " · reprise" : "")} sequential
        questions={running.questions} tags={lib.tagById} caseById={lib.caseById}
        onExit={() => { setRunning(null); reload(); }}
      />
    );
  }

  if (review) {
    return <CaseCorrection {...review} tags={lib.tagById} onExit={() => setReview(null)} />;
  }

  // Pendant une épreuve classante : mode examen imposé, sauf pour qui l'avait déjà commencée avec la correction
  // pas à pas (avant que cette règle existe) : il la finit de la même façon.
  const examOnly = (c: { file: CaseFile; questions: Question[] }) => {
    if (!examRunning(c.file)) return false;
    // Copie déjà rendue : on peut refaire le dossier librement (hors classement, sans chrono).
    if (epreuveDone(c.file, c.questions, progress.attempts)) return false;
    const ids = new Set(c.questions.map((q) => q.id));
    const from = new Date(c.file.available_from!).getTime();
    const startedStepByStep = progress.attempts.some((a) =>
      a.mode !== "colle" && ids.has(a.question_id) && new Date(a.created_at).getTime() >= from);
    return !startedStepByStep;
  };

  function start() {
    if (examOnly(choosing!)) {
      const f = choosing!.file;
      // Début mémorisé au premier lancement : quitter puis revenir ne remet pas le chrono à zéro.
      let startedAt = Date.now();
      try {
        const key = `epreuve.debut.${f.id}`;
        const saved = Number(localStorage.getItem(key));
        if (saved) startedAt = saved; else localStorage.setItem(key, String(startedAt));
      } catch {
        // Stockage indisponible : le chrono part de maintenant.
      }
      setRunning({ ...choosing!, correction: "exam", limitMs: f.time_limit_min ? f.time_limit_min * 60000 : undefined, startedAt });
      setChoosing(null);
      return;
    }
    try {
      localStorage.setItem(CHOICE_KEY, correction);
    } catch {
      // Préférence non mémorisée : sans importance.
    }
    setRunning({ ...choosing!, correction });
    setChoosing(null);
  }

  // Reprendre l'essai interrompu : seules les questions après la dernière étape répondue, dans le même mode.
  function resume(run: CaseRun) {
    const rest = choosing!.questions.filter((q, i) => (q.case_step ?? i + 1) > run.last);
    setRunning({ file: choosing!.file, questions: rest, correction: run.exam ? "exam" : "each", resumed: true });
    setChoosing(null);
  }

  if (choosing) {
    const runs = caseRuns(choosing.questions, progress.attempts);
    const lastRun = runs[runs.length - 1];
    const epreuveAlert = !!choosing.file.available_from && epreuveDone(choosing.file, choosing.questions, progress.attempts);
    // Essai en cours (interrompu) ou dernier essai terminé : reprendre / recommencer, ou voir la correction / refaire.
    const ongoing = !examOnly(choosing) && lastRun && lastRun.answered < lastRun.total
      && choosing.questions.some((q, i) => (q.case_step ?? i + 1) > lastRun.last) ? lastRun : null;
    const finished = !examOnly(choosing) && !epreuveAlert && lastRun && lastRun.answered === lastRun.total ? lastRun : null;
    return (
      <>
        <TrainingHeader />
        <section className="card correction-choice">
          <div className="eyebrow">Dossier progressif · {plural(choosing.questions.length, "question")}</div>
          <h2>{choosing.file.title}</h2>
          {choosing.file.available_from && (() => {
            const until = choosing.file.available_until;
            const over = !!until && new Date(until).getTime() < Date.now();
            if (epreuveDone(choosing.file, choosing.questions, progress.attempts)) return (
              <div className="alert">
                ✅ Tu as rendu ta copie : ta note compte au classement. Tu peux revoir ta correction, ou refaire le dossier pour t'entraîner (hors classement, sans chrono).
                <div className="actions"><button type="button" className="btn primary" onClick={() => setReview({ ...choosing, keep: (iso) => inWindow(choosing.file, iso), what: "tes réponses de l'épreuve" })}>📖 Voir ma correction</button></div>
              </div>
            );
            return (
              <p className="muted small">
                {over
                  ? <>🏁 Épreuve terminée le {openDate(until!)} : le classement est figé, mais tu peux toujours t'entraîner sur ce dossier.</>
                  : <>🏆 Épreuve chronométrée, ouverte {until ? <>jusqu'au <strong>{openDate(until)}</strong></> : <>depuis le {openDate(choosing.file.available_from!)}</>}.
                    Elle se fait en <strong>mode examen</strong> : tes réponses sont figées et la correction arrive à la fin.
                    {choosing.file.time_limit_min ? <> Durée maximale : <strong>{fmtDuration(choosing.file.time_limit_min)}</strong>, puis tes réponses sont envoyées automatiquement. Le chrono ne s'arrête pas si tu quittes.</> : null}
                    Ta <strong>première tentative</strong> compte pour le classement, fais-la d'une traite.</>}
              </p>
            );
          })()}
          {choosing.file.article_path && <ArticleLink caseId={choosing.file.id} />}
          {ongoing && (
            <div className="alert case-resume">
              ⏸️ Dossier en cours : tu t'es arrêté à la question {ongoing.answered} / {ongoing.total} ({runDate(ongoing.end)}).
              <div className="actions">
                <button type="button" className="btn primary" onClick={() => resume(ongoing)}>▶ Reprendre à la question {ongoing.last + 1}</button>
              </div>
              <p className="muted small">Ou choisis ci-dessous comment être corrigé et recommence le dossier depuis le début.</p>
            </div>
          )}
          {finished && (
            <div className="alert case-done">
              ✅ Dossier terminé le {runDate(finished.end)} : {fmtScore(finished.score)} / {finished.total}.
              <div className="actions">
                <button type="button" className="btn primary" onClick={() => setReview({ ...choosing, what: "tes réponses du dernier essai",
                  keep: (iso) => iso >= finished.start && iso <= finished.end })}>📖 Voir la correction</button>
              </div>
              <p className="muted small">Ou refais-le : choisis ci-dessous comment être corrigé.</p>
            </div>
          )}
          {!examOnly(choosing) && <>
          <p className="muted">Comment veux-tu être corrigé ?</p>
          <div className="choice-grid">
            <button type="button" className={"choice" + (correction === "each" ? " on" : "")} aria-pressed={correction === "each"}
              onClick={() => setCorrection("each")}>
              <span className="choice-name">Question après question</span>
              <span className="muted small">La correction s'affiche dès que tu valides une question, avant de passer à la suivante.</span>
            </button>
            <button type="button" className={"choice" + (correction === "exam" ? " on" : "")} aria-pressed={correction === "exam"}
              onClick={() => setCorrection("exam")}>
              <span className="choice-name">Mode examen</span>
              <span className="muted small">Comme aux EDN : tes réponses sont figées à la validation, et toute la correction arrive à la fin du dossier.</span>
            </button>
          </div>
          </>}
          <RunHistory runs={runs} />
          {choosing.file.available_from && <CaseRanking caseId={choosing.file.id} />}
          <div className="actions">
            <button type="button" className="btn" onClick={() => { if (fromTraining) navigate("/libre", { state: trainState }); else setChoosing(null); }}>Retour</button>
            <button type="button" className="btn primary" onClick={start}>{examOnly(choosing) ? "Commencer l'épreuve" : ongoing ? "Recommencer depuis le début" : finished || epreuveAlert ? "Refaire le dossier" : "Commencer le dossier"}</button>
          </div>
        </section>
      </>
    );
  }

  const bankName = new Map(lib.banks.map((b) => [b.id, b.name]));
  // Matière d'un dossier : le tag UE le plus fréquent parmi ses questions.
  const ueOf = (questions: Question[]) => {
    const n = new Map<string, number>();
    questions.forEach((q) => q.tag_ids.forEach((id) => {
      const t = lib.tagById.get(id);
      if (t?.category === "UE") n.set(t.name, (n.get(t.name) ?? 0) + 1);
    }));
    return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? OTHER;
  };
  const files = lib.cases
    .map((file) => { const questions = caseQuestions(lib.questions, file.id); return { file, questions, ue: ueOf(questions) }; })
    .filter((c) => c.questions.length > 0);
  const subjects = [...new Set(files.map((c) => c.ue))].sort((a, b) => (a === OTHER ? 1 : b === OTHER ? -1 : a.localeCompare(b, "fr")));
  const shown = subjects.filter((u) => subject === ALL || u === subject);

  const tile = ({ file, questions }: { file: CaseFile; questions: Question[] }) => {
    const last = questions.map((q) => progress.lastByQuestion.get(q.id));
    const done = last.filter(Boolean).length;
    const score = last.reduce((n, a) => n + (a?.score ?? 0), 0);
    const runs = caseRuns(questions, progress.attempts);
    return (
      <button type="button" key={file.id} className="case-tile" onClick={() => setChoosing({ file, questions })}>
        <span className="case-steps" aria-hidden="true">
          {questions.map((q, i) => {
            const a = last[i];
            return <span key={q.id} className={"step-dot " + (!a ? "" : a.score === 1 ? "g" : a.score > 0 ? "o" : "r")} />;
          })}
        </span>
        <span className="case-name">{file.title}</span>
        <span className="muted small">
          {[file.bank_id && bankName.get(file.bank_id), plural(questions.length, "question")].filter(Boolean).join(" · ")}
        </span>
        <span className="case-status">
          {done === 0 ? "Jamais fait"
            : done < questions.length ? `Commencé · ${done} / ${questions.length}`
            : `Dernier score : ${fmtScore(score)} / ${questions.length}`}
          {runs.length > 1 && <span className="muted small"> · {plural(runs.length, "essai")}</span>}
        </span>
        <span className="btn primary small-btn case-go">{runs.length && runs[runs.length - 1].answered < questions.length ? "Reprendre" : done ? "Revoir / refaire" : "Commencer"} ▸</span>
      </button>
    );
  };

  return (
    <>
      <TrainingHeader />
      <p className="muted">
        Un énoncé clinique et des questions liées, à faire d'une traite et dans l'ordre : chaque question se débloque
        une fois la précédente validée. Les questions ratées partent en ancrage.
      </p>
      {files.length === 0 ? (
        <Empty>Aucun dossier progressif pour l'instant. Un admin peut en importer depuis Admin → Importer.</Empty>
      ) : (
        <>
          {subjects.length > 1 && (
            <div className="case-filter">
              <Chips value={subject} onChange={setSubject}
                options={[[ALL, "Toutes les matières"], ...subjects.map((u): [string, string] => [u, u])]} />
            </div>
          )}
          {shown.map((u) => {
            const list = files.filter((c) => c.ue === u).sort((a, b) => a.file.title.localeCompare(b.file.title, "fr", { numeric: true }));
            return (
              <section key={u} className="case-group">
                {subjects.length > 1 && <h2 className="case-group-title">{u} <span className="muted small">· {plural(list.length, "dossier")}</span></h2>}
                <div className="case-grid">{list.map(tile)}</div>
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
