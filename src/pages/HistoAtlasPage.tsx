import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ToolReportButton } from "../components/ToolReportButton";
import { Chips } from "../components/ui";
import {
  HISTO_BY_ID, HISTO_FIGURES, HISTO_QUIZ, HISTO_SOURCE, histoQuizUrl, histoUrl,
  type HistoFigure, type HistoOrgan, type HistoQuizItem,
} from "../lib/histoAtlas";
import { shuffle } from "../lib/shuffle";

type Mode = "learn" | "quiz";
const MODES: [Mode, string][] = [["learn", "Apprentissage"], ["quiz", "Quiz"]];
type Organ = "tout" | HistoOrgan;
const ORGANS: [Organ, string][] = [["tout", "Tout le cours"], ["sein", "Sein"], ["prostate", "Prostate"]];
const ROUNDS = 15;

function Zoom({ fig, onClose }: { fig: HistoFigure; onClose: () => void }) {
  return (
    <div className="ecg-zoom radio-zoom" role="dialog" aria-label="Image agrandie" onClick={onClose}>
      <div className="radio-zoom-box" onClick={(e) => e.stopPropagation()}><img src={histoUrl(fig)} alt="" /></div>
      <button type="button" className="btn" onClick={onClose}>Fermer</button>
    </div>
  );
}

// Mode apprentissage : une coupe par écran (les schémas du cours ne sont pas montrés) ; toucher l'image fait défiler jusqu'à la suivante.
// En « devinette », le premier toucher révèle le titre et la légende, le second passe à la suivante.
function Learn({ onQuiz }: { onQuiz: () => void }) {
  const [organ, setOrgan] = useState<Organ>("tout");
  const [guess, setGuess] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<HistoFigure | null>(null);
  const feed = useRef<HTMLDivElement>(null);
  const list = useMemo(
    () => HISTO_FIGURES.filter((f) => f.kind === "coupe" && (organ === "tout" || f.organ === organ)),
    [organ],
  );
  const total = list.length;

  useEffect(() => { feed.current?.scrollTo({ top: 0 }); setIndex(0); setRevealed(new Set()); }, [organ, guess]);

  const goTo = useCallback((i: number) => {
    const el = feed.current;
    if (!el) return;
    const k = Math.max(0, Math.min(i, total));
    el.scrollTo({ top: k * el.clientHeight, behavior: "smooth" });
  }, [total]);

  const tap = (f: HistoFigure, i: number) => {
    if (guess && !revealed.has(f.id)) { setRevealed((s) => new Set(s).add(f.id)); return; }
    goTo(i + 1);
  };

  const onScroll = () => {
    const el = feed.current;
    if (el) setIndex(Math.round(el.scrollTop / Math.max(1, el.clientHeight)));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === " " || e.key === "Enter") {
      e.preventDefault();
      const f = list[index];
      if (f) tap(f, index); else goTo(index + 1);
    } else if (e.key === "ArrowUp") { e.preventDefault(); goTo(index - 1); }
  };

  return (
    <>
      <div className="histo-filters">
        <Chips value={organ} onChange={setOrgan} options={ORGANS} />
        <label className="histo-check"><input type="checkbox" checked={guess} onChange={(e) => setGuess(e.target.checked)} /> Devinette (légende cachée)</label>
      </div>
      <div className="histo-progress" aria-hidden="true"><span style={{ width: `${(100 * Math.min(index + 1, total)) / total}%` }} /></div>
      <div className="histo-feed" ref={feed} onScroll={onScroll} tabIndex={0} onKeyDown={onKey} data-testid="histo-feed"
        aria-label="Figures du cours : touche l'image pour passer à la suivante">
        {list.map((f, i) => {
          const hide = guess && !revealed.has(f.id);
          return (
            <section key={f.id} className="histo-slide" data-fig={f.id} onClick={() => tap(f, i)}>
              <div className="histo-slide-top">
                <span className="histo-count">{i + 1} / {total}</span>
                <span className="ecg-family">{f.organ === "sein" ? "Sein" : "Prostate"} · {f.family}</span>
              </div>
              <div className="histo-img">
                <img src={histoUrl(f)} alt={hide ? "Figure du cours" : f.title} width={f.w} height={f.h} loading={i < 2 ? "eager" : "lazy"} />
                <button type="button" className="histo-zoom-btn" aria-label="Agrandir" onClick={(e) => { e.stopPropagation(); setZoom(f); }}>🔍</button>
              </div>
              {hide ? (
                <p className="histo-hint">🤔 Qu'est-ce que c'est ? Touche pour voir la réponse</p>
              ) : (
                <div className="histo-text">
                  <h2>{f.title}</h2>
                  <p>{f.caption}</p>
                  <ToolReportButton item={{ tool: "histo", id: f.id, label: f.title, ue: "Hémato-Cancéro" }} />
                  <p className="histo-next">{i < total - 1 ? "Touche l'image pour la suivante ↓" : "Touche pour terminer ↓"}</p>
                </div>
              )}
            </section>
          );
        })}
        <section className="histo-slide histo-end">
          <div className="big">🎉</div>
          <h2>Tu as vu les {total} coupes</h2>
          <p className="muted">Teste-toi maintenant : reconnais les coupes sans leur légende.</p>
          <div className="histo-end-btns">
            <button type="button" className="btn primary" onClick={onQuiz}>Passer au quiz</button>
            <button type="button" className="btn" onClick={() => { setRevealed(new Set()); goTo(0); }}>Recommencer</button>
          </div>
        </section>
      </div>
      <p className="ecg-credit">Figures du cours · {HISTO_SOURCE}</p>
      {zoom && <Zoom fig={zoom} onClose={() => setZoom(null)} />}
    </>
  );
}

interface Question { item: HistoQuizItem; fig: HistoFigure; choices: string[] }

// Quatre propositions : la bonne et trois autres du même organe (sinon de l'autre).
export function makeHistoQuestions(organ: Organ, rounds = ROUNDS): Question[] {
  const items = HISTO_QUIZ.filter((q) => organ === "tout" || HISTO_BY_ID.get(q.fig)!.organ === organ);
  const answersOf = (o: HistoOrgan) => [...new Set(HISTO_QUIZ.filter((q) => HISTO_BY_ID.get(q.fig)!.organ === o).map((q) => q.answer))];
  return shuffle(items).slice(0, rounds).map((item) => {
    const fig = HISTO_BY_ID.get(item.fig)!;
    const near = shuffle(answersOf(fig.organ).filter((a) => a !== item.answer));
    const far = shuffle(answersOf(fig.organ === "sein" ? "prostate" : "sein"));
    return { item, fig, choices: shuffle([item.answer, ...[...near, ...far].slice(0, 3)]) };
  });
}

function Quiz({ onLearn }: { onLearn: () => void }) {
  const [organ, setOrgan] = useState<Organ>("tout");
  const [round, setRound] = useState(0);
  const questions = useMemo(() => makeHistoQuestions(organ), [organ, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [missed, setMissed] = useState<Question[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const restart = (o = organ) => { setOrgan(o); setRound((r) => r + 1); setI(0); setScore(0); setSelected(null); setPicked(null); setMissed([]); };

  const head = <div className="histo-filters"><Chips value={organ} onChange={(o) => restart(o)} options={ORGANS} /></div>;
  if (i >= questions.length) {
    return (
      <>
        {head}
        <section className="card ecg-quiz-end radio-end" data-testid="histo-score">
          <div className="big">{score} / {questions.length}</div>
          <p className="muted">{score === questions.length ? "Sans faute 🔥" : "Rejoue : nouvelles coupes, nouvel ordre."}</p>
          {missed.length > 0 && (
            <div className="histo-missed">
              <p><b>À revoir</b></p>
              <ul>{missed.map((q) => <li key={q.item.id}>{q.item.answer}</li>)}</ul>
            </div>
          )}
          <div className="histo-end-btns">
            <button type="button" className="btn primary" onClick={() => restart()}>Rejouer (nouvel ordre)</button>
            <button type="button" className="btn" onClick={onLearn}>Revoir le cours</button>
          </div>
        </section>
      </>
    );
  }
  const q = questions[i];
  const ok = picked === q.item.answer;
  const next = () => { setPicked(null); setSelected(null); setI(i + 1); top.current?.scrollIntoView({ block: "start" }); };
  return (
    <>
      {head}
      <div className="ecg-quiz" ref={top}>
        <div className="ecg-quiz-head"><span className="muted">{i + 1} / {questions.length}</span><span>Score {score}</span></div>
        <article className="ecg-card radio-img-card" key={`${q.item.id}-${round}-${i}`} data-quiz={q.item.id}>
          <div className="ecg-head">
            <span className="ecg-family">{q.fig.organ === "sein" ? "Sein" : "Prostate"}</span>
            <h2 className="ecg-title">{picked ? q.fig.title : "Qu'est-ce que cette coupe ?"}</h2>
          </div>
          <div className="histo-quiz-img"><img src={histoQuizUrl(q.item)} alt="Coupe histologique à reconnaître" width={q.item.w} height={q.item.h} /></div>
          <div className="ecg-choices">
            {q.choices.map((c) => (
              <button key={c} type="button" disabled={picked !== null} aria-pressed={selected === c}
                className={`btn ecg-choice${picked === null && selected === c ? " sel" : ""}${picked !== null && c === q.item.answer ? " ok" : ""}${picked === c && c !== q.item.answer ? " bad" : ""}`}
                onClick={() => setSelected(c)}>{c}</button>
            ))}
            {picked === null && (
              <button type="button" className="btn primary ecg-validate" disabled={!selected}
                onClick={() => {
                  setPicked(selected);
                  if (selected === q.item.answer) setScore((n) => n + 1); else setMissed((m) => [...m, q]);
                }}>Valider</button>
            )}
          </div>
          {picked !== null && (
            <div className="ecg-body">
              <p className={ok ? "ecg-verdict ok" : "ecg-verdict bad"}>{ok ? "Bien vu !" : `Raté : c'était « ${q.item.answer} ».`}</p>
              <div className="histo-quiz-img"><img src={histoUrl(q.fig)} alt={q.fig.title} width={q.fig.w} height={q.fig.h} loading="lazy" /></div>
              <p className="radio-caption">{q.fig.caption}</p>
              <p className="ecg-credit">Figure du cours · {HISTO_SOURCE}</p>
              <ToolReportButton item={{ tool: "histo", id: q.item.id, label: `${q.fig.title} · réponse : ${q.item.answer}`, ue: "Hémato-Cancéro" }} />
            </div>
          )}
        </article>
        {picked !== null && (
          <div className="ecg-end">
            <button type="button" className="btn primary radio-next" onClick={next}>{i < questions.length - 1 ? "Coupe suivante" : "Voir mon score"}</button>
          </div>
        )}
      </div>
    </>
  );
}

// Outils → Histologie : les figures du cours d'histologie du SEPI 2 d'hémato (sein et prostate),
// en mode apprentissage (défilement, une figure par écran) et en quiz.
const HISTO_COUPES = HISTO_FIGURES.filter((f) => f.kind === "coupe").length;

export function HistoAtlasPage() {
  const [mode, setMode] = useState<Mode>("learn");
  return (
    <>
      <p className="crumbs"><Link to="/outils">Outils</Link> › Histologie</p>
      <h1 className="page-title">Histologie du sein et de la prostate</h1>
      <div className="ecg-toolbar"><Chips value={mode} onChange={setMode} options={MODES} /></div>
      <p className="muted small">
        {mode === "learn"
          ? `Les ${HISTO_COUPES} coupes histologiques du cours du SEPI 2 d'hémato, dans l'ordre du cours. Touche l'image pour passer à la suivante.`
          : `Comme un QCM : reconnais la coupe (légendes effacées), valide, puis vois la figure du cours. ${ROUNDS} coupes par partie, nouvel ordre à chaque fois.`}
      </p>
      {mode === "learn" ? <Learn onQuiz={() => setMode("quiz")} /> : <Quiz onLearn={() => setMode("learn")} />}
    </>
  );
}
