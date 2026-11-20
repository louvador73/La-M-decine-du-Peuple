// Éditeur d'une flashcard (recto / verso), comme la fenêtre « Modifier » d'Anki : texte mis en forme
// (gras, italique, souligné, couleur, listes), HTML nettoyé à l'enregistrement.
import { useRef, useState } from "react";
import { sanitizeHtml } from "../lib/sanitize";

const TOOLS: { cmd: string; arg?: string; label: string; title: string }[] = [
  { cmd: "bold", label: "G", title: "Gras" },
  { cmd: "italic", label: "I", title: "Italique" },
  { cmd: "underline", label: "S", title: "Souligné" },
  { cmd: "foreColor", arg: "#dc2626", label: "A", title: "Texte en rouge" },
  { cmd: "insertUnorderedList", label: "•", title: "Liste à puces" },
  { cmd: "removeFormat", label: "⌫", title: "Effacer la mise en forme" },
];

const isEmpty = (html: string) => !html.replace(/<[^>]*>|&nbsp;/g, "").trim() && !/<img/.test(html);

function Field({ label, initial, onInput, name }: { label: string; initial: string; onInput: (html: string) => void; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // Le contenu initial est posé une seule fois : React ne réécrit pas la zone pendant la saisie.
  const [html] = useState(() => ({ __html: sanitizeHtml(initial) }));
  return (
    <div className="card-editor-field">
      <div className="card-editor-label">
        <span>{label}</span>
        <span className="card-editor-tools">
          {TOOLS.map((t) => (
            <button key={t.cmd} type="button" title={t.title} aria-label={t.title} className={`tool-${t.cmd}`}
              onMouseDown={(e) => { e.preventDefault(); ref.current?.focus(); document.execCommand(t.cmd, false, t.arg); onInput(ref.current?.innerHTML ?? ""); }}>
              {t.label}
            </button>
          ))}
        </span>
      </div>
      <div ref={ref} className="card-editor-input input" contentEditable suppressContentEditableWarning data-field={name}
        dangerouslySetInnerHTML={html} onInput={(e) => onInput((e.target as HTMLDivElement).innerHTML)} />
    </div>
  );
}

export function CardEditor({ front, back, title, saveLabel = "Enregistrer", onSave, onCancel }: {
  front: string; back: string; title: string; saveLabel?: string;
  onSave: (front: string, back: string) => Promise<void>; onCancel: () => void;
}) {
  const [f, setF] = useState(front);
  const [b, setB] = useState(back);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const cf = sanitizeHtml(f).slice(0, 20000), cb = sanitizeHtml(b).slice(0, 20000);
    if (isEmpty(cf)) { setError("Le recto ne peut pas être vide."); return; }
    setBusy(true);
    setError(null);
    try { await onSave(cf, cb); } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return (
    <div className="card card-editor">
      <h3>{title}</h3>
      <Field label="Recto" name="front" initial={front} onInput={setF} />
      <Field label="Verso" name="back" initial={back} onInput={setB} />
      {error && <div className="alert bad">{error}</div>}
      <div className="actions">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Annuler</button>
        <button type="button" className="btn primary chunky card-editor-save" onClick={save} disabled={busy}>{saveLabel}</button>
      </div>
    </div>
  );
}
