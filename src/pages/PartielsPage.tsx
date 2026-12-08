import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { TrainingHeader } from "../components/TrainingHeader";
import { ArticleLink } from "../components/ArticleLink";
import { Spinner } from "../components/ui";
import { myLevel } from "../lib/useLibrary";
import { isHiddenLevel } from "../lib/levels";
import { listTags } from "../api/content";
import {
  PARTIELS, PARTIEL_UE, GRADES, TYPE_LABEL, discordances, figUrl, fmt, gradeQuestion, partLabel, partQuestions, photoUrl, promoFigures, qRange, qrocCorrect, scored, total,
  type Grade, type Partiel, type PartielAnswer, type PartielQuestion,
} from "../lib/partiels";

// Onglet S'entraîner → Partiels (04/12, demande de Lounis) : les épreuves de novembre 2026 avec la correction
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

/** Épreuves des UE de l'année du compte (un P2 ne voit pas les partiels de D1). Une UE archivée (« D1-archive » :
 *  matière du semestre passé, retirée de S'entraîner) compte comme son année : les partiels restent visibles des D1. */
async function hiddenPartielUes(profile: Parameters<typeof myLevel>[0]): Promise<Set<string>> {
  const [tags, level] = await Promise.all([listTags(), myLevel(profile)]);
  return new Set(tags.filter((t) => t.category === "UE" && isHiddenLevel(t.level?.replace(/-archive(?=,|$)/g, ""), level)).map((t) => t.name));
}

function useVisible(): Partiel[] | null {
  const { profile } = useAuth();
  const [hidden, setHidden] = useState<Set<string> | null>(null);
  useEffect(() => {
    let alive = true;
    hiddenPartielUes(profile).then((h) => alive && setHidden(h)).catch(() => alive && setHidden(new Set()));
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
        <h2>Partiels de novembre 2026 · débriefs</h2>
        <p className="muted">Les débriefs des partiels de novembre : les sujets et la correction projetée par les profs. <b>Refais l'épreuve</b> pour avoir ta note au barème de la fac, ou <b>parcours la correction</b> en te notant question par question.</p>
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
      {p.questions.length > 0 && (
        <ul className="partiel-parts">
          {p.parts.map((pt, i) => {
            const n = partQuestions(p, i).length;
            return n ? <li key={i}><span>{partLabel(pt.title).kicker || partLabel(pt.title).name}</span><span className="muted">{n} Q</span></li> : null;
          })}
        </ul>
      )}
      {mine && <p className="partiel-mine">Ta note : <b>{fmt(mine.on20)}/20</b></p>}
      <div className="partiel-actions">
        {p.questions.length > 0 && <Link className="btn primary" to={`/partiels/${p.id}/refaire`}>✍️ {mine ? "Revoir ma copie" : "Refaire l'épreuve"}</Link>}
        <Link className="btn" to={`/partiels/${p.id}/correction`}>📖 {p.questions.length ? "Correction des profs" : "Voir les thèmes"}</Link>
      </div>
    </section>
  );
}

/** En-tête sobre d'une épreuve : retour, mode, matière, sujet, consignes. */
function EpHead({ ep, title }: { ep: Partiel; title: string }) {
  return (
    <header className="ep-head">
      <Link to="/partiels" className="link small">‹ Tous les partiels</Link>
      <div className="eyebrow">Partiels de novembre 2026 · {title}</div>
      <h1 className="ep-title">{ep.title}</h1>
      <p className="ep-sub">{ep.subtitle}</p>
      {ep.note && <p className="ep-note">{ep.note}</p>}
      {ep.article && <ArticleLink caseId={ep.article} />}
    </header>
  );
}

/** Notes de la promo : chiffres clés et diapo de la répartition (agrandissable). */
function PromoStats({ ep }: { ep: Partiel }) {
  const [zoom, setZoom] = useState(false);
  const figs = promoFigures(ep.stats);
  if (!figs.length && !ep.statsImg) return null;
  const extra = ep.stats?.match(/\(([^)]*)\)\s*$/)?.[1];
  return (
    <section className="ep-block ep-promo" aria-label="Notes de la promo">
      <h2 className="ep-block-h">Notes de la promo <span className="muted small">sur 20</span>{extra && <span className="muted small"> · {extra}</span>}</h2>
      {figs.length > 0 && (
        <div className="ep-figs">
          {figs.map((f) => <div key={f.label} className="ep-fig"><b>{f.value}</b><span>{f.label}</span></div>)}
        </div>
      )}
      {ep.statsImg && (
        <figure className="partiel-stats">
          <button type="button" onClick={() => setZoom(true)} aria-label="Agrandir la répartition des notes">
            <img src={`/partiels-2026/${ep.statsImg}`} alt={`Répartition des notes de la promo en ${ep.title}`} loading="lazy" />
          </button>
          <figcaption className="muted small">Répartition des notes, diapo de la correction · touche pour agrandir</figcaption>
        </figure>
      )}
      {zoom && ep.statsImg && <Zoom src={`/partiels-2026/${ep.statsImg}`} onClose={() => setZoom(false)} />}
    </section>
  );
}

/** Plan de l'épreuve : une ligne par dossier ou série de questions, avec la progression à droite. */
function Plan({ ep, current, onPick, side, dots }: {
  ep: Partiel; current?: number; onPick: (i: number) => void;
  side?: (i: number, qs: PartielQuestion[]) => string; dots?: (i: number, qs: PartielQuestion[]) => ReactNode;
}) {
  return (
    <nav className="ep-block ep-plan" aria-label="Plan de l'épreuve">
      <h2 className="ep-block-h">Plan de l'épreuve <span className="muted small">· {ep.questions.length} questions</span></h2>
      <ol>
        {ep.parts.map((p, i) => {
          const qs = partQuestions(ep, i);
          if (!qs.length) return null;
          const l = partLabel(p.title);
          return (
            <li key={i} className={current === i ? "on" : ""}>
              <button type="button" className="ep-plan-row" onClick={() => onPick(i)} data-part={i}>
                <span className="ep-plan-n">{i + 1}</span>
                <span className="ep-plan-t">{l.kicker && <small>{l.kicker}</small>}<b>{l.name}</b></span>
                <span className="ep-plan-c">{side ? side(i, qs) : `${qRange(qs)}`}</span>
              </button>
              {dots && current === i && <div className="ep-plan-dots">{dots(i, qs)}</div>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function PartHead({ ep, i }: { ep: Partiel; i: number }) {
  const l = partLabel(ep.parts[i].title);
  const qs = partQuestions(ep, i);
  return (
    <div className="ep-part-h">
      <span className="ep-plan-n">{i + 1}</span>
      <div>
        {l.kicker && <div className="eyebrow">{l.kicker}</div>}
        <h2>{l.name}</h2>
        <p className="muted small">{qRange(qs)} · {qs.length} question{qs.length > 1 ? "s" : ""}</p>
      </div>
    </div>
  );
}

/** Énoncé du dossier : ouvert à la 1re question du dossier, repliable ensuite. */
function PartIntro({ ep, q, first }: { ep: Partiel; q: PartielQuestion; first?: boolean }) {
  const part = ep.parts[q.part];
  if (!part?.intro) return null;
  return (
    <details key={q.id} className="ep-intro" open={first}>
      <summary>{first ? "Énoncé du dossier" : "Rappel de l'énoncé du dossier"}</summary>
      <p className="case-text">{part.intro}</p>
      {part.authors && <p className="muted small">{part.authors}</p>}
    </details>
  );
}

function Zoom({ src, onClose }: { src: string; onClose: () => void }) {
  return <div className="lightbox" onClick={onClose} role="dialog" aria-label="Image agrandie"><img src={src} alt="" /></div>;
}

const scrollToPart = (i: number) => document.getElementById(`part-${i}`)?.scrollIntoView({ block: "start" });

function Stem({ q }: { q: PartielQuestion }) {
  const [zoom, setZoom] = useState<string | null>(null);
  return (
    <>
      <div className="q-meta">
        <span className="ep-qnum">Q{q.num}</span>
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
  const go = (j: number) => { setI(j); document.querySelector(".ep-current")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const finish = () => {
    if (left && !window.confirm(`${left} question${left > 1 ? "s" : ""} sans réponse (0 point). Rendre ta copie quand même ?`)) return;
    update((s) => ({ ...s, submitted: true }));
    window.scrollTo({ top: 0 });
  };
  const first = i === 0 || qs[i - 1].part !== q.part;
  const l = partLabel(ep.parts[q.part]?.title ?? "");
  return (
    <>
      <EpHead ep={ep} title="Refaire l'épreuve" />
      <Plan ep={ep} current={q.part} onPick={(p) => go(qs.findIndex((x) => x.part === p))}
        side={(_, pq) => `${pq.filter(answered).length}/${pq.length}`}
        dots={(_, pq) => pq.map((x) => {
          const j = qs.indexOf(x);
          return (
            <button key={x.id} type="button" className={"partiel-dot" + (j === i ? " on" : "") + (answered(x) ? " done" : "") + (x.neutralized ? " neutral" : "")}
              onClick={() => go(j)} aria-label={`${l.kicker || l.name} question ${x.num}`}>{x.num}</button>
          );
        })} />
      <section className="ep-current">
        <div className="ep-where muted small">{l.kicker || l.name} · question {q.num} sur {partQuestions(ep, q.part).length}</div>
        <PartIntro ep={ep} q={q} first={first} />
        <article className="question ep-q" data-qid={q.id}>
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
          <button type="button" className="btn" disabled={i === 0} onClick={() => go(i - 1)}>‹ Précédente</button>
          <span className="muted small">{i + 1} / {qs.length}</span>
          {i < qs.length - 1
            ? <button type="button" className="btn primary" onClick={() => go(i + 1)}>Suivante ›</button>
            : <button type="button" className="btn primary" onClick={finish}>Rendre ma copie</button>}
        </div>
      </section>
      <p className="center ep-foot"><button type="button" className="link" onClick={finish}>Rendre ma copie maintenant</button> · <button type="button" className="link" onClick={() => navigate("/partiels")}>Continuer plus tard</button></p>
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
      <Plan ep={ep} onPick={scrollToPart} side={(_, pq) => {
        const s = pq.filter((q) => !q.neutralized);
        return `${fmt(total(s.map((q) => gradeQuestion(q, saved.answers[q.id])), s.length).points)} / ${s.length} pt`;
      }} />
      <PromoStats ep={ep} />
      <Parts ep={ep} render={(q) => <CorrectionItem key={q.id} q={q} answer={saved.answers[q.id] ?? { selected: [] }} />} />
    </>
  );
}

/** Corps de l'épreuve rangé par dossier : en-tête de partie, énoncé, puis les questions. */
function Parts({ ep, render }: { ep: Partiel; render: (q: PartielQuestion) => ReactNode }) {
  return (
    <>
      {ep.parts.map((p, i) => {
        const qs = partQuestions(ep, i);
        if (!qs.length) return null;
        return (
          <section key={i} id={`part-${i}`} className="ep-part">
            <PartHead ep={ep} i={i} />
            {p.intro && (
              <div className="ep-intro open">
                <p className="case-text">{p.intro}</p>
                {p.authors && <p className="muted small">{p.authors}</p>}
              </div>
            )}
            {qs.map(render)}
          </section>
        );
      })}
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
      <Plan ep={ep} onPick={scrollToPart} side={(_, pq) => {
        const s = pq.filter((q) => !q.neutralized);
        const d = s.filter((q) => saved.self[q.id] !== undefined);
        return d.length ? `${fmt(total(d.map((q) => saved.self[q.id]), s.length).points)} / ${s.length} pt` : qRange(pq);
      }} />
      <PromoStats ep={ep} />
      <p className="ep-how muted small">Compare avec ce que tu as coché le jour J et note-toi à chaque question : +1 sans erreur, +0,5 avec 1 discordance, +0,2 avec 2, 0 sinon.</p>
      <Parts ep={ep} render={(q) => <CorrectionItem key={q.id} q={q} grade={saved.self[q.id]} onGrade={(g) => setGrade(q, g)} />} />
      <div className="partiel-bar" data-testid="partiel-self">
        <span><b>{fmt(t.on20)}/20</b> <span className="muted small">· {fmt(t.points)} pt sur {qs.length} · {done.length}/{qs.length} notées</span></span>
        {done.length > 0 && <button type="button" className="link" onClick={() => { if (window.confirm("Effacer toutes tes notes ?")) update((s) => ({ ...s, self: {} })); }}>Remettre à zéro</button>}
      </div>
    </>
  );
}

const GRADE_LABEL: Record<Grade, string> = { 1: "+1", 0.5: "+0,5", 0.2: "+0,2", 0: "0" };
const GRADE_HINT: Record<Grade, string> = { 1: "sans erreur", 0.5: "1 discordance", 0.2: "2 discordances", 0: "3 ou plus" };

function CorrectionItem({ q, answer, grade, onGrade }: {
  q: PartielQuestion; answer?: PartielAnswer; grade?: Grade; onGrade?: (g: Grade) => void;
}) {
  const [zoom, setZoom] = useState<string | null>(null);
  const mine = answer ? gradeQuestion(q, answer) : null;
  const d = answer && q.type !== "QROC" ? discordances(q, answer.selected) : null;
  return (
    <article className="question ep-q partiel-q" data-qid={q.id}>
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
