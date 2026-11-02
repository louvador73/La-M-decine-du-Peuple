import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { listEcgCards } from "../api/ecg";
import { EcgStrip } from "../components/EcgStrip";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { DRAWN_CARDS, ECG_FAMILIES, type EcgCard } from "../lib/ecgAtlas";
import { shuffle } from "../lib/shuffle";
import { useAsync } from "../lib/useAsync";

type Mode = "galerie" | "revision" | "devine";
const MODES: [Mode, string][] = [["galerie", "Galerie"], ["revision", "Défiler"], ["devine", "Devine"]];

// Quatre propositions : la bonne et trois autres anomalies, de préférence de la même famille.
function choicesFor(card: EcgCard, all: EcgCard[]): string[] {
  const titles = [...new Set(all.map((c) => c.title))].filter((t) => t !== card.title);
  const same = shuffle(titles.filter((t) => all.find((c) => c.title === t)?.family === card.family));
  const other = shuffle(titles.filter((t) => !same.includes(t)));
  return shuffle([card.title, ...[...same, ...other].slice(0, 3)]);
}

function AtlasCard({ card, mode, all }: { card: EcgCard; mode: Mode; all: EcgCard[] }) {
  const ref = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const choices = useMemo(() => choicesFor(card, all), [card, all]);
  const revealed = mode === "revision" || picked !== null;
  return (
    <article className="ecg-card" id={`ecg-${card.id}`} ref={ref}>
      <div className="ecg-head">
        <span className="ecg-family">{card.family}</span>
        <h2 className="ecg-title">{revealed ? card.title : "Quel est ce tracé ?"}</h2>
      </div>
      <div className="ecg-trace">
        {card.trace ? <EcgStrip trace={card.trace} showMarks={revealed} />
          : <img src={card.image_url!} alt={revealed ? card.title : "Tracé ECG à identifier"} loading="lazy" />}
      </div>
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

// Atlas ECG (onglet Outils) : la galerie de tous les tracés ; un clic ouvre le tracé dans le fil, qu'on fait défiler.
// En mode « Devine », on choisit d'abord le diagnostic.
export function EcgAtlasPage() {
  const { data: extra, error } = useAsync(listEcgCards, []);
  const [mode, setMode] = useState<Mode>("galerie");
  const [family, setFamily] = useState<string>("Toutes");
  const [round, setRound] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);

  const all = useMemo(() => [...DRAWN_CARDS, ...(extra ?? [])], [extra]);
  const shown = useMemo(() => {
    const list = all.filter((c) => family === "Toutes" || c.family === family);
    return mode === "devine" ? shuffle(list) : list;
    // round : nouveau tirage à chaque « Recommencer ».
  }, [all, family, mode, round]);

  // Après un clic dans la galerie, le fil s'ouvre directement sur le tracé choisi.
  useEffect(() => {
    if (mode === "revision" && focus) document.getElementById(`ecg-${focus}`)?.scrollIntoView({ block: "start" });
  }, [mode, focus]);

  if (error) return <ErrorBox message={error} />;
  if (!extra) return <Spinner />;

  const families = ["Toutes", ...ECG_FAMILIES.filter((f) => all.some((c) => c.family === f))];
  const open = (id: string) => { setFocus(id); setMode("revision"); };
  return (
    <>
      <p className="crumbs"><Link to="/outils">Outils</Link> › Atlas ECG</p>
      <h1 className="page-title">Atlas ECG</h1>
      <div className="ecg-toolbar">
        <Chips value={mode} onChange={(m) => { setMode(m); setFocus(null); setRound((r) => r + 1); }} options={MODES} />
        <Chips value={family} onChange={setFamily} options={families.map((f): [string, string] => [f, f])} />
      </div>
      <p className="muted small">
        {mode === "galerie" ? "Clique sur un tracé pour voir les signes à repérer."
          : mode === "revision" ? "Fais défiler : chaque carte montre le tracé et les signes à repérer, surlignés. Sur téléphone, fais glisser le tracé de côté."
          : "Regarde le tracé, choisis ton diagnostic, puis lis la correction."}
      </p>
      {mode === "galerie" ? (
        <div className="ecg-gallery">
          {shown.map((c) => (
            <button key={c.id} type="button" className="ecg-tile" onClick={() => open(c.id)}>
              <span className="ecg-tile-visual">
                {c.trace ? <EcgStrip trace={c.trace} showMarks={false} /> : <img src={c.image_url!} alt="" loading="lazy" />}
              </span>
              <span className="ecg-tile-name">{c.title}</span>
              <span className="ecg-family">{c.family}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="ecg-feed" key={`${mode}-${family}-${round}`}>
          {shown.map((c) => <AtlasCard key={c.id} card={c} mode={mode} all={all} />)}
          {mode === "devine" && (
            <div className="ecg-end">
              <button type="button" className="btn primary" onClick={() => setRound((r) => r + 1)}>Recommencer avec d'autres tracés</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
