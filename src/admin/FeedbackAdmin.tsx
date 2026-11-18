import { useState } from "react";
import { FEEDBACK_KINDS, FEEDBACK_STATUSES, listFeedback, setFeedbackReply, setFeedbackStatus, type FeedbackKind, type FeedbackStatus } from "../api/feedback";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";

const KIND_LABEL = new Map<FeedbackKind, string>(FEEDBACK_KINDS.map(([v, l]) => [v, l]));

// Retours des inscrits : idées, remarques, corrections, bugs.
export function FeedbackAdmin() {
  const [status, setStatus] = useState<FeedbackStatus>("nouveau");
  const { data, error, reload } = useAsync(() => listFeedback(status), [status]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState<string | null>(null);

  async function move(id: string, to: FeedbackStatus) {
    await setFeedbackStatus(id, to);
    reload();
  }

  // La réponse s'affiche chez l'inscrit, dans « Mes retours » (pastille sur le bouton Avis).
  async function reply(id: string) {
    setFailed(null);
    try {
      await setFeedbackReply(id, drafts[id] ?? "");
      setDrafts((d) => { const { [id]: _sent, ...rest } = d; return rest; });
      reload();
    } catch (e) {
      setFailed((e as Error).message);
    }
  }

  return (
    <>
      <Chips value={status} onChange={setStatus} options={FEEDBACK_STATUSES} />
      {error ? <ErrorBox message={error} /> : !data ? <Spinner /> : data.length === 0 ? (
        <Empty>Aucun retour ici.</Empty>
      ) : (
        <section className="card">
          <p className="muted small">{data.length} retour{data.length > 1 ? "s" : ""}.</p>
          {failed && <div className="alert bad">{failed}</div>}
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
                {f.reply && (
                  <div className="feedback-reply">
                    <strong>Ta réponse</strong> <span className="muted small">{f.replied_at && new Date(f.replied_at).toLocaleString("fr-FR")}</span>
                    <p className="report-comment">{f.reply}</p>
                  </div>
                )}
                <label className="field">
                  <span className="muted small">{f.reply ? "Modifier la réponse" : "Répondre à l'inscrit"} (visible dans « Mes retours »)</span>
                  <textarea className="input" rows={3} maxLength={2000} value={drafts[f.id] ?? ""} placeholder="Ta réponse, signée par le site"
                    onChange={(e) => setDrafts((d) => ({ ...d, [f.id]: e.target.value }))} />
                </label>
                <div className="actions">
                  <button type="button" className="btn" disabled={!(drafts[f.id] ?? "").trim()} onClick={() => reply(f.id)}>Envoyer la réponse</button>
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
