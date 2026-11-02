import { useMemo } from "react";
import { DURATION, TRACES } from "../lib/ecg";

// Bande de rythme sur papier millimétré : 25 mm/s horizontalement, 10 mm/mV verticalement.
const MM_S = 25;
const MM_MV = 10;
const W = DURATION * MM_S;
const H = 32;
const BASE = 20;

export function EcgStrip({ trace, showMarks }: { trace: string; showMarks: boolean }) {
  const data = useMemo(() => TRACES[trace]?.(), [trace]);
  if (!data) return null;
  const step = data.duration / (data.samples.length - 1);
  const gain = data.gain ?? MM_MV;
  const d = data.samples.map((v, i) => `${i ? "L" : "M"}${(i * step * MM_S).toFixed(2)} ${(BASE - v * gain).toFixed(2)}`).join("");
  return (
    <svg className="ecg-strip" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Tracé ECG">
      <rect width={W} height={H} fill="#fff7f8" />
      <g stroke="#f7c9d2" strokeWidth=".1">
        {Array.from({ length: W + 1 }, (_, x) => x % 5 ? <line key={`x${x}`} x1={x} y1={0} x2={x} y2={H} /> : null)}
        {Array.from({ length: H + 1 }, (_, y) => y % 5 ? <line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} /> : null)}
      </g>
      <g stroke="#ee9aab" strokeWidth=".25">
        {Array.from({ length: W / 5 + 1 }, (_, i) => <line key={`X${i}`} x1={i * 5} y1={0} x2={i * 5} y2={H} />)}
        {Array.from({ length: Math.floor(H / 5) + 1 }, (_, i) => <line key={`Y${i}`} x1={0} y1={i * 5} x2={W} y2={i * 5} />)}
      </g>
      {showMarks && data.marks.map((m, i) => {
        // L'étiquette reste dans le cadre : décalée vers la gauche si elle déborderait à droite.
        const w = m.label.length * 1.5 + 2;
        const x = Math.max(0.5, Math.min(m.t0 * MM_S, W - w - 0.5));
        return (
          <g key={i}>
            <rect x={m.t0 * MM_S} y={1} width={(m.t1 - m.t0) * MM_S} height={H - 2} rx={1} fill="#0f766e" opacity=".12" />
            <rect x={x} y={1 + (i % 2) * 4.2} width={w} height={3.6} rx={.8} fill="#0f766e" />
            <text x={x + 1} y={3.7 + (i % 2) * 4.2} fontSize="2.6" fontWeight="700" fill="#fff">{m.label}</text>
          </g>
        );
      })}
      {data.leads.map((l) => (
        <g key={l.label}>
          {l.t > 0 && <line x1={l.t * MM_S} y1={0} x2={l.t * MM_S} y2={H} stroke="#1e1b2e" strokeWidth=".3" strokeDasharray="1 1" />}
          <text x={l.t * MM_S + 1.2} y={H - 1.6} fontSize="3.2" fontWeight="800" fill="#1e1b2e">{l.label}</text>
        </g>
      ))}
      <path d={d} fill="none" stroke="#1e1b2e" strokeWidth=".45" strokeLinejoin="round" />
    </svg>
  );
}
