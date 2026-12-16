import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { listEcgCards } from "../api/ecg";
import { EcgStrip } from "../components/EcgStrip";
import { ToolReportButton } from "../components/ToolReportButton";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { DRAWN_CARDS, ECG_FAMILIES, type EcgCard } from "../lib/ecgAtlas";
import { shuffle } from "../lib/shuffle";
import { useAsync } from "../lib/useAsync";

type Mode = "atlas" | "devine";
const MODES: [Mode, string][] = [["atlas", "Atlas"], ["devine", "Devine"]];

// Quatre propositions : la bonne et trois autres anomalies, de préférence de la même famille.
function choicesFor(card: EcgCard, all: EcgCard[]): string[] {
  const titles = [...new Set(all.map((c) => c.title))].filter((t) => t !== card.title);
  const same = shuffle(titles.filter((t) => all.find((c) => c.title === t)?.family === card.family));
  const other = shuffle(titles.filter((t) => !same.includes(t)));
  return shuffle([card.title, ...[...same, ...other].slice(0, 3)]);
}

// Le tracé ; un appui l'agrandit en plein écran (sur téléphone, on le fait glisser de côté).
function Trace({ card, showMarks }: { card: EcgCard; showMarks: boolean }) {
  const [zoom, setZoom] = useState(false);
  const visual = card.trace ? <EcgStrip trace={card.trace} showMarks={showMarks} />
    : <img src={card.image_url!} alt={showMarks ? card.title : "Tracé ECG à identifier"} loading="lazy" />;
  return (
    <>
      <button type="button" className="ecg-trace" onClick={() => setZoom(true)} aria-label="Agrandir le tracé">
        {visual}
        <span className="ecg-zoom-hint">🔍 Agrandir</span>
      </button>
      {zoom && (
        <div className="ecg-zoom" role="dialog" aria-label="Tracé agrandi" onClick={() => setZoom(false)}>
          <div className="ecg-zoom-scroll" onClick={(e) => e.stopPropagation()}>{visual}</div>
          <button type="button" className="btn" onClick={() => setZoom(false)}>Fermer</button>
        </div>
      )}
    </>
  );
}

function AtlasCard({ card, mode, all, onValidate }: { card: EcgCard; mode: Mode; all: EcgCard[]; onValidate?: (ok: boolean) => void }) {
  // Mode « Devine », comme un QCM : on sélectionne un diagnostic, puis on valide pour voir la correction.
  const [selected, setSelected] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const choices = useMemo(() => choicesFor(card, all), [card, all]);
  const revealed = mode === "atlas" || picked !== null;
  return (
    <article className="ecg-card" id={`ecg-${card.id}`}>
      <div className="ecg-head">
        {/* En mode « Devine », la famille donnerait un indice : on ne l'affiche qu'après la validation. */}
        <span className="ecg-family">{revealed ? card.family : "Tracé à identifier"}</span>
        <h2 className="ecg-title">{revealed ? card.title : "Quel est ce tracé ?"}</h2>
      </div>
      <Trace card={card} showMarks={revealed} />
      <p className="ecg-credit">{card.trace ? "Tracé schématique dessiné par La Médecine du Peuple" : `Source : ${card.credit}`}</p>
      {mode === "devine" && (
        <div className="ecg-choices">
          {choices.map((c) => (
            <button key={c} type="button" disabled={picked !== null} aria-pressed={selected === c}
              className={`btn ecg-choice${picked === null && selected === c ? " sel" : ""}${picked !== null && c === card.title ? " ok" : ""}${picked === c && c !== card.title ? " bad" : ""}`}
              onClick={() => setSelected(c)}>{c}</button>
          ))}
          {picked === null && (
            <button type="button" className="btn primary ecg-validate" disabled={!selected}
              onClick={() => { setPicked(selected); onValidate?.(selected === card.title); }}>Valider</button>
          )}
        </div>
      )}
      {revealed && (
        <div className="ecg-body">
          {mode === "devine" && <p className={picked === card.title ? "ecg-verdict ok" : "ecg-verdict bad"}>
            {picked === card.title ? "Bien vu !" : `Raté : c'était ${card.title}.`}</p>}
          <ul className="ecg-signs">{card.signs.map((s) => <li key={s}>{s}</li>)}</ul>
          {card.tip && <p className="ecg-tip">💡 {card.tip}</p>}
          <ToolReportButton item={{ tool: "ecg", id: card.id, label: `${card.family} · ${card.title}`, ue: "Cardiologie" }} />
        </div>
      )}
    </article>
  );
}

// Atlas : une pathologie par diapo, à faire défiler de côté, ou à choisir dans le menu.
function Carousel({ cards, all }: { cards: EcgCard[]; all: EcgCard[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // Flèches : défilement animé vers la voisine ; menu : saut direct à la pathologie choisie.
  const go = (i: number, smooth = true) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(cards.length - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
    setIndex(next);
  };
  const families = ECG_FAMILIES.filter((f) => cards.some((c) => c.family === f));
  const others = cards.filter((c) => !(ECG_FAMILIES as readonly string[]).includes(c.family));
  return (
    <>
      <div className="ecg-picker">
        <label className="field">
          <span>Choisir une pathologie</span>
          <select className="input" value={cards[index]?.id ?? ""} onChange={(e) => go(cards.findIndex((c) => c.id === e.target.value), false)}>
            {families.map((f) => (
              <optgroup key={f} label={f}>
                {cards.filter((c) => c.family === f).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </optgroup>
            ))}
            {others.length > 0 && <optgroup label="Autres">{others.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</optgroup>}
          </select>
        </label>
        <div className="ecg-nav">
          <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Précédente">‹</button>
          <span className="muted small">{index + 1} / {cards.length}</span>
          <button type="button" className="btn" disabled={index === cards.length - 1} onClick={() => go(index + 1)} aria-label="Suivante">›</button>
        </div>
      </div>
      <div className="ecg-carousel" ref={track}
        onScroll={(e) => { const el = e.currentTarget; setIndex(Math.round(el.scrollLeft / el.clientWidth)); }}>
        {cards.map((c) => <div key={c.id} className="ecg-slide"><AtlasCard card={c} mode="atlas" all={all} /></div>)}
      </div>
    </>
  );
}

// Mode « Devine » : un tracé à la fois, dans un ordre tiré au hasard à chaque partie, avec le score.
function Quiz({ cards, all, onRestart }: { cards: EcgCard[]; all: EcgCard[]; onRestart: () => void }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false); // tracé courant validé
  const top = useRef<HTMLDivElement>(null);
  if (!cards.length) return <p className="muted">Aucun tracé dans cette famille.</p>;
  if (i >= cards.length) {
    return (
      <section className="card ecg-quiz-end">
        <div className="big">{score} / {cards.length}</div>
        <p className="muted">{score === cards.length ? "Sans faute 🔥" : "Recommence pour revoir les tracés ratés dans un autre ordre."}</p>
        <button type="button" className="btn primary" onClick={onRestart}>Rejouer (nouvel ordre)</button>
      </section>
    );
  }
  return (
    <div className="ecg-quiz" ref={top}>
      <div className="ecg-quiz-head">
        <span className="muted">{i + 1} / {cards.length}</span>
        <span>Score {score}</span>
      </div>
      <AtlasCard key={cards[i].id} card={cards[i]} mode="devine" all={all}
        onValidate={(ok) => { setDone(true); if (ok) setScore((n) => n + 1); }} />
      {done && (
        <div className="ecg-end">
          <button type="button" className="btn primary" onClick={() => { setDone(false); setI(i + 1); top.current?.scrollIntoView({ block: "start" }); }}>
            {i < cards.length - 1 ? "Tracé suivant" : "Voir mon score"}
          </button>
        </div>
      )}
    </div>
  );
}

// Atlas ECG (onglet Outils) : chaque pathologie avec son ECG typique, en diapos à faire défiler ;
// en mode « Devine », on choisit d'abord le diagnostic.
export function EcgAtlasPage() {
  const { data: extra, error } = useAsync(listEcgCards, []);
  const [mode, setMode] = useState<Mode>("atlas");
  const [family, setFamily] = useState<string>("Toutes");
  const [round, setRound] = useState(0);

  const all = useMemo(() => [...DRAWN_CARDS, ...(extra ?? [])], [extra]);
  const shown = useMemo(() => {
    const list = all.filter((c) => family === "Toutes" || c.family === family);
    return mode === "devine" ? shuffle(list) : list;
    // round : nouveau tirage à chaque « Recommencer ».
  }, [all, family, mode, round]);

  if (error) return <ErrorBox message={error} />;
  if (!extra) return <Spinner />;

  const families = ["Toutes", ...ECG_FAMILIES.filter((f) => all.some((c) => c.family === f))];
  return (
    <>
      <p className="crumbs"><Link to="/outils">Outils</Link> › Atlas ECG</p>
      <h1 className="page-title">Atlas ECG</h1>
      <div className="ecg-toolbar">
        <Chips value={mode} onChange={(m) => { setMode(m); setFamily("Toutes"); setRound((r) => r + 1); }} options={MODES} />
        {mode === "devine" && <Chips value={family} onChange={setFamily} options={families.map((f): [string, string] => [f, f])} />}
      </div>
      <p className="muted small">
        {mode === "atlas" ? "Chaque pathologie avec son ECG typique : fais défiler, ou choisis-la dans le menu. Touche le tracé pour l'agrandir."
          : "Comme un QCM : regarde le tracé, choisis ton diagnostic, valide, puis passe au suivant. Nouvel ordre à chaque partie."}
      </p>
      {mode === "atlas" ? <Carousel key={round} cards={shown} all={all} /> : (
        <Quiz key={`${family}-${round}`} cards={shown} all={all} onRestart={() => setRound((r) => r + 1)} />
      )}
    </>
  );
}
