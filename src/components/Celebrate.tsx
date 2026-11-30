import { useEffect, useMemo, useState, type ReactNode } from "react";
import { shareToFriends, type ShareCard } from "../lib/shareCard";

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

// Effet de bonne réponse acheté dans la boutique (saison 2) : bulles d'O₂ qui montent et éclatent,
// ou pluie de gouttes de sang. Purement décoratif, au-dessus de la carte de la question.
export function GoodBurst({ effect }: { effect: "o2" | "blood" }) {
  const parts = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    left: 6 + ((i * 37) % 88),
    delay: (i % 6) * 0.06 + (i > 5 ? 0.12 : 0),
    size: effect === "o2" ? 14 + ((i * 7) % 18) : 8 + ((i * 5) % 9),
    label: effect === "o2" && i % 3 === 0,
  })), [effect]);
  return (
    <div className={`good-burst gb-${effect}`} aria-hidden="true" data-good-burst={effect}>
      {parts.map((p, i) => (
        <span key={i} style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, width: p.size, height: effect === "o2" ? p.size : p.size * 1.35 }}>
          {p.label ? "O₂" : null}
        </span>
      ))}
    </div>
  );
}

// Plein écran de fête : passage de niveau, nouveau succès… avec partage à ses amis.
export function Celebration({ pill, big, title, text, reward, share, message, fileName, onClose }: {
  pill: string; big: ReactNode; title: string; text: ReactNode; reward?: ReactNode; share?: ShareCard; message?: string; fileName?: string; onClose: () => void;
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
        {reward && <div className="celebrate-reward">{reward}</div>}
        <div className="celebrate-actions">
          {message && <ShareButton message={message} card={share} fileName={fileName} onDone={setMsg} />}
          <button type="button" className="btn primary" onClick={onClose} autoFocus>Continuer</button>
        </div>
        {msg && <p className="muted small">{msg}</p>}
      </div>
    </div>
  );
}

// Bouton « Partager à mes amis » (message + lien d'inscription, image jointe quand l'appli l'accepte).
export function ShareButton({ message, card, fileName, label = "📤 Partager à mes amis", className = "btn", onDone }: {
  message: string; card?: ShareCard; fileName?: string; label?: string; className?: string; onDone: (msg: string | null) => void;
}) {
  return (
    <button type="button" className={className} onClick={async () => {
      const how = await shareToFriends(message, card, fileName);
      onDone(how === "copied" ? "Message copié : colle-le dans ta conversation avec tes amis 📋" : null);
    }}>{label}</button>
  );
}
