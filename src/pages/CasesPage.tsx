import { useState } from "react";
import { caseQuestions } from "../api/content";
import { ArticleLink } from "../components/ArticleLink";
import { TrainingHeader } from "../components/TrainingHeader";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { caseRuns, type CaseRun } from "../lib/caseRuns";
import { fmtScore, plural } from "../lib/format";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { CaseFile, Question } from "../types";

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
  const [running, setRunning] = useState<{ file: CaseFile; questions: Question[]; correction: Correction } | null>(null);
  const [choosing, setChoosing] = useState<{ file: CaseFile; questions: Question[] } | null>(null);
  const [correction, setCorrection] = useState<Correction>(lastChoice);
  const [subject, setSubject] = useState(ALL);

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  if (running) {
    return (
      <StudySession
        key={running.file.id}
        mode={running.correction === "exam" ? "colle" : "libre"} exam={running.correction === "exam"}
        label={running.correction === "exam" ? "Dossier · mode examen" : "Dossier progressif"} sequential
        questions={running.questions} tags={lib.tagById} caseById={lib.caseById}
        onExit={() => { setRunning(null); reload(); }}
      />
    );
  }

  function start() {
    try {
      localStorage.setItem(CHOICE_KEY, correction);
    } catch {
      // Préférence non mémorisée : sans importance.
    }
    setRunning({ ...choosing!, correction });
    setChoosing(null);
  }

  if (choosing) {
    return (
      <>
        <TrainingHeader />
        <section className="card correction-choice">
          <div className="eyebrow">Dossier progressif · {plural(choosing.questions.length, "question")}</div>
          <h2>{choosing.file.title}</h2>
          {choosing.file.article_path && <ArticleLink path={choosing.file.article_path} />}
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
          <RunHistory runs={caseRuns(choosing.questions, progress.attempts)} />
          <div className="actions">
            <button type="button" className="btn" onClick={() => setChoosing(null)}>Retour</button>
            <button type="button" className="btn primary" onClick={start}>Commencer le dossier</button>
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
        <span className="btn primary small-btn case-go">{done ? "Refaire" : "Commencer"} ▸</span>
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
