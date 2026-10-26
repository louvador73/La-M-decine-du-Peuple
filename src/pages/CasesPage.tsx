import { useState } from "react";
import { caseQuestions } from "../api/content";
import { TrainingHeader } from "../components/TrainingHeader";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { fmtScore, plural } from "../lib/format";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { CaseFile, Question } from "../types";

// Dossiers progressifs : on choisit un dossier, puis ses questions se débloquent une à une.
export function CasesPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [running, setRunning] = useState<{ file: CaseFile; questions: Question[] } | null>(null);

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  if (running) {
    return (
      <StudySession
        key={running.file.id}
        mode="libre" label="Dossier progressif" sequential
        questions={running.questions} tags={lib.tagById} caseById={lib.caseById}
        onExit={() => { setRunning(null); reload(); }}
      />
    );
  }

  const bankName = new Map(lib.banks.map((b) => [b.id, b.name]));
  const files = lib.cases
    .map((file) => ({ file, questions: caseQuestions(lib.questions, file.id) }))
    .filter((c) => c.questions.length > 0);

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
        <div className="case-grid">
          {files.map(({ file, questions }) => {
            const last = questions.map((q) => progress.lastByQuestion.get(q.id));
            const done = last.filter(Boolean).length;
            const score = last.reduce((n, a) => n + (a?.score ?? 0), 0);
            return (
              <button type="button" key={file.id} className="case-tile" onClick={() => setRunning({ file, questions })}>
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
                </span>
                <span className="btn primary small-btn case-go">{done ? "Refaire" : "Commencer"} ▸</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
