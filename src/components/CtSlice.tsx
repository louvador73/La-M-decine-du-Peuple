import { useId } from "react";
import { anchor, labelLayout, TONES, type RadioSlice, type Shape } from "../lib/radio";

function Draw({ s, blurId, k, onClick }: { s: Shape; blurId: string; k: string; onClick?: () => void }) {
  const common = {
    fill: s.fill ? TONES[s.fill] : "none",
    stroke: s.stroke ? TONES[s.stroke] : undefined,
    strokeWidth: s.w,
    strokeLinecap: "round" as const,
    strokeDasharray: s.dash ? "5 4" : undefined,
    opacity: s.op,
    filter: s.blur ? `url(#${blurId})` : undefined,
    onClick,
  };
  if (s.e) {
    const [cx, cy, rx, ry, rot] = s.e;
    return <ellipse key={k} cx={cx} cy={cy} rx={rx} ry={ry} transform={rot ? `rotate(${rot} ${cx} ${cy})` : undefined} {...common} />;
  }
  return <path key={k} d={s.d} {...common} />;
}

// Contour jaune d'une structure (surlignage).
function Outline({ s, k }: { s: Shape; k: string }) {
  const filled = !!s.fill && !(s.stroke && !s.fill);
  const props = { fill: "none", stroke: "#facc15", strokeWidth: filled ? 2.6 : (s.w ?? 3) + 3, strokeOpacity: filled ? 1 : 0.65, strokeLinecap: "round" as const, pointerEvents: "none" as const };
  if (s.e) {
    const [cx, cy, rx, ry, rot] = s.e;
    return <ellipse key={k} cx={cx} cy={cy} rx={rx} ry={ry} transform={rot ? `rotate(${rot} ${cx} ${cy})` : undefined} {...props} />;
  }
  return <path key={k} d={s.d} {...props} />;
}

// Une coupe dessinée : fond, structures (cliquables), numéros, surlignage et repères droite/gauche.
export function CtSlice({ slice, numbers = true, highlight, onPick, arrow = false }: {
  slice: RadioSlice;
  numbers?: boolean;
  highlight?: string | null;
  onPick?: (name: string) => void;
  arrow?: boolean; // flèche vers la structure surlignée (quiz)
}) {
  const uid = useId().replace(/:/g, "");
  const blurId = `blur-${uid}`, grainId = `grain-${uid}`;
  const hl = slice.structures.find((s) => s.name === highlight);
  const [hx, hy] = hl ? anchor(hl) : [0, 0];
  return (
    <svg className="ct-slice" viewBox="0 0 400 300" role="img" aria-label={`${slice.exam} : ${slice.title}`}>
      <defs>
        <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id={grainId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="400" height="300" fill="#000" />
      {slice.layers.map((s, i) => <Draw key={`l${i}`} k={`l${i}`} s={s} blurId={blurId} />)}
      {slice.structures.map((st, i) => (
        <g key={`s${i}`} className={onPick ? "ct-pick" : undefined} data-structure={st.name}>
          {st.shapes.map((s, j) => <Draw key={j} k={`${i}-${j}`} s={s} blurId={blurId} onClick={onPick ? () => onPick(st.name) : undefined} />)}
        </g>
      ))}
      {slice.over?.map((s, i) => <Draw key={`o${i}`} k={`o${i}`} s={s} blurId={blurId} />)}
      <rect width="400" height="300" filter={`url(#${grainId})`} opacity="0.07" pointerEvents="none" />
      {hl?.shapes.map((s, j) => <Outline key={`h${j}`} k={`h${j}`} s={s} />)}
      {hl && arrow && (
        <g pointerEvents="none">
          <path d={`M${hx < 200 ? hx - 40 : hx + 40},${hy - 34} L${hx < 200 ? hx - 8 : hx + 8},${hy - 6}`} stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
          <path d={`M${hx < 200 ? hx - 8 : hx + 8},${hy - 6} l${hx < 200 ? -3 : 3},-11 l${hx < 200 ? -8 : 8},8 Z`} fill="#facc15" />
        </g>
      )}
      {numbers && labelLayout(slice).map((p, i) => {
        const st = slice.structures[i];
        const on = st.name === highlight;
        return (
          <g key={`n${i}`} className="ct-num" onClick={onPick ? () => onPick(st.name) : undefined}>
            {p.line && <path d={`M${p.x},${p.y} L${p.ax},${p.ay}`} stroke={on ? "#facc15" : "#5eead4"} strokeWidth="1" />}
            {p.line && <circle cx={p.ax} cy={p.ay} r="1.6" fill={on ? "#facc15" : "#5eead4"} />}
            <circle cx={p.x} cy={p.y} r="6.5" fill={on ? "#facc15" : "#0f766e"} stroke="#fff" strokeWidth="1" />
            <text x={p.x} y={p.y + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill={on ? "#111" : "#fff"}>{i + 1}</text>
          </g>
        );
      })}
      {slice.view === "axial" ? (
        <g fontSize="12" fontWeight="700" fill="#5eead4" pointerEvents="none">
          <text x="8" y="154">D</text><text x="384" y="154">G</text><text x="190" y="14">Avant</text>
        </g>
      ) : (
        <g fontSize="12" fontWeight="700" fill="#5eead4" pointerEvents="none"><text x="8" y="16">D</text><text x="384" y="16">G</text></g>
      )}
    </svg>
  );
}
