import { useState } from "react";
import type { AnswerValue, Result } from "../lib/scoring";
import { TYPE_LABEL } from "../lib/format";
import { ReportButton } from "./ReportButton";
import { CourseLinkButton, hasCourseLink } from "./CourseLinkButton";
import { ProposedBy } from "./ProposedBy";
import { PROPOSED_SOURCE } from "../api/contrib";
import type { Question, Tag } from "../types";

interface Props {
  question: Question;
  answer: AnswerValue;
  onChange?: (a: AnswerValue) => void;
  corrected: boolean;
  result?: Result | null;
  tags?: Map<string, Tag>;
  meta?: string;
  reportable?: boolean; // affiche « Signaler ce QCM » (pas dans les aperçus de l'admin)
  onSkip?: () => void;  // affiche « Passer » en haut à droite, à côté des tags
  skipDisabled?: boolean;
  onSubmit?: () => void; // Ctrl + Entrée (⌘ + Entrée sur Mac) dans le champ d'une QROC : même effet que le bouton principal
}

export function QuestionView({ question: q, answer, onChange, corrected, result, tags, meta, reportable, onSkip, skipDisabled, onSubmit }: Props) {
  const [zoom, setZoom] = useState(false);
  const readOnly = corrected || !onChange;

  function toggle(key: string) {
    if (readOnly) return;
    if (q.type === "single") onChange!({ ...answer, selected: answer.selected[0] === key ? [] : [key] });
    else {
      const has = answer.selected.includes(key);
      onChange!({ ...answer, selected: has ? answer.selected.filter((k) => k !== key) : [...answer.selected, key] });
    }
  }

  const qTags = (q.tag_ids ?? []).map((id) => tags?.get(id)).filter(Boolean) as Tag[];

  return (
    <article className="question">
      <div className="q-meta">
        <span>{meta ?? q.source}</span>
        <span className="q-type">{TYPE_LABEL[q.type]}</span>
        {qTags.map((t) => <span key={t.id} className="tag" style={tagStyle(t)}>{t.name}</span>)}
        {onSkip && (
          <button type="button" className="btn skip-btn" onClick={onSkip} disabled={skipDisabled}
            title="Passer ce QCM sans répondre : il ne compte pas">
            Passer ⏭
          </button>
        )}
      </div>
      <h2 className="stem">{q.stem}</h2>

      {q.image_url && (
        <button type="button" className="q-img" onClick={() => setZoom(true)}>
          <img src={q.image_url} alt="Image de la question" />
          <span className="zoom-hint">Agrandir</span>
        </button>
      )}
      {zoom && q.image_url && (
        <div className="lightbox" onClick={() => setZoom(false)} role="dialog" aria-label="Image agrandie">
          <img src={q.image_url} alt="" />
        </div>
      )}

      {q.type === "qroc" ? (
        <div className="qroc">
          <input
            className={"input qroc-input" + (corrected ? (result?.correct ? " ok" : " bad") : "")}
            value={answer.text}
            onChange={(e) => onChange?.({ ...answer, text: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && onSubmit) {
                e.preventDefault();
                onSubmit();
              }
            }}
            placeholder="Ta réponse"
            readOnly={readOnly}
            autoFocus={!readOnly}
            aria-label="Réponse"
          />
          {corrected && (
            <div className="qroc-answer">
              Réponse{q.accepted_answers.length > 1 ? "s acceptées" : " attendue"} :{" "}
              <strong>{q.accepted_answers.join(" · ")}</strong>
            </div>
          )}
        </div>
      ) : (
        <div className="options" role={q.type === "single" ? "radiogroup" : "group"}>
          {q.options.map((o, i) => {
            const sel = answer.selected.includes(o.key);
            let cls = "opt" + (sel ? " sel" : "");
            let tag = "";
            if (corrected) {
              if (o.correct && sel) { cls += " ok"; tag = "Juste"; }
              else if (o.correct) { cls += " miss"; tag = "Oubliée"; }
              else if (sel) { cls += " bad"; tag = "Fausse"; }
              else cls += " neutral";
            }
            return (
              <button
                type="button" key={o.key} data-key={o.key} className={cls} onClick={() => toggle(o.key)}
                disabled={readOnly} aria-pressed={sel}
              >
                <span className={"opt-l" + (q.type === "single" ? " round" : "")}>{String.fromCharCode(65 + i)}</span>
                <span className="opt-t">
                  {o.text}
                  {corrected && o.explanation && <span className="why">{o.explanation}</span>}
                </span>
                {tag && <span className="opt-tag">{tag}</span>}
              </button>
            );
          })}
        </div>
      )}

      {corrected && q.explanation && <div className="explanation">{q.explanation}</div>}
      {corrected && tags && q.tag_ids.some((id) => tags.get(id)?.name === PROPOSED_SOURCE && tags.get(id)?.category === "Source") && <ProposedBy questionId={q.id} />}
      {reportable && corrected && tags && hasCourseLink(q, tags) && <CourseLinkButton key={`cours-${q.id}`} questionId={q.id} />}
      {reportable && corrected && <ReportButton key={q.id} questionId={q.id} />}
    </article>
  );
}

export function tagStyle(t: Tag): React.CSSProperties | undefined {
  return t.color ? { background: `${t.color}22`, color: t.color } : undefined;
}
