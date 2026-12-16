import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { ToolReportButton } from "../components/ToolReportButton";
import { Chips } from "../components/ui";
import type { ToolItem } from "../api/reports";
import { ZoomViewer } from "../components/ZoomViewer";
import {
  DIG_CHAPTERS, DIG_CHAPTER_NAME, DIG_FIGURES, DIG_SOURCE, POINT_ITEMS, QUIZ_FIGURES, digLabel, digUrl, figureOf, isCoupe, organChoices, pointChoices,
  type DigChapter, type DigFigure,
} from "../lib/histoDig";
import { shuffle } from "../lib/shuffle";

type Mode = "atlas" | "coupe" | "pointe";
const MODES: [Mode, string][] = [["atlas", "Défiler les coupes"], ["coupe", "Quiz : quelle coupe ?"], ["pointe", "Quiz : élément pointé"]];
type Ch = "tout" | DigChapter;
const CHAPTERS: [Ch, string][] = [["tout", "Tous les cours"], ...DIG_CHAPTERS];
const ROUNDS = 15;
const store = {
  get: (k: string, d: string) => { try { return localStorage.getItem("lmdp-histo-dig." + k) ?? d; } catch { return d; } },
  set: (k: string, v: string) => { try { localStorage.setItem("lmdp-histo-dig." + k, v); } catch { /* navigation privée */ } },
};

/** Caches façon « Anki Image Occlusion » : un rectangle sur chaque légende de l'image, toucher pour la révéler. */
function Occlusion({ labels, revealed, onReveal }: { labels: number[][]; revealed: Set<number>; onReveal: (k: number) => void }) {
  return <>{labels.map(([a, b, c, d], k) => revealed.has(k) ? null : (
    <button key={k} type="button" className="hd-occ" aria-label="Révéler cette légende" data-testid="hd-occ"
      style={{ left: `${a}%`, top: `${b}%`, width: `${c - a}%`, height: `${d - b}%` }}
      onClick={(e) => { e.stopPropagation(); onReveal(k); }} />
  ))}</>;
}

// Défiler les coupes : une figure en grand, zoomable, flèches / balayage / vignettes ; légendes de l'image cachables.
function Atlas() {
  const [ch, setCh] = useState<Ch>(() => store.get("ch", "tout") as Ch);
  const [all, setAll] = useState(() => store.get("tout", "0") === "1");
  const [hide, setHide] = useState(() => store.get("cacher", "0") === "1");
  const list = useMemo(() => DIG_FIGURES.filter((f) => (ch === "tout" || f.ch === ch) && (all || isCoupe(f))), [ch, all]);
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  useEffect(() => { setI(0); }, [ch, all]);
  const f = list[Math.min(i, list.length - 1)];
  useEffect(() => { setRevealed(new Set()); }, [f, hide]);
  const go = (d: number) => setI((k) => (k + d + list.length) % list.length);
  const toggleHide = () => setHide((h) => { store.set("cacher", h ? "0" : "1"); return !h; });
  const labels = f?.labels ?? [];
  const allShown = revealed.size >= labels.length;

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === "h" || e.key === "H") toggleHide();
      else if (e.key === " " && hide) { e.preventDefault(); setRevealed(allShown ? new Set() : new Set(labels.map((_, k) => k))); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    document.querySelector(`.hd-thumbs [data-i="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
    for (const n of [list[i + 1], list[i - 1]]) if (n) new Image().src = digUrl(n.id);
  }, [i, list]);
  if (!f) return null;
  return (
    <>
      <div className="histo-filters">
        <Chips value={ch} onChange={(v) => { setCh(v); store.set("ch", v); }} options={CHAPTERS} />
        <label className="histo-check"><input type="checkbox" checked={all} onChange={(e) => { setAll(e.target.checked); store.set("tout", e.target.checked ? "1" : "0"); }} /> Avec les schémas</label>
        <label className="histo-check"><input type="checkbox" checked={hide} onChange={toggleHide} data-testid="hd-hide" /> Cacher les légendes (touche un cache pour le révéler)</label>
      </div>
      <ZoomViewer key={f.id} src={digUrl(f.id)} w={f.w} h={f.h} alt={digLabel(f)} onSwipe={go} className="hd-view"
        top={<>
          <span className="hd-count" data-testid="hd-count">{list.indexOf(f) + 1} / {list.length} · {DIG_CHAPTER_NAME[f.ch]}</span>
          <button type="button" className="hd-nav prev" aria-label="Figure précédente" onClick={() => go(-1)}>‹</button>
          <button type="button" className="hd-nav next" aria-label="Figure suivante" onClick={() => go(1)}>›</button>
          {hide && labels.length > 0 && <button type="button" className="hd-reveal" onClick={() => setRevealed(allShown ? new Set() : new Set(labels.map((_, k) => k)))}>
            {allShown ? "Tout recacher" : `Tout révéler (${labels.length - revealed.size})`}</button>}
        </>}>
        {hide && <Occlusion labels={labels} revealed={revealed} onReveal={(k) => setRevealed((r) => new Set(r).add(k))} />}
      </ZoomViewer>
      <div className="hd-thumbs">
        {list.map((x, k) => (
          <button key={x.id} type="button" data-i={k} aria-current={x === f} title={digLabel(x)} onClick={() => setI(k)}>
            <img src={digUrl(x.id)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <p className="ecg-credit">← → défiler · H cacher les légendes · Espace tout révéler · double-clic ou pincer pour zoomer · {DIG_SOURCE}</p>
    </>
  );
}

interface Round { key: string; answer: string; choices: string[]; view: (done: boolean) => ReactNode; after: ReactNode; report: ToolItem }

// Partie de quiz commune : 15 questions, choix puis « Valider », correction, score et « À revoir ».
function Quiz({ title, make }: { title: string; make: (ch: Ch) => Round[] }) {
  const [ch, setCh] = useState<Ch>("tout");
  const [game, setGame] = useState(0);
  const rounds = useMemo(() => make(ch), [ch, game]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const restart = (c = ch) => { setCh(c); setGame((g) => g + 1); setI(0); setScore(0); setSel(null); setPicked(null); setMissed([]); };
  const q = rounds[i];
  const validate = (c: string | null) => {
    if (!c || picked || !q) return;
    setPicked(c);
    if (c === q.answer) setScore((n) => n + 1); else setMissed((m) => [...m, q.answer]);
  };
  const next = () => { setSel(null); setPicked(null); setI((k) => k + 1); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!q || (e.target as HTMLElement).closest("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (!picked && n >= 1 && n <= q.choices.length) setSel(q.choices[n - 1]);
      else if (e.key === "Enter") { e.preventDefault(); if (picked) next(); else validate(sel); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const head = <div className="histo-filters"><Chips value={ch} onChange={(c) => restart(c)} options={CHAPTERS} /></div>;
  if (!q) {
    return (
      <>
        {head}
        <section className="card ecg-quiz-end radio-end" data-testid="hd-score">
          <div className="big">{score} / {rounds.length}</div>
          <p className="muted">{score === rounds.length ? "Sans faute 🔥" : "Rejoue : nouvelles questions, nouvel ordre."}</p>
          {missed.length > 0 && <div className="histo-missed"><p><b>À revoir</b></p><ul>{[...new Set(missed)].map((m) => <li key={m}>{m}</li>)}</ul></div>}
          <div className="histo-end-btns"><button type="button" className="btn primary" onClick={() => restart()}>Rejouer (nouvel ordre)</button></div>
        </section>
      </>
    );
  }
  const ok = picked === q.answer;
  return (
    <>
      {head}
      <div className="ecg-quiz">
        <div className="ecg-quiz-head"><span className="muted">{i + 1} / {rounds.length}</span><span>Score {score}</span></div>
        <article className="ecg-card radio-img-card" key={`${game}-${i}`} data-quiz={q.key}>
          <div className="ecg-head"><h2 className="ecg-title">{title}</h2></div>
          {q.view(picked !== null)}
          <div className="ecg-choices">
            {q.choices.map((c, k) => (
              <button key={c} type="button" disabled={picked !== null} aria-pressed={sel === c}
                className={`btn ecg-choice${picked === null && sel === c ? " sel" : ""}${picked !== null && c === q.answer ? " ok" : ""}${picked === c && c !== q.answer ? " bad" : ""}`}
                onClick={() => setSel(c)}><span className="hd-key">{k + 1}</span>{c}</button>
            ))}
            {picked === null && <button type="button" className="btn primary ecg-validate" disabled={!sel} onClick={() => validate(sel)}>Valider</button>}
          </div>
          {picked !== null && (
            <div className="ecg-body">
              <p className={ok ? "ecg-verdict ok" : "ecg-verdict bad"}>{ok ? "Bien vu !" : `Raté : c'était « ${q.answer} ».`}</p>
              {q.after}
              <ToolReportButton item={q.report} />
            </div>
          )}
        </article>
        {picked !== null && <div className="ecg-end"><button type="button" className="btn primary radio-next" onClick={next}>{i < rounds.length - 1 ? "Question suivante" : "Voir mon score"}</button></div>}
      </div>
    </>
  );
}

const after = (f: DigFigure) => <p className="ecg-credit">{digLabel(f)} · {DIG_SOURCE}</p>;

function makeCoupe(ch: Ch): Round[] {
  return shuffle(QUIZ_FIGURES.filter((f) => ch === "tout" || f.ch === ch)).slice(0, ROUNDS).map((f) => ({
    key: f.id, answer: f.org!, choices: organChoices(f), after: after(f),
    report: { tool: "histodig", id: f.id, label: `${digLabel(f)} · organe : ${f.org}`, ue: "Appareil digestif" },
    view: () => <ZoomViewer src={digUrl(f.id)} w={f.w} h={f.h} alt="Coupe à reconnaître" className="hd-view hd-quiz" />,
  }));
}

function makePointe(ch: Ch): Round[] {
  return shuffle(POINT_ITEMS.filter((it) => ch === "tout" || it.ch === ch)).slice(0, ROUNDS).map((it) => ({
    key: `${it.img.id}-${it.k}`, answer: it.pt.a, choices: pointChoices(it), after: after(figureOf(it.img.id)),
    report: { tool: "histodig", id: `${it.img.id}#${it.k}`, label: `${it.img.title} · structure pointée : ${it.pt.a}`, ue: "Appareil digestif" },
    view: (done) => (
      <>
        <p className="muted small hd-sub">{it.img.title}</p>
        <ZoomViewer src={digUrl(it.img.id)} w={it.img.w} h={it.img.h} alt="Coupe avec une structure pointée" className="hd-view hd-quiz">
          {!done && it.img.masks.map(([a, b, c, d], k) => <div key={k} className="hd-occ fixed" style={{ left: `${a}%`, top: `${b}%`, width: `${c - a}%`, height: `${d - b}%` }} />)}
          <div className={"hd-mark" + (done ? " done" : "")} style={{ left: `${it.pt.x}%`, top: `${it.pt.y}%` }} data-testid="hd-mark">
            <i />{done && <b>{it.pt.a}</b>}
          </div>
        </ZoomViewer>
      </>
    ),
  }));
}

// Outils → Histologie digestive (P2) : les figures des 4 cours d'histologie du SEPI 1 de dig, en grand et zoomables,
// et deux quiz : reconnaître l'organe d'une coupe, ou nommer la structure pointée (légendes d'origine floutées).
export function HistoDigPage() {
  const [params, setParams] = useSearchParams();
  const { profile } = useAuth();
  // Les étudiants (P2) n'ont que les quiz (demande de Lounis du 12/12) ; l'équipe garde « Défiler les coupes ».
  const staff = profile?.role === "admin" || profile?.role === "editor";
  const modes = staff ? MODES : MODES.filter(([m]) => m !== "atlas");
  const first = modes[0][0];
  const mode = (modes.some(([m]) => m === params.get("mode")) ? params.get("mode") : first) as Mode;
  const setMode = (m: Mode) => setParams(m === first ? {} : { mode: m }, { replace: true });
  return (
    <>
      <p className="crumbs"><Link to="/outils">Outils</Link> › Histologie digestive</p>
      <h1 className="page-title">Histologie de l'appareil digestif</h1>
      <div className="ecg-toolbar"><Chips value={mode} onChange={setMode} options={modes} /></div>
      <p className="muted small">
        {mode === "atlas" && `Les figures des 4 cours d'histologie du SEPI 1 de dig. Zoome comme au microscope, ⛶ pour le plein écran ; coche « Cacher les légendes » pour réviser comme avec Anki Image Occlusion.`}
        {mode === "coupe" && `De quel organe vient cette coupe ? ${ROUNDS} coupes par partie, nouvel ordre à chaque fois. Touches 1 à 4 puis Entrée.`}
        {mode === "pointe" && `Quelle structure est pointée ? Les légendes de l'image sont cachées jusqu'à ta réponse. ${ROUNDS} questions par partie.`}
      </p>
      {mode === "atlas" && <Atlas />}
      {mode === "coupe" && <Quiz key="coupe" title="De quel organe provient cette coupe ?" make={makeCoupe} />}
      {mode === "pointe" && <Quiz key="pointe" title="Quelle est la structure pointée ?" make={makePointe} />}
    </>
  );
}
