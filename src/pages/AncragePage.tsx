import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { addToAncrage, removeFromAncrage } from "../api/progress";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { plural, whenLabel } from "../lib/format";
import { ANCHOR_INTERVAL, ANCHOR_STREAK, isDue } from "../lib/srs";
import { useLibrary, useProgress, type Library, type Progress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import { TrainingHeader } from "../components/TrainingHeader";
import type { Card, Question } from "../types";

function dueQuestions(lib: Library, progress: Progress, now: number): Question[] {
  const qById = new Map(lib.questions.map((q) => [q.id, q]));
  return progress.cards
    .filter((c) => qById.has(c.question_id) && isDue({ state: c.state, due: Date.parse(c.due) }, now))
    .sort((a, b) => Date.parse(a.due) - Date.parse(b.due))
    .map((c) => qById.get(c.question_id)!);
}

export function AncragePage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [params, setParams] = useSearchParams();
  const [running, setRunning] = useState<Question[] | null>(null);
  const [tab, setTab] = useState<"ancrage" | "ancre">("ancrage");
  const [busy, setBusy] = useState<string | null>(null);

  // Lien « Lancer l'ancrage » depuis l'accueil : démarre directement la session.
  useEffect(() => {
    if (!lib || !progress || !params.get("start")) return;
    setParams({}, { replace: true });
    const due = dueQuestions(lib, progress, Date.now());
    if (due.length) setRunning(due);
  }, [lib, progress, params, setParams]);

  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  const now = Date.now();
  const qById = new Map(lib.questions.map((q) => [q.id, q]));
  const cards = progress.cards.filter((c) => qById.has(c.question_id));
  const inAncrage = cards.filter((c) => c.state === "ancrage").sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  const due = inAncrage.filter((c) => isDue({ state: c.state, due: Date.parse(c.due) }, now));
  const anchored = cards.filter((c) => c.state === "ancre");
  // Révision en avance : les QCM en ancrage les plus souvent ratés.
  const hardest = [...inAncrage].sort((a, b) => b.lapses - a.lapses || Date.parse(a.due) - Date.parse(b.due)).slice(0, 20);

  const toQuestions = (cs: Card[]) => cs.map((c) => qById.get(c.question_id)!);

  if (running) {
    return (
      <StudySession key={running.map((q) => q.id).join()} mode="ancrage" questions={running} tags={lib.tagById} caseById={lib.caseById}
        onExit={() => { setRunning(null); reload(); }} />
    );
  }

  async function act(id: string, fn: () => Promise<void>) {
    setBusy(id);
    try { await fn(); reload(); } finally { setBusy(null); }
  }

  const list = tab === "ancrage" ? inAncrage : anchored;

  return (
    <>
      <TrainingHeader />

      <section className="card hero">
        <div>
          <div className="eyebrow">À revoir aujourd'hui</div>
          <div className="big">{due.length}</div>
          <div className="muted">sur {plural(inAncrage.length, "QCM")} en ancrage · {anchored.length} ancrés</div>
        </div>
        <div className="hero-actions">
          {due.length > 0 && <button type="button" className="btn primary" onClick={() => setRunning(toQuestions(due))}>Réviser maintenant</button>}
          {!due.length && hardest.length > 0 && (
            <button type="button" className="btn" onClick={() => setRunning(toQuestions(hardest))}>
              Réviser en avance les plus ratés
            </button>
          )}
        </div>
      </section>

      <details className="card how">
        <summary>Comment fonctionne l'ancrage ?</summary>
        <p className="muted small">
          Un QCM raté, ou réussi en hésitant, entre en ancrage. Raté → tu le revois le lendemain. Une seule discordance → l'intervalle
          augmente un peu. Sans faute → l'intervalle s'allonge nettement. Le calcul utilise FSRS, l'algorithme d'Anki. Après{" "}
          {ANCHOR_STREAK} réussites d'affilée avec un intervalle d'au moins {ANCHOR_INTERVAL} jours, le QCM est ancré : il sort
          de la liste.
        </p>
      </details>

      <section className="card">
        <Chips value={tab} onChange={setTab} options={[["ancrage", `En ancrage (${inAncrage.length})`], ["ancre", `Ancrés (${anchored.length})`]]} />
        {list.length === 0 ? (
          <Empty>{tab === "ancrage"
            ? "Aucun QCM en ancrage. Les QCM ratés (corrigés un par un ou en mode examen) arriveront ici."
            : "Aucun QCM ancré pour l'instant."}</Empty>
        ) : (
          <ul className="qlist">
            {list.map((c) => {
              const q = qById.get(c.question_id)!;
              const dueNow = isDue({ state: c.state, due: Date.parse(c.due) }, now);
              return (
                <li key={c.question_id}>
                  <button type="button" className="qlink" onClick={() => setRunning([q])}>
                    <span className="muted small">{q.source}{q.position ? ` · Q${q.position}` : ""}</span> {q.stem}
                  </button>
                  <span className="qx">
                    {tab === "ancrage" ? (
                      <>
                        <span className={"when" + (dueNow ? " due" : "")}>{whenLabel(Date.parse(c.due))}</span>
                        <button type="button" className="link" disabled={busy === c.question_id}
                          onClick={() => act(c.question_id, () => removeFromAncrage(c.question_id))}>Retirer</button>
                      </>
                    ) : (
                      <button type="button" className="link" disabled={busy === c.question_id}
                        onClick={() => act(c.question_id, () => addToAncrage([c.question_id]))}>Remettre en ancrage</button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
