import { useState } from "react";
import { FEEDBACK_KINDS, FEEDBACK_STATUSES, listFeedback, setFeedbackStatus, type FeedbackKind, type FeedbackStatus } from "../api/feedback";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";

const KIND_LABEL = new Map<FeedbackKind, string>(FEEDBACK_KINDS.map(([v, l]) => [v, l]));

// Retours des inscrits : idées, remarques, corrections, bugs.
export function FeedbackAdmin() {
  const [status, setStatus] = useState<FeedbackStatus>("nouveau");
  const { data, error, reload } = useAsync(() => listFeedback(status), [status]);

  async function move(id: string, to: FeedbackStatus) {
    await setFeedbackStatus(id, to);
    reload();
  }

  return (
    <>
      <Chips value={status} onChange={setStatus} options={FEEDBACK_STATUSES} />
      {error ? <ErrorBox message={error} /> : !data ? <Spinner /> : data.length === 0 ? (
        <Empty>Aucun retour ici.</Empty>
      ) : (
        <section className="card">
          <p className="muted small">{data.length} retour{data.length > 1 ? "s" : ""}.</p>
          <ul className="report-list">
            {data.map((f) => (
              <li key={f.id} className="report-item">
                <div className="report-reasons">
                  <span className="tag">{KIND_LABEL.get(f.kind)}</span>
                  {f.page && <span className="tag">{f.page}</span>}
                  <span className="muted small">{new Date(f.created_at).toLocaleString("fr-FR")}</span>
                </div>
                <p className="report-comment">{f.message}</p>
                {f.contact_email && <p className="muted small">Répondre à : <a href={`mailto:${f.contact_email}`}>{f.contact_email}</a></p>}
                <div className="actions">
                  {f.status !== "rejete" && <button type="button" className="btn" onClick={() => move(f.id, "rejete")}>Rejeter</button>}
                  {f.status === "nouveau" && <button type="button" className="btn" onClick={() => move(f.id, "en_cours")}>En cours</button>}
                  {f.status !== "traite" && <button type="button" className="btn primary" onClick={() => move(f.id, "traite")}>Marquer traité</button>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
