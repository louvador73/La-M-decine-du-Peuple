import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DEFAUTS, FAMILLES, NIVEAUX, QUIZ, SOUS_FAMILLES, type Effet } from "../lib/chimie/antibiotiques";
import { Mol } from "../lib/chimie/engine";
import { draw } from "../lib/chimie/structures";
import { shuffle } from "../lib/shuffle";

type Mode = "atelier" | "quiz";
const BEST = "lmdp-familles-record";
const CLES = Object.keys(FAMILLES);

function readBest(): number {
  try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; }
}

/** Applique les effets du cours : chaque cran vient d'une phrase du poly, rien n'est calculé. */
function evaluer(cle: string, choix: Record<string, string>) {
  const F = FAMILLES[cle];
  const val = [...F.base];
  const raisons: string[][] = F.jauges.map(() => []);
  const pousse = (e: Effet) => {
    val[e.j] = Math.max(0, Math.min(4, val[e.j] + e.d));
    raisons[e.j].push(e.r);
  };
  F.baseR.forEach(pousse);
  for (const pos of F.positions) {
    const o = choix[pos.cle];
    (pos.effets[o] || []).forEach(pousse);
  }
  return { val, raisons };
}

function Jauge({ nom, v, raisons }: { nom: string; v: number; raisons: string[] }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <div className="chem-gauge">
      <button type="button" className="chem-gauge-head" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert}>
        <span className="chem-gauge-nom">{nom}</span>
        <span className="chem-gauge-val">{NIVEAUX[v]}</span>
      </button>
      <div className="chem-gauge-bar" role="img" aria-label={`${nom} : ${NIVEAUX[v]}`}>
        {[0, 1, 2, 3].map((i) => <span key={i} className={i < v ? "on" : ""} />)}
      </div>
      {ouvert && (
        raisons.length
          ? <ul className="chem-why">{raisons.map((r, i) => <li key={i}>{r}</li>)}</ul>
          : <p className="chem-why muted small">Cette propriété n'est pas modifiée par les substituants choisis.</p>
      )}
    </div>
  );
}

/** `legendes` est faux dans le quiz : les légendes du cours nommeraient la famille cherchée. */
function Structure({ build, nums, legendes = true }: { build: (m: Mol) => void; nums?: (m: Mol) => string; legendes?: boolean }) {
  const { svg, notes } = useMemo(() => draw(build, nums), [build, nums]);
  return (
    <>
      <div className="chem-stage" dangerouslySetInnerHTML={{ __html: svg }} />
      {legendes && notes.length > 0 && (
        <ul className="chem-notes">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
      )}
    </>
  );
}

function Atelier() {
  const [cle, setCle] = useState(CLES[0]);
  const [choix, setChoix] = useState<Record<string, Record<string, string>>>(() => ({ ...DEFAUTS }));
  const [nums, setNums] = useState(false);
  const F = FAMILLES[cle];
  const sel = choix[cle];
  const { val, raisons } = useMemo(() => evaluer(cle, sel), [cle, sel]);
  const molecule = F.molecules[F.positions.map((p) => sel[p.cle]).join("|")];
  const build = useCallback((m: Mol) => {
    F.core(m);
    for (const pos of F.positions) pos.opts[sel[pos.cle]]?.add(m);
  }, [F, sel]);

  return (
    <>
      <div className="chem-familles">
        {CLES.map((k) => (
          <button key={k} type="button" className={`chip${k === cle ? " on" : ""}`} onClick={() => setCle(k)}>
            {FAMILLES[k].nom}
          </button>
        ))}
      </div>

      <h2 className="chem-titre">{F.titre}</h2>
      <p className="muted small">{F.sub}</p>

      <div className="chem-layout">
        <div className="chem-col">
          <Structure build={build} nums={nums ? F.nums : undefined} />
          <label className="chem-check">
            <input type="checkbox" checked={nums} onChange={(e) => setNums(e.target.checked)} />
            Afficher la numérotation
          </label>
          {F.verrou && <p className="chem-verrou">🔒 {F.verrou}</p>}
          {molecule ? (
            <div className="chem-mol">
              <strong>{molecule.nom}</strong>
              <p className="small">{molecule.gen} · {molecule.voie}</p>
              <p className="small muted">{molecule.det}</p>
            </div>
          ) : (
            <p className="chem-mol muted small">
              Cette combinaison ne correspond à aucune molécule nommée dans le cours : regarde quand même l'effet des substituants sur les jauges.
            </p>
          )}
        </div>

        <div className="chem-col">
          {F.positions.map((pos) => (
            <div key={pos.cle} className="chem-pos">
              <h3>{pos.titre}</h3>
              <div className="chem-opts">
                {Object.entries(pos.opts).map(([k, o]) => (
                  <button
                    key={k}
                    type="button"
                    className={`chem-opt${sel[pos.cle] === k ? " on" : ""}`}
                    onClick={() => setChoix((c) => ({ ...c, [cle]: { ...c[cle], [pos.cle]: k } }))}
                  >
                    <span>{o.nom}</span>
                    <small>{o.f}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="chem-gauges">
            {F.jauges.map((j, i) => <Jauge key={j} nom={j} v={val[i]} raisons={raisons[i]} />)}
            <p className="muted small">Touche une jauge pour lire la phrase du cours qui justifie son niveau.</p>
          </div>
          <button type="button" className="btn-ghost" onClick={() => setChoix((c) => ({ ...c, [cle]: { ...DEFAUTS[cle] } }))}>
            Revenir au noyau de base
          </button>
        </div>
      </div>
    </>
  );
}

function Quiz({ onRecord, best }: { onRecord: (n: number) => void; best: number }) {
  const [deck, setDeck] = useState(() => shuffle(QUIZ.map((_, i) => i)));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [rep, setRep] = useState<string | null>(null);
  const [rates, setRates] = useState<number[]>([]);
  const done = i >= deck.length;
  const item = done ? null : QUIZ[deck[i]];

  const choisir = (s: string) => {
    if (rep || !item) return;
    setRep(s);
    if (s === item.bonne) setScore((n) => n + 1);
    else setRates((m) => [...m, deck[i]]);
  };

  useEffect(() => { if (done) onRecord(score); }, [done, score, onRecord]);

  const build = useCallback((m: Mol) => { item?.build(m); }, [item]);

  if (done) {
    return (
      <div className="chem-fin">
        <h2>{score} / {deck.length}</h2>
        <p className="muted">Record : {Math.max(best, score)} / {QUIZ.length}</p>
        {rates.length > 0 && (
          <>
            <h3>À revoir</h3>
            <ul>{rates.map((n) => <li key={n}>{QUIZ[n].bonne} — {QUIZ[n].indice}</li>)}</ul>
          </>
        )}
        <button type="button" className="chunky" onClick={() => {
          setDeck(shuffle(QUIZ.map((_, n) => n))); setI(0); setScore(0); setRep(null); setRates([]);
        }}>Rejouer (nouvel ordre)</button>
      </div>
    );
  }

  const juste = rep === item!.bonne;
  return (
    <div className="chem-quiz">
      <p className="muted small">Structure {i + 1} / {deck.length} · score {score} · record {best}</p>
      <h2 className="chem-titre">Quelle famille ?</h2>
      <Structure build={build} legendes={false} />
      <div className="chem-choix">
        {SOUS_FAMILLES.map((s) => {
          let c = "chem-choice";
          if (rep) {
            if (s === item!.bonne) c += " ok";
            else if (s === rep) c += " ko";
          }
          return (
            <button key={s} type="button" className={c} onClick={() => choisir(s)} disabled={!!rep}>{s}</button>
          );
        })}
      </div>
      {rep && (
        <div className={`chem-correc ${juste ? "ok" : "ko"}`}>
          <strong>{juste ? "Bonne réponse." : `Non : ${item!.bonne}.`}</strong>
          <p>{item!.indice}</p>
          <button type="button" className="chunky" onClick={() => { setRep(null); setI((n) => n + 1); }}>
            {i + 1 === deck.length ? "Voir mon score" : "Structure suivante"}
          </button>
        </div>
      )}
    </div>
  );
}

// Chimie thérapeutique des antibiotiques : atelier de pharmacomodulation et jeu « Quelle famille ? ».
export function ChimieAntibiotiquesPage() {
  const [mode, setMode] = useState<Mode>("atelier");
  const [best, setBest] = useState(readBest);
  const record = useCallback((n: number) => {
    setBest((b) => {
      if (n <= b) return b;
      try { localStorage.setItem(BEST, String(n)); } catch { /* navigation privée */ }
      return n;
    });
  }, []);

  return (
    <div className="chem-page">
      <p><Link to="/outils/chimie-therapeutique">← Chimie thérapeutique</Link></p>
      <h1 className="page-title">Antibiotiques</h1>
      <div className="chem-modes">
        <button type="button" className={`chip${mode === "atelier" ? " on" : ""}`} onClick={() => setMode("atelier")}>Atelier</button>
        <button type="button" className={`chip${mode === "quiz" ? " on" : ""}`} onClick={() => setMode("quiz")}>Quelle famille ?</button>
      </div>
      {mode === "atelier" ? <Atelier /> : <Quiz onRecord={record} best={best} />}
      <p className="muted small chem-source">
        D'après le cours du Pr E. Nicolle, UE MCPH5U05 / 6-34 — 3ᵉ année pharmacie. Les niveaux des jauges reprennent les phrases du cours : ce sont des ordres de grandeur qualitatifs, pas des mesures.
      </p>
    </div>
  );
}
