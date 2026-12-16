import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FEEDBACK_KINDS, FEEDBACK_STATUSES, markRepliesSeen, myFeedback, repliesSeenAt, replyTime, sendFeedback, type FeedbackKind } from "../api/feedback";
import { useAuth } from "../auth/AuthProvider";
import { ANY_REASON_LABEL, myReports } from "../api/reports";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";
import { useSiteName } from "../lib/filiere";

const STATUS_LABEL = new Map(FEEDBACK_STATUSES.map(([v, l]) => [v, l] as const));
const KIND_LABEL = new Map(FEEDBACK_KINDS.map(([v, l]) => [v, l] as const));

// « Donner mon avis » : idée, remarque, correction ou problème, lus par l'équipe dans Admin → Retours.
export function FeedbackPage() {
  const site = useSiteName();
  const { profile } = useAuth();
  const { state } = useLocation() as { state: { from?: string } | null };
  const [kind, setKind] = useState<FeedbackKind | null>(null);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(state?.from ?? "");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reports = useAsync(() => (profile ? myReports() : Promise.resolve([])), [profile?.id]);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#signalements" && reports.data) document.getElementById("signalements")?.scrollIntoView({ block: "start" });
  }, [hash, reports.data]);
  const mine = useAsync(() => (profile ? myFeedback(profile.id) : Promise.resolve([])), [profile?.id, sent]);
  // Réponses de l'équipe : « Nouvelle » tant qu'elles n'ont pas été vues sur cette page, puis la pastille du bouton Avis s'éteint.
  const [seenBefore] = useState(() => (profile ? repliesSeenAt(profile.id) : 0));
  useEffect(() => {
    if (!profile || !mine.data) return;
    const latest = Math.max(0, ...mine.data.map(replyTime));
    if (latest > repliesSeenAt(profile.id)) markRepliesSeen(profile.id, latest);
  }, [profile, mine.data]);

  async function send() {
    if (!kind) { setError("Choisis le type de retour."); return; }
    if (message.trim().length < 3) { setError("Écris quelques mots."); return; }
    setSending(true);
    setError(null);
    try {
      await sendFeedback(kind, message, page, email);
      setSent(true);
      setMessage("");
      setKind(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Donne ton avis</h1>
      <section className="card support-hero">
        <span className="support-heart" aria-hidden="true">📣</span>
        <p className="support-lead">
          Le site se construit avec toi. Une idée, une remarque, une erreur à corriger ou un bug ?
          Écris-nous : <strong>on lit tout</strong>.
        </p>
      </section>

      <section className="card feedback-form">
        {sent && <div className="alert ok" role="status">Merci, ton retour est bien parti ! On le lit et on te répond ici, dans « Mes retours » : une pastille apparaîtra sur le bouton Avis.</div>}
        <h2>Ton retour concerne…</h2>
        <div className="feedback-kinds">
          {FEEDBACK_KINDS.map(([value, label, hint]) => (
            <button key={value} type="button" className={"feedback-kind" + (kind === value ? " on" : "")} aria-pressed={kind === value}
              onClick={() => { setKind(value); setError(null); setSent(false); }}>
              <strong>{label}</strong><span className="muted small">{hint}</span>
            </button>
          ))}
        </div>
        <label className="field">
          <span>Ton message</span>
          <textarea className="input" rows={6} maxLength={2000} value={message} onChange={(e) => { setMessage(e.target.value); setSent(false); }}
            placeholder={kind === "bug" ? "Que s'est-il passé ? Sur quelle page, avec quel appareil ?" : "Explique-nous avec tes mots"} />
          <span className="muted small">{message.length} / 2000</span>
        </label>
        <label className="field">
          <span>Page concernée (facultatif)</span>
          <input className="input" maxLength={200} value={page} onChange={(e) => setPage(e.target.value)} placeholder="Ex. : Dossiers, Classement…" />
        </label>
        <label className="field">
          <span>E-mail pour te répondre (facultatif)</span>
          <input className="input" type="email" maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ton@email.fr" />
        </label>
        {error && <div className="alert bad">{error}</div>}
        <div className="actions">
          <button type="button" className="btn primary chunky" disabled={sending} onClick={send}>Envoyer mon retour</button>
        </div>
      </section>

      <h2 className="support-h2">Mes retours</h2>
      {mine.error ? <ErrorBox message={mine.error} /> : !mine.data ? <Spinner /> : mine.data.length === 0 ? (
        <Empty>Tu n'as pas encore envoyé de retour.</Empty>
      ) : (
        <ul className="report-list">
          {mine.data.map((f) => (
            <li key={f.id} className="report-item">
              <div className="report-reasons">
                <span className="tag">{KIND_LABEL.get(f.kind)}</span>
                <span className="tag">{STATUS_LABEL.get(f.status)}</span>
                <span className="muted small">{new Date(f.created_at).toLocaleDateString("fr-FR")}</span>
              </div>
              <p className="report-comment">{f.message}</p>
              {f.reply && (
                <div className="feedback-reply">
                  <strong>Réponse de {site}</strong>
                  {replyTime(f) > seenBefore && <span className="tag new-reply">Nouvelle</span>}
                  <p className="report-comment">{f.reply}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2 className="support-h2" id="signalements">Mes signalements</h2>
      <p className="muted small">Les QCM et les éléments des outils (atlas, quiz d'images…) que tu as signalés. Chaque erreur corrigée grâce à toi te rapporte 10 pièces 🪙.</p>
      {reports.error ? <ErrorBox message={reports.error} /> : !reports.data ? <Spinner /> : reports.data.length === 0 ? (
        <Empty>Tu n'as encore rien signalé. Une erreur dans une correction ? Bouton « Signaler ce QCM » sous la correction, ou « Signaler une erreur » dans les outils.</Empty>
      ) : (
        <ul className="report-list" data-testid="my-reports">
          {reports.data.map((r) => (
            <li key={r.id} className="report-item">
              <div className="report-reasons">
                {r.ue && <span className="tag">{r.ue}</span>}
                <span className="tag">{REASON_LABEL.get(r.reason)}</span>
                <span className={"tag report-status-" + r.status}>{REPORT_STATUS[r.status]}</span>
                {r.coins ? <span className="tag new-reply">+{r.coins} pièces</span> : null}
                <span className="muted small">{new Date(r.created_at).toLocaleDateString("fr-FR")}</span>
              </div>
              <p className="report-comment">{r.stem}{r.stem.length >= 160 ? "…" : ""}</p>
              {r.comment && <p className="muted small">Ta remarque : {r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const REASON_LABEL = ANY_REASON_LABEL;
const REPORT_STATUS = { ouvert: "⏳ En cours de vérification", corrige: "✅ Corrigé, merci !", rejete: "Vérifié : pas d'erreur retenue" } as const;
