import { useEffect, useMemo, useState, type ReactNode } from "react";
import { shareCard, type ShareCard } from "../lib/shareCard";

const COLORS = ["#14b8a6", "#5eead4", "#fbbf24", "#f472b6", "#ffffff", "#0f766e"];

// Pluie de confettis (CSS seulement, coupée si l'utilisateur préfère moins d'animations).
export function Confetti({ count = 60 }: { count?: number }) {
  const pieces = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    dur: 1.6 + Math.random() * 1.4,
    rot: Math.random() * 360,
    color: COLORS[i % COLORS.length],
    size: 6 + Math.random() * 7,
  })), [count]);
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span key={i} style={{
          left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`,
          background: p.color, width: p.size, height: p.size * 0.45, transform: `rotate(${p.rot}deg)`,
        }} />
      ))}
    </div>
  );
}

// « +18 XP » qui s'envole au moment de la correction.
export function XpPop({ amount, good }: { amount: number; good: boolean }) {
  return <span className={"xp-pop" + (good ? " good" : "")} aria-live="polite">+{amount} XP</span>;
}

// Plein écran de fête : passage de niveau, nouveau succès… avec partage en story.
export function Celebration({ pill, big, title, text, share, fileName, onClose }: {
  pill: string; big: ReactNode; title: string; text: ReactNode; share?: ShareCard; fileName?: string; onClose: () => void;
}) {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <Confetti />
      <div className="celebrate-card" onClick={(e) => e.stopPropagation()}>
        <span className="celebrate-pill">{pill}</span>
        <div className="celebrate-big">{big}</div>
        <h2 className="celebrate-title">{title}</h2>
        <p className="celebrate-text">{text}</p>
        <div className="celebrate-actions">
          {share && (
            <button type="button" className="btn" onClick={async () => {
              const how = await shareCard(share, fileName ?? "la-medecine-du-peuple.png");
              if (how === "downloaded") setMsg("Image téléchargée : ajoute-la à ta story Instagram 📸");
            }}>📸 Partager en story</button>
          )}
          <button type="button" className="btn primary" onClick={onClose} autoFocus>Continuer</button>
        </div>
        {msg && <p className="muted small">{msg}</p>}
      </div>
    </div>
  );
}
