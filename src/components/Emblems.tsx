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
  // Président de l'ECG : la faluche, béret de velours noir couvert de pin's, ruban rouge de médecine
  // en V jusqu'au blason, et l'insigne doré qui pend.
  faluche: (
    <>
      <path d="M49 36l5 17-4-3-3 4-2-16z" fill="#dc2626" {...line} strokeWidth="2.2" />
      <path d="m51 50 1.8 2.6 3.2-.4-1.8 2.7 1.8 2.7-3.2-.4-1.8 2.6-1.8-2.6-3.2.4 1.8-2.7-1.8-2.7 3.2.4z" fill="#fbbf24" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M3 30Q5 13 32 11q27 2 29 19-7 12-29 12T3 30z" fill="#27273a" {...line} />
      <ellipse cx="32" cy="11.5" rx="3.5" ry="2" fill="#27273a" stroke={INK} strokeWidth="2" />
      <path d="M12 21q6-7 16-9" stroke="#fff" strokeWidth="3" opacity=".22" fill="none" strokeLinecap="round" />
      <path d="M15 13q8 9 13 18l4-1q-6-11-13-19z" fill="#dc2626" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M49 13q-8 9-13 18l-4-1q6-11 13-19z" fill="#dc2626" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M26 28h12v5.5q0 4.5-6 6.5-6-2-6-6.5z" fill="#b91c1c" stroke="#fbbf24" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M27.5 33.5h2l1-2.5 1.5 5 1.2-3.5.8 1h1.5" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="10" cy="28" r="2.8" fill="#fbbf24" stroke={INK} strokeWidth="1.3" />
      <rect x="14" y="19" width="5" height="5" rx="1" fill="#3b82f6" stroke={INK} strokeWidth="1.3" transform="rotate(-12 16.5 21.5)" />
      <circle cx="20" cy="29" r="2.6" fill="#f472b6" stroke={INK} strokeWidth="1.3" />
      <rect x="9" y="33" width="6" height="3.5" rx="1" fill="#22c55e" stroke={INK} strokeWidth="1.3" />
      <path d="M23 15.5l1.5 1.5-1.5 1.5-1.5-1.5z" fill="#fbbf24" stroke={INK} strokeWidth="1.1" />
      <circle cx="40" cy="18" r="3.6" fill="#fff" stroke={INK} strokeWidth="1.3" />
      <path d="M37.3 18h1.2l.8-2 1.1 4 .9-3 .6 1h1.1" fill="none" stroke="#dc2626" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M47 26.5c-2.6-2-3.9-3.3-3.9-4.9a2 2 0 0 1 3.9-.6 2 2 0 0 1 3.9.6c0 1.6-1.3 2.9-3.9 4.9z" fill="#ef4444" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="m54 27 .9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z" fill="#fbbf24" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      <rect x="41" y="31" width="5" height="4" rx="1" fill="#a855f7" stroke={INK} strokeWidth="1.3" />
      <circle cx="51" cy="19" r="2.2" fill="#f97316" stroke={INK} strokeWidth="1.2" />
      <path d="M33 15h4v3h-4z" fill="#e5e7eb" stroke={INK} strokeWidth="1.1" />
    </>
  ),
};

export function Emblem({ name, className }: { name: string; className?: string }) {
  const art = EMBLEMS[name];
  if (!art) return null;
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">{art}</svg>;
}
