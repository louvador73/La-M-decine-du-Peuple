import { useState } from "react";
import { reportToolItem, TOOL_REPORT_REASONS, type ToolItem, type ToolReportReason } from "../api/reports";

// « ⚑ Signaler une erreur » dans les outils (atlas, quiz d'images, Gram…) : un motif et, si besoin, quelques mots ;
// les rédacteurs le retrouvent dans Admin → Signalements → Outils.
// Les clics et les touches ne remontent pas à l'outil (toucher une diapo la fait défiler, Espace / Entrée passent à la suivante…).
export function ToolReportButton({ item, className }: { item: ToolItem; className?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ToolReportReason | null>(null);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function send() {
    if (!reason) { setError("Choisis un motif."); return; }
    setState("sending");
    try {
      await reportToolItem(item, reason, comment);
      setState("sent");
    } catch (e) {
      setError((e as Error).message);
      setState("idle");
    }
  }

  return (
    <div className={"tool-report" + (className ? " " + className : "")} data-testid="tool-report"
      onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      {state === "sent" ? (
        <p className="report-done">Merci, c'est noté : un rédacteur va vérifier. S'il y avait bien une erreur, tu reçois 10 pièces 🪙 (suivi dans Avis → « Mes signalements »).</p>
      ) : !open ? (
        <button type="button" className="link report-link" onClick={() => setOpen(true)}>⚑ Signaler une erreur</button>
      ) : (
        <div className="report-box">
          <p className="report-title">Qu'est-ce qui ne va pas ?</p>
          <p className="muted small">{item.label}</p>
          <div className="chips">
            {TOOL_REPORT_REASONS.map(([value, label]) => (
              <button key={value} type="button" className={"chip" + (reason === value ? " on" : "")} aria-pressed={reason === value}
                onClick={() => { setReason(value); setError(null); }}>{label}</button>
            ))}
          </div>
          <textarea className="input" rows={2} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder="Précise si tu veux (ex. : c'est la muqueuse, pas la sous-muqueuse, d'après la diapo 14)" />
          {error && <div className="alert bad">{error}</div>}
          <div className="actions">
            <button type="button" className="btn" onClick={() => { setOpen(false); setError(null); }}>Annuler</button>
            <button type="button" className="btn primary" disabled={state === "sending"} onClick={send}>Envoyer le signalement</button>
          </div>
        </div>
      )}
    </div>
  );
}
