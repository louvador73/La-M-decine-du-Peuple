import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { openChest } from "../api/chests";
import { play } from "../lib/fx";
import { plural } from "../lib/format";
import type { Chest, ChestReward, ShopItem } from "../types";
import { Confetti } from "./Celebrate";
import { LevelBadge } from "./Cosmetics";

// Coffre dessiné : couvercle qui s'ouvre (classe « open »), or pour un coffre de niveau, vert canard pour le coffre du jour.
export function ChestArt({ kind, open = false, size = 140 }: { kind: Chest["kind"]; open?: boolean; size?: number }) {
  const [wood, band] = kind === "level" ? ["#b45309", "#fbbf24"] : ["#0f766e", "#e2e8f0"];
  const ink = "#1e1b2e";
  return (
    <svg className={"chest-art" + (open ? " open" : "")} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <g className="chest-glow"><circle cx="32" cy="34" r="26" fill="#fde68a" opacity=".55" /></g>
      <path d="M10 32h44v20a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill={wood} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M10 40h44M18 32v24M46 32v24" stroke={band} strokeWidth="3" />
      <rect x="27" y="36" width="10" height="11" rx="2" fill={band} stroke={ink} strokeWidth="2" />
      <circle cx="32" cy="41" r="1.6" fill={ink} />
      <g className="chest-lid">
        <path d="M10 32v-6q0-12 22-12t22 12v6z" fill={wood} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M18 31V17.6M46 31V17.6" stroke={band} strokeWidth="3" />
        <path d="M14 22q6-6 14-6.6" stroke="#fff" strokeWidth="2" opacity=".45" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const TITLE: Record<Chest["kind"], (c: Chest) => string> = {
  level: (c) => `Coffre du niveau ${c.level}`,
  daily: () => "Coffre des quêtes du jour",
};

// Carte de l'accueil : les coffres à ouvrir, puis l'écran d'ouverture.
export function ChestCard({ chests, onOpened }: { chests: Chest[]; onOpened: () => void }) {
  const [opening, setOpening] = useState(false);
  if (!chests.length && !opening) return null;
  return (
    <>
      {chests.length > 0 && (
        <section className="card chest-card" data-chests={chests.length}>
          <ChestArt kind={chests[0].kind} size={64} />
          <div className="chest-card-text">
            <strong>{chests.length > 1 ? `${chests.length} coffres à ouvrir !` : "Un coffre à ouvrir !"}</strong>
            <span className="muted small">{chests.length > 1 ? "Niveaux atteints et quêtes du jour" : TITLE[chests[0].kind](chests[0])} : pièces, gels de série, et peut-être un skin…</span>
          </div>
          <button type="button" className="btn primary chunky" onClick={() => setOpening(true)}>🎁 Ouvrir</button>
        </section>
      )}
      {opening && <ChestOpener chests={chests} onClose={() => { setOpening(false); onOpened(); }} />}
    </>
  );
}

// Écran d'ouverture : le coffre tremble, on le touche, il s'ouvre et le gain apparaît ; puis le coffre suivant.
export function ChestOpener({ chests, onClose }: { chests: Chest[]; onClose: () => void }) {
  const [list] = useState(chests);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [reward, setReward] = useState<ChestReward | null>(null);
  const [error, setError] = useState<string | null>(null);
  const chest = list[i];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function open() {
    if (phase !== "closed") return;
    setPhase("opening");
    setError(null);
    try {
      const [r] = await Promise.all([openChest(chest.id), new Promise((ok) => setTimeout(ok, 900))]);
      setReward(r);
      setPhase("open");
      play("chest");
      navigator.vibrate?.([30, 40, 60]);
    } catch (e) {
      setError((e as Error).message);
      setPhase("closed");
    }
  }

  function next() {
    setReward(null);
    setPhase("closed");
    setI((n) => n + 1);
  }

  if (!chest) return null;
  const left = list.length - i - 1;
  return (
    <div className="chest-screen" role="dialog" aria-modal="true" aria-label="Ouverture de coffre">
      {phase === "open" && <Confetti count={reward?.skin || reward?.jackpot ? 110 : 60} />}
      <div className="celebrate-card chest-box">
        <span className="celebrate-pill">{TITLE[chest.kind](chest)}{list.length > 1 ? ` · ${i + 1}/${list.length}` : ""}</span>
        <button type="button" className={`chest-tap ${phase}`} onClick={open} disabled={phase !== "closed"} aria-label="Ouvrir le coffre">
          <ChestArt kind={chest.kind} open={phase === "open"} />
        </button>
        {phase === "closed" && <p className="chest-hint">Touche le coffre pour l'ouvrir</p>}
        {phase === "opening" && <p className="chest-hint">…</p>}
        {error && <p className="daily-msg bad">{error}</p>}
        {phase === "open" && reward && <Reward reward={reward} />}
        {phase === "open" && (
          <div className="celebrate-actions">
            {left > 0
              ? <button type="button" className="btn primary" onClick={next} autoFocus>Coffre suivant ({left})</button>
              : <button type="button" className="btn primary" onClick={onClose} autoFocus>Super !</button>}
          </div>
        )}
        {phase === "closed" && <button type="button" className="link small chest-later" onClick={onClose}>Plus tard</button>}
      </div>
    </div>
  );
}

function Reward({ reward }: { reward: ChestReward }) {
  const skin = reward.skin;
  const frame = skin ? ({ id: skin.id, kind: "frame", name: skin.name, description: "", price: 0, style: skin.style, available: true, position: 0 } as ShopItem) : undefined;
  return (
    <ul className="chest-reward" aria-live="polite">
      <li className="chest-gain coins">
        <span className="coin" aria-hidden="true" /> <strong>+{plural(reward.coins, "pièce")}</strong>
        {reward.jackpot && <span className="chest-jackpot">JACKPOT ×3</span>}
      </li>
      {reward.gel && <li className="chest-gain gel">🧊 <strong>+1 gel de série</strong></li>}
      {reward.gel_full && <li className="chest-gain gel muted small">🧊 Gel de série gagné, mais ton stock est plein : +20 pièces à la place</li>}
      {skin && frame && (
        <li className="chest-gain skin">
          <LevelBadge level="★" frame={frame} size={72} />
          <span>
            <strong>Nouveau skin : {skin.name} !</strong>
            {skin.exclusive && <span className="chest-exclusive">Exclusif coffre</span>}
            <Link className="small" to="/boutique">L'équiper dans la boutique ›</Link>
          </span>
        </li>
      )}
    </ul>
  );
}
