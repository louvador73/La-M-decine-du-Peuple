import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { listEcgCards } from "../api/ecg";
import { EcgStrip } from "../components/EcgStrip";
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

function AtlasCard({ card, mode, all }: { card: EcgCard; mode: Mode; all: EcgCard[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const choices = useMemo(() => choicesFor(card, all), [card, all]);
  const revealed = mode === "atlas" || picked !== null;
  return (
    <article className="ecg-card" id={`ecg-${card.id}`}>
      <div className="ecg-head">
        <span className="ecg-family">{card.family}</span>
        <h2 className="ecg-title">{revealed ? card.title : "Quel est ce tracé ?"}</h2>
      </div>
      <Trace card={card} showMarks={revealed} />
      <p className="ecg-credit">{card.trace ? "Tracé schématique dessiné par La Médecine du Peuple" : `Source : ${card.credit}`}</p>
      {mode === "devine" && (
        <div className="ecg-choices">
          {choices.map((c) => (
            <button key={c} type="button" disabled={picked !== null}
              className={`btn ecg-choice${picked !== null && c === card.title ? " ok" : ""}${picked === c && c !== card.title ? " bad" : ""}`}
              onClick={() => setPicked(c)}>{c}</button>
          ))}
        </div>
      )}
      {revealed && (
        <div className="ecg-body">
          {mode === "devine" && <p className={picked === card.title ? "ecg-verdict ok" : "ecg-verdict bad"}>
            {picked === card.title ? "Bien vu !" : `Raté : c'était ${card.title}.`}</p>}
          <ul className="ecg-signs">{card.signs.map((s) => <li key={s}>{s}</li>)}</ul>
          {card.tip && <p className="ecg-tip">💡 {card.tip}</p>}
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
          : "Regarde le tracé, choisis ton diagnostic, puis lis la correction."}
      </p>
      {mode === "atlas" ? <Carousel key={round} cards={shown} all={all} /> : (
        <div className="ecg-feed" key={`${family}-${round}`}>
          {shown.map((c) => <AtlasCard key={c.id} card={c} mode={mode} all={all} />)}
          <div className="ecg-end">
            <button type="button" className="btn primary" onClick={() => setRound((r) => r + 1)}>Recommencer avec d'autres tracés</button>
          </div>
        </div>
      )}
    </>
  );
}
