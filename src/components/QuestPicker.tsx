import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { releaseSplash } from "../lib/splash";

// Choix de la quête en plein écran, comme l'écran de sélection d'un jeu vidéo (12/12, demande de Lounis) :
// ouvert par le bouton « Commencer » de l'écran de chargement (src/lib/splash.ts), une fois par session du navigateur.
// Flèches pour choisir, Entrée pour lancer, Échap pour aller à l'accueil ; toucher une carte la lance.

export interface PickerQuest {
  id: string;
  kind: string;
  title: string;
  icon: ReactNode;
  count: number;
  countLabel: string;
  to: string;
  cta: string;
}

export function QuestPicker({ quests, advised, name, onClose }: {
  quests: PickerQuest[];
  advised: string;
  name?: string | null;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [sel, setSel] = useState(() => Math.max(0, quests.findIndex((q) => q.id === advised)));
  const [launching, setLaunching] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);

  function launch(i: number) {
    if (launching) return;
    const q = quests[i];
    setSel(i);
    setLaunching(q.id);
    setTimeout(() => { onClose(); navigate(q.to); }, 420);
  }
  function close() {
    if (launching || leaving) return;
    setLeaving(true);
    setTimeout(onClose, 300);
  }

  useEffect(() => {
    document.body.classList.add("qp-open");
    releaseSplash();
    return () => document.body.classList.remove("qp-open");
  }, []);

  useEffect(() => { cards.current[sel]?.focus({ preventScroll: true }); }, [sel]);

  useEffect(() => {
    const cols = () => (window.innerWidth <= 760 ? 2 : quests.length);
    function onKey(e: KeyboardEvent) {
      const n = quests.length;
      const step = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols(), ArrowUp: -cols() } as Record<string, number>)[e.key];
      if (step) {
        e.preventDefault();
        setSel((s) => (s + step + n) % n);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        launch(sel);
      } else if (e.key === "Escape") {
        close();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <div className={`qp${leaving ? " qp-leave" : ""}${launching ? " qp-launch" : ""}`} role="dialog" aria-modal="true"
      aria-label="Choisis ta quête" data-testid="quest-picker">
      <div className="qp-stars" aria-hidden="true" />
      <header className="qp-head">
        {name && <div className="qp-hello">Bonjour {name}</div>}
        <h2 className="qp-title">Choisis ta quête</h2>
      </header>
      <div className={`qp-cards n${quests.length}`}>
        {quests.map((q, i) => (
          <button key={q.id} type="button" ref={(b) => { cards.current[i] = b; }}
            className={`qp-card quest-${q.id}${i === sel ? " sel" : ""}${launching === q.id ? " go" : ""}`}
            style={{ "--i": i } as CSSProperties} data-quest={q.id}
            onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)} onClick={() => launch(i)}>
            {q.id === advised && <span className="qp-ribbon">Conseillé</span>}
            <span className="qp-orb"><svg viewBox="0 0 24 24" aria-hidden="true">{q.icon}</svg></span>
            <span className="qp-kind">{q.kind}</span>
            <span className="qp-name">{q.title}</span>
            <span className="qp-stat"><strong>{q.count}</strong> {q.countLabel}</span>
            <span className="qp-cta">▶ {q.cta}</span>
          </button>
        ))}
      </div>
      <footer className="qp-foot">
        <span className="qp-keys" aria-hidden="true">← → pour choisir · Entrée pour lancer</span>
        <button type="button" className="qp-skip" onClick={close} data-testid="quest-picker-skip">Aller à l'accueil ›</button>
      </footer>
    </div>
  );
}
