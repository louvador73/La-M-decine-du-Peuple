import { useState } from "react";
import { Link } from "react-router-dom";
import { getQuestionsByIds } from "../api/content";
import {
  listReports, listToolReports, REPORT_REASONS, resolveReports, resolveToolReports, TOOL_NAMES, TOOL_REPORT_REASONS,
  type QuestionReport, type ReportStatus, type ToolReport,
} from "../api/reports";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";
import type { Question } from "../types";

const REASON_LABEL = new Map(REPORT_REASONS);
const TOOL_REASON_LABEL = new Map(TOOL_REPORT_REASONS);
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

// Signalements dans les outils, regroupés par élément (même image, même repère…).
function ToolReports({ status }: { status: ReportStatus }) {
  const { data, error, reload } = useAsync(() => listToolReports(status), [status]);
  async function close(list: ToolReport[], to: "corrige" | "rejete") {
    await resolveToolReports(list.map((r) => r.id), to);
    reload();
  }
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const byItem = new Map<string, ToolReport[]>();
  for (const r of data) byItem.set(`${r.tool}:${r.item_id}`, [...(byItem.get(`${r.tool}:${r.item_id}`) ?? []), r]);
  const groups = [...byItem.values()].sort((a, b) => b.length - a.length);
  return (
    <section className="card" data-testid="tool-reports-admin">
      <h2>Outils</h2>
      {groups.length === 0 ? <p className="muted small">{status === "ouvert" ? "Aucun signalement d'outil à traiter." : "Aucun signalement d'outil ici."}</p> : <>
        <p className="muted small">{data.length} signalement{data.length > 1 ? "s" : ""} sur {groups.length} élément{groups.length > 1 ? "s" : ""} (atlas, quiz d'images, Gram…).</p>
        <ul className="report-list">
          {groups.map((list) => (
            <li key={list[0].tool + list[0].item_id} className="report-item">
              <h3>{list[0].item_label}</h3>
              <p className="muted small">{TOOL_NAMES[list[0].tool] ?? list[0].tool}{list[0].ue ? ` · ${list[0].ue}` : ""} · <code>{list[0].item_id}</code></p>
              <div className="report-reasons">
                {[...new Set(list.map((r) => r.reason))].map((reason) => (
                  <span key={reason} className="tag">{TOOL_REASON_LABEL.get(reason)} · {list.filter((r) => r.reason === reason).length}</span>
                ))}
              </div>
              {list.filter((r) => r.comment).map((r) => (
                <p key={r.id} className="report-comment">« {r.comment} » <span className="muted small">· {new Date(r.created_at).toLocaleDateString("fr-FR")}</span></p>
              ))}
              {status === "ouvert" && (
                <div className="actions">
                  <button type="button" className="btn" onClick={() => close(list, "rejete")}>Rejeter</button>
                  <button type="button" className="btn primary" onClick={() => close(list, "corrige")}
                    title="Chaque auteur du signalement reçoit 10 pièces et un « merci » sur son accueil">Marquer corrigé (+10 🪙 à l'auteur)</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </>}
    </section>
  );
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
        <Empty>{status === "ouvert" ? "Aucun signalement de QCM à traiter." : "Aucun signalement de QCM ici."}</Empty>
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
      <ToolReports status={status} />
    </>
  );
}
