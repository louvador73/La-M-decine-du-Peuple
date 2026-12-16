import { useState } from "react";
import { Link } from "react-router-dom";
import { getQuestionsByIds } from "../api/content";
import { listReports, REPORT_REASONS, resolveReports, type QuestionReport, type ReportStatus } from "../api/reports";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";
import type { Question } from "../types";

const REASON_LABEL = new Map(REPORT_REASONS);
const STATUSES: [ReportStatus, string][] = [["ouvert", "À traiter"], ["corrige", "Corrigés"], ["rejete", "Rejetés"]];

async function load(status: ReportStatus): Promise<{ groups: [Question | undefined, QuestionReport[]][]; total: number }> {
  const reports = await listReports(status);
  const byQuestion = new Map<string, QuestionReport[]>();
  for (const r of reports) byQuestion.set(r.question_id, [...(byQuestion.get(r.question_id) ?? []), r]);
  const questions = new Map((await getQuestionsByIds([...byQuestion.keys()])).map((q) => [q.id, q]));
  // Les QCM les plus signalés en premier.
  const groups = [...byQuestion].sort((a, b) => b[1].length - a[1].length).map(([id, list]): [Question | undefined, QuestionReport[]] => [questions.get(id), list]);
  return { groups, total: reports.length };
}

// Signalements des joueurs, regroupés par QCM : on corrige le QCM, puis on classe le signalement.
export function ReportsAdmin() {
  const [status, setStatus] = useState<ReportStatus>("ouvert");
  const { data, error, reload } = useAsync(() => load(status), [status]);

  async function close(list: QuestionReport[], to: "corrige" | "rejete") {
    await resolveReports(list.map((r) => r.id), to);
    reload();
  }

  return (
    <>
      <Chips value={status} onChange={setStatus} options={STATUSES} />
      {error ? <ErrorBox message={error} /> : !data ? <Spinner /> : data.groups.length === 0 ? (
        <Empty>{status === "ouvert" ? "Aucun signalement à traiter." : "Aucun signalement ici."}</Empty>
      ) : (
        <section className="card">
          <p className="muted small">{data.total} signalement{data.total > 1 ? "s" : ""} sur {data.groups.length} QCM.</p>
          <ul className="report-list">
            {data.groups.map(([q, list]) => (
              <li key={list[0].question_id} className="report-item">
                <h3>{q ? q.stem : "QCM supprimé"}</h3>
                {q && <p className="muted small">{q.source}</p>}
                <div className="report-reasons">
                  {[...new Set(list.map((r) => r.reason))].map((reason) => (
                    <span key={reason} className="tag">{REASON_LABEL.get(reason)} · {list.filter((r) => r.reason === reason).length}</span>
                  ))}
                </div>
                {list.filter((r) => r.comment).map((r) => (
                  <p key={r.id} className="report-comment">« {r.comment} » <span className="muted small">· {new Date(r.created_at).toLocaleDateString("fr-FR")}</span></p>
                ))}
                <div className="actions">
                  {q && <Link className="btn" to={`/admin/qcm/${q.id}`}>Ouvrir le QCM</Link>}
                  {status === "ouvert" && <>
                    <button type="button" className="btn" onClick={() => close(list, "rejete")}>Rejeter</button>
                    <button type="button" className="btn primary" onClick={() => close(list, "corrige")}
                      title="Chaque auteur du signalement reçoit 10 pièces et un « merci » sur son accueil">Marquer corrigé (+10 🪙 à l'auteur)</button>
                  </>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
