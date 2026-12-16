import { useState } from "react";
import { REPORT_REASONS, reportQuestion, type ReportReason } from "../api/reports";

// « Signaler ce QCM » : un motif et, si besoin, quelques mots ; les rédacteurs le retrouvent dans Admin → Signalements.
export function ReportButton({ questionId }: { questionId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  if (state === "sent") return <p className="report-done">Merci, c'est noté : un rédacteur va vérifier ce QCM. Il est retiré de tes prochaines sessions et de ton ancrage le temps de le corriger. S'il y avait bien une erreur, tu reçois 10 pièces 🪙 (suivi dans Avis → « Mes signalements »).</p>;
  if (!open) return <button type="button" className="link report-link" onClick={() => setOpen(true)}>⚑ Signaler ce QCM</button>;

  async function send() {
    if (!reason) { setError("Choisis un motif."); return; }
    setState("sending");
    try {
      await reportQuestion(questionId, reason, comment);
      setState("sent");
    } catch (e) {
      setError((e as Error).message);
      setState("idle");
    }
  }

  return (
    <div className="report-box">
      <p className="report-title">Pourquoi signales-tu ce QCM ?</p>
      <div className="chips">
        {REPORT_REASONS.map(([value, label]) => (
          <button key={value} type="button" className={"chip" + (reason === value ? " on" : "")} aria-pressed={reason === value}
            onClick={() => { setReason(value); setError(null); }}>{label}</button>
        ))}
      </div>
      <textarea className="input" rows={2} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)}
        placeholder="Précise si tu veux (ex. : l'item C est vrai d'après la diapo 12)" />
      {error && <div className="alert bad">{error}</div>}
      <div className="actions">
        <button type="button" className="btn" onClick={() => { setOpen(false); setError(null); }}>Annuler</button>
        <button type="button" className="btn primary" disabled={state === "sending"} onClick={send}>Envoyer le signalement</button>
      </div>
    </div>
  );
}
