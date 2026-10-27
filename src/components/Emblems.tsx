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
  // Kylian : avatar cartoon d'attaquant en maillot bleu n° 10, qui remplit tout le badge.
  kylian: (
    <>
      <defs>
        <radialGradient id="kyl-bg" cx="50%" cy="30%" r="75%"><stop offset="0" stopColor="#7dd3fc" /><stop offset=".6" stopColor="#2563eb" /><stop offset="1" stopColor="#1e3a8a" /></radialGradient>
        <linearGradient id="kyl-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c18a62" /><stop offset="1" stopColor="#a8734d" /></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#kyl-bg)" />
      <path d="M0 30 18 0h6L4 34zM64 30 46 0h-6l20 34z" fill="#fff" opacity=".18" />
      <g fill="#fff" opacity=".9"><circle cx="9" cy="10" r="1.4" /><circle cx="55" cy="12" r="1.2" /><circle cx="50" cy="5" r=".9" /><circle cx="14" cy="4" r=".9" /></g>
      <path d="M2 66q1-14 18-18l12 6 12-6q17 4 18 18z" fill="#1e3a8a" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M20 48q-3 6-4 18M44 48q3 6 4 18" stroke="#1e40af" strokeWidth="2" fill="none" />
      <path d="M25 46.5 32 55l7-8.5" fill="#a8734d" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M25 46.5 32 55l7-8.5" fill="none" stroke="#dc2626" strokeWidth="1" strokeLinejoin="round" transform="translate(0 1.6)" />
      <path d="m12.5 53.5.9 1.9 2.1.3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2.1-.3zM18 52l.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.8-1.6.8.3-1.8-1.3-1.2 1.8-.3z" fill="#fbbf24" stroke={INK} strokeWidth=".8" strokeLinejoin="round" />
      <text x="46" y="62" textAnchor="middle" fontSize="9" fontWeight="900" fontFamily="'Arial Black', Impact, system-ui, sans-serif" fill="#fff" stroke={INK} strokeWidth="1.6" paintOrder="stroke">10</text>
      <path d="M26.5 39h11v8.5q-5.5 3-11 0z" fill="#956243" stroke={INK} strokeWidth="2" strokeLinejoin="round" /><path d="M27 41q5 2.4 10 0" stroke="#6b4029" strokeWidth="1.2" opacity=".5" fill="none" />
      <ellipse cx="17.6" cy="28.5" rx="3.6" ry="4.6" fill="url(#kyl-skin)" stroke={INK} strokeWidth="2.4" />
      <ellipse cx="46.4" cy="28.5" rx="3.6" ry="4.6" fill="url(#kyl-skin)" stroke={INK} strokeWidth="2.4" />
      <path d="M17.8 27q1 1.5 0 3M46.2 27q-1 1.5 0 3" stroke="#7c4d31" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M32 8.5c-9 0-14.5 6.5-14.5 15.5 0 6 1.5 11 4.5 14.5 2.8 3.2 6.3 4.8 10 4.8s7.2-1.6 10-4.8c3-3.5 4.5-8.5 4.5-14.5C46.5 15 41 8.5 32 8.5z" fill="url(#kyl-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M17.6 24.5c-1.2-10 4.6-16.6 14.4-16.6s15.6 6.6 14.4 16.6c-.8-3.4-2.2-5.8-4.4-7-3 1.2-6.4 1.7-10 1.6-3.6.1-7-.4-10-1.6-2.2 1.2-3.6 3.6-4.4 7z" fill="#1f140d" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M18.3 24.6q-.3 3 .4 5.4l1.6-.4q-.4-2.6.1-6.4zM45.7 24.6q.3 3-.4 5.4l-1.6-.4q.4-2.6-.1-6.4z" fill="#1f140d" opacity=".75" />
      <g fill="#3a2618"><circle cx="24" cy="12.5" r="1.3" /><circle cx="28.5" cy="10.6" r="1.3" /><circle cx="33" cy="10" r="1.3" /><circle cx="37.6" cy="10.8" r="1.3" /><circle cx="41.6" cy="13" r="1.3" /><circle cx="21.4" cy="16.4" r="1.1" /><circle cx="26.2" cy="14.8" r="1.2" /><circle cx="31" cy="13.9" r="1.2" /><circle cx="35.8" cy="14.2" r="1.2" /><circle cx="40.2" cy="15.6" r="1.1" /><circle cx="43.4" cy="17.2" r="1" /></g>
      <path d="M23 11.8q4-3 9.5-3.2" stroke="#fff" strokeWidth="1.6" opacity=".22" fill="none" strokeLinecap="round" />
      
      <path d="M23.2 23.4q2.9-2.2 6.1-.9M40.8 23.4q-2.9-2.2-6.1-.9" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="26.6" cy="27.3" rx="2.5" ry="2.1" fill="#fff" stroke={INK} strokeWidth=".8" />
      <ellipse cx="37.4" cy="27.3" rx="2.5" ry="2.1" fill="#fff" stroke={INK} strokeWidth=".8" />
      <circle cx="27" cy="27.4" r="1.6" fill="#3b2314" /><circle cx="37" cy="27.4" r="1.6" fill="#3b2314" /><circle cx="27" cy="27.4" r=".8" fill="#0b0a10" /><circle cx="37" cy="27.4" r=".8" fill="#0b0a10" />
      <circle cx="27.6" cy="26.7" r=".55" fill="#fff" /><circle cx="37.6" cy="26.7" r=".55" fill="#fff" /><path d="M24.2 25.4q2.4-1.4 4.8 0M35 25.4q2.4-1.4 4.8 0" stroke={INK} strokeWidth=".9" fill="none" strokeLinecap="round" />
      <path d="M31 29q-.3 2.4-1.2 3.3" stroke="#7c4d31" strokeWidth="1" fill="none" strokeLinecap="round" /><path d="M29 32.6q.9 1.1 3 1 2.1.1 3-1" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round" /><ellipse cx="32" cy="32.4" rx="2.6" ry="1.3" fill="#956243" opacity=".5" />
      <path d="M24.8 34.6q7.2 7.2 14.4 0z" fill="#3b0d14" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><path d="M25.6 35.2h12.8q-.6 1.8-1.6 2.6h-9.6q-1-.8-1.6-2.6z" fill="#fff" />
      
      <path d="M28.6 39.2q3.4 1.4 6.8 0q-3.4-1.6-6.8 0z" fill="#e11d48" opacity=".8" />
      <ellipse cx="22.5" cy="32.5" rx="2.4" ry="1.4" fill="#e11d48" opacity=".18" /><ellipse cx="41.5" cy="32.5" rx="2.4" ry="1.4" fill="#e11d48" opacity=".18" />
    </>
  ),
  // Pionnier : médaille d'or « OG » des inscrits d'avant la saison 1, rubans bleu et rouge.
  pionnier: (
    <>
      <path d="M17 1h11l7 21H24z" fill="#2563eb" {...line} strokeWidth="2.4" />
      <path d="M47 1H36l-7 21h11z" fill="#dc2626" {...line} strokeWidth="2.4" />
      <path d="M24 1h4l7 21h-4z" fill="#fff" opacity=".5" />
      <circle cx="32" cy="40" r="21" fill="#fbbf24" {...line} />
      <circle cx="32" cy="40" r="15.5" fill="#f59e0b" stroke="#fde68a" strokeWidth="2" />
      <path d="M19.5 46q-3-7 1-14M44.5 46q3-7-1-14" stroke="#b45309" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M18.6 41.5l-3-1.2M18.8 36.8l-2.8-2M21 32.6l-2-2.6M45.4 41.5l3-1.2M45.2 36.8l2.8-2M43 32.6l2-2.6" stroke="#b45309" strokeWidth="2.2" strokeLinecap="round" />
      <text x="32" y="45.5" textAnchor="middle" fontSize="15" fontWeight="900" fontFamily="'Arial Black', Impact, system-ui, sans-serif"
        fill="#fff" stroke={INK} strokeWidth="2.2" paintOrder="stroke" strokeLinejoin="round">OG</text>
      <path d="M17 31q5-9 15-10" stroke="#fff" strokeWidth="2.6" opacity=".55" fill="none" strokeLinecap="round" />
      <path d="m51 22 1.2 2.6 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z" fill="#fff" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    </>
  ),
};

export function Emblem({ name, className }: { name: string; className?: string }) {
  const art = EMBLEMS[name];
  if (!art) return null;
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">{art}</svg>;
}
