import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ToolReportButton } from "../components/ToolReportButton";
import { GERMS, type Germ, type Gram } from "../lib/gram";
import { shuffle } from "../lib/shuffle";

const ROUND = 20;
const BEST = "lmdp-gram-record";

function readBest(): number {
  try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; }
}

// Jeu « Gram + ou Gram − » : un nom de bactérie, deux boutons, 20 germes par partie.
export function GramGamePage() {
  const [deck, setDeck] = useState<Germ[]>(() => shuffle(GERMS).slice(0, ROUND));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answer, setAnswer] = useState<Gram | null>(null);
  const [misses, setMisses] = useState<Germ[]>([]);
  const [best, setBest] = useState(readBest);
  const done = i >= deck.length;
  const germ = deck[i];

  const pick = useCallback((g: Gram) => {
    if (answer || done) return;
    setAnswer(g);
    if (g === germ.gram) { setScore((s) => s + 1); setStreak((s) => s + 1); }
    else { setStreak(0); setMisses((m) => [...m, germ]); }
  }, [answer, done, germ]);

  const next = useCallback(() => { setAnswer(null); setI((n) => n + 1); }, []);

  useEffect(() => {
    if (!done || score <= best) return;
    setBest(score);
    try { localStorage.setItem(BEST, String(score)); } catch { /* navigation privée */ }
  }, [done, score, best]);

  // Clavier : « + » ou flèche gauche = Gram +, « - » ou flèche droite = Gram −, Entrée = suivant.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "+" || e.key === "ArrowLeft") pick("+");
      else if (e.key === "-" || e.key === "ArrowRight") pick("-");
      else if ((e.key === "Enter" || e.key === " ") && answer) { e.preventDefault(); next(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pick, next, answer]);

  function restart() {
    setDeck(shuffle(GERMS).slice(0, ROUND));
    setI(0); setScore(0); setStreak(0); setAnswer(null); setMisses([]);
  }

  return (
    <div className="gram-game">
      <div className="eyebrow"><Link to="/outils">Outils</Link></div>
      <h1 className="page-title">Gram + ou Gram − ?</h1>
      <p className="muted small">Les {GERMS.length} bactéries citées dans tes cours d'infectio (SEPI 3, 6 et 12).</p>

      {done ? (
        <section className="card gram-end">
          <div className="big">{score} / {deck.length}</div>
          <p className="muted">{score === deck.length ? "Sans faute 🔥" : score >= deck.length * 0.8 ? "Très bien !" : "Encore une partie pour fixer tout ça 💪"}
            {" "}· Record : {Math.max(best, score)} / {ROUND}</p>
          {misses.length > 0 && (
            <>
              <h2>À revoir</h2>
              <ul className="gram-misses">
                {misses.map((g) => (
                  <li key={g.name}><i>{g.name}</i> : <b className={g.gram === "+" ? "gram-pos-t" : "gram-neg-t"}>Gram {g.gram === "+" ? "+" : "−"}</b> · {g.shape} <span className="muted small">({g.sepi})</span></li>
                ))}
              </ul>
            </>
          )}
          <button type="button" className="btn primary" onClick={restart}>Rejouer</button>
        </section>
      ) : (
        <section className="card gram-card">
          <div className="gram-head">
            <span className="muted">{i + 1} / {deck.length}</span>
            <span>Score {score}{streak >= 3 ? ` · 🔥 ${streak} d'affilée` : ""}</span>
          </div>
          <div className="gram-name"><i>{germ.name}</i></div>
          {answer && (
            <div className={"gram-feedback " + (answer === germ.gram ? "ok" : "ko")}>
              <b>{answer === germ.gram ? "✓ Bien joué" : "✗ Raté"}</b> : Gram {germ.gram === "+" ? "+" : "−"} · {germ.shape}
              <span className="muted small"> · cours d'infectio, {germ.sepi}</span>
              <ToolReportButton key={germ.name} item={{ tool: "gram", id: germ.name, label: `${germ.name} : Gram ${germ.gram === "+" ? "+" : "−"} · ${germ.shape}`, ue: "Infectiologie" }} />
            </div>
          )}
          {!answer ? (
            <div className="gram-buttons">
              <button type="button" className="gram-btn pos" onClick={() => pick("+")}>Gram +</button>
              <button type="button" className="gram-btn neg" onClick={() => pick("-")}>Gram −</button>
            </div>
          ) : (
            <button type="button" className="btn primary gram-next" onClick={next} autoFocus>
              {i < deck.length - 1 ? "Suivant" : "Voir mon score"}
            </button>
          )}
          <p className="muted small">Astuce clavier : ← Gram +, → Gram −, Entrée pour continuer.</p>
        </section>
      )}
    </div>
  );
}
