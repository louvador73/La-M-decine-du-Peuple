import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CtSlice } from "../components/CtSlice";
import { ToolReportButton } from "../components/ToolReportButton";
import { Chips } from "../components/ui";
import { RADIO_SLICES, type RadioSlice } from "../lib/radio";
import { quizMarks, quizTarget, RADIO_IMAGE_FAMILIES, RADIO_IMAGES, radioImageUrl, radioQuizUrl, type RadioImage } from "../lib/radioImages";
import { shuffle } from "../lib/shuffle";

type Mode = "atlas" | "quiz";
const MODES: [Mode, string][] = [["atlas", "Atlas"], ["quiz", "Quiz"]];
type QuizKind = "tout" | "anatomie" | "diagnostic";
const KINDS: [QuizKind, string][] = [["tout", "Tout"], ["anatomie", "Repérer une structure"], ["diagnostic", "Deviner la pathologie"]];
const ROUNDS = 20;
const SLICE_BY_ID = new Map(RADIO_SLICES.map((s) => [s.id, s]));

// Image du cours en plein écran.
function ImageZoom({ img, onClose }: { img: RadioImage; onClose: () => void }) {
  return (
    <div className="ecg-zoom radio-zoom" role="dialog" aria-label="Image agrandie" onClick={onClose}>
      <div className="radio-zoom-box" onClick={(e) => e.stopPropagation()}>
        <img src={radioImageUrl(img)} alt="" />
      </div>
      <button type="button" className="btn" onClick={onClose}>Fermer</button>
    </div>
  );
}

function CourseImage({ img }: { img: RadioImage }) {
  const [zoom, setZoom] = useState(false);
  return (
    <>
      <button type="button" className="radio-img" onClick={() => setZoom(true)} aria-label="Agrandir l'image">
        <img src={radioImageUrl(img)} alt="Image de radiologie du cours" loading="lazy" width={img.w} height={img.h} />
        <span className="ecg-zoom-hint">🔍 Agrandir</span>
      </button>
      {zoom && <ImageZoom img={img} onClose={() => setZoom(false)} />}
    </>
  );
}

// Quiz « Repérer une structure » : seulement la vue où se trouve le repère, légendes effacées,
// et un « ? » à la place de la légende demandée.
function MarkedImage({ img, mark }: { img: RadioImage; mark: string }) {
  const t = quizTarget(img, mark)!;
  const [px, py, pw, ph] = t.panel;
  const [bx, by, bw, bh] = t.box;
  const pct = (v: number, of: number) => `${(100 * v) / of}%`;
  return (
    <div className="radio-img radio-marked" style={{ aspectRatio: `${pw} / ${ph}` }}>
      <img src={radioQuizUrl(img)} alt="Image de radiologie, légendes masquées"
        style={{ width: pct(img.w, pw), left: pct(-px, pw), top: pct(-py, ph) }} />
      <span className="radio-mark" style={{ left: pct(bx + bw / 2 - px, pw), top: pct(by + bh / 2 - py, ph) }} aria-label="Repère demandé">?</span>
    </div>
  );
}

// Schéma explicatif dessiné (cas importants) : structures numérotées, légende, « Cacher les noms ».
function Schema({ slice }: { slice: RadioSlice }) {
  const [sel, setSel] = useState<string | null>(null);
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const pick = (name: string) => { setSel(name); if (hide) setShown((s) => new Set(s).add(name)); };
  const current = slice.structures.find((s) => s.name === sel);
  return (
    <div className="radio-schema" data-slice={slice.id}>
      <p className="ecg-family">🖍️ Schéma explicatif · {slice.title}</p>
      <div className="radio-view"><CtSlice slice={slice} highlight={sel} onPick={pick} /></div>
      <label className="radio-hide"><input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setShown(new Set()); setSel(null); }} /> Cacher les noms (touche un numéro pour le révéler)</label>
      {current && (!hide || shown.has(current.name)) && (
        <p className="radio-current"><b>{slice.structures.indexOf(current) + 1}. {current.name}</b>{current.note ? ` — ${current.note}` : ""}</p>
      )}
      <ol className="radio-legend">
        {slice.structures.map((s) => (
          <li key={s.name}><button type="button" className={sel === s.name ? "on" : ""} onClick={() => pick(s.name)}>{hide && !shown.has(s.name) ? "?" : s.name}</button></li>
        ))}
      </ol>
      <ul className="ecg-signs">{slice.signs.map((s) => <li key={s}>{s}</li>)}</ul>
      {slice.tip && <p className="ecg-tip">💡 {slice.tip}</p>}
      <p className="ecg-credit">Schéma dessiné par La Médecine du Peuple · {slice.source}</p>
    </div>
  );
}

function Legend({ img }: { img: RadioImage }) {
  if (!img.legend) return null;
  return <dl className="radio-img-legend">{img.legend.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

function SchemaToggle({ slice }: { slice: RadioSlice }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn radio-schema-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Masquer le schéma" : "🖍️ Voir le schéma explicatif"}
      </button>
      {open && <Schema slice={slice} />}
    </>
  );
}

// Une image du cours dans l'atlas : titre, image, légende des repères, schéma pour les cas importants.
function CourseImageCard({ img }: { img: RadioImage }) {
  const slice = img.schema ? SLICE_BY_ID.get(img.schema) : undefined;
  return (
    <article className="ecg-card radio-img-card" id={`img-${img.id}`} data-image={img.id}>
      <div className="ecg-head">
        <span className="ecg-family">{img.family}</span>
        <h2 className="ecg-title">{img.title}</h2>
      </div>
      <CourseImage img={img} />
      <p className="radio-caption">{img.caption}</p>
      <Legend img={img} />
      <p className="ecg-credit">Image du cours · {img.source}</p>
      {slice && <SchemaToggle slice={slice} />}
      <ToolReportButton item={{ tool: "radio", id: img.id, label: `${img.family} · ${img.title}`, ue: "Cardiologie" }} />
    </article>
  );
}

function Atlas() {
  const [family, setFamily] = useState<string>(RADIO_IMAGE_FAMILIES[0]);
  const list = RADIO_IMAGES.filter((im) => im.family === family);
  return (
    <>
      <div className="ecg-picker">
        <label className="field">
          <span>Thème</span>
          <select className="input radio-family" value={family} onChange={(e) => setFamily(e.target.value)}>
            {RADIO_IMAGE_FAMILIES.map((f) => <option key={f} value={f}>{f} ({RADIO_IMAGES.filter((im) => im.family === f).length})</option>)}
          </select>
        </label>
      </div>
      <div className="radio-img-list">{list.map((im) => <CourseImageCard key={im.id} img={im} />)}</div>
    </>
  );
}

interface Question { img: RadioImage; kind: "anatomie" | "diagnostic"; mark?: string; answer: string; choices: string[] }

const DIAGNOSES = [...new Set(RADIO_IMAGES.flatMap((i) => (i.diagnosis ? [i.diagnosis] : [])))];
const ANATOMY_NAMES = [...new Set(RADIO_IMAGES.flatMap((i) => quizMarks(i).map(([, v]) => v)))];

// Quatre propositions : la bonne et trois autres, de préférence proches (même image ou même thème).
function fourChoices(answer: string, near: string[], all: string[]): string[] {
  const n = shuffle([...new Set(near)].filter((x) => x !== answer));
  const far = shuffle(all.filter((x) => x !== answer && !n.includes(x)));
  return shuffle([answer, ...[...n, ...far].slice(0, 3)]);
}

export function makeRadioQuestions(kind: QuizKind): Question[] {
  const qs: Question[] = [];
  if (kind !== "anatomie") {
    for (const img of RADIO_IMAGES) {
      if (!img.diagnosis) continue;
      const near = RADIO_IMAGES.filter((i) => i.family === img.family && i.diagnosis).map((i) => i.diagnosis!);
      qs.push({ img, kind: "diagnostic", answer: img.diagnosis, choices: fourChoices(img.diagnosis, near, DIAGNOSES) });
    }
  }
  if (kind !== "diagnostic") {
    for (const img of RADIO_IMAGES) {
      const marks = quizMarks(img);
      if (marks.length < 3) continue;
      const [mark, answer] = marks[Math.floor(Math.random() * marks.length)];
      qs.push({ img, kind: "anatomie", mark, answer, choices: fourChoices(answer, marks.map(([, v]) => v), ANATOMY_NAMES) });
    }
  }
  // Pas deux fois le même diagnostic dans une partie.
  const seen = new Set<string>();
  return shuffle(qs).filter((q) => (q.kind === "anatomie" || !seen.has(q.answer)) && (seen.add(q.answer), true)).slice(0, ROUNDS);
}

// Quiz sur les images du cours, comme le mode « Devine » de l'ECG : choix, Valider, correction, image suivante.
function Quiz({ kind, onRestart }: { kind: QuizKind; onRestart: () => void }) {
  const questions = useMemo(() => makeRadioQuestions(kind), [kind]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  if (i >= questions.length) {
    return (
      <section className="card ecg-quiz-end radio-end">
        <div className="big">{score} / {questions.length}</div>
        <p className="muted">{score === questions.length ? "Sans faute 🔥" : "Rejoue : nouvelles images, nouvel ordre."}</p>
        <button type="button" className="btn primary" onClick={onRestart}>Rejouer (nouvel ordre)</button>
      </section>
    );
  }
  const q = questions[i];
  const ok = picked === q.answer;
  const slice = q.img.schema ? SLICE_BY_ID.get(q.img.schema) : undefined;
  const next = () => { setPicked(null); setSelected(null); setI(i + 1); top.current?.scrollIntoView({ block: "start" }); };
  return (
    <div className="ecg-quiz" ref={top}>
      <div className="ecg-quiz-head"><span className="muted">{i + 1} / {questions.length}</span><span>Score {score}</span></div>
      <article className="ecg-card radio-img-card" key={`${q.img.id}-${i}`} data-quiz={q.kind}>
        <div className="ecg-head">
          <span className="ecg-family">{q.kind === "anatomie" ? "Anatomie" : picked ? q.img.family : "Image à interpréter"}</span>
          <h2 className="ecg-title">{q.kind === "anatomie" ? (picked ? <>Le repère « {q.mark} »</> : "Que désigne le repère « ? » ?") : picked ? q.img.title : "Quel est le diagnostic ?"}</h2>
        </div>
        {q.kind === "anatomie" ? <MarkedImage img={q.img} mark={q.mark!} /> : <CourseImage img={q.img} />}
        <div className="ecg-choices">
          {q.choices.map((c) => (
            <button key={c} type="button" disabled={picked !== null} aria-pressed={selected === c}
              className={`btn ecg-choice${picked === null && selected === c ? " sel" : ""}${picked !== null && c === q.answer ? " ok" : ""}${picked === c && c !== q.answer ? " bad" : ""}`}
              onClick={() => setSelected(c)}>{c}</button>
          ))}
          {picked === null && (
            <button type="button" className="btn primary ecg-validate" disabled={!selected}
              onClick={() => { setPicked(selected); if (selected === q.answer) setScore((n) => n + 1); }}>Valider</button>
          )}
        </div>
        {picked !== null && (
          <div className="ecg-body">
            <p className={ok ? "ecg-verdict ok" : "ecg-verdict bad"}>{ok ? "Bien vu !" : `Raté : c'était ${q.answer}.`}</p>
            {q.kind === "anatomie" && <CourseImage img={q.img} />}
            <p className="radio-caption">{q.img.caption}</p>
            <Legend img={q.img} />
            {slice && <SchemaToggle slice={slice} />}
            <p className="ecg-credit">Image du cours · {q.img.source}</p>
            <ToolReportButton item={q.kind === "anatomie"
              ? { tool: "radio", id: `${q.img.id}#${q.mark}`, label: `${q.img.title} · repère « ${q.mark} » = ${q.answer}`, ue: "Cardiologie" }
              : { tool: "radio", id: q.img.id, label: `${q.img.title} · diagnostic : ${q.answer}`, ue: "Cardiologie" }} />
          </div>
        )}
      </article>
      {picked !== null && (
        <div className="ecg-end">
          <button type="button" className="btn primary radio-next" onClick={next}>{i < questions.length - 1 ? "Image suivante" : "Voir mon score"}</button>
        </div>
      )}
    </div>
  );
}

// Atlas de radiologie (onglet Outils) : les images des cours du SEPI 3 de cardio, avec un schéma explicatif
// pour les cas importants, et un quiz sur les images.
export function RadioAtlasPage() {
  const [mode, setMode] = useState<Mode>("atlas");
  const [kind, setKind] = useState<QuizKind>("tout");
  const [round, setRound] = useState(0);
  return (
    <>
      <p className="crumbs"><Link to="/outils">Outils</Link> › Atlas de radiologie</p>
      <h1 className="page-title">Atlas de radiologie · Cardiologie</h1>
      <div className="ecg-toolbar">
        <Chips value={mode} onChange={(m) => { setMode(m); setRound((r) => r + 1); }} options={MODES} />
        {mode === "quiz" && <Chips value={kind} onChange={(k) => { setKind(k); setRound((r) => r + 1); }} options={KINDS} />}
      </div>
      <p className="muted small">
        {mode === "atlas" ? `${RADIO_IMAGES.length} images des cours du SEPI 3, rangées par thème, avec leur légende. Pour les cas importants, un schéma explicatif. Sur une coupe axiale, la droite du patient est à gauche de l'image.`
          : `Comme un QCM : regarde l'image, choisis ta réponse, valide, puis passe à la suivante. ${ROUNDS} images par partie, nouvel ordre à chaque fois.`}
      </p>
      {mode === "atlas" ? <Atlas /> : <Quiz key={`${kind}-${round}`} kind={kind} onRestart={() => setRound((r) => r + 1)} />}
    </>
  );
}
