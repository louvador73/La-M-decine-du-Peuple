import { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { openChest } from "../api/chests";
import { play } from "../lib/fx";
import { plural } from "../lib/format";
import type { Chest, ChestReward, ShopItem, ChestRarity } from "../types";
import { Confetti } from "./Celebrate";
import { LevelBadge } from "./Cosmetics";

// Coffres dessinés : caisse à cadre métallique cloutée, lumière qui s'échappe, posée sur un coussin.
// Or pour le coffre de niveau, vert canard pour le coffre du jour, bleu glacier avec un trèfle pour le coffre cadeau.
const LOOK: Record<Chest["kind"], Look> = {
  level: { panel: ["#fde68a", "#f59e0b"], metal: ["#a16207", "#713f12"], glow: "#fef08a", cushion: ["#dc2626", "#7f1d1d"], mark: "star" },
  daily: { panel: ["#99f6e4", "#14b8a6"], metal: ["#475569", "#1e293b"], glow: "#5eead4", cushion: ["#e11d48", "#881337"], mark: "check" },
  gift: { panel: ["#e0f2fe", "#7dd3fc"], metal: ["#64748b", "#334155"], glow: "#67e8f9", cushion: ["#2563eb", "#1e3a8a"], mark: "clover" },
};
// Coffres du pass de combat (30/11) : rareté croissante bois → argent → or → légendaire.
type Look = { panel: [string, string]; metal: [string, string]; glow: string; cushion: [string, string]; mark: "star" | "check" | "clover" | "crown" };
export const RARITY: Record<ChestRarity, Look & { name: string }> = {
  bois: { name: "Coffre en bois", panel: ["#d6a56b", "#8b5a2b"], metal: ["#57534e", "#292524"], glow: "#fde68a", cushion: ["#65a30d", "#365314"], mark: "check" },
  argent: { name: "Coffre en argent", panel: ["#f1f5f9", "#94a3b8"], metal: ["#64748b", "#1e293b"], glow: "#e0f2fe", cushion: ["#2563eb", "#1e3a8a"], mark: "star" },
  or: { name: "Coffre en or", panel: ["#fef08a", "#eab308"], metal: ["#b45309", "#78350f"], glow: "#fde047", cushion: ["#b91c1c", "#7f1d1d"], mark: "star" },
  legendaire: { name: "Coffre légendaire", panel: ["#f5d0fe", "#a21caf"], metal: ["#facc15", "#a16207"], glow: "#f0abfc", cushion: ["#4c1d95", "#1e1b4b"], mark: "crown" },
};
const INK = "#1e1b2e";

function Stud({ x, y, metal }: { x: number; y: number; metal: [string, string] }) {
  return (
    <g>
      <rect x={x} y={y} width="6" height="6" rx="1" fill={metal[1]} stroke={INK} strokeWidth="1.1" />
      <path d={`M${x} ${y}L${x + 3} ${y + 3}L${x + 6} ${y}Z`} fill="#fff" opacity=".45" />
      <path d={`M${x} ${y}L${x + 3} ${y + 3}L${x} ${y + 6}Z`} fill={metal[0]} opacity=".9" />
    </g>
  );
}

function Mark({ kind }: { kind: Look["mark"] }) {
  if (kind === "crown") return <path d="M32.2 51.4l-.8-5 2.6 2.2 2-3.2 2 3.2 2.6-2.2-.8 5z" fill="#fde047" stroke={INK} strokeWidth=".8" strokeLinejoin="round" />;
  if (kind === "star") return <path d="M36 45.6l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#fff" stroke={INK} strokeWidth=".7" />;
  if (kind === "check") return <path d="M33.6 49l1.8 1.8 3.2-3.6" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <g>
      {[[0, -1.4], [1.4, 0], [0, 1.4], [-1.4, 0]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={36 + dx} cy={49 + dy} r="1.55" fill="#4ade80" stroke={INK} strokeWidth=".6" />)}
      <circle cx="36" cy="49" r=".7" fill="#166534" />
    </g>
  );
}

export function ChestArt({ kind, rarity, open = false, size = 140 }: { kind: Chest["kind"]; rarity?: ChestRarity | null; open?: boolean; size?: number }) {
  const k = (rarity && RARITY[rarity]) || LOOK[kind] || LOOK.gift;
  const u = useId().replace(/:/g, "");
  return (
    <svg className={"chest-art" + (open ? " open" : "") + (rarity ? ` rarity-${rarity}` : "")} width={size} height={size * 80 / 72} viewBox="0 0 72 80" aria-hidden="true">
      <defs>
        <linearGradient id={`pn${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={k.panel[0]} /><stop offset="1" stopColor={k.panel[1]} /></linearGradient>
        <linearGradient id={`mt${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={k.metal[0]} /><stop offset="1" stopColor={k.metal[1]} /></linearGradient>
        <linearGradient id={`cu${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={k.cushion[0]} /><stop offset="1" stopColor={k.cushion[1]} /></linearGradient>
        <radialGradient id={`gl${u}`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor={k.glow} /><stop offset="1" stopColor={k.glow} stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M6 66q30-7 60 0l2 6q-32 6-64 0z" fill={`url(#cu${u})`} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M7 67q29-5 58 0" stroke="#fbbf24" strokeWidth="1.2" fill="none" />
      <g fill="#fbbf24" stroke={INK} strokeWidth=".7"><path d="M4 70l-2 6 3-1z" /><path d="M68 70l2 6-3-1z" /></g>
      <ellipse className="chest-glow" cx="36" cy="38" rx="30" ry="16" fill={`url(#gl${u})`} />
      <path d="M10 39h52v22a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill={`url(#mt${u})`} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 42h40v17H16z" fill={`url(#pn${u})`} stroke={INK} strokeWidth="1.2" />
      <path d="M16 42h40l-3 3H19z" fill="#fff" opacity=".35" />
      <path d="M30 42h12v12l-6 4-6-4z" fill={`url(#mt${u})`} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <Mark kind={k.mark} />
      <Stud x={10.5} y={39.5} metal={k.metal} /><Stud x={55.5} y={39.5} metal={k.metal} />
      <Stud x={10.5} y={57.5} metal={k.metal} /><Stud x={55.5} y={57.5} metal={k.metal} />
      <g className="chest-lid">
        <path d="M10 38V27q0-12 26-12t26 12v11z" fill={`url(#mt${u})`} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M17 36V28q0-7 19-7t19 7v8z" fill={`url(#pn${u})`} stroke={INK} strokeWidth="1.2" />
        <path d="M19 29q4-5 15-5.6" stroke="#fff" strokeWidth="1.6" opacity=".6" fill="none" strokeLinecap="round" />
        <Stud x={10.5} y={30.5} metal={k.metal} /><Stud x={55.5} y={30.5} metal={k.metal} /><Stud x={33} y={14.5} metal={k.metal} />
      </g>
      <path className="chest-seam" d="M12 38.6h48" stroke={k.glow} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

const TITLE: Record<Chest["kind"], (c: Chest) => string> = {
  level: (c) => `Coffre du niveau ${c.level}`,
  daily: () => "Coffre des quêtes du jour",
  gift: (c) => c.title ?? "Coffre cadeau",
};

// Carte de l'accueil : les coffres à ouvrir, puis l'écran d'ouverture.
export function ChestCard({ chests, onOpened }: { chests: Chest[]; onOpened: () => void }) {
  const [opening, setOpening] = useState(false);
  if (!chests.length && !opening) return null;
  return (
    <>
      {chests.length > 0 && (
        <section className="card chest-card" data-chests={chests.length}>
          <ChestArt kind={chests[0].kind} rarity={chests[0].rarity} size={64} />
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
          <ChestArt kind={chest.kind} rarity={chest.rarity} open={phase === "open"} size={180} />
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
