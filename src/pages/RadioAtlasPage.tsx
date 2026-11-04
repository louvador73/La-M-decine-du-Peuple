import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CtSlice } from "../components/CtSlice";
import { Chips } from "../components/ui";
import { diagnosisChoices, RADIO_LEVELS, RADIO_SLICES, structureChoices, type RadioSlice } from "../lib/radio";
import { RADIO_IMAGE_FAMILIES, RADIO_IMAGES, radioImageUrl, type RadioImage } from "../lib/radioImages";
import { shuffle } from "../lib/shuffle";

type Mode = "atlas" | "cours" | "anatomie" | "diagnostic";
const MODES: [Mode, string][] = [["atlas", "Schémas"], ["cours", "Images du cours"], ["anatomie", "Quiz anatomie"], ["diagnostic", "Quiz diagnostic"]];
const IMAGE_BY_ID = new Map(RADIO_IMAGES.map((im) => [im.id, im]));

// Image du cours en plein écran, avec sa légende.
function ImageZoom({ img, onClose }: { img: RadioImage; onClose: () => void }) {
  return (
    <div className="ecg-zoom radio-zoom" role="dialog" aria-label={img.title} onClick={onClose}>
      <div className="radio-zoom-box" onClick={(e) => e.stopPropagation()}>
        <img src={radioImageUrl(img)} alt={img.title} />
        <p className="radio-zoom-cap"><b>{img.title}</b> — {img.caption}</p>
      </div>
      <button type="button" className="btn" onClick={onClose}>Fermer</button>
    </div>
  );
}

// Une image du cours : titre, image (touche pour agrandir), légende des repères et source.
function CourseImageCard({ img }: { img: RadioImage }) {
  const [zoom, setZoom] = useState(false);
  return (
    <article className="ecg-card radio-img-card" id={`img-${img.id}`} data-image={img.id}>
      <div className="ecg-head">
        <span className="ecg-family">{img.family}</span>
        <h2 className="ecg-title">{img.title}</h2>
      </div>
      <button type="button" className="radio-img" onClick={() => setZoom(true)} aria-label="Agrandir l'image">
        <img src={radioImageUrl(img)} alt={img.title} loading="lazy" width={img.w} height={img.h} />
        <span className="ecg-zoom-hint">🔍 Agrandir</span>
      </button>
      <p className="radio-caption">{img.caption}</p>
      {img.legend && (
        <dl className="radio-img-legend">
          {img.legend.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      )}
      <p className="ecg-credit">Image du cours · {img.source}</p>
      {zoom && <ImageZoom img={img} onClose={() => setZoom(false)} />}
    </article>
  );
}

// Images du cours, rangées par thème.
function CourseImages() {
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

// Sous un schéma : les vraies images du cours qui montrent la même chose.
function RelatedImages({ ids }: { ids: string[] }) {
  const [zoom, setZoom] = useState<RadioImage | null>(null);
  const imgs = ids.map((id) => IMAGE_BY_ID.get(id)).filter((x): x is RadioImage => !!x);
  if (!imgs.length) return null;
  return (
    <div className="radio-related">
      <p className="small"><b>📷 Sur les images du cours</b></p>
      <div className="radio-thumbs">
        {imgs.map((im) => (
          <button key={im.id} type="button" className="radio-thumb" onClick={() => setZoom(im)}>
            <img src={radioImageUrl(im)} alt={im.title} loading="lazy" />
            <span>{im.title}</span>
          </button>
        ))}
      </div>
      {zoom && <ImageZoom img={zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}
const ANATOMY_ROUNDS = 15;

// Une coupe de l'atlas : dessin numéroté et légende ; « Cacher les noms » pour s'interroger.
function SliceCard({ slice }: { slice: RadioSlice }) {
  const [sel, setSel] = useState<string | null>(null);
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const pick = (name: string) => {
    setSel(name);
    if (hide) setShown((s) => new Set(s).add(name));
  };
  const current = slice.structures.find((s) => s.name === sel);
  return (
    <article className="ecg-card radio-card" data-slice={slice.id}>
      <div className="ecg-head">
        <span className="ecg-family">{slice.group} · {slice.level}</span>
        <h2 className="ecg-title">{slice.title}</h2>
        <p className="muted small radio-exam">{slice.exam}</p>
      </div>
      <div className="radio-view"><CtSlice slice={slice} highlight={sel} onPick={pick} /></div>
      <p className="ecg-credit">Coupe schématique dessinée par La Médecine du Peuple · {slice.source}</p>
      <label className="radio-hide"><input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setShown(new Set()); setSel(null); }} /> Cacher les noms (touche un numéro pour le révéler)</label>
      {current && (!hide || shown.has(current.name)) && (
        <p className="radio-current"><b>{slice.structures.indexOf(current) + 1}. {current.name}</b>{current.note ? ` — ${current.note}` : ""}</p>
      )}
      <ol className="radio-legend">
        {slice.structures.map((s) => (
          <li key={s.name}>
            <button type="button" className={sel === s.name ? "on" : ""} onClick={() => pick(s.name)}>
              {hide && !shown.has(s.name) ? "?" : s.name}
            </button>
          </li>
        ))}
      </ol>
      <ul className="ecg-signs">{slice.signs.map((s) => <li key={s}>{s}</li>)}</ul>
      {slice.tip && <p className="ecg-tip">💡 {slice.tip}</p>}
      {slice.images && <RelatedImages ids={slice.images} />}
    </article>
  );
}

function Atlas() {
  const [i, setI] = useState(0);
  const slice = RADIO_SLICES[i];
  return (
    <>
      <div className="ecg-picker">
        <label className="field">
          <span>Choisir une coupe</span>
          <select className="input" value={slice.id} onChange={(e) => setI(RADIO_SLICES.findIndex((s) => s.id === e.target.value))}>
            {(["Anatomie", "Sémiologie"] as const).map((g) => (
              <optgroup key={g} label={g}>
                {RADIO_SLICES.filter((s) => s.group === g).map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="ecg-nav">
          <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Précédente">‹</button>
          <span className="muted small">{i + 1} / {RADIO_SLICES.length}</span>
          <button type="button" className="btn" disabled={i === RADIO_SLICES.length - 1} onClick={() => setI(i + 1)} aria-label="Suivante">›</button>
        </div>
      </div>
      <SliceCard key={slice.id} slice={slice} />
    </>
  );
}

interface Question { slice: RadioSlice; answer: string; choices: string[]; kind: "anatomie" | "diagnostic" }

function makeQuestions(kind: "anatomie" | "diagnostic"): Question[] {
  if (kind === "diagnostic") {
    return shuffle(RADIO_SLICES.filter((s) => s.group === "Sémiologie"))
      .map((slice) => ({ slice, answer: slice.title, choices: diagnosisChoices(slice, RADIO_SLICES, shuffle), kind }));
  }
  const pairs = shuffle(RADIO_SLICES.filter((s) => s.group === "Anatomie").flatMap((slice) => slice.structures.map((st) => ({ slice, name: st.name }))));
  // Pas deux fois le même nom dans une partie.
  const seen = new Set<string>();
  const picked = pairs.filter((p) => (seen.has(p.name) ? false : (seen.add(p.name), true))).slice(0, ANATOMY_ROUNDS);
  return picked.map(({ slice, name }) => ({ slice, answer: name, choices: structureChoices(slice, name, RADIO_SLICES, shuffle), kind }));
}

function Quiz({ kind, onRestart }: { kind: "anatomie" | "diagnostic"; onRestart: () => void }) {
  const questions = useMemo(() => makeQuestions(kind), [kind]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  if (i >= questions.length) {
    return (
      <section className="card ecg-quiz-end radio-end">
        <div className="big">{score} / {questions.length}</div>
        <p className="muted">{score === questions.length ? "Sans faute 🔥" : "Rejoue : nouvelles coupes, nouvel ordre."}</p>
        <button type="button" className="btn primary" onClick={onRestart}>Rejouer (nouvel ordre)</button>
      </section>
    );
  }
  const q = questions[i];
  const st = q.slice.structures.find((s) => s.name === q.answer);
  const ok = picked === q.answer;
  return (
    <div className="ecg-quiz" ref={top}>
      <div className="ecg-quiz-head"><span className="muted">{i + 1} / {questions.length}</span><span>Score {score}</span></div>
      <article className="ecg-card radio-card">
        <div className="ecg-head">
          <span className="ecg-family">{q.kind === "anatomie" ? q.slice.level : picked ? q.slice.level : "Coupe à interpréter"}</span>
          <h2 className="ecg-title">{q.kind === "anatomie" ? "Quelle est la structure surlignée ?" : picked ? q.slice.title : "Quel est le diagnostic ?"}</h2>
          <p className="muted small radio-exam">{q.slice.exam}</p>
        </div>
        <div className="radio-view">
          <CtSlice slice={q.slice} numbers={q.kind === "diagnostic" && picked !== null} highlight={q.kind === "anatomie" ? q.answer : null} arrow={q.kind === "anatomie"} />
        </div>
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
            {q.kind === "anatomie" ? (st?.note && <p className="radio-note">{st.note}</p>) : (
              <>
                <ul className="ecg-signs">{q.slice.signs.map((s) => <li key={s}>{s}</li>)}</ul>
                {q.slice.tip && <p className="ecg-tip">💡 {q.slice.tip}</p>}
              </>
            )}
          </div>
        )}
      </article>
      {picked !== null && (
        <div className="ecg-end">
          <button type="button" className="btn primary radio-next" onClick={() => { setPicked(null); setSelected(null); setI(i + 1); top.current?.scrollIntoView({ block: "start" }); }}>
            {i < questions.length - 1 ? "Coupe suivante" : "Voir mon score"}
          </button>
        </div>
      )}
    </div>
  );
}

// Atlas de radiologie (onglet Outils) : les coupes du SEPI 3 de cardio, en atlas ou en quiz.
export function RadioAtlasPage() {
  const [mode, setMode] = useState<Mode>("atlas");
  const [round, setRound] = useState(0);
  const levels = RADIO_LEVELS.filter((l) => RADIO_SLICES.some((s) => s.level === l)).length;
  return (
    <>
      <p className="crumbs"><Link to="/outils">Outils</Link> › Atlas de radiologie</p>
      <h1 className="page-title">Atlas de radiologie · Cardiologie</h1>
      <div className="ecg-toolbar"><Chips value={mode} onChange={(m) => { setMode(m); setRound((r) => r + 1); }} options={MODES} /></div>
      <p className="muted small">
        {mode === "cours" ? `${RADIO_IMAGES.length} images tirées des cours du SEPI 3, avec leur légende. Touche une image pour l'agrandir.`
          : mode === "atlas" ? `${RADIO_SLICES.length} schémas sur ${levels} régions, du haut vers le bas, puis la sémiologie du SEPI 3. Touche une structure ou un numéro pour la nommer. Sur une coupe axiale, la droite du patient est à gauche de l'image (on regarde par les pieds).`
          : mode === "anatomie" ? `${ANATOMY_ROUNDS} structures surlignées en jaune à nommer, tirées au hasard.`
          : "Une coupe pathologique à la fois : choisis le diagnostic, valide, puis passe à la suivante."}
      </p>
      {mode === "atlas" ? <Atlas /> : mode === "cours" ? <CourseImages /> : <Quiz key={`${mode}-${round}`} kind={mode} onRestart={() => setRound((r) => r + 1)} />}
    </>
  );
}
