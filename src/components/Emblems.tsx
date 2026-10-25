import type { ReactNode } from "react";

// Emblèmes cartoon des cadres de la boutique, tous dans le même style : contour sombre épais,
// aplats de couleur, petits reflets blancs. Dessinés sur 64 × 64.
const INK = "#1e1b2e";

const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export const EMBLEMS: Record<string, ReactNode> = {
  // Rat de la BUMP : un rat à lunettes qui dépasse de son livre.
  rat: (
    <>
      <circle cx="17" cy="15" r="9" fill="#9ca3af" {...line} />
      <circle cx="47" cy="15" r="9" fill="#9ca3af" {...line} />
      <circle cx="17" cy="15" r="4.5" fill="#f9a8d4" />
      <circle cx="47" cy="15" r="4.5" fill="#f9a8d4" />
      <ellipse cx="32" cy="29" rx="17" ry="15" fill="#9ca3af" {...line} />
      <ellipse cx="32" cy="36" rx="8" ry="6" fill="#d1d5db" stroke={INK} strokeWidth="2" />
      <ellipse cx="32" cy="32.5" rx="3.2" ry="2.3" fill="#f472b6" stroke={INK} strokeWidth="2" />
      <circle cx="25" cy="26" r="2.8" fill={INK} />
      <circle cx="39" cy="26" r="2.8" fill={INK} />
      <circle cx="26" cy="25" r="1" fill="#fff" />
      <circle cx="40" cy="25" r="1" fill="#fff" />
      <circle cx="25" cy="26" r="5.5" fill="none" stroke={INK} strokeWidth="2.2" />
      <circle cx="39" cy="26" r="5.5" fill="none" stroke={INK} strokeWidth="2.2" />
      <path d="M30.5 26h3" stroke={INK} strokeWidth="2.2" />
      <path d="M24 35 12 33M24 38 12 40M40 35l12-2M40 38l12 2" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M4 46q14-6 28 0 14-6 28 0v14q-14-6-28 0-14-6-28 0z" fill="#92400e" {...line} />
      <path d="M7 45q12-5 25 1v12q-13-6-25-1z" fill="#fde68a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M57 45q-12-5-25 1v12q13-6 25-1z" fill="#fef3c7" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 49q7-2 14 1M12 53q7-2 14 1M38 50q7-3 14-1M38 54q7-3 14-1" stroke="#d97706" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <ellipse cx="22" cy="45" rx="4" ry="3" fill="#9ca3af" stroke={INK} strokeWidth="2" />
      <ellipse cx="42" cy="45" rx="4" ry="3" fill="#9ca3af" stroke={INK} strokeWidth="2" />
      <path d="M19 20q3-4 8-4" stroke="#fff" strokeWidth="2" opacity=".55" fill="none" strokeLinecap="round" />
    </>
  ),
  // 67ers : pastille rouge et blanche, « 67 » en gros chiffres.
  "67": (
    <>
      <circle cx="32" cy="32" r="28" fill="#fff" {...line} />
      <circle cx="32" cy="32" r="21" fill="#dc2626" stroke={INK} strokeWidth="2.5" />
      <path d="M17 22q6-8 16-9" stroke="#fff" strokeWidth="3" opacity=".5" fill="none" strokeLinecap="round" />
      <text x="32" y="41" textAnchor="middle" fontSize="25" fontWeight="900" fontFamily="'Arial Black', Impact, system-ui, sans-serif"
        fill="#fff" stroke={INK} strokeWidth="2.5" paintOrder="stroke" strokeLinejoin="round">67</text>
      <path d="m8 32 1.6-3.4L13 27l-3.4-1.6L8 22l-1.6 3.4L3 27l3.4 1.6zM56 32l1.6-3.4L61 27l-3.4-1.6L56 22l-1.6 3.4L51 27l3.4 1.6z"
        fill="#fbbf24" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" transform="translate(0 6)" />
    </>
  ),
  // Président de l'ECG : la faluche, béret de velours noir au bandeau rouge de médecine, avec ses insignes.
  faluche: (
    <>
      <path d="M48 40l5 18-4-3-3 4-3-17z" fill="#fbbf24" {...line} strokeWidth="2.5" />
      <path d="M43 41l3 17-4-3-4 3 1-17z" fill="#dc2626" {...line} strokeWidth="2.5" />
      <path d="M6 33Q6 13 32 11q26 2 26 22-12 7-26 7T6 33z" fill="#27273a" {...line} />
      <ellipse cx="32" cy="11" rx="3.5" ry="2.2" fill="#27273a" stroke={INK} strokeWidth="2" />
      <path d="M6 33q12 8 26 8t26-8v6q-12 9-26 9T6 39z" fill="#b91c1c" {...line} />
      <path d="M14 22q6-7 15-8" stroke="#fff" strokeWidth="3" opacity=".3" fill="none" strokeLinecap="round" />
      <circle cx="21" cy="27" r="5.5" fill="#fff" stroke={INK} strokeWidth="2" />
      <path d="M16.5 27h2l1.2-3 1.8 6 1.5-4.5 1 1.5h1.5" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M41 30c-4-3-6-5-6-7.5a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 2.5-2 4.5-6 7.5z" fill="#ef4444" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="m31 21 1.2-2.6 2.8-.4-2-2 .5-2.8-2.5 1.3-2.5-1.3.5 2.8-2 2 2.8.4z" fill="#fbbf24" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
    </>
  ),
};

export function Emblem({ name, className }: { name: string; className?: string }) {
  const art = EMBLEMS[name];
  if (!art) return null;
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">{art}</svg>;
}
