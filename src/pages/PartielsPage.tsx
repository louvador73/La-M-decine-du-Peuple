import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { TrainingHeader } from "../components/TrainingHeader";
import { ArticleLink } from "../components/ArticleLink";
import { Spinner } from "../components/ui";
import { hiddenUeNames } from "../lib/useLibrary";
import {
  PARTIELS, PARTIEL_UE, GRADES, TYPE_LABEL, discordances, figUrl, fmt, gradeQuestion, photoUrl, qrocCorrect, scored, total,
  type Grade, type Partiel, type PartielAnswer, type PartielQuestion,
} from "../lib/partiels";

// Onglet S'entraîner → Partiels (04/12, demande de Lounis) : les épreuves de décembre 2026 avec la correction
// projetée par les profs. Deux façons de s'en servir : refaire l'épreuve (note calculée au barème de la fac)
// ou parcourir la correction en se notant soi-même question par question (+1, +0,5, +0,2 ou 0).

interface Saved {
  answers: Record<string, PartielAnswer>;
  submitted?: boolean;
  self: Record<string, Grade>;
}

const storeKey = (user: string, ep: string) => `lmdp-partiels-2026.${user}.${ep}`;

function load(user: string, ep: string): Saved {
  try {
    const raw = localStorage.getItem(storeKey(user, ep));
    if (raw) return { answers: {}, self: {}, ...JSON.parse(raw) };
  } catch { /* navigateur sans stockage */ }
  return { answers: {}, self: {} };
}

function useSaved(ep: string) {
  const { profile } = useAuth();
  const user = profile?.id ?? "anon";
  const [saved, setSaved] = useState<Saved>(() => load(user, ep));
  useEffect(() => setSaved(load(user, ep)), [user, ep]);
  const update = (f: (s: Saved) => Saved) => setSaved((s) => {
    const next = f(s);
    try { localStorage.setItem(storeKey(user, ep), JSON.stringify(next)); } catch { /* plein */ }
    return next;
  });
  return [saved, update] as const;
}

/** Épreuves des UE de l'année du compte (un P2 ne voit pas les partiels de D1). */
function useVisible(): Partiel[] | null {
  const { profile } = useAuth();
  const [hidden, setHidden] = useState<Set<string> | null>(null);
  useEffect(() => {
    let alive = true;
    hiddenUeNames(profile).then((h) => alive && setHidden(h)).catch(() => alive && setHidden(new Set()));
    return () => { alive = false; };
  }, [profile]);
  return useMemo(() => (hidden ? PARTIELS.filter((p) => !hidden.has(PARTIEL_UE[p.id])) : null), [hidden]);
}

const promoMean = (p: Partiel) => p.stats?.match(/moyenne ([\d,]+)/)?.[1];

export function PartielsPage() {
  const { id, mode } = useParams();
  const visible = useVisible();
  if (!visible) return <Spinner />;
  const ep = visible.find((p) => p.id === id);
  if (id && !ep) return <><TrainingHeader /><p className="muted">Épreuve introuvable. <Link to="/partiels">Retour aux partiels</Link></p></>;
  if (ep && mode === "refaire" && ep.questions.length) return <Redo ep={ep} />;
  if (ep && mode === "correction") return <Correction ep={ep} />;
  return <PartielsList list={visible} />;
}

function PartielsList({ list }: { list: Partiel[] }) {
  return (
    <>
      <TrainingHeader />
      <div className="partiels-head">
        <h2>Partiels de décembre 2026</h2>
        <p className="muted">Les sujets et la correction projetée par les profs. <b>Refais l'épreuve</b> pour avoir ta note au barème de la fac, ou <b>parcours la correction</b> en te notant question par question.</p>
        <p className="muted small">Barème : 1 point sans erreur, 0,5 avec 1 discordance, 0,2 avec 2 discordances, 0 au-delà (QRU et QROC : tout ou rien). Les questions neutralisées ne comptent pas.</p>
      </div>
      {list.length === 0 && <p className="muted">Les partiels de ton année arrivent bientôt.</p>}
      <div className="partiels-grid">
        {list.map((p) => <PartielCard key={p.id} p={p} />)}
      </div>
    </>
  );
}

function PartielCard({ p }: { p: Partiel }) {
  const [saved] = useSaved(p.id);
  const qs = scored(p);
  const mine = saved.submitted ? total(qs.map((q) => gradeQuestion(q, saved.answers[q.id])), qs.length) : null;
  const mean = promoMean(p);
  return (
    <section className="card partiel-card" data-partiel={p.id}>
      <div className="eyebrow">{p.questions.length ? `${p.questions.length} questions` : `${p.themes.length} thèmes`}{mean ? ` · moyenne de la promo ${mean}/20` : ""}</div>
      <h3>{p.title}</h3>
      <p className="muted small">{p.subtitle}</p>
      {mine && <p className="partiel-mine">Ta note : <b>{fmt(mine.on20)}/20</b></p>}
      <div className="partiel-actions">
        {p.questions.length > 0 && <Link className="btn primary" to={`/partiels/${p.id}/refaire`}>✍️ {mine ? "Revoir ma copie" : "Refaire l'épreuve"}</Link>}
        <Link className="btn" to={`/partiels/${p.id}/correction`}>📖 {p.questions.length ? "Correction des profs" : "Voir les thèmes"}</Link>
      </div>
    </section>
  );
}

function EpHead({ ep, title, graph = true }: { ep: Partiel; title: string; graph?: boolean }) {
  const [zoom, setZoom] = useState(false);
  return (
    <div className="partiel-top">
      <Link to="/partiels" className="link">‹ Tous les partiels</Link>
      <h1 className="page-title">{ep.title} · {title}</h1>
      <p className="muted small">{ep.subtitle}</p>
      {ep.stats && <p className="muted small">📊 Promo : {ep.stats}</p>}
      {graph && ep.statsImg && (
        <figure className="partiel-stats">
          <button type="button" onClick={() => setZoom(true)} aria-label="Agrandir la répartition des notes">
            <img src={`/partiels-2026/${ep.statsImg}`} alt={`Répartition des notes de la promo en ${ep.title}`} loading="lazy" />
          </button>
          <figcaption className="muted small">Répartition des notes de la promo, diapo de la correction (touche pour agrandir)</figcaption>
        </figure>
      )}
      {zoom && ep.statsImg && <Zoom src={`/partiels-2026/${ep.statsImg}`} onClose={() => setZoom(false)} />}
      {ep.note && <p className="muted small">{ep.note}</p>}
      {ep.article && <ArticleLink caseId={ep.article} />}
    </div>
  );
}

function Zoom({ src, onClose }: { src: string; onClose: () => void }) {
  return <div className="lightbox" onClick={onClose} role="dialog" aria-label="Image agrandie"><img src={src} alt="" /></div>;
}

function PartIntro({ ep, q }: { ep: Partiel; q: PartielQuestion }) {
  const part = ep.parts[q.part];
  if (!part) return null;
  return (
    <section className="card case-intro">
      <div className="eyebrow">{part.title}</div>
      {part.intro && <p className="case-text">{part.intro}</p>}
      {part.authors && <p className="muted small">{part.authors}</p>}
    </section>
  );
}

function Stem({ q }: { q: PartielQuestion }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <>
      <div className="q-meta">
        <span className="q-num">Question {q.num}</span>
        <span className="q-type">{TYPE_LABEL[q.type]}</span>
        {q.neutralized && <span className="tag partiel-neutral">Neutralisée : ne compte pas</span>}
      </div>
      <h2 className="stem">{q.stem}</h2>
      {q.blocks.map((b, i) => "text" in b ? <p key={i} className="partiel-text">{b.text}</p> : (
        <div key={i} className="partiel-table"><table><tbody>
          {b.table.map((row, r) => <tr key={r}>{row.map((c, j) => r === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>)}</tr>)}
        </tbody></table></div>
      ))}
      {q.figs?.map((f) => (
        <button key={f.photo} type="button" className="q-img" onClick={() => setZoom(figUrl(f.photo))}>
          <img src={figUrl(f.photo)} alt="Figure de la question" loading="lazy" />
          <span className="zoom-hint">Agrandir</span>
        </button>
      ))}
      {zoom && <Zoom src={zoom} onClose={() => setZoom(null)} />}
    </>
  );
}

// ------------------------------------------------------------------ Refaire l'épreuve

function Redo({ ep }: { ep: Partiel }) {
  const [saved, update] = useSaved(ep.id);
  const [i, setI] = useState(0);
  const navigate = useNavigate();
  const qs = ep.questions;
  if (saved.submitted) return <RedoResult ep={ep} saved={saved} onReset={() => { update((s) => ({ ...s, answers: {}, submitted: false })); setI(0); }} />;
  const q = qs[i];
  const a = saved.answers[q.id] ?? { selected: [] };
  const answered = (x: PartielQuestion) => {
    const r = saved.answers[x.id];
    return !!r && (x.type === "QROC" ? !!r.text?.trim() : r.selected.length > 0);
  };
  const setAnswer = (next: PartielAnswer) => update((s) => ({ ...s, answers: { ...s.answers, [q.id]: next } }));
  const toggle = (k: string) => {
    if (q.type === "QRU") return setAnswer({ selected: a.selected[0] === k ? [] : [k] });
    setAnswer({ selected: a.selected.includes(k) ? a.selected.filter((x) => x !== k) : [...a.selected, k].sort() });
  };
  const left = qs.filter((x) => !answered(x)).length;
  const finish = () => {
    if (left && !window.confirm(`${left} question${left > 1 ? "s" : ""} sans réponse (0 point). Rendre ta copie quand même ?`)) return;
    update((s) => ({ ...s, submitted: true }));
    window.scrollTo({ top: 0 });
  };
  return (
    <>
      <EpHead ep={ep} title="Refaire l'épreuve" graph={false} />
      <nav className="partiel-dots" aria-label="Questions">
        {qs.map((x, j) => (
          <button key={x.id} type="button" className={"partiel-dot" + (j === i ? " on" : "") + (answered(x) ? " done" : "") + (x.neutralized ? " neutral" : "")}
            onClick={() => setI(j)} aria-label={`Question ${j + 1}`}>{j + 1}</button>
        ))}
      </nav>
      <PartIntro ep={ep} q={q} />
      <article className="question" data-qid={q.id}>
        <Stem q={q} />
        {q.type === "QROC" ? (
          <div className="qroc">
            <input className="input qroc-input" placeholder="Ta réponse" value={a.text ?? ""} aria-label="Ta réponse"
              onChange={(e) => setAnswer({ selected: [], text: e.target.value })} />
          </div>
        ) : (
          <div className="options" role={q.type === "QRU" ? "radiogroup" : "group"}>
            {q.options.map((o) => {
              const sel = a.selected.includes(o.key);
              return (
                <button key={o.key} type="button" data-key={o.key} className={"opt" + (sel ? " sel" : "")} aria-pressed={sel} onClick={() => toggle(o.key)}>
                  <span className={"opt-l" + (q.type === "QRU" ? " round" : "")}>{o.key}</span>
                  <span className="opt-t">{o.text}</span>
                </button>
              );
            })}
          </div>
        )}
      </article>
      <div className="partiel-nav">
        <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>‹ Précédente</button>
        <span className="muted small">{i + 1} / {qs.length}</span>
        {i < qs.length - 1
          ? <button type="button" className="btn primary" onClick={() => { setI(i + 1); window.scrollTo({ top: 0 }); }}>Suivante ›</button>
          : <button type="button" className="btn primary" onClick={finish}>Rendre ma copie</button>}
      </div>
      <p className="center"><button type="button" className="link" onClick={finish}>Rendre ma copie maintenant</button> · <button type="button" className="link" onClick={() => navigate("/partiels")}>Continuer plus tard</button></p>
    </>
  );
}

function RedoResult({ ep, saved, onReset }: { ep: Partiel; saved: Saved; onReset: () => void }) {
  const qs = scored(ep);
  const grades = qs.map((q) => gradeQuestion(q, saved.answers[q.id]));
  const t = total(grades, qs.length);
  const mean = promoMean(ep);
  const count = (g: number) => grades.filter((x) => x === g).length;
  return (
    <>
      <EpHead ep={ep} title="Ma note" />
      <section className="card partiel-score" data-testid="partiel-score">
        <div className="partiel-big">{fmt(t.on20)}<small>/20</small></div>
        <p>{fmt(t.points)} point{t.points > 1 ? "s" : ""} sur {qs.length}{mean ? ` · moyenne de la promo : ${mean}/20` : ""}</p>
        <p className="muted small">{count(1)} sans erreur · {count(0.5)} à 1 discordance · {count(0.2)} à 2 discordances · {count(0)} à 0 point</p>
        <div className="partiel-actions">
          <button type="button" className="btn" onClick={() => { if (window.confirm("Effacer ta copie et refaire l'épreuve ?")) onReset(); }}>🔁 Refaire à zéro</button>
          <Link className="btn" to={`/partiels/${ep.id}/correction`}>📖 Correction avec auto-notation</Link>
        </div>
      </section>
      <h2>Ta copie corrigée</h2>
      {ep.questions.map((q, j) => (
        <CorrectionItem key={q.id} ep={ep} q={q} showPart={j === 0 || ep.questions[j - 1].part !== q.part}
          answer={saved.answers[q.id] ?? { selected: [] }} />
      ))}
    </>
  );
}

// ------------------------------------------------------------------ Correction des profs

function Correction({ ep }: { ep: Partiel }) {
  const [saved, update] = useSaved(ep.id);
  const qs = scored(ep);
  if (!ep.questions.length) return <Themes ep={ep} />;
  const done = qs.filter((q) => saved.self[q.id] !== undefined);
  const t = total(done.map((q) => saved.self[q.id]), qs.length);
  const setGrade = (q: PartielQuestion, g: Grade) => update((s) => {
    const self = { ...s.self };
    if (self[q.id] === g) delete self[q.id]; else self[q.id] = g;
    return { ...s, self };
  });
  return (
    <>
      <EpHead ep={ep} title="Correction des profs" />
      <p className="muted small">Pour chaque question, compare avec ce que tu as coché le jour J et note-toi : +1 sans erreur, +0,5 avec 1 discordance, +0,2 avec 2, 0 sinon.</p>
      {ep.questions.map((q, j) => (
        <CorrectionItem key={q.id} ep={ep} q={q} showPart={j === 0 || ep.questions[j - 1].part !== q.part}
          grade={saved.self[q.id]} onGrade={(g) => setGrade(q, g)} />
      ))}
      <div className="partiel-bar" data-testid="partiel-self">
        <span><b>{fmt(t.on20)}/20</b> <span className="muted small">· {fmt(t.points)} pt sur {qs.length} · {done.length}/{qs.length} notées</span></span>
        {done.length > 0 && <button type="button" className="link" onClick={() => { if (window.confirm("Effacer toutes tes notes ?")) update((s) => ({ ...s, self: {} })); }}>Remettre à zéro</button>}
      </div>
    </>
  );
}

const GRADE_LABEL: Record<Grade, string> = { 1: "+1", 0.5: "+0,5", 0.2: "+0,2", 0: "0" };
const GRADE_HINT: Record<Grade, string> = { 1: "sans erreur", 0.5: "1 discordance", 0.2: "2 discordances", 0: "3 ou plus" };

function CorrectionItem({ ep, q, showPart, answer, grade, onGrade }: {
  ep: Partiel; q: PartielQuestion; showPart: boolean; answer?: PartielAnswer; grade?: Grade; onGrade?: (g: Grade) => void;
}) {
  const [zoom, setZoom] = useState<string | null>(null);
  const mine = answer ? gradeQuestion(q, answer) : null;
  const d = answer && q.type !== "QROC" ? discordances(q, answer.selected) : null;
  return (
    <>
      {showPart && <PartIntro ep={ep} q={q} />}
      <article className="question partiel-q" data-qid={q.id}>
        <Stem q={q} />
        {q.type === "QROC" ? (
          <div className="qroc">
            {answer && <p className={"partiel-qroc " + (qrocCorrect(q, answer.text ?? "") ? "ok" : "bad")}>Ta réponse : {answer.text?.trim() || "—"}</p>}
            <p className="qroc-answer">Réponse attendue : <b>{q.answers?.[0]}</b>{q.answers && q.answers.length > 1 && <span className="muted small"> (acceptées aussi : {q.answers.slice(1).join(", ")})</span>}</p>
          </div>
        ) : (
          <div className="options">
            {q.options.map((o) => {
              const sel = answer?.selected.includes(o.key) ?? false;
              let cls = "opt";
              let tag = o.correct === null ? "Non montrée" : o.correct ? "Valide" : "Faux";
              if (answer && o.correct !== null) {
                if (o.correct && sel) { cls += " ok"; tag = "Valide ✓"; }
                else if (o.correct) { cls += " miss"; tag = "Valide · oubliée"; }
                else if (sel) { cls += " bad"; tag = "Faux · cochée"; }
                else cls += " neutral";
              } else if (o.correct) cls += " ok";
              else cls += " neutral";
              return (
                <div key={o.key} data-key={o.key} className={cls}>
                  <span className={"opt-l" + (q.type === "QRU" ? " round" : "")}>{o.key}</span>
                  <span className="opt-t">{o.text}{o.expl && <span className="why">{o.expl}</span>}</span>
                  <span className="opt-tag">{tag}</span>
                </div>
              );
            })}
          </div>
        )}
        {q.comments?.map((c, i) => <div key={i} className="explanation">{c}</div>)}
        {q.promo && <p className="muted small partiel-promo">📊 {q.promo}</p>}
        {q.photos.length > 0 && (
          <details className="partiel-photos">
            <summary>📷 Diapos de la correction ({q.photos.length})</summary>
            <div className="partiel-thumbs">
              {q.photos.map((p) => (
                <button key={p} type="button" onClick={() => setZoom(photoUrl(p))}><img src={photoUrl(p)} alt="Diapo de la correction" loading="lazy" /></button>
              ))}
            </div>
          </details>
        )}
        {zoom && <Zoom src={zoom} onClose={() => setZoom(null)} />}
        {q.neutralized ? <p className="muted small">Question neutralisée : elle ne compte pas dans la note.</p>
          : mine !== null ? (
            <p className={"partiel-grade g" + String(mine).replace(".", "")}>
              {GRADE_LABEL[mine]} point
              {d !== null && answer?.selected.length ? ` · ${d} discordance${d > 1 ? "s" : ""}` : answer?.selected.length === 0 && q.type !== "QROC" ? " · pas de réponse" : ""}
            </p>
          ) : onGrade && (
            <div className="partiel-self" role="group" aria-label="Ma note pour cette question">
              {GRADES.map((g) => (
                <button key={g} type="button" className={"chip" + (grade === g ? " on" : "")} aria-pressed={grade === g} onClick={() => onGrade(g)} title={GRADE_HINT[g]}>
                  {GRADE_LABEL[g]} <span className="chip-n">{GRADE_HINT[g]}</span>
                </button>
              ))}
            </div>
          )}
      </article>
    </>
  );
}

function Themes({ ep }: { ep: Partiel }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <>
      <EpHead ep={ep} title="Thèmes de la correction" />
      {ep.themes.map((t) => (
        <section key={t.label} className="card partiel-theme">
          <div className="eyebrow">{t.label}</div>
          <h3>{t.title}</h3>
          <ul>{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
          {t.photos.length > 0 && (
            <div className="partiel-thumbs">
              {t.photos.map((p) => <button key={p} type="button" onClick={() => setZoom(photoUrl(p))}><img src={photoUrl(p)} alt="Diapo de la correction" loading="lazy" /></button>)}
            </div>
          )}
        </section>
      ))}
      {zoom && <Zoom src={zoom} onClose={() => setZoom(null)} />}
    </>
  );
}
