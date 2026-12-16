import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ToolReportButton } from "../components/ToolReportButton";
import { Chips } from "../components/ui";
import {
  hitTarget, IMAGERIE_CASES, IMAGERIE_STRUCTURES, IMAGERIE_UE, imagerieAnswerUrl, imagerieQuizUrl, STRUCTURE_QUESTIONS,
  type ImagerieCase, type ImagerieStructure, type ImagerieUe, type StructureQuestion,
} from "../lib/imagerieAtlas";
import { shuffle } from "../lib/shuffle";

type Mode = "quiz" | "structure" | "atlas";
const MODES: [Mode, string][] = [["quiz", "Pointe l'anomalie"], ["structure", "Quelle structure ?"], ["atlas", "Atlas"]];
type Ue = "tout" | ImagerieUe;
const UES: [Ue, string][] = [["tout", "Dig + loco"], ["dig", "Digestif"], ["loco", "Locomoteur"]];
const ROUNDS = 15;

const casesFor = (ue: Ue) => IMAGERIE_CASES.filter((c) => ue === "tout" || c.ue === ue);
const label = (c: ImagerieCase) => `${IMAGERIE_UE[c.ue]} · ${c.mod}`;
// UE de l'image (nom du tag UE), pour les droits des rédacteurs qui traitent un signalement.
const ueName = (u: ImagerieUe) => IMAGERIE_UE[u];

// Zones de la bonne réponse, dessinées par-dessus l'image (mêmes proportions que l'image).
function Zones({ c, point }: { c: ImagerieCase; point: [number, number] | null }) {
  return (
    <svg className="imag-overlay" viewBox={`0 0 ${c.w} ${c.h}`} preserveAspectRatio="none" aria-hidden="true">
      {c.targets.map(([cx, cy, rx, ry], k) => (
        <ellipse key={k} cx={cx * c.w} cy={cy * c.h} rx={rx * c.w} ry={ry * c.h} className="imag-zone" />
      ))}
      {point && <circle cx={point[0] * c.w} cy={point[1] * c.h} r={Math.max(6, c.w / 90)} className="imag-dot" />}
    </svg>
  );
}

// Repères numérotés d'une image de structures ; only = n'afficher que ce repère (question en cours).
function Marks({ s, only }: { s: ImagerieStructure; only?: number }) {
  const r = Math.max(9, s.w / 45);
  return (
    <svg className="imag-overlay" viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio="none" aria-hidden="true">
      {s.marks.map(([x, y], k) => (only === undefined || only === k) && (
        <g key={k} className="imag-mark">
          <circle cx={x * s.w} cy={y * s.h} r={r} />
          <text x={x * s.w} y={y * s.h} dy="0.35em" fontSize={r * 1.3}>{only === undefined ? k + 1 : "?"}</text>
        </g>
      ))}
    </svg>
  );
}

function Legend({ s, hl }: { s: ImagerieStructure; hl?: number }) {
  return (
    <ol className="imag-legend">
      {s.marks.map(([, , a], k) => <li key={k} className={hl === k ? "hl" : undefined}>{a}</li>)}
    </ol>
  );
}

function StructureQuiz({ onAtlas }: { onAtlas: () => void }) {
  const [round, setRound] = useState(0);
  const questions = useMemo(() => shuffle(STRUCTURE_QUESTIONS).slice(0, ROUNDS), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [missed, setMissed] = useState<StructureQuestion[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const choices = useMemo(() => (questions[i] ? shuffle(questions[i].s.choices) : []), [questions, i]);
  const restart = () => { setRound((r) => r + 1); setI(0); setScore(0); setAnswer(null); setMissed([]); };

  if (i >= questions.length) {
    return (
      <section className="card ecg-quiz-end radio-end" data-testid="imag-st-score">
        <div className="big">{score} / {questions.length}</div>
        <p className="muted">{score === questions.length ? "Sans faute 🔥" : "Rejoue : nouveaux repères, nouvel ordre."}</p>
        {missed.length > 0 && (
          <div className="histo-missed">
            <p><b>À revoir</b></p>
            <ul>{missed.map((q) => <li key={`${q.s.id}-${q.k}`}>{q.s.marks[q.k][2]} <span className="muted small">({q.s.title})</span></li>)}</ul>
          </div>
        )}
        <div className="histo-end-btns">
          <button type="button" className="btn primary" onClick={restart}>Rejouer (nouvel ordre)</button>
          <button type="button" className="btn" onClick={onAtlas}>Revoir l'atlas</button>
        </div>
      </section>
    );
  }

  const { s, k } = questions[i];
  const good = s.marks[k][2];
  const choose = (a: string) => {
    if (answer !== null) return;
    setAnswer(a);
    if (a === good) setScore((n) => n + 1); else setMissed((m) => [...m, questions[i]]);
  };
  const next = () => { setAnswer(null); setI(i + 1); top.current?.scrollIntoView({ block: "start" }); };

  return (
    <div className="ecg-quiz" ref={top}>
      <div className="ecg-quiz-head"><span className="muted">{i + 1} / {questions.length}</span><span>Score {score}</span></div>
      <article className="ecg-card radio-img-card" key={`${s.id}-${k}-${round}-${i}`} data-imag-st={`${s.id}:${k}`}>
        <div className="ecg-head">
          <span className="ecg-family">{IMAGERIE_UE[s.ue]} · {s.mod}</span>
          <h2 className="ecg-title">{answer === null ? "Quelle structure observe-t-on au repère ?" : s.title}</h2>
        </div>
        <div className="imag-wrap">
          <div className="imag-frame">
            <img src={imagerieQuizUrl(s)} alt="Image à analyser" width={s.w} height={s.h} draggable={false} />
            <Marks s={s} only={answer === null ? k : undefined} />
          </div>
        </div>
        <div className="ecg-choices">
          {choices.map((a) => {
            const cls = answer === null ? "" : a === good ? " ok" : a === answer ? " bad" : "";
            return <button key={a} type="button" className={`btn ecg-choice${cls}`} disabled={answer !== null} onClick={() => choose(a)}>{a}</button>;
          })}
        </div>
        {answer !== null && (
          <div className="ecg-body">
            <p className={answer === good ? "ecg-verdict ok" : "ecg-verdict bad"}>{answer === good ? "Bien vu !" : `Raté : c'est ${good.charAt(0).toLowerCase() + good.slice(1)}.`}</p>
            <Legend s={s} hl={k} />
            <p className="radio-caption">{s.caption}</p>
            <p className="ecg-credit">{s.source}</p>
            <ToolReportButton item={{ tool: "imagerie", id: `${s.id}#${k}`, label: `${s.title} · repère : ${good}`, ue: ueName(s.ue) }} />
          </div>
        )}
      </article>
      {answer !== null && (
        <div className="ecg-end">
          <button type="button" className="btn primary radio-next" onClick={next}>{i < questions.length - 1 ? "Repère suivant" : "Voir mon score"}</button>
        </div>
      )}
    </div>
  );
}

function Quiz({ onAtlas }: { onAtlas: () => void }) {
  const [ue, setUe] = useState<Ue>("tout");
  const [round, setRound] = useState(0);
  const questions = useMemo(() => shuffle(casesFor(ue)).slice(0, ROUNDS), [ue, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [point, setPoint] = useState<[number, number] | null>(null);
  const [done, setDone] = useState<boolean | null>(null);
  const [missed, setMissed] = useState<ImagerieCase[]>([]);
  const top = useRef<HTMLDivElement>(null);
  const restart = (u = ue) => { setUe(u); setRound((r) => r + 1); setI(0); setScore(0); setPoint(null); setDone(null); setMissed([]); };
  const head = <div className="histo-filters"><Chips value={ue} onChange={(u) => restart(u)} options={UES} /></div>;

  if (i >= questions.length) {
    return (
      <>
        {head}
        <section className="card ecg-quiz-end radio-end" data-testid="imag-score">
          <div className="big">{score} / {questions.length}</div>
          <p className="muted">{score === questions.length ? "Sans faute 🔥" : "Rejoue : nouvelles coupes, nouvel ordre."}</p>
          {missed.length > 0 && (
            <div className="histo-missed">
              <p><b>À revoir</b></p>
              <ul>{missed.map((c) => <li key={c.id}>{c.title} <span className="muted small">({c.mod})</span></li>)}</ul>
            </div>
          )}
          <div className="histo-end-btns">
            <button type="button" className="btn primary" onClick={() => restart()}>Rejouer (nouvel ordre)</button>
            <button type="button" className="btn" onClick={onAtlas}>Revoir l'atlas</button>
          </div>
        </section>
      </>
    );
  }

  const c = questions[i];
  const pick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (done !== null) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) setPoint([x, y]);
  };
  const validate = () => {
    if (!point) return;
    const ok = hitTarget(c, point[0], point[1]);
    setDone(ok);
    if (ok) setScore((n) => n + 1); else setMissed((m) => [...m, c]);
  };
  const next = () => { setPoint(null); setDone(null); setI(i + 1); top.current?.scrollIntoView({ block: "start" }); };

  return (
    <>
      {head}
      <div className="ecg-quiz" ref={top}>
        <div className="ecg-quiz-head"><span className="muted">{i + 1} / {questions.length}</span><span>Score {score}</span></div>
        <article className="ecg-card radio-img-card" key={`${c.id}-${round}-${i}`} data-imag={c.id}>
          <div className="ecg-head">
            <span className="ecg-family">{label(c)}</span>
            <h2 className="ecg-title">{done === null ? c.prompt : c.title}</h2>
          </div>
          <div className="imag-wrap">
            <div className={`imag-frame${done === null ? " pickable" : ""}`} onClick={pick} data-testid="imag-frame">
              <img src={imagerieQuizUrl(c)} alt="Coupe à analyser" width={c.w} height={c.h} draggable={false} />
              {done === null
                ? point && <svg className="imag-overlay" viewBox={`0 0 ${c.w} ${c.h}`} preserveAspectRatio="none" aria-hidden="true"><circle cx={point[0] * c.w} cy={point[1] * c.h} r={Math.max(6, c.w / 90)} className="imag-dot" /></svg>
                : <Zones c={c} point={point} />}
            </div>
          </div>
          {done === null ? (
            <div className="ecg-choices">
              <p className="muted small imag-help">{point ? "Tu peux déplacer ton point, puis valide." : "Touche l'image à l'endroit de l'anomalie."}</p>
              <button type="button" className="btn primary ecg-validate" disabled={!point} onClick={validate}>Valider</button>
            </div>
          ) : (
            <div className="ecg-body">
              <p className={done ? "ecg-verdict ok" : "ecg-verdict bad"}>{done ? "Bien vu !" : "Raté : l'anomalie est dans la zone entourée en vert."}</p>
              <div className="histo-quiz-img"><img src={imagerieAnswerUrl(c)} alt={`${c.title} (flèches du cours)`} width={c.w} height={c.h} loading="lazy" /></div>
              <p className="radio-caption">{c.caption}</p>
              <p className="ecg-credit">Image du cours (flèches du prof) · {c.source}</p>
              <ToolReportButton item={{ tool: "imagerie", id: c.id, label: `${c.mod} · ${c.title}`, ue: ueName(c.ue) }} />
            </div>
          )}
        </article>
        {done !== null && (
          <div className="ecg-end">
            <button type="button" className="btn primary radio-next" onClick={next}>{i < questions.length - 1 ? "Coupe suivante" : "Voir mon score"}</button>
          </div>
        )}
      </div>
    </>
  );
}

function Atlas() {
  const [ue, setUe] = useState<Ue>("tout");
  const [arrows, setArrows] = useState(true);
  const groups = useMemo(() => {
    const m = new Map<string, ImagerieCase[]>();
    for (const c of casesFor(ue)) {
      const k = `${IMAGERIE_UE[c.ue]} · ${c.theme}`;
      m.set(k, [...(m.get(k) ?? []), c]);
    }
    return [...m];
  }, [ue]);
  return (
    <>
      <div className="histo-filters">
        <Chips value={ue} onChange={setUe} options={UES} />
        <label className="histo-check"><input type="checkbox" checked={arrows} onChange={(e) => setArrows(e.target.checked)} /> Flèches du prof</label>
      </div>
      {ue !== "dig" && (
        <section>
          <h2 className="imag-group">Appareil locomoteur · Structures normales (SEPI)</h2>
          <div className="imag-grid">
            {IMAGERIE_STRUCTURES.map((s) => (
              <article key={s.id} className="card imag-card" data-atlas={s.id}>
                <div className="imag-frame">
                  <img src={imagerieQuizUrl(s)} alt={s.title} width={s.w} height={s.h} loading="lazy" />
                  <Marks s={s} />
                </div>
                <span className="ecg-family">{s.mod}</span>
                <h3>{s.title}</h3>
                <Legend s={s} />
                <p className="small">{s.caption}</p>
                <p className="ecg-credit">{s.source}</p>
                <ToolReportButton item={{ tool: "imagerie", id: s.id, label: `${s.mod} · ${s.title}`, ue: ueName(s.ue) }} />
              </article>
            ))}
          </div>
        </section>
      )}
      {groups.map(([g, list]) => (
        <section key={g}>
          <h2 className="imag-group">{g}</h2>
          <div className="imag-grid">
            {list.map((c) => (
              <article key={c.id} className="card imag-card" data-atlas={c.id}>
                <img src={arrows ? imagerieAnswerUrl(c) : imagerieQuizUrl(c)} alt={c.title} width={c.w} height={c.h} loading="lazy" />
                <span className="ecg-family">{c.mod}</span>
                <h3>{c.title}</h3>
                <p className="small">{c.caption}</p>
                <p className="ecg-credit">{c.source}</p>
                <ToolReportButton item={{ tool: "imagerie", id: c.id, label: `${c.mod} · ${c.title}`, ue: ueName(c.ue) }} />
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

// Outils → Imagerie : coupes de TDM, d'IRM, d'échographie et radios de dig et de loco (P2) : quiz « pointe l'anomalie »,
// quiz « quelle structure ? » (images normales des SEPI de loco) et atlas.
export function ImagerieAtlasPage() {
  const [mode, setMode] = useState<Mode>("quiz");
  return (
    <>
      <p className="crumbs"><Link to="/outils">Outils</Link> › Imagerie</p>
      <h1 className="page-title">Pointe l'anomalie</h1>
      <div className="ecg-toolbar"><Chips value={mode} onChange={setMode} options={MODES} /></div>
      <p className="muted small">
        {mode === "quiz"
          ? `Radio, scanner, IRM, échographie : touche l'anomalie sur l'image (flèches effacées), valide, puis vois la zone, l'image du cours avec les flèches du prof et l'explication. ${ROUNDS} images par partie, nouvel ordre à chaque fois.`
          : mode === "structure"
            ? `Images normales des SEPI de loco : un repère est placé sur l'image, choisis la structure. Ensuite, toutes les structures de l'image et la description de ce qu'on voit. ${ROUNDS} repères par partie.`
            : `Les ${IMAGERIE_CASES.length} images d'anomalies et les ${IMAGERIE_STRUCTURES.length} images de structures normales, avec la description du cours.`}
      </p>
      {mode === "quiz" ? <Quiz onAtlas={() => setMode("atlas")} />
        : mode === "structure" ? <StructureQuiz onAtlas={() => setMode("atlas")} /> : <Atlas />}
    </>
  );
}
