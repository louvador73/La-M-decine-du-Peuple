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
  // La Barrière : prof d'âge moyen renfrogné, en costume cravate, devant une barrière rouge et blanche.
  barriere: (
    <>
      <defs>
        <radialGradient id="bar-bg" cx="50%" cy="30%" r="80%"><stop offset="0" stopColor="#fde68a"/><stop offset=".65" stopColor="#f59e0b"/><stop offset="1" stopColor="#b45309"/></radialGradient>
        <linearGradient id="bar-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6d3b8"/><stop offset="1" stopColor="#e8b996"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bar-bg)"/>
      <g transform="rotate(-8 32 20)">
        <rect x="-4" y="15" width="72" height="7" rx="1.5" fill="#fff" stroke={INK} strokeWidth="2"/>
        <path d="M2 15h6l-5 7H-3zM16 15h6l-5 7h-6zM30 15h6l-5 7h-6zM44 15h6l-5 7h-6zM58 15h6l-5 7h-6z" fill="#dc2626"/>
        <rect x="-4" y="15" width="72" height="7" rx="1.5" fill="none" stroke={INK} strokeWidth="2"/>
      </g>
      <path d="M2 66q1-14 18-18l12 5 12-5q17 4 18 18z" fill="#374151" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      <path d="M20 48l7.5 12-2.5 6M44 48l-7.5 12 2.5 6" fill="#4b5563" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M24 47 32 61l8-14z" fill="#fff" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M30 49.5h4l-1 2.6 1.8 10.4L32 65l-2.8-2.5L31 52.1z" fill="#9f1239" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M11.5 57.5h6l-.8-2.8-1.6 1.6-1.2-2-1.2 2-1.6-1.4z" fill="#fff" stroke={INK} strokeWidth="1" strokeLinejoin="round"/>
      
      
      <path d="M27 40h10v9q-5 2.5-10 0z" fill="#e8b996" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <ellipse cx="17.8" cy="29" rx="3.4" ry="4.4" fill="url(#bar-skin)" stroke={INK} strokeWidth="2.3"/>
      <ellipse cx="46.2" cy="29" rx="3.4" ry="4.4" fill="url(#bar-skin)" stroke={INK} strokeWidth="2.3"/>
      <path d="M32 10c-8.6 0-14 6.4-14 15.4 0 6.2 1.6 11 4.6 14.2 2.7 2.9 5.9 4.2 9.4 4.2s6.7-1.3 9.4-4.2c3-3.2 4.6-8 4.6-14.2C46 16.4 40.6 10 32 10z" fill="url(#bar-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      
      
      
      
      
      
      
      
      
      
      
      
      
      <path d="M17.6 26c-1.4-10 4.4-16.8 14.4-16.8S47.8 16 46.4 26c-.6-3-1.6-5.4-3.2-6.8-1.6 1.2-3.2 1.4-4.6.6-2 1.4-4.4 1.8-6.6 1-2.2.8-4.6.4-6.6-1-1.4.8-3 .6-4.6-.6-1.6 1.4-2.6 3.8-3.2 6.8z" fill="#6b7280" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M21 17q2-3.4 5-4.6M43 17q-2-3.4-5-4.6M24 19.2q1.4-1.6 3-2.2M40 19.2q-1.4-1.6-3-2.2" stroke="#d1d5db" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <ellipse cx="32" cy="12.6" rx="6.4" ry="3" fill="#f6d3b8" stroke="#4b5563" strokeWidth="1.2"/>
      <path d="M28.6 11.8q2.4-1.4 5.4-.8" stroke="#fff" strokeWidth="1.3" opacity=".7" fill="none" strokeLinecap="round"/>
      <path d="M17.8 26.5q.2 2.4 1 3.6l1.2-.6q-.4-2 0-4.2zM46.2 26.5q-.2 2.4-1 3.6l-1.2-.6q.4-2 0-4.2z" fill="#6b7280"/>
      <path d="M21.5 22.4q3.6-.6 7.6 2.4l-.6 1.4q-3.6-1.8-7.4-1.4zM42.5 22.4q-3.6-.6-7.6 2.4l.6 1.4q3.6-1.8 7.4-1.4z" fill="#4b5563" stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M31 25.5l1 1.5 1-1.5" stroke="#c99576" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M24.6 28.6q2-1.3 4.2 0M35.2 28.6q2-1.3 4.2 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <circle cx="26.7" cy="29.6" r="1.3" fill={INK}/><circle cx="37.3" cy="29.6" r="1.3" fill={INK}/>
      <rect x="22.6" y="30.6" width="8" height="4.2" rx="1.4" fill="#fff" fillOpacity=".25" stroke={INK} strokeWidth="1.6"/>
      <rect x="33.4" y="30.6" width="8" height="4.2" rx="1.4" fill="#fff" fillOpacity=".25" stroke={INK} strokeWidth="1.6"/>
      <path d="M30.6 32.4h2.8M22.6 31.6l-4-1.4M41.4 31.6l4-1.4" stroke={INK} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M30.6 30.4q-.8 3.6 1.4 4.8 2.2-1.2 1.4-4.8" fill="#e3a989" stroke={INK} strokeWidth="1.2" strokeLinejoin="round"/>
      
      <path d="M27.6 37.4q4.4-1.2 8.8 0l-.6 1.3q-3.8-.8-7.6 0z" fill="#4b5563" stroke={INK} strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M28.4 41.2q3.6-2.6 7.2 0" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <ellipse cx="21.8" cy="36.4" rx="2" ry="1.2" fill="#e11d48" opacity=".14"/><ellipse cx="42.2" cy="36.4" rx="2" ry="1.2" fill="#e11d48" opacity=".14"/>
      <path d="M49 5.5q2.5 1.5 2.5 4M55 4q-1.5 2.5-4 2.5M57.5 10q-2.5-1.5-2.5-4M51 12q1.5-2.5 4-2.5" stroke="#dc2626" strokeWidth="2.2" fill="none" strokeLinecap="round" transform="translate(-38 3)"/>
    </>
  ),
  // Oussama : avatar barbu à lunettes, cheveux bouclés, devant la mer.
  oussama: (
    <>
      <defs>
        <linearGradient id="ous-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bae6fd"/><stop offset=".45" stopColor="#7dd3fc"/><stop offset=".46" stopColor="#0369a1"/><stop offset="1" stopColor="#0c4a6e"/></linearGradient>
        <linearGradient id="ous-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7b48f"/><stop offset="1" stopColor="#d49a73"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#ous-bg)"/>
      <circle cx="53" cy="11" r="5" fill="#fde047" stroke={INK} strokeWidth="1.6"/>
      <path d="M0 34q8-3 14 0t14 0M38 33q8-3 14 0t14 0" stroke="#fff" strokeWidth="1.2" opacity=".5" fill="none"/>
      <path d="M0 44q5-6 12-5 4-5 10-3v28H0zM64 42q-6-5-12-3-5-4-10-1v26h22z" fill="#16a34a" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <rect x="3" y="45" width="5" height="4" fill="#fde68a" stroke={INK} strokeWidth="1"/><path d="M2.5 45l3-2.5 3 2.5z" fill="#ea580c" stroke={INK} strokeWidth="1" strokeLinejoin="round"/>
      <rect x="55" y="44" width="6" height="4" fill="#fef3c7" stroke={INK} strokeWidth="1"/><path d="M54.5 44l3.5-2.5 3.5 2.5z" fill="#ea580c" stroke={INK} strokeWidth="1" strokeLinejoin="round"/>
      <path d="M2 66q1-14 18-18l12 4 12-4q17 4 18 18z" fill="#f8fafc" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      <path d="M24 48.5q8 5 16 0" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M14 56q2 4 2 10M50 56q-2 4-2 10" stroke="#cbd5e1" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M26.5 40h11v9.5q-5.5 2.5-11 0z" fill="#d49a73" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <ellipse cx="17.8" cy="29" rx="3.4" ry="4.4" fill="url(#ous-skin)" stroke={INK} strokeWidth="2.3"/>
      <ellipse cx="46.2" cy="29" rx="3.4" ry="4.4" fill="url(#ous-skin)" stroke={INK} strokeWidth="2.3"/>
      <path d="M32 10c-8.6 0-14 6.4-14 15.4 0 6.2 1.6 11 4.6 14.2 2.7 2.9 5.9 4.2 9.4 4.2s6.7-1.3 9.4-4.2c3-3.2 4.6-8 4.6-14.2C46 16.4 40.6 10 32 10z" fill="url(#ous-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M18.4 27q.4 6.4 3.6 11.2c2.8 4 6.2 5.8 10 5.8s7.2-1.8 10-5.8q3.2-4.8 3.6-11.2-1.4 3-2.6 4.4-.8 4.2-3.8 5.8-2.6-1.6-7.2-1.6t-7.2 1.6q-3-1.6-3.8-5.8-1.2-1.4-2.6-4.4z" fill="#1c1917" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M27 36.2q5-2.2 10 0-1.6 1.4-5 1.4t-5-1.4z" fill="#1c1917"/>
      <ellipse cx="32" cy="39.4" rx="6" ry="3.6" fill="#1c1917"/>
      <path d="M28.8 38.2q3.6 1.6 7.4-.8" stroke="#b45c4a" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      
      <g fill="#292524" opacity=".55"><circle cx="24" cy="39" r=".5"/><circle cx="40" cy="39" r=".5"/><circle cx="27" cy="41.5" r=".5"/><circle cx="37" cy="41.5" r=".5"/><circle cx="32" cy="42.6" r=".5"/></g>
      <path d="M17.4 25.6q-2.4-6 0-10 0-4 4-6 2-3.6 6-3.2 2.4-2.4 6-1.4 3.6-1.4 6.2 1.4 4 .2 5.4 3.6 3.6 2 3 6.4 1.8 4.4-.8 9.2-.6-4-2.6-6.4-3.4 1.8-7.4.6-3.6 1.6-7.6 0-3.8 1.4-7.6-.4-2 2.2-2.6 6.2z" fill="#1c1917" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <g fill="none" stroke="#57534e" strokeWidth="1.3" strokeLinecap="round"><path d="M21 13q1.6-1.8 3.4-.8M26 9.6q1.8-1.6 3.6-.4M32 8.4q2-1 3.6.6M38 9.8q2-.6 3.2 1.2M43 13.6q1.8.4 2 2.4M23.4 16.8q1.6-1.4 3.2-.2M30 15.4q1.6-1.2 3.2.2M36.6 15.8q1.8-.8 3 .8"/></g>
      <path d="M23.2 23.2q2.9-1.6 6.1-.6M40.8 23.2q-2.9-1.6-6.1-.6" stroke="#1c1917" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <ellipse cx="26.6" cy="27.6" rx="2.3" ry="1.9" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <ellipse cx="37.4" cy="27.6" rx="2.3" ry="1.9" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <circle cx="26.8" cy="27.7" r="1.4" fill="#3b2314"/><circle cx="37.2" cy="27.7" r="1.4" fill="#3b2314"/>
      <circle cx="27.3" cy="27.1" r=".5" fill="#fff"/><circle cx="37.7" cy="27.1" r=".5" fill="#fff"/>
      <rect x="21.6" y="24.4" width="9.4" height="6.4" rx="2" fill="#fff" fillOpacity=".18" stroke="#78716c" strokeWidth="1.2"/>
      <rect x="33" y="24.4" width="9.4" height="6.4" rx="2" fill="#fff" fillOpacity=".18" stroke="#78716c" strokeWidth="1.2"/>
      <path d="M31 26.4q1-.8 2 0M21.6 26l-3.4-1.2M42.4 26l3.4-1.2" stroke="#78716c" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <path d="M23 25.8l2-1.2M34.4 25.8l2-1.2" stroke="#fff" strokeWidth=".9" opacity=".8" strokeLinecap="round"/>
      <path d="M32.4 28.6q.6 3.4-.6 4.6 1 .6 2 0" stroke="#9a5b3c" strokeWidth="1.1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="22.6" cy="32.4" rx="2" ry="1.1" fill="#e11d48" opacity=".14"/><ellipse cx="41.4" cy="32.4" rx="2" ry="1.1" fill="#e11d48" opacity=".14"/>
    </>
  ),
  // Oussama version Saiyan (25/11, demande de Lounis) : même visage qu'« Oussama » (lunettes, barbe), cheveux dorés
  // en pics, yeux qui brillent, aura verte de puissance, tenue verte à col, pierres qui s'envolent.
  oussama_saiyan: (
    <>
      <defs>
        <radialGradient id="ssj-bg" cx=".5" cy=".55" r=".75"><stop offset="0" stopColor="#166534"/><stop offset=".6" stopColor="#14532d"/><stop offset="1" stopColor="#022c22"/></radialGradient>
        <radialGradient id="ssj-aura" cx=".5" cy=".6" r=".55"><stop offset="0" stopColor="#f0fdf4"/><stop offset=".45" stopColor="#86efac"/><stop offset="1" stopColor="#22c55e" stopOpacity=".85"/></radialGradient>
        <linearGradient id="ssj-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7b48f"/><stop offset="1" stopColor="#d49a73"/></linearGradient>
        <linearGradient id="ssj-hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fef08a"/><stop offset=".55" stopColor="#facc15"/><stop offset="1" stopColor="#eab308"/></linearGradient>
        <radialGradient id="ssj-eye" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff"/><stop offset=".5" stopColor="#ecfccb"/><stop offset="1" stopColor="#a3e635" stopOpacity="0"/></radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#ssj-bg)"/>
      <g fill="#4ade80" opacity=".28"><rect x="3" y="0" width="2.4" height="64"/><rect x="9" y="0" width="1.2" height="64"/><rect x="56" y="0" width="2.6" height="64"/><rect x="61" y="0" width="1.2" height="64"/></g>
      <path d="M32 2q2 5 0 8 4-6 9-7-2 5 0 8 5-4 10-3-4 4-3 8 4-1 7 1-4 3-4 7 4 1 5 5-4 1-5 5 4 3 4 8-4-1-6 2 3 5 2 11-3-3-6-2 1 5-1 10H8q-2-5-1-10-3-1-6 2-1-6 2-11-2-3-6-2 0-5 4-8-1-4-5-5 1-4 5-5 0-4-4-7 3-2 7-1 1-4-3-8 5-1 10 3 2-3 0-8 5 1 9 7-2-3 0-8z" fill="url(#ssj-aura)" opacity=".95"/>
      <path d="M12 8l2 5-2 3 3 4M54 10l-2 4 3 3-2 5M6 30l3 2-1 4 3 2M58 32l-3 2 2 3-3 3" stroke="#f0fdf4" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 40q-3-8 1-15-1 5 2 7 0-6 4-9-1 6 1 9zM54 40q3-8-1-15 1 5-2 7 0-6-4-9 1 6-1 9z" fill="#bbf7d0" opacity=".85"/>
      <g fill="#a8a29e" stroke={INK} strokeWidth="1" strokeLinejoin="round"><path d="M5 50l3-2 3 1-1 3-4 1z"/><path d="M55 46l3-1 2 2-2 3-3-1z"/><path d="M50 6l2-1 1.6 1.4-1 1.8-2-.2z"/></g>
      <path d="M2 66q0-12 9-16 5-2 9-2l12 5 12-5q4 0 9 2 9 4 9 16z" fill="#15803d" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M21 49l11 6 11-6 2 3-13 7-13-7z" fill="#166534" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M32 59v7M14 54q-2 5-2 12M50 54q2 5 2 12" stroke="#14532d" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <path d="M7 55q3-4 8-5" stroke="#4ade80" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity=".8"/>
      <path d="M26.5 40h11v9.5q-5.5 2.5-11 0z" fill="#d49a73" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <ellipse cx="17.8" cy="29" rx="3.4" ry="4.4" fill="url(#ssj-skin)" stroke={INK} strokeWidth="2.3"/>
      <ellipse cx="46.2" cy="29" rx="3.4" ry="4.4" fill="url(#ssj-skin)" stroke={INK} strokeWidth="2.3"/>
      <path d="M32 12c-8.6 0-14 5.4-14 13.4 0 6.2 1.6 11 4.6 14.2 2.7 2.9 5.9 4.2 9.4 4.2s6.7-1.3 9.4-4.2c3-3.2 4.6-8 4.6-14.2C46 17.4 40.6 12 32 12z" fill="url(#ssj-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M18.4 27q.4 6.4 3.6 11.2c2.8 4 6.2 5.8 10 5.8s7.2-1.8 10-5.8q3.2-4.8 3.6-11.2-1.4 3-2.6 4.4-.8 4.2-3.8 5.8-2.6-1.6-7.2-1.6t-7.2 1.6q-3-1.6-3.8-5.8-1.2-1.4-2.6-4.4z" fill="#1c1917" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M26 37.4q6-2.6 12 0l-.8 3.2q-5.2 1.8-10.4 0z" fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M28.6 37v3.6M31.2 36.6v4.2M33.8 36.6v4.2M36.4 37v3.6M26.4 38.9h11.2" stroke={INK} strokeWidth=".6"/>
      <path d="M16.6 24q-4-3-4.6-9 3.4 2.4 6 2.6-2.4-5-1-11 3 4.6 6.4 6.2-.6-5.4 2.6-10.4 1.4 5.2 4.4 7.4 1.2-5.2 5.6-8.6.2 5.6 2.4 8.4 3-4.6 7.6-6-1.8 5-.6 8.4 3.6-2.6 8.2-2.4-3 3.6-3.4 7.4 3-.8 5.6.6-3.6 2.4-4.8 6.4-1.6-3.4-4.4-5-3.4 1.4-7.4.4-3.6 1.4-7.6 0-3.8 1.4-7.4-.4-2.4 1.8-3.4 5.4z" fill="url(#ssj-hair)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M22 11.6q1.4 2.6 3.6 3.6M30 6.4q.6 3.8 2.6 5.6M39.6 6.4q-1.4 3.4-.6 6M47.6 12q-2.4 2-2.8 4.4" stroke="#fefce8" strokeWidth=".8" opacity=".75" fill="none" strokeLinecap="round"/>
      <path d="M21.8 22.4l8 2.4M42.2 22.4l-8 2.4" stroke="#1c1917" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
      
      <ellipse cx="26.6" cy="27.6" rx="2.3" ry="1.7" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <ellipse cx="37.4" cy="27.6" rx="2.3" ry="1.7" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <rect x="21.6" y="24.6" width="9.4" height="6.2" rx="2" fill="#d9f99d" fillOpacity=".45" stroke="#78716c" strokeWidth="1.2"/>
      <rect x="33" y="24.6" width="9.4" height="6.2" rx="2" fill="#d9f99d" fillOpacity=".45" stroke="#78716c" strokeWidth="1.2"/>
      <path d="M31 26.6q1-.8 2 0M21.6 26.2l-3.4-1.2M42.4 26.2l3.4-1.2" stroke="#78716c" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <circle cx="26.3" cy="27.6" r="6.2" fill="url(#ssj-eye)"/><circle cx="37.7" cy="27.6" r="6.2" fill="url(#ssj-eye)"/>
      <path d="M32.4 28.8q.6 3.2-.6 4.4 1 .6 2 0" stroke="#9a5b3c" strokeWidth="1.1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M20.6 33.6l2.4 1.4M43.4 33.6l-2.4 1.4" stroke="#9a5b3c" strokeWidth="1" strokeLinecap="round"/>
    </>
  ),
  // Goggins : coureur de l'extrême en cartoon, crâne rasé, torse nu et musclé, qui te parle droit dans les yeux,
  // sur une pelouse sous un grand ciel bleu.
  goggins: (
    <>
      <defs>
        <linearGradient id="gog-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b82f6"/><stop offset=".55" stopColor="#93c5fd"/><stop offset=".56" stopColor="#4ade80"/><stop offset="1" stopColor="#15803d"/></linearGradient>
        <linearGradient id="gog-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b98260"/><stop offset="1" stopColor="#9c6a4a"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#gog-bg)"/>
      <path d="M44 10q2-3 6-2 3-3 7-1 4 0 4 3H44z" fill="#fff" opacity=".9"/>
      <path d="M0 37q3-6 7-4 2-4 6-2v8H0zM52 36q3-5 7-3 3-2 5 1v8H52z" fill="#166534" stroke={INK} strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M-2 66q0-12 12-16 6-2 10-1l12 2 12-2q4-1 10 1 12 4 12 16z" fill="url(#gog-skin)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M17 57q7-4 14 1M47 57q-7-4-14 1" stroke="#6e4630" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M32 56v10M8 58q3-4 8-5M56 58q-3-4-8-5" stroke="#6e4630" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
      <circle cx="23" cy="60" r=".9" fill="#5c3a26"/><circle cx="41" cy="60" r=".9" fill="#5c3a26"/>
      <path d="M14 53q5-1.6 9-1M50 53q-5-1.6-9-1" stroke="#e2b394" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".8"/>
      <path d="M26 40h12l1.2 9.6q-7.2 3.6-14.4 0z" fill="#9c6a4a" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M26.4 47q3-2.6 5.6-1M37.6 47q-3-2.6-5.6-1" stroke="#6e4630" strokeWidth="1.1" fill="none" strokeLinecap="round"/>
      <ellipse cx="17.8" cy="28.5" rx="3.2" ry="4.4" fill="url(#gog-skin)" stroke={INK} strokeWidth="2.3"/>
      <ellipse cx="46.2" cy="28.5" rx="3.2" ry="4.4" fill="url(#gog-skin)" stroke={INK} strokeWidth="2.3"/>
      <path d="M32 6.5c-9 0-14.4 6.8-14.4 16.6 0 6.6 1.6 11.6 4.6 15 2.8 3.2 6.2 4.6 9.8 4.6s7-1.4 9.8-4.6c3-3.4 4.6-8.4 4.6-15C46.4 13.3 41 6.5 32 6.5z" fill="url(#gog-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M22.4 12.6q4-4 10-4.2M25 15.2q2.6-2.4 6-2.8" stroke="#e7b896" strokeWidth="1.9" fill="none" strokeLinecap="round"/>
      <path d="M25.6 16.8q6.4-1.6 12.8 0M26.8 19q5.2-1.2 10.4 0" stroke="#7a4f36" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M21.6 23.4q3.8-1.8 7.8.2l-.4 1.4q-3.6-1.2-7 .2zM42.4 23.4q-3.8-1.8-7.8.2l.4 1.4q3.6-1.2 7 .2z" fill="#2b1a10" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
      <path d="M30.6 22.2q1.4 1.2 2.8 0" stroke="#7a4f36" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <ellipse cx="26.4" cy="27.2" rx="2.6" ry="1.9" fill="#fff" stroke={INK} strokeWidth="1"/>
      <ellipse cx="37.6" cy="27.2" rx="2.6" ry="1.9" fill="#fff" stroke={INK} strokeWidth="1"/>
      <circle cx="26.6" cy="27.3" r="1.3" fill="#2b1a10"/><circle cx="37.4" cy="27.3" r="1.3" fill="#2b1a10"/>
      <circle cx="27" cy="26.8" r=".45" fill="#fff"/><circle cx="37.8" cy="26.8" r=".45" fill="#fff"/>
      <path d="M23.8 29.6q2.6 1 5.2 0M34.9 29.6q2.6 1 5.2 0" stroke="#7a4f36" strokeWidth=".9" fill="none" strokeLinecap="round"/>
      <path d="M31.2 27.6q-.4 3.2-1.8 4.6 1.4 1.4 2.6.8 1.2.6 2.6-.8-1.4-1.4-1.8-4.6" fill="#a87150" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
      <path d="M26.2 31.4q.4 2.8 2 4.2M37.8 31.4q-.4 2.8-2 4.2" stroke="#7a4f36" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M28.6 35.8q3.4-.9 6.8 0-.3 3.6-3.4 3.8-3.1-.2-3.4-3.8z" fill="#5b1d1d" stroke={INK} strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M29.2 36q2.8-.6 5.6 0l-.3 1q-2.5-.4-5 0z" fill="#fff"/>
      <path d="M30.4 38.6q1.6.6 3.2 0" stroke="#e11d48" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity=".7"/>
      <path d="M46.6 14.6q1.6 2.4 0 3.6-1.6-1.2 0-3.6z" fill="#e0f2fe" stroke={INK} strokeWidth=".9" strokeLinejoin="round"/>
    </>
  ),
  // Mme Baddie : femme d'une quarantaine d'années, blonde au brushing parfait, lunettes de soleil roses dans les cheveux,
  // eye-liner, lèvres glossy, créoles dorées, ongles roses façon 💅, étoiles et « slayyyy » (demandée par Lounis le 08/11).
  baddie: (
    <>
      <defs>
        <linearGradient id="bad-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdf2f8"/><stop offset=".5" stopColor="#f9a8d4"/><stop offset="1" stopColor="#ec4899"/></linearGradient>
        <linearGradient id="bad-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6cfb4"/><stop offset="1" stopColor="#e9b08f"/></linearGradient>
        <linearGradient id="bad-hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a"/><stop offset=".6" stopColor="#facc15"/><stop offset="1" stopColor="#eab308"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bad-bg)"/>
      <g fill="#fff" stroke={INK} strokeWidth=".8" strokeLinejoin="round">
        <path d="M9 10.5l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z"/>
        <path d="M56 17l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>
        <path d="M7.5 36l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" fill="#fde047"/>
        <path d="M57.5 31l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" fill="#fde047"/>
      </g>
      <path d="M32 4.5c-12.4 0-19.6 8.2-20 19.4-.4 9.2-1.2 18-4 26.4 3.4 3.2 8.6 3.8 11.6 1.8L19 38h26l-.6 14.1c3 2 8.2 1.4 11.6-1.8-2.8-8.4-3.6-17.2-4-26.4C51.6 12.7 44.4 4.5 32 4.5z" fill="url(#bad-hair)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M2 66q1-14 18-18l12 4 12-4q17 4 18 18z" fill="#18181b" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      <path d="M26.5 40h11v9.5q-5.5 2.5-11 0z" fill="#e9b08f" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M23.5 49.5q8.5 7 17 0" stroke="#fbbf24" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M32 55.6l1.4 1.6-1.4 1.6-1.4-1.6z" fill="#fde047" stroke={INK} strokeWidth=".8" strokeLinejoin="round"/>
      <path d="M32 10c-8.6 0-14 6.4-14 15.4 0 6.2 1.6 11 4.6 14.2 2.7 2.9 5.9 4.2 9.4 4.2s6.7-1.3 9.4-4.2c3-3.2 4.6-8 4.6-14.2C46 16.4 40.6 10 32 10z" fill="url(#bad-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M17.2 28.5c-1.2-11.6 5-19.2 15.2-19.2 9.4 0 15 6.6 14.4 17.2-1.4-4.6-3.4-7.6-6.2-9.2-4.4 3-11.6 3.2-17.8-1.6-2.6 2.8-4.6 7.2-5.6 12.8z" fill="url(#bad-hair)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M17.6 24q-2.2 12-.4 22 1 3.4 3.4 5.2l-.4-10.4q-1.6-8.4-.6-15.2zM46.6 22q2.2 13 .2 24-1 3.4-3.4 5.2l.4-10.4q1.6-8.4.4-15.2z" fill="url(#bad-hair)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <circle cx="19.4" cy="39.6" r="3" fill="none" stroke={INK} strokeWidth="2.4"/><circle cx="19.4" cy="39.6" r="3" fill="none" stroke="#fbbf24" strokeWidth="1.2"/>
      <circle cx="44.6" cy="39.6" r="3" fill="none" stroke={INK} strokeWidth="2.4"/><circle cx="44.6" cy="39.6" r="3" fill="none" stroke="#fbbf24" strokeWidth="1.2"/>
      <path d="M24 13.4q5-2.6 11.4-1.8M21.2 18.6q2.4-3.4 6-4.6M38.8 13q3.8 1.4 5.6 4.6M18.6 33q-.6 5 .6 9.6M45.6 31q.6 5-.4 9.6" stroke="#fef9c3" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity=".9"/>
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M21.2 8.6q4.4-1 9 .2l-.4 3.2q-4 1.2-8.2-.4z" fill="#be185d"/>
        <path d="M42.8 8.6q-4.4-1-9 .2l.4 3.2q4 1.2 8.2-.4z" fill="#be185d"/>
        <path d="M30.2 9.2q1.8-.8 3.6 0" fill="none"/>
      </g>
      <path d="M22.6 9.8l2.2-.6M35.4 9.6l2.2-.4" stroke="#fff" strokeWidth=".9" opacity=".8" strokeLinecap="round"/>
      <path d="M22.4 22.4q3.4-2.6 7.4-.6M41.6 22.4q-3.4-2.6-7.4-.6" stroke="#78350f" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <ellipse cx="26.4" cy="25.8" rx="3.6" ry="1.8" fill="#f472b6" opacity=".55"/>
      <ellipse cx="37.6" cy="25.8" rx="3.6" ry="1.8" fill="#f472b6" opacity=".55"/>
      <ellipse cx="26.4" cy="27.8" rx="2.4" ry="1.7" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <ellipse cx="37.6" cy="27.8" rx="2.4" ry="1.7" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <circle cx="26.6" cy="27.9" r="1.3" fill="#1d4ed8"/><circle cx="37.4" cy="27.9" r="1.3" fill="#1d4ed8"/>
      <circle cx="26.6" cy="27.9" r=".6" fill={INK}/><circle cx="37.4" cy="27.9" r=".6" fill={INK}/>
      <circle cx="27.1" cy="27.4" r=".4" fill="#fff"/><circle cx="37.9" cy="27.4" r=".4" fill="#fff"/>
      <path d="M23.6 27.4q2.8-2.2 5.8-.6M40.4 27.4q-2.8-2.2-5.8-.6" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M31.6 29.4q-.4 2.6-1 3.4 1 .7 2.6.2" stroke="#c98a69" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="22.4" cy="33" rx="2.6" ry="1.4" fill="#f43f5e" opacity=".28"/>
      <ellipse cx="41.6" cy="33" rx="2.6" ry="1.4" fill="#f43f5e" opacity=".28"/>
      <path d="M27.4 37q2.2-1.8 4.6-.6 2.4-1.2 4.6.6-1.4 3.4-4.6 3.4T27.4 37z" fill="#db2777" stroke={INK} strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M27.6 37.1q4.4 1.2 8.8 0" stroke="#831843" strokeWidth=".9" fill="none" strokeLinecap="round"/>
      <path d="M30 38.8q1.6.5 2.8 0" stroke="#fff" strokeWidth=".8" fill="none" strokeLinecap="round" opacity=".85"/>
      <circle cx="39.2" cy="35" r=".55" fill="#3f2a1d"/>
      <g stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
        <path d="M45.2 64v-8.4q0-3 2.6-3.4l7.6-.6q2.8.2 2.8 3V64z" fill="#e9b08f"/>
        <path d="M47 53.2v-6.2q0-1.2 1.2-1.2t1.2 1.2v6M49.4 53v-7.4q0-1.2 1.2-1.2t1.2 1.2V53M51.8 53v-6.8q0-1.2 1.2-1.2t1.2 1.2V53M54.2 53.2v-5.2q0-1.2 1.1-1.2t1.1 1.2v5.4" fill="#e9b08f"/>
        <path d="M47 47.2q0-3 1.2-4.2 1.2 1.2 1.2 4.2zM49.4 45.8q0-3 1.2-4.2 1.2 1.2 1.2 4.2zM51.8 46.4q0-3 1.2-4.2 1.2 1.2 1.2 4.2zM54.2 48.2q0-2.8 1.1-4 1.1 1.2 1.1 4z" fill="#ec4899"/>
      </g>
      <path d="M47.7 45.4v-1M50.1 44v-1M52.5 44.6v-1M54.8 46.4v-1" stroke="#fff" strokeWidth=".6" strokeLinecap="round"/>
      <text x="29" y="61" textAnchor="middle" fontSize="7" fontWeight="900" fontStyle="italic" fontFamily="'Arial Black', Impact, system-ui, sans-serif"
        fill="#f9a8d4" stroke={INK} strokeWidth="1.6" paintOrder="stroke" strokeLinejoin="round" transform="rotate(-6 29 59)">slayyyy</text>
    </>
  ),
  // Pr Bélier : parodie (avec son accord, 22/11) d'un prof d'anatomie : brun, cheveux coiffés vers le haut,
  // barbe courte, sourire en coin, chemise blanche, cornes de bélier ; fond de planche d'anatomie (os) et petit squelette.
  belier: (
    <>
      <defs>
        <linearGradient id="bel-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#bae6fd"/></linearGradient>
        <linearGradient id="bel-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1c7a8"/><stop offset="1" stopColor="#e0a987"/></linearGradient>
        <linearGradient id="bel-horn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5e6c8"/><stop offset="1" stopColor="#c9a46a"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bel-bg)"/>
      <path d="M0 8h64M0 16h64M0 24h64M0 32h64M0 40h64M8 0v64M16 0v64M24 0v64M32 0v64M40 0v64M48 0v64M56 0v64" stroke="#7dd3fc" strokeWidth=".4" opacity=".7"/>
      <g fill="#fffbeb" stroke="#64748b" strokeWidth=".8" opacity=".85">
        <path d="M6 5.5a1.6 1.6 0 1 1 1.6 2.2l5.2 5.2a1.6 1.6 0 1 1-2.2 1.6 1.6 1.6 0 1 1-1.6-2.2L3.8 7.1A1.6 1.6 0 1 1 6 5.5z"/>
        <path d="M50 5.5a1.6 1.6 0 1 0-1.6 2.2l-5.2 5.2a1.6 1.6 0 1 0 2.2 1.6 1.6 1.6 0 1 0 1.6-2.2l5.2-5.2A1.6 1.6 0 1 0 50 5.5z" transform="translate(9 0)"/>
        <path d="M3 40a1.5 1.5 0 1 1 1.4-2l7 2a1.5 1.5 0 1 1 .4 2 1.5 1.5 0 1 1-1.8.8l-7-2A1.5 1.5 0 1 1 3 40z"/>
      </g>
      <path d="M2 66q1-14 18-18l12 4 12-4q17 4 18 18z" fill="#f8fafc" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      <path d="M24 48.5l8 9 8-9" fill="#e9b08f" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M22 47.5l5 9 5-5M42 47.5l-5 9-5-5" fill="#f8fafc" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M14 56q2 4 2 10M50 56q-2 4-2 10M32 58v8" stroke="#cbd5e1" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <circle cx="32" cy="61" r=".8" fill="#cbd5e1"/>
      <path d="M26.5 40h11v8q-5.5 3-11 0z" fill="#e0a987" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M23 14C15 8 4 12 4 22c0 8 7 12 12 8 4-3 2-9-2-8-3 1-3 4-1 5" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round"/>
      <path d="M23 14C15 8 4 12 4 22c0 8 7 12 12 8 4-3 2-9-2-8-3 1-3 4-1 5" fill="none" stroke="url(#bel-horn)" strokeWidth="3.6" strokeLinecap="round"/>
      <path d="M41 14c8-6 19-2 19 8 0 8-7 12-12 8-4-3-2-9 2-8 3 1 3 4 1 5" fill="none" stroke={INK} strokeWidth="6.4" strokeLinecap="round"/>
      <path d="M41 14c8-6 19-2 19 8 0 8-7 12-12 8-4-3-2-9 2-8 3 1 3 4 1 5" fill="none" stroke="url(#bel-horn)" strokeWidth="3.6" strokeLinecap="round"/>
      <path d="M17 11.6l-.6 2.2M12 11.4l.4 2.2M7.6 14.4l1.4 1.6M5 19.4l2 .6M5.2 25l2-.4M47 11.6l.6 2.2M52 11.4l-.4 2.2M56.4 14.4l-1.4 1.6M59 19.4l-2 .6M58.8 25l-2-.4" stroke="#a07a45" strokeWidth="1.1" strokeLinecap="round"/>
      <ellipse cx="17.8" cy="29" rx="3.2" ry="4.2" fill="url(#bel-skin)" stroke={INK} strokeWidth="2.2"/>
      <ellipse cx="46.2" cy="29" rx="3.2" ry="4.2" fill="url(#bel-skin)" stroke={INK} strokeWidth="2.2"/>
      <path d="M32 11c-8.6 0-14 6.2-14 15 0 6.2 1.6 11 4.6 14.2 2.7 2.9 5.9 4.2 9.4 4.2s6.7-1.3 9.4-4.2c3-3.2 4.6-8 4.6-14.2C46 17.2 40.6 11 32 11z" fill="url(#bel-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M19 30q.6 6 3.6 9.6c2.7 3.2 5.9 4.4 9.4 4.4s6.7-1.2 9.4-4.4q3-3.6 3.6-9.6-1 3.4-2.4 5-1.6 3.4-4.8 3.4-2.4-1.2-5.8-1.2t-5.8 1.2q-3.2 0-4.8-3.4-1.4-1.6-2.4-5z" fill="#3b2a20" opacity=".55"/>
      <path d="M27.4 35.6q4.6-2.2 9.2 0-1.4.8-4.6.8t-4.6-.8z" fill="#3b2a20" opacity=".7"/>
      <path d="M18 25q-1.6-8 3-12 3-4.6 9-5.4 5-1.8 9.6.8 5 1 6.6 5.4 2.2 4.6-.2 10.6-1.2-4.4-3.4-6.2-5 1.4-10.6-.2-5.4 1.4-9.8-.6-2.8 2.4-4.2 7.6z" fill="#3b2a20" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M24 11q5-3.4 12-2.6M27 13.6q4-2 9.6-1.2M38.6 10.4q3.4 1.4 4.8 4.2" stroke="#6b4c3a" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
      <path d="M22.6 23.6q3.2-1.8 6.6-.8M41.4 23q-3.2-2.2-6.6-.6" stroke="#2a1d16" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <ellipse cx="26.4" cy="27.4" rx="2.3" ry="1.7" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <ellipse cx="37.6" cy="27.2" rx="2.3" ry="1.7" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <circle cx="26.7" cy="27.5" r="1.3" fill="#3b2314"/><circle cx="37.9" cy="27.3" r="1.3" fill="#3b2314"/>
      <circle cx="27.1" cy="27" r=".45" fill="#fff"/><circle cx="38.3" cy="26.8" r=".45" fill="#fff"/>
      <path d="M24.2 29.4q2.2.8 4.4 0M35.4 29.2q2.2.8 4.4 0" stroke="#b07a5a" strokeWidth=".8" fill="none" strokeLinecap="round"/>
      <path d="M32.2 28.4q.6 3.2-.8 4.4 1 .6 2.2 0" stroke="#9a5b3c" strokeWidth="1.1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M28.6 38q3.6 1.4 7-.8" stroke="#7c3f2c" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <g transform="translate(55.4 43) scale(.92)">
        <g stroke={INK} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" fill="#fef3c7">
          <path d="M-4.4-7.2q0-5 4.4-5t4.4 5q0 2.4-1.6 3.4v1.6h-5.6v-1.6q-1.6-1-1.6-3.4z"/>
          <path d="M0-2.2v9.6" fill="none" strokeWidth="1.6"/>
          <path d="M-4 .2q4-1.4 8 0M-4.4 2.4q4.4-1.4 8.8 0M-4 4.6q4-1.2 8 0" fill="none"/>
          <path d="M-4.2-.6l-3.4 4.6-1 4.4M4.2-.6l3.4 4.6 1 4.4" fill="none" strokeWidth="1.3"/>
          <path d="M-3 7.4q3 1.6 6 0l.6 1.6q-3.6 1.6-7.2 0z"/>
          <path d="M-2 9.2l-1.4 5.4M2 9.2l1.4 5.4" fill="none" strokeWidth="1.4"/>
        </g>
        <ellipse cx="-1.8" cy="-7" rx="1.2" ry="1.4" fill={INK}/><ellipse cx="1.8" cy="-7" rx="1.2" ry="1.4" fill={INK}/>
        <path d="M0-5.2l-.6 1.2h1.2z" fill={INK}/>
        <path d="M-1.6-2.8v1.2M0-2.8v1.2M1.6-2.8v1.2" stroke={INK} strokeWidth=".6"/>
      </g>
    </>
  ),
  // Tata Chantal (11/12, demande de Lounis, d'après une photo fournie par Lounis) : « aka CDP, la goat de la direction » :
  // cheveux bruns bouclés et volumineux, grand sourire, écharpe bordeaux, chemise bleu marine à motifs ; pastille « CDP »,
  // petite chèvre couronnée et « GOAT ».
  tata_chantal: (
    <>
      <defs>
        <linearGradient id="tch-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff7ed"/><stop offset=".55" stopColor="#fecdd3"/><stop offset="1" stopColor="#fb7185"/></linearGradient>
        <linearGradient id="tch-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8d5bd"/><stop offset="1" stopColor="#eab595"/></linearGradient>
        <linearGradient id="tch-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6b4330"/><stop offset=".5" stopColor="#4a2c1e"/><stop offset="1" stopColor="#2e1a12"/></linearGradient>
        <linearGradient id="tch-scarf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b4313f"/><stop offset="1" stopColor="#7f1d2a"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#tch-bg)"/>
      <g fill="#fff" opacity=".7">
        <circle cx="6" cy="30" r="1"/><circle cx="58" cy="32" r="1"/><circle cx="5" cy="44" r=".7"/><circle cx="59.5" cy="45" r=".7"/>
      </g>
      <path d="M9.5 50Q6.8 48.4 8 44Q5.9 41.9 7.8 38Q6.1 28.8 9.9 19.8Q8.7 17.4 11.3 17.1Q10.1 14.3 13.1 14.5Q12.4 11.7 15.3 12.2Q15.2 9.6 17.8 10.2Q17.9 7.2 20.7 8.6Q21.3 6 23.7 7.3Q24.7 4.5 27 6.5Q28.3 4.1 30.3 6.1Q32 3.9 33.7 6.1Q35.7 3.8 37 6.5Q39.5 4.1 40.3 7.3Q42.7 6 43.3 8.6Q46 7.5 46.2 10.2Q49.2 9.1 48.7 12.2Q52 11.3 50.9 14.5Q54 14.2 52.7 17.1Q55.6 17.3 54.1 19.8Q58.2 28.8 56.2 38Q58 41.9 56 44Q57.6 48.8 54.5 50Q32 54 9.5 50z" fill="url(#tch-hair)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M2 66q1-14 18-18l12 4 12-4q17 4 18 18z" fill="#1e2a4a" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      <g fill="#f8fafc" opacity=".9">
        <circle cx="8" cy="59" r="1"/><circle cx="13" cy="55" r=".9"/><circle cx="15" cy="61.5" r="1"/><circle cx="51" cy="55" r=".9"/><circle cx="56" cy="59" r="1"/><circle cx="49" cy="61.5" r="1"/>
        <path d="M10.6 62.6l.6-1.4.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6zM52.6 57.6l.6-1.4.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6z"/>
      </g>
      <path d="M26.5 40h11v8q-5.5 3-11 0z" fill="#eab595" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M32 11c-8.4 0-13.6 6.2-13.6 15 0 6.2 1.6 11 4.6 14.2 2.6 2.8 5.7 4.1 9 4.1s6.4-1.3 9-4.1c3-3.2 4.6-8 4.6-14.2C45.6 17.2 40.4 11 32 11z" fill="url(#tch-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M17.4 32Q15 18 22 12.2Q27 7.4 33 7.8Q41.4 7.6 45.4 13.4Q49.2 19.4 46.8 31Q45.4 27.4 45.4 24.2Q43.6 23.4 43.2 20.4Q40.8 21.2 39.2 18.8Q36.6 21 34 19Q31.6 21.4 29 19.6Q26.6 22 24.2 20.6Q23 23.6 20.8 24Q21 27 19.2 28.4Q19 30.6 17.4 32z" fill="url(#tch-hair)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <g stroke="#8a5a40" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity=".9">
        <path d="M24 12.4q3 1.6 2 4.4M30 10.6q2.6 1.4 1.6 4.2M37 10.8q-2.2 1.6-1 4.2M42.6 14q-2.4 1-1.8 3.8"/>
        <path d="M12.6 20q2.4 1.6 1.6 4.4M11 30q2.4 1.4 1.6 4.2M12 41q2.2 1.2 1.4 3.8M51.4 20q-2.4 1.6-1.6 4.4M53 30q-2.4 1.4-1.6 4.2M52 41q-2.2 1.2-1.4 3.8M20 9.6q1.4 2 .2 4M44.4 9.8q-1.4 2-.2 4"/>
      </g>
      <path d="M22.4 23.8q3-1.8 6.4-.8M41.6 23.8q-3-1.8-6.4-.8" stroke="#3b2418" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <ellipse cx="26.4" cy="27.6" rx="2.4" ry="1.8" fill="#fff" stroke={INK} strokeWidth=".9"/>
      <ellipse cx="37.6" cy="27.6" rx="2.4" ry="1.8" fill="#fff" stroke={INK} strokeWidth=".9"/>
      <circle cx="26.6" cy="27.8" r="1.35" fill="#3b2314"/><circle cx="37.4" cy="27.8" r="1.35" fill="#3b2314"/>
      <circle cx="27" cy="27.3" r=".45" fill="#fff"/><circle cx="37.8" cy="27.3" r=".45" fill="#fff"/>
      <path d="M23.8 26.8q2.6-2 5.4-.4M40.2 26.8q-2.6-2-5.4-.4" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round"/>
      <path d="M24.2 29.8q2.2.9 4.4 0M35.4 29.8q2.2.9 4.4 0" stroke="#b07a5a" strokeWidth=".8" fill="none" strokeLinecap="round"/>
      <path d="M32.2 28.6q.4 3-1 4.2 1 .6 2.2 0" stroke="#b9765a" strokeWidth="1.1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <ellipse cx="23.6" cy="33.4" rx="2.6" ry="1.5" fill="#f43f5e" opacity=".3"/>
      <ellipse cx="40.4" cy="33.4" rx="2.6" ry="1.5" fill="#f43f5e" opacity=".3"/>
      <path d="M27 35.8q5 2.2 10 0-1 3.8-5 3.8t-5-3.8z" fill="#7a2230" stroke={INK} strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M27.8 36.1q4.2 1.6 8.4 0l-.4 1q-3.8 1.2-7.6 0z" fill="#fff"/>
      <path d="M25.6 35.2q.6-.2 1 .4M38.4 35.2q-.6-.2-1 .4" stroke="#b9765a" strokeWidth=".8" fill="none" strokeLinecap="round"/>
      <path d="M14 51q8-5.6 18-3 10-2.6 18 3-2 5.4-8 6-5 .4-10-2.4-5 2.8-10 2.4-6-.6-8-6z" fill="url(#tch-scarf)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M33 53.6q4 1.6 4.4 6.6L36 66h-7.6l1.4-7q.8-4.2 3.2-5.4z" fill="url(#tch-scarf)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M18 52.4q6 1.6 11 .4M35.4 52.6q6 1 10.6-.6M31.8 58.4l-.8 6M34.6 58.6l-.2 6" stroke="#5a1220" strokeWidth=".9" fill="none" strokeLinecap="round" opacity=".7"/>
      <g transform="translate(9.6 13.4) rotate(-8)">
        <rect x="0" y="0" width="14" height="7" rx="3.5" fill="#7f1d2a" stroke={INK} strokeWidth="1.2"/>
        <text x="7" y="5.4" textAnchor="middle" fontSize="5.2" fontWeight="900" fontFamily="'Arial Black', Impact, system-ui, sans-serif" fill="#fff">CDP</text>
      </g>
      <g transform="translate(49.4 12.6) scale(.85)">
        <path d="M-4.6-6.4l1.6 2.2 1.4-2.8L0-4.2l1.6-2.8 1.4 2.8 1.6-2.2-.6 3.6h-8z" fill="#fbbf24" stroke={INK} strokeWidth=".9" strokeLinejoin="round"/>
        <path d="M-3.6-2.6q-2.6-2.4-3.6-.4 1.2 1.6 3 1.4M3.6-2.6q2.6-2.4 3.6-.4-1.2 1.6-3 1.4" fill="#f5f5f4" stroke={INK} strokeWidth=".9" strokeLinejoin="round"/>
        <path d="M-3.8-2.8q3.8-1.6 7.6 0 .4 4-1.2 6.6-1.4 1.6-2.6 1.6t-2.6-1.6q-1.6-2.6-1.2-6.6z" fill="#f5f5f4" stroke={INK} strokeWidth="1" strokeLinejoin="round"/>
        <path d="M-1 5.2q1 3.4 2 0" fill="#d6d3d1" stroke={INK} strokeWidth=".8" strokeLinejoin="round"/>
        <circle cx="-1.6" cy=".2" r=".7" fill={INK}/><circle cx="1.6" cy=".2" r=".7" fill={INK}/>
        <path d="M-.6 3q.6.5 1.2 0" stroke={INK} strokeWidth=".7" fill="none" strokeLinecap="round"/>
      </g>
      <text x="49.4" y="23.2" transform="rotate(8 49.4 22)" textAnchor="middle" fontSize="4.6" fontWeight="900" fontFamily="'Arial Black', Impact, system-ui, sans-serif"
        fill="#fbbf24" stroke={INK} strokeWidth="1.3" paintOrder="stroke" strokeLinejoin="round">GOAT</text>
    </>
  ),
  // FerraRaph (11/12, demande de Lounis, d'après une photo fournie par Lounis) : étudiant, brun aux cheveux courts
  // avec une frange décoiffée, air confiant presque arrogant (sourcil, paupières mi-closes, sourire en coin),
  // maillot de foot rose (col en V et bords crème, sans logos de marque) ; derrière lui, soirée chic (sapin rouge, guirlande) avec quatre femmes
  // en robes de soirée, ambiance inspirée d'une photo fournie par Lounis, personnages inventés.
  ferraraph: (
    <>
      <defs>
        <linearGradient id="frp-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7d6c1"/><stop offset="1" stopColor="#e8b598"/></linearGradient>
        <linearGradient id="frp-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4b3328"/><stop offset="1" stopColor="#24170f"/></linearGradient>
        <linearGradient id="frp-jersey" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d9467a"/><stop offset="1" stopColor="#b0275a"/></linearGradient>
        <pattern id="frp-dots" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".45" fill="#fff" opacity=".18"/></pattern>
      </defs>
      <rect width="64" height="64" fill="#1c0a10"/>
      <path d="M0 4q16 6 32 2t32 3" stroke="#3f2a2a" strokeWidth=".5" fill="none"/>
      <g fill="#fde68a"><circle cx="4" cy="5.6" r=".9"/><circle cx="12" cy="7.6" r=".9"/><circle cx="20" cy="7.8" r=".9"/><circle cx="44" cy="6.4" r=".9"/><circle cx="52" cy="7.4" r=".9"/><circle cx="60" cy="8.2" r=".9"/></g>
      <g fill="#b91c1c" stroke="#7f1d1d" strokeWidth=".6" strokeLinejoin="round">
        <path d="M32 2l9 10h-4l10 11h-4l11 13H10l11-13h-4l10-11h-4z"/>
      </g>
      <path d="M22 26l2 1M41 25l2 1M15 33l2 1M47 33l2 1M51 30l2 1M12 30l2 1" stroke="#fca5a5" strokeWidth=".7" strokeLinecap="round"/>
      <path d="M0 52h64v12H0z" fill="#3b2418"/>
      <g transform="translate(7.4 26) scale(.78)">
        <path d="M-3.8 0q-.8-5.6 3.8-5.8 4.6.2 3.8 5.8l.6 7q-4.4 1.6-8.8 0z" fill="#d6b37a" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-1.2 3.6h2.4v3.4h-2.4z" fill="#f3d2b8"/>
        <path d="M-5.4 9.6q.4-3 5.4-3t5.4 3l1.4 32H-6.8z" fill="#dc2626" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-5 9.8q5-1.6 10 0" stroke="#f3d2b8" strokeWidth="1.6" fill="none"/>
        <ellipse cx="0" cy="0" rx="3.2" ry="3.8" fill="#f3d2b8" stroke={INK} strokeWidth="1.1"/>
        <path d="M-3.4-.8q.4-3.8 3.4-4 3 .2 3.4 4-2-2.2-3.4-2.2T-3.4-.8z" fill="#d6b37a"/>
        <path d="M-1.9.2h1M.9.2h1" stroke={INK} strokeWidth=".8" strokeLinecap="round"/>
        <path d="M-.9 2.2q.9.6 1.8 0" stroke="#9f1239" strokeWidth=".7" fill="none" strokeLinecap="round"/>
      </g>
      <g transform="translate(16.4 24.6) scale(.78)">
        <path d="M-3.8 0q-.8-5.6 3.8-5.8 4.6.2 3.8 5.8l.6 7q-4.4 1.6-8.8 0z" fill="#111827" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-1.2 3.6h2.4v3.4h-2.4z" fill="#e9b99a"/>
        <path d="M-5.4 9.6q.4-3 5.4-3t5.4 3l1.4 32H-6.8z" fill="#e5e7eb" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-5 9.8q5-1.6 10 0" stroke="#e9b99a" strokeWidth="1.6" fill="none"/>
        <ellipse cx="0" cy="0" rx="3.2" ry="3.8" fill="#e9b99a" stroke={INK} strokeWidth="1.1"/>
        <path d="M-3.4-.8q.4-3.8 3.4-4 3 .2 3.4 4-2-2.2-3.4-2.2T-3.4-.8z" fill="#111827"/>
        <path d="M-1.9.2h1M.9.2h1" stroke={INK} strokeWidth=".8" strokeLinecap="round"/>
        <path d="M-.9 2.2q.9.6 1.8 0" stroke="#9f1239" strokeWidth=".7" fill="none" strokeLinecap="round"/>
        <path d="M-3.4 14l1 .4M2.4 18l1 .4M-1.6 24l1 .4M3 28l1 .4M-3 32l1 .4" stroke="#fff" strokeWidth=".7" strokeLinecap="round"/>
      </g>
      <g transform="translate(47.6 24.6) scale(.78)">
        <path d="M-4 1.6q-1-7 4-7.2 5 .2 4 7.2-1.4 1-2.4.2-1.6.6-3.2 0-1.2.8-2.4-.2z" fill="#1f1611" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-1.2 3.6h2.4v3.4h-2.4z" fill="#eec3a5"/>
        <path d="M-5.4 9.6q.4-3 5.4-3t5.4 3l1.4 32H-6.8z" fill="#f8fafc" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-5 9.8q5-1.6 10 0" stroke="#eec3a5" strokeWidth="1.6" fill="none"/>
        <ellipse cx="0" cy="0" rx="3.2" ry="3.8" fill="#eec3a5" stroke={INK} strokeWidth="1.1"/>
        <path d="M-3.4-.8q.4-3.8 3.4-4 3 .2 3.4 4-2-2.2-3.4-2.2T-3.4-.8z" fill="#1f1611"/>
        <path d="M-1.9.2h1M.9.2h1" stroke={INK} strokeWidth=".8" strokeLinecap="round"/>
        <path d="M-.9 2.2q.9.6 1.8 0" stroke="#9f1239" strokeWidth=".7" fill="none" strokeLinecap="round"/>
      </g>
      <g transform="translate(56.6 26) scale(.78)">
        <path d="M-3.8 0q-.8-5.6 3.8-5.8 4.6.2 3.8 5.8l.6 7q-4.4 1.6-8.8 0z" fill="#0f0f14" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-1.2 3.6h2.4v3.4h-2.4z" fill="#e7b896"/>
        <path d="M-5.4 9.6q.4-3 5.4-3t5.4 3l1.4 32H-6.8z" fill="#111827" stroke={INK} strokeWidth="1.1" strokeLinejoin="round"/>
        <path d="M-5 9.8q5-1.6 10 0" stroke="#e7b896" strokeWidth="1.6" fill="none"/>
        <ellipse cx="0" cy="0" rx="3.2" ry="3.8" fill="#e7b896" stroke={INK} strokeWidth="1.1"/>
        <path d="M-3.4-.8q.4-3.8 3.4-4 3 .2 3.4 4-2-2.2-3.4-2.2T-3.4-.8z" fill="#0f0f14"/>
        <path d="M-1.9.2h1M.9.2h1" stroke={INK} strokeWidth=".8" strokeLinecap="round"/>
        <path d="M-.9 2.2q.9.6 1.8 0" stroke="#9f1239" strokeWidth=".7" fill="none" strokeLinecap="round"/>
        <path d="M-3.4 14l1 .4M2.4 18l1 .4M-1.6 24l1 .4M3 28l1 .4M-3 32l1 .4" stroke="#f5e6c8" strokeWidth=".7" strokeLinecap="round"/>
      </g>
      <path d="M27.4 38h9.2v9.4q-4.6 1.8-9.2 0z" fill="#e8b598" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M2 66q1-14 18-18l12 3.4 12-3.4q17 4 18 18z" fill="url(#frp-jersey)" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      <path d="M2 66q1-14 18-18l12 3.4 12-3.4q17 4 18 18z" fill="url(#frp-dots)"/>
      <path d="M14 50l18 14 18-14M22 66l10-9 10 9" stroke="#e86a98" strokeWidth="2.4" fill="none" opacity=".55" strokeLinejoin="round"/>
      <path d="M20 48l12 3.4 12-3.4" stroke="#f5efe0" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <path d="M4.6 60q1.4-3.4 4.4-5.6M59.4 60q-1.4-3.4-4.4-5.6" stroke="#f5efe0" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <path d="M24.6 46.6l7.4 8.6 7.4-8.6" fill="#f5efe0" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M27.2 46.8l4.8 5.4 4.8-5.4" fill="#e8b598" stroke={INK} strokeWidth="1.2" strokeLinejoin="round"/>
      <circle cx="43.6" cy="57.6" r="3" fill="#f5efe0" stroke={INK} strokeWidth="1"/>
      <circle cx="43.6" cy="57.6" r="1.7" fill="none" stroke="#c9a227" strokeWidth=".9"/>
      <path d="M41.8 54.6l.6-1.2.6.8.6-1 .6 1 .6-.8.6 1.2z" fill="#c9a227" stroke={INK} strokeWidth=".5" strokeLinejoin="round"/>
      <ellipse cx="19.4" cy="28.4" rx="2.8" ry="3.8" fill="url(#frp-skin)" stroke={INK} strokeWidth="2"/>
      <ellipse cx="44.6" cy="28.4" rx="2.8" ry="3.8" fill="url(#frp-skin)" stroke={INK} strokeWidth="2"/>
      <path d="M32 12c-7.8 0-12.4 5.8-12.4 14 0 6 1.4 10.4 4.2 13.4 2.3 2.5 5.1 3.6 8.2 3.6s5.9-1.1 8.2-3.6c2.8-3 4.2-7.4 4.2-13.4 0-8.2-4.6-14-12.4-14z" fill="url(#frp-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M19.6 26Q17.8 16 22.4 11.2Q21.8 8.4 25 8.6Q26.4 5.8 29.6 7Q32 4.8 34.8 6.6Q38 5.4 39.6 8.2Q43.2 8.2 43.4 11.6Q46.8 15.8 44.6 25.6Q43.4 21.6 41.8 19.6Q41.4 22 39.4 22.6Q39.6 20.4 38.2 19.2Q36.6 22.4 33.4 22.8Q34.6 20.8 34.2 19.4Q31.4 22.2 27.6 22.4Q29 20.6 29 19.2Q26.4 21.6 23.4 21.4Q21.6 23 19.6 26z" fill="url(#frp-hair)" stroke={INK} strokeWidth="2.1" strokeLinejoin="round"/>
      <path d="M24.4 12.6q3-2.6 7-2.4M27 17.4q3.6-4 9-4.4M36.4 10q3.6.6 5.2 3.6M22.4 18.6q1.6-3.6 4.4-5.2M39.6 15.6q1.6 1.8 1.8 4" stroke="#7a5a48" strokeWidth="1.1" fill="none" strokeLinecap="round"/>
      <path d="M22.8 24q3-2.2 6.2-.6M40.8 25.8q-2.8-.6-5.8-.2" stroke="#2a1a12" strokeWidth="1.9" fill="none" strokeLinecap="round"/>
      <ellipse cx="26.6" cy="28" rx="2.2" ry="1.6" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <ellipse cx="37.4" cy="28" rx="2.2" ry="1.6" fill="#fff" stroke={INK} strokeWidth=".8"/>
      <circle cx="27" cy="28.1" r="1.25" fill="#3b2a1d"/><circle cx="37.8" cy="28.1" r="1.25" fill="#3b2a1d"/>
      <circle cx="27.4" cy="27.6" r=".42" fill="#fff"/><circle cx="38.2" cy="27.6" r=".42" fill="#fff"/>
      <path d="M24.2 28q2.4-2.6 4.8-.4v-2H24.2zM39.8 28.2q-2.4-2.4-4.8-.2v-2h4.8z" fill="#f2c8ae"/>
      <path d="M24.2 28q2.4-1.4 4.8-.4M39.8 28.2q-2.4-1.2-4.8-.2" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round"/>
      <path d="M32.2 28.8q.4 3-.8 4.2 1 .6 2.2 0" stroke="#b9765a" strokeWidth="1.1" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M28.4 36.8q3.6.4 6.4-1.2l1.2-1" stroke="#8a3b2c" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </>
  ),
  // Le Cérébelleux (24/11, demande de Lounis) : étudiant lambda de 3e année, brun, cheveux courts, peau claire,
  // maigre, dos et cou très voûtés (cyphose), qui rigole en se frottant les mains ; petit cervelet en haut à gauche.
  cerebelleux: (
    <>
      <defs>
        <linearGradient id="cer-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ecfdf5"/><stop offset="1" stopColor="#a7f3d0"/></linearGradient>
        <linearGradient id="cer-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde2cf"/><stop offset="1" stopColor="#f3c6a8"/></linearGradient>
        <linearGradient id="cer-hood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#94a3b8"/><stop offset="1" stopColor="#64748b"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#cer-bg)"/>
      <g transform="translate(10.5 11)">
        <path d="M0-3.6q-3-2.4-6.4-.6-2.6 1.8-1.8 5 1 3 4.6 3.4 2.4.2 3.6-1.4 1.2 1.6 3.6 1.4 3.6-.4 4.6-3.4.8-3.2-1.8-5-3.4-1.8-6.4.6z" fill="#fbcfe8" stroke={INK} strokeWidth="1.2" strokeLinejoin="round"/>
        <path d="M-6.6-1.4q2.8-1 5.6 0M-7-.2q3 .6 6 .6M-6.4 1.8q2.6 .8 5.2.2M6.6-1.4q-2.8-1-5.6 0M7-.2q-3 .6-6 .6M6.4 1.8q-2.6 .8-5.2.2M0-3.4v6.6" stroke="#be185d" strokeWidth=".7" fill="none" strokeLinecap="round"/>
        <path d="M-1.2 3.6q1.2 2.6 1.2 4.4" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      </g>
      <path d="M11 66 Q10 51 14 43 Q19 34 27 34 Q32 35 33 40 L33 44 Q37 47 39 53 Q41 59 41 66 Z" fill="url(#cer-hood)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M15.6 47q2.6-8 9.6-10.4" stroke="#cbd5e1" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M28.6 34.4 Q31.4 33 34.4 35.4 L35 41.6 Q32.4 43.2 30.2 40.8 Z" fill="url(#cer-skin)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M30.6 30 Q29.6 18 39 16 Q50 15 53 24 Q55.6 31 51.6 38 Q48 43.4 42 42.6 Q34.6 41.6 30.6 30 Z" fill="url(#cer-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M29.6 30 Q27 17 38 14 Q48 12 52.4 19 Q53.6 22 52 24 Q48 20 43 21 Q41 24 37 23 Q35 27 33 30 Z" fill="#5b3a29" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M33 18q4-3 9-3M44 15.4q4 .8 6.6 3.6" stroke="#8a5a40" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <ellipse cx="34" cy="31" rx="2.6" ry="3.4" fill="url(#cer-skin)" stroke={INK} strokeWidth="1.8"/>
      <path d="M40.8 24.2l3.8 1.8M47.4 26l3.8-1.8" stroke="#3b2414" strokeWidth="1.7" strokeLinecap="round"/>
      <path d="M41.6 29q1.6-1.8 3.4 0M47.6 28.8q1.6-1.8 3.2 0" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d="M50.6 30.4q3 2.4 1.4 3.8-1 .4-2 0" stroke="#c98a69" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M41.6 35.6q1.2 2.6 3.4 3.4" stroke="#d9a080" strokeWidth=".9" fill="none" strokeLinecap="round"/>
      <ellipse cx="44" cy="33.2" rx="2.4" ry="1.3" fill="#f43f5e" opacity=".3"/>
      <path d="M43 36.2q4.6-.6 8.6-.2-.8 5-4.4 5.2-3.4.2-4.2-5z" fill="#9f1239" stroke={INK} strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M43.4 36.4q4.2-.2 8 0l-.3 1.3q-3.8.4-7.4 0z" fill="#fff"/>
      <path d="M45 40.2q1.6-1.4 3.6-.2" fill="#fb7185"/>
      <path d="M24 46 Q30 54 40 53" fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round"/>
      <path d="M24 46 Q30 54 40 53" fill="none" stroke="#475569" strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M30 52 Q36 58 44 55.6" fill="none" stroke={INK} strokeWidth="4.8" strokeLinecap="round"/>
      <path d="M30 52 Q36 58 44 55.6" fill="none" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round"/>
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M40.6 50.4 Q42 47 45.6 45.2 L50.4 43.2 Q52 42.8 52.2 44.2 Q52.4 45.4 50.8 46 L53 45.6 Q54.6 45.6 54.4 47 Q54.2 48.2 52.6 48.4 L53.4 48.6 Q54.6 49.2 54 50.4 Q53.4 51.2 52 51 Q50 53.4 46.4 54 Q42.6 54.4 40.6 50.4 Z" fill="#f3c6a8"/>
        <path d="M43.4 54.6 Q44.6 51 48.2 49.4 L53 47.8 Q54.6 47.4 54.8 48.8 Q55 50 53.4 50.6 L55.6 50.4 Q57.2 50.6 56.8 52 Q56.4 53.2 54.8 53.2 L55.6 53.6 Q56.6 54.4 55.8 55.4 Q55 56 53.6 55.6 Q51.2 57.8 47.8 58 Q44.4 58 43.4 54.6 Z" fill="url(#cer-skin)"/>
        <path d="M47 50.8q1.6-1.2 3.2-1.2" fill="none" strokeWidth="1"/>
      </g>
      <path d="M57.4 44q2.2 1.8 1.8 4.4M59.4 41.8q3 2.8 2.2 7.2M40 57.4q1.6 2.4 4.6 2.8" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <text x="52" y="11"  textAnchor="middle" fontSize="7" fontWeight="900" fontFamily="'Arial Black', Impact, system-ui, sans-serif" fill="#fde047" stroke={INK} strokeWidth="1.5" paintOrder="stroke" strokeLinejoin="round" transform="rotate(8 52 9)">héhé</text>
    </>
  ),
  // Érythro-Héros (30/11, skin du dernier palier du pass de combat de la saison 2, pneumo-hémato) : globule rouge
  // biconcave en héros, cape rouge, poumons roses en guise d'ailes, bulle « O₂ ». Dessin original.
  erythro: (
    <>
      <defs>
        <radialGradient id="ery-bg" cx=".5" cy=".4" r=".7"><stop offset="0" stopColor="#fff1f2"/><stop offset="1" stopColor="#fecdd3"/></radialGradient>
        <radialGradient id="ery-cell" cx=".45" cy=".4" r=".65"><stop offset="0" stopColor="#f87171"/><stop offset="1" stopColor="#b91c1c"/></radialGradient>
        <linearGradient id="ery-lung" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbcfe8"/><stop offset="1" stopColor="#f472b6"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#ery-bg)"/>
      <path d="M32 6l2 4 4.4.6-3.2 3 .8 4.4L32 16l-4 2 .8-4.4-3.2-3 4.4-.6z" fill="#fde047" stroke={INK} strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M17 30 Q10 44 8 62 L56 62 Q54 44 47 30 Z" fill="#dc2626" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M20 36 Q15 48 14 60M44 36 Q49 48 50 60" stroke="#991b1b" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <path d="M15 27 Q6 22 3 31 Q1 41 6 46 Q10 49 14 45 Q17 41 17 34 Z" fill="url(#ery-lung)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M49 27 Q58 22 61 31 Q63 41 58 46 Q54 49 50 45 Q47 41 47 34 Z" fill="url(#ery-lung)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M13 31q-4 4-5 10M10 34q-1 4 1 7M51 31q4 4 5 10M54 34q1 4-1 7" stroke="#be185d" strokeWidth="1" fill="none" strokeLinecap="round"/>
      <ellipse cx="32" cy="35" rx="17" ry="15" fill="url(#ery-cell)" stroke={INK} strokeWidth="2.6"/>
      <ellipse cx="32" cy="36" rx="9" ry="7.5" fill="#ef4444" opacity=".55"/>
      <path d="M20 28q4-6 11-7" stroke="#fff" strokeWidth="2" opacity=".55" fill="none" strokeLinecap="round"/>
      <path d="M23 31.5l5.5 1.6M41 31.5l-5.5 1.6" stroke={INK} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="26.5" cy="35.5" r="2.4" fill={INK}/><circle cx="37.5" cy="35.5" r="2.4" fill={INK}/>
      <circle cx="27.3" cy="34.7" r=".8" fill="#fff"/><circle cx="38.3" cy="34.7" r=".8" fill="#fff"/>
      <path d="M27 41q5 4 10 0" stroke={INK} strokeWidth="2" fill="#7f1d1d" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M17 30q15 6 30 0" stroke="#fde047" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
      <circle cx="53" cy="14" r="7" fill="#e0f2fe" stroke={INK} strokeWidth="1.6"/>
      <text x="53" y="16.6" textAnchor="middle" fontSize="7" fontWeight="900" fontFamily="system-ui, sans-serif" fill="#0369a1">O₂</text>
      <circle cx="45" cy="21" r="2" fill="#e0f2fe" stroke={INK} strokeWidth="1"/>
    </>
  ),
  // ——— Boutique de la saison 2 (30/11, pneumo-hémato) : dessins originaux. ———
  // Le Pneumologue fou : cheveux blancs en pétard, lunettes rondes, blouse, stéthoscope géant, poumons en ballons.
  pneumologue_fou: (
    <>
      <defs>
        <linearGradient id="pnf-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#7dd3fc"/></linearGradient>
        <linearGradient id="pnf-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde2cf"/><stop offset="1" stopColor="#f3c6a8"/></linearGradient>
        <radialGradient id="pnf-lung" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#fecdd3"/><stop offset="1" stopColor="#f472b6"/></radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#pnf-bg)"/>
      <path d="M4 66q1-14 15-17l9 3h8l9-3q14 3 15 17z" fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M28 52l4 9 4-9" fill="#0ea5e9" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M19 49l9 3-3 7zM45 49l-9 3 3 7z" fill="#e2e8f0" stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M27 40h10v10q-5 3-10 0z" fill="url(#pnf-skin)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M10 18 L4 12 L13 14 L10 5 L19 11 L21 2 L27 9 L32 1 L36 9 L43 3 L44 12 L53 8 L48 17 L56 18 L48 23 Q50 28 46 30 L18 30 Q13 27 16 23 L8 22z" fill="#f8fafc" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M32 12c-8 0-13 6-13 14 0 9 6 16 13 16s13-7 13-16c0-8-5-14-13-14z" fill="url(#pnf-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M20 18q6-5 12-2 6-4 12 2-3 1-6 0-3 3-6 0-4 3-6 0-3 1-6 0z" fill="#f8fafc" stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
      <circle cx="26.5" cy="26" r="5" fill="#fff" stroke={INK} strokeWidth="2"/><circle cx="37.5" cy="26" r="5" fill="#fff" stroke={INK} strokeWidth="2"/>
      <path d="M31.5 26h1" stroke={INK} strokeWidth="2"/>
      <circle cx="27.5" cy="25" r="2.2" fill={INK}/><circle cx="36" cy="27" r="2.2" fill={INK}/>
      <circle cx="28.2" cy="24.3" r=".7" fill="#fff"/><circle cx="36.7" cy="26.3" r=".7" fill="#fff"/>
      <path d="M22 19.5l7 1.5M42 19l-7 2" stroke={INK} strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M26 34q6 5 12 0-1 4-6 4t-6-4z" fill="#7f1d1d" stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M27 34.4h10" stroke="#fff" strokeWidth="1.4"/>
      <path d="M14 46 Q20 62 32 62 Q44 62 50 46" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round"/>
      <path d="M14 46 Q20 62 32 62 Q44 62 50 46" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="13" cy="44" r="3" fill="#475569" stroke={INK} strokeWidth="1.6"/><circle cx="51" cy="44" r="3" fill="#475569" stroke={INK} strokeWidth="1.6"/>
      <circle cx="10" cy="56" r="7" fill="#e2e8f0" stroke={INK} strokeWidth="2.2"/>
      <circle cx="10" cy="56" r="4" fill="#94a3b8" stroke={INK} strokeWidth="1.4"/>
      <path d="M16 58 Q22 62 28 61" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round"/>
      <path d="M16 58 Q22 62 28 61" fill="none" stroke="#0ea5e9" strokeWidth="1.6" strokeLinecap="round"/>
      <g transform="translate(12 28) scale(.68)">
      <path d="M50 26 Q49 34 46 44M57 24 Q55 34 47 45" stroke={INK} strokeWidth="1" fill="none"/>
      <path d="M50 26q-5-2-5-8 0-6 5-7 2-.2 2 2v11q0 2-2 2z" fill="url(#pnf-lung)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M57 24q5-2 5-8 0-6-5-7-2-.2-2 2v11q0 2 2 2z" fill="url(#pnf-lung)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M53.5 6v6M53.5 9l-2 3M53.5 9l2 3" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round"/>
      <path d="M47 14q1-3 3-3.6M57.6 12q1.6.6 2.4 2.6" stroke="#fff" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity=".8"/>
      </g>
    </>
  ),
  // Dr Plaquette : une plaquette (petit fragment violet, granules) en super-héros, masque et cape rouge, éclair sur la poitrine.
  plaquette: (
    <>
      <defs>
        <radialGradient id="plq-bg" cx=".5" cy=".4" r=".75"><stop offset="0" stopColor="#faf5ff"/><stop offset="1" stopColor="#d8b4fe"/></radialGradient>
        <radialGradient id="plq-body" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#ddd6fe"/><stop offset="1" stopColor="#8b5cf6"/></radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#plq-bg)"/>
      <path d="M6 10l3 1M8 6v4M56 50l3-2M58 54h-4M50 8l2 2M54 6l-1 3" stroke="#a855f7" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M18 30 Q8 46 6 62 L58 62 Q56 46 46 30 Z" fill="#dc2626" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M21 36 Q15 48 13 60M43 36 Q49 48 51 60" stroke="#991b1b" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <path d="M16 30 Q12 18 22 13 Q30 7 40 11 Q52 15 50 27 Q53 37 46 44 Q38 52 28 48 Q16 46 15 38 Q12 34 16 30 Z" fill="url(#plq-body)" stroke={INK} strokeWidth="2.6" strokeLinejoin="round"/>
      <g fill="#6d28d9" opacity=".7"><circle cx="21" cy="40" r="1.6"/><circle cx="25" cy="44" r="1.2"/><circle cx="44" cy="38" r="1.4"/><circle cx="41" cy="44" r="1.1"/><circle cx="45" cy="18" r="1.2"/></g>
      <path d="M20 19q4-6 11-7" stroke="#fff" strokeWidth="2" opacity=".6" fill="none" strokeLinecap="round"/>
      <path d="M17 24 Q32 20 48 24 L47 31 Q40 33 36 29 L32 31 L28 29 Q24 33 18 31 Z" fill="#b91c1c" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <ellipse cx="24" cy="27" rx="3" ry="2.2" fill="#fff" stroke={INK} strokeWidth="1"/><ellipse cx="40" cy="27" rx="3" ry="2.2" fill="#fff" stroke={INK} strokeWidth="1"/>
      <circle cx="24.6" cy="27.2" r="1.3" fill={INK}/><circle cx="39.4" cy="27.2" r="1.3" fill={INK}/>
      <path d="M26 36q6 4 12 0" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M33 39l-4 6h3l-2 6 6-8h-3l2-4z" fill="#fde047" stroke={INK} strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M48 31 Q56 26 58 16" stroke={INK} strokeWidth="4.4" fill="none" strokeLinecap="round"/>
      <path d="M48 31 Q56 26 58 16" stroke="#a78bfa" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <circle cx="58" cy="14" r="3.4" fill="#a78bfa" stroke={INK} strokeWidth="1.6"/>
    </>
  ),
  // Le Globule rouge : un hématie souriante, disque biconcave (centre plus pâle), casquette à l'envers et pouce levé.
  globule_rouge: (
    <>
      <defs>
        <radialGradient id="glr-bg" cx=".5" cy=".5" r=".75"><stop offset="0" stopColor="#fff1f2"/><stop offset="1" stopColor="#fda4af"/></radialGradient>
        <radialGradient id="glr-cell" cx=".5" cy=".5" r=".55"><stop offset="0" stopColor="#fca5a5"/><stop offset=".45" stopColor="#ef4444"/><stop offset="1" stopColor="#b91c1c"/></radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#glr-bg)"/>
      <g opacity=".55"><ellipse cx="9" cy="12" rx="6" ry="4" fill="#f87171"/><ellipse cx="9" cy="12" rx="2.4" ry="1.4" fill="#fecaca"/>
        <ellipse cx="57" cy="56" rx="6" ry="4" fill="#f87171"/><ellipse cx="57" cy="56" rx="2.4" ry="1.4" fill="#fecaca"/>
        <ellipse cx="7" cy="54" rx="4" ry="2.8" fill="#f87171"/></g>
      <ellipse cx="32" cy="36" rx="25" ry="22" fill="url(#glr-cell)" stroke={INK} strokeWidth="2.6"/>
      <ellipse cx="32" cy="37" rx="13" ry="10" fill="#f87171" opacity=".6"/>
      <path d="M13 28q5-10 16-12" stroke="#fff" strokeWidth="2.4" opacity=".55" fill="none" strokeLinecap="round"/>
      <path d="M14 20 Q18 9 32 8 Q46 9 50 20 Q32 15 14 20 Z" fill="#0f766e" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M14 20 Q8 22 6 18 Q10 15 16 17" fill="#0f766e" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <circle cx="32" cy="9" r="1.6" fill="#fff" stroke={INK} strokeWidth="1"/>
      <ellipse cx="25" cy="33" rx="3" ry="3.6" fill="#fff" stroke={INK} strokeWidth="1.4"/><ellipse cx="39" cy="33" rx="3" ry="3.6" fill="#fff" stroke={INK} strokeWidth="1.4"/>
      <circle cx="25.6" cy="33.6" r="1.8" fill={INK}/><circle cx="39.6" cy="33.6" r="1.8" fill={INK}/>
      <circle cx="26.2" cy="33" r=".6" fill="#fff"/><circle cx="40.2" cy="33" r=".6" fill="#fff"/>
      <ellipse cx="20" cy="40" rx="2.6" ry="1.5" fill="#fb7185" opacity=".7"/><ellipse cx="44" cy="40" rx="2.6" ry="1.5" fill="#fb7185" opacity=".7"/>
      <path d="M26 41q6 6 12 0" stroke={INK} strokeWidth="2" fill="#7f1d1d" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M56 42 Q60 38 58 34" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round"/>
      <path d="M56 42 Q60 38 58 34" stroke="#ef4444" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M55 33q0-4 2.4-4.4 1.6 0 1.4 2.4l-.2 1.6h2.6q1.6.2 1.2 2l-.8 3.4q-.4 1.6-2 1.6h-4.6z" fill="#ef4444" stroke={INK} strokeWidth="1.3" strokeLinejoin="round"/>
    </>
  ),
  // L'Hématologue des ténèbres : blouse noire à capuche, yeux rouges qui luisent, pipette pleine de sang ; lune rouge.
  hematologue_tenebres: (
    <>
      <defs>
        <radialGradient id="hdt-bg" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#3b0764"/><stop offset="1" stopColor="#09090b"/></radialGradient>
        <radialGradient id="hdt-moon" cx=".4" cy=".4" r=".6"><stop offset="0" stopColor="#fda4af"/><stop offset="1" stopColor="#e11d48"/></radialGradient>
        <radialGradient id="hdt-eye" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff"/><stop offset=".4" stopColor="#f43f5e"/><stop offset="1" stopColor="#f43f5e" stopOpacity="0"/></radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#hdt-bg)"/>
      <circle cx="50" cy="13" r="9" fill="url(#hdt-moon)"/>
      <g fill="#fff" opacity=".7"><circle cx="8" cy="8" r=".8"/><circle cx="20" cy="4" r=".6"/><circle cx="36" cy="7" r=".7"/><circle cx="60" cy="30" r=".6"/></g>
      <path d="M3 66 Q4 50 14 44 L22 42 Q14 34 15 22 Q17 8 32 7 Q47 8 49 22 Q50 34 42 42 L50 44 Q60 50 61 66 Z" fill="#18181b" stroke="#000" strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M17 24 Q19 12 32 11 Q45 12 47 24 Q46 37 32 40 Q18 37 17 24 Z" fill="#000"/>
      <path d="M22 44 L32 60 L42 44" fill="none" stroke="#3f3f46" strokeWidth="1.6"/>
      <path d="M14 46 Q20 50 22 44M50 46 Q44 50 42 44" stroke="#3f3f46" strokeWidth="1.4" fill="none"/>
      <ellipse cx="25" cy="26" rx="5" ry="3.4" fill="url(#hdt-eye)"/><ellipse cx="39" cy="26" rx="5" ry="3.4" fill="url(#hdt-eye)"/>
      <path d="M22 24l5.5 1.6M42 24l-5.5 1.6" stroke="#f43f5e" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M26 33 Q32 36 38 33" stroke="#f43f5e" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <path d="M28 33.6l1 2 1-1.8M34 33.6l1 1.8 1-2" fill="#fff"/>
      <g transform="rotate(-25 46 46)">
        <rect x="43" y="30" width="6" height="22" rx="2" fill="#e4e4e7" stroke={INK} strokeWidth="1.6"/>
        <rect x="44.2" y="38" width="3.6" height="13" fill="#be123c"/>
        <path d="M44 52h4l-2 8z" fill="#e4e4e7" stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
        <rect x="42" y="25" width="8" height="6" rx="3" fill="#f43f5e" stroke={INK} strokeWidth="1.6"/>
        <path d="M45 34v14" stroke="#fff" strokeWidth=".8" opacity=".7"/>
      </g>
      <path d="M55 58q-2 3 0 4 2-1 0-4z" fill="#e11d48" stroke="#000" strokeWidth=".8"/>
      <path d="M40 46 Q36 52 40 54 Q43 52 46 50" fill="#18181b" stroke="#000" strokeWidth="1.6" strokeLinejoin="round"/>
    </>
  ),
  // Mme Spiromètre : une baddie brune en queue de cheval qui souffle à fond dans l'embout d'un spiromètre ; courbe débit-volume, ongles roses.
  mme_spirometre: (
    <>
      <defs>
        <linearGradient id="msp-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cffafe"/><stop offset=".55" stopColor="#fbcfe8"/><stop offset="1" stopColor="#f472b6"/></linearGradient>
        <linearGradient id="msp-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8b996"/><stop offset="1" stopColor="#d4a07a"/></linearGradient>
        <linearGradient id="msp-hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#57341f"/><stop offset="1" stopColor="#2b1a10"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#msp-bg)"/>
      <path d="M16 13 Q6 8 5 20 Q4 32 11 40 Q10 30 12 24 Q13 19 18 17 Z" fill="url(#msp-hair)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <circle cx="16" cy="14" r="2.6" fill="#ec4899" stroke={INK} strokeWidth="1.2"/>
      <path d="M2 66q1-14 15-17l9 3h6l8-3q12 3 13 17z" fill="#ec4899" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M22 41h9v9q-4.5 2-9 0z" fill="url(#msp-skin)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <path d="M26 10c-8 0-13 6-13 15 0 9 5 17 13 17 6 0 10-4 12-9" fill="url(#msp-skin)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M12.6 27 Q11 10 26 8 Q38 7 40 18 Q33 12 24 15 Q17 18 16 30z" fill="url(#msp-hair)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <circle cx="15" cy="32" r="2.8" fill="none" stroke="#fbbf24" strokeWidth="1.6"/>
      <path d="M20 21q3-2 6-1" stroke="#2b1a10" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M20 25q3 2 6 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M19.4 24.4l-1.2-1.2M21.4 23.6l-.6-1.4" stroke={INK} strokeWidth="1" strokeLinecap="round"/>
      <ellipse cx="29" cy="31" rx="4.6" ry="3.6" fill="#f472b6" opacity=".55"/>
      <ellipse cx="34.4" cy="30.6" rx="2.6" ry="2.4" fill="#be185d" stroke={INK} strokeWidth="1.2"/>
      <rect x="35" y="28" width="9" height="5.4" rx="1.4" fill="#e0f2fe" stroke={INK} strokeWidth="1.4"/>
      <path d="M44 30.8 Q50 32 51 40" stroke={INK} strokeWidth="3.6" fill="none" strokeLinecap="round"/>
      <path d="M44 30.8 Q50 32 51 40" stroke="#94a3b8" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <rect x="44" y="40" width="17" height="14" rx="2.4" fill="#f8fafc" stroke={INK} strokeWidth="1.8"/>
      <rect x="46" y="42" width="13" height="8" rx="1" fill="#0f172a"/>
      <path d="M47 49 L48.4 43 Q51 45 58 49" stroke="#22d3ee" strokeWidth="1.2" fill="none" strokeLinejoin="round"/>
      <circle cx="52.5" cy="52" r=".9" fill="#22c55e"/>
      <path d="M44.6 28 Q47 25 50 26M46 25 Q50 21 54 23" stroke="#fff" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity=".9"/>
      <g stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
        <path d="M30 58v-7q0-2 2-2.4l6-.4q2 .2 2 2.4v7.4z" fill="url(#msp-skin)"/>
        <path d="M31.4 49v-4q0-1 1-1t1 1v4M33.4 48.6v-5q0-1 1-1t1 1v5M35.4 48.6v-4.6q0-1 1-1t1 1v4.8" fill="url(#msp-skin)"/>
        <path d="M31.4 45q0-2.4 1-3.4 1 1 1 3.4zM33.4 43.6q0-2.4 1-3.4 1 1 1 3.4zM35.4 44q0-2.4 1-3.4 1 1 1 3.4z" fill="#ec4899"/>
      </g>
      <g fill="#fff" stroke={INK} strokeWidth=".8" strokeLinejoin="round">
        <path d="M8 46l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="#fde047"/>
        <path d="M56 8l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>
      </g>
      <text x="33" y="61" textAnchor="middle" fontSize="7" fontWeight="900" fontStyle="italic" fontFamily="'Arial Black', Impact, system-ui, sans-serif"
        fill="#f9a8d4" stroke={INK} strokeWidth="1.6" paintOrder="stroke" strokeLinejoin="round" transform="rotate(-4 33 59)">VEMS ✓</text>
    </>
  ),
  // Le Plongeur des abysses (team Pneumo, pass Légendaire palier 38, pendant de L'Hématologue des ténèbres) : scaphandre
  // sombre, hublot qui luit, bouteille d'O₂ dans le dos, bulles qui remontent, méduse et rayon de lumière. Dessin original.
  plongeur_abysses: (
    <>
      <defs>
        <linearGradient id="pla-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e7490"/><stop offset=".55" stopColor="#083344"/><stop offset="1" stopColor="#020617"/></linearGradient>
        <linearGradient id="pla-suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#334155"/><stop offset="1" stopColor="#0f172a"/></linearGradient>
        <radialGradient id="pla-glass" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#a5f3fc"/><stop offset=".6" stopColor="#0891b2"/><stop offset="1" stopColor="#164e63"/></radialGradient>
        <linearGradient id="pla-tank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#facc15"/><stop offset="1" stopColor="#a16207"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#pla-bg)"/>
      <path d="M22 0 L42 0 L54 64 L10 64 Z" fill="#a5f3fc" opacity=".08"/>
      <g opacity=".75">
        <path d="M8 22 Q8 15 14 15 Q20 15 20 22 Z" fill="#f0abfc" stroke="#e879f9" strokeWidth=".8"/>
        <path d="M10 22 q1 5 -1 9M13 22 q0 6 1 10M16 22 q2 5 0 8M18.5 22 q1 4 -1 7" stroke="#f0abfc" strokeWidth=".8" fill="none" strokeLinecap="round"/>
      </g>
      <rect x="44" y="20" width="9" height="24" rx="4" fill="url(#pla-tank)" stroke={INK} strokeWidth="1.8"/>
      <text x="48.5" y="35" textAnchor="middle" fontSize="5.5" fontWeight="900" fontFamily="system-ui, sans-serif" fill={INK}>O₂</text>
      <rect x="46" y="16" width="5" height="5" rx="1" fill="#94a3b8" stroke={INK} strokeWidth="1.4"/>
      <path d="M5 66 Q6 49 18 45 L46 45 Q58 49 59 66 Z" fill="url(#pla-suit)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M18 45 Q32 52 46 45" fill="none" stroke="#facc15" strokeWidth="2.2"/>
      <circle cx="22" cy="55" r="1.6" fill="#facc15" stroke={INK} strokeWidth=".8"/><circle cx="42" cy="55" r="1.6" fill="#facc15" stroke={INK} strokeWidth=".8"/>
      <circle cx="32" cy="29" r="17" fill="#b45309" stroke={INK} strokeWidth="2.4"/>
      <path d="M17 24 Q20 13 32 12 Q44 13 47 24" fill="none" stroke="#fde68a" strokeWidth="1.6" opacity=".6"/>
      <circle cx="32" cy="30" r="11" fill="url(#pla-glass)" stroke={INK} strokeWidth="2.2"/>
      <circle cx="32" cy="30" r="12.6" fill="none" stroke="#facc15" strokeWidth="1.6"/>
      <g fill="#facc15" stroke={INK} strokeWidth=".8"><circle cx="32" cy="16.6" r="1.4"/><circle cx="45.4" cy="30" r="1.4"/><circle cx="18.6" cy="30" r="1.4"/><circle cx="32" cy="43.4" r="1.4"/></g>
      <ellipse cx="28" cy="29" rx="2" ry="2.6" fill="#ecfeff"/><ellipse cx="36" cy="29" rx="2" ry="2.6" fill="#ecfeff"/>
      <circle cx="28.4" cy="29.6" r="1.1" fill={INK}/><circle cx="36.4" cy="29.6" r="1.1" fill={INK}/>
      <path d="M29 35 q3 2 6 0" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <path d="M24.5 23.5 q3-3 6-3" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".85"/>
      <rect x="28" y="9" width="8" height="5" rx="1.6" fill="#facc15" stroke={INK} strokeWidth="1.4"/>
      <path d="M30 11.5h4" stroke="#fff7ed" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M36 11 L52 2 L60 8 Z" fill="#fef9c3" opacity=".25"/>
      <path d="M46 16 Q42 10 44 4" stroke="#475569" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <g fill="#a5f3fc" fillOpacity=".25" stroke="#cffafe" strokeWidth=".9">
        <circle cx="40" cy="7" r="2.4"/><circle cx="36" cy="3" r="1.5"/><circle cx="43" cy="1.5" r="1.1"/><circle cx="9" cy="44" r="1.6"/><circle cx="6" cy="38" r="1"/>
      </g>
    </>
  ),
  // Le Lymphocyte T (exclusif aux coffres) : un lymphocyte (gros noyau violet) en soldat, casque et armure, bouclier « CD4 ».
  lymphocyte_t: (
    <>
      <defs>
        <radialGradient id="lyt-bg" cx=".5" cy=".4" r=".8"><stop offset="0" stopColor="#ccfbf1"/><stop offset="1" stopColor="#0f766e"/></radialGradient>
        <radialGradient id="lyt-cell" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#e9d5ff"/><stop offset="1" stopColor="#a78bfa"/></radialGradient>
        <linearGradient id="lyt-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset=".5" stopColor="#94a3b8"/><stop offset="1" stopColor="#475569"/></linearGradient>
        <linearGradient id="lyt-shield" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2dd4bf"/><stop offset="1" stopColor="#0f766e"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#lyt-bg)"/>
      <path d="M6 66 Q8 48 20 44 L44 44 Q56 48 58 66 Z" fill="url(#lyt-metal)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M20 44 Q32 52 44 44M14 54h36" stroke={INK} strokeWidth="1.4" fill="none"/>
      <circle cx="32" cy="30" r="17" fill="url(#lyt-cell)" stroke={INK} strokeWidth="2.4"/>
      <circle cx="31" cy="31" r="13" fill="#7c3aed" opacity=".35"/>
      <path d="M13 26 Q14 9 32 8 Q50 9 51 26 L46 24 Q44 15 32 14 Q20 15 18 24 Z" fill="url(#lyt-metal)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M32 8 V3 M28 3h8" stroke={INK} strokeWidth="2" strokeLinecap="round"/>
      <path d="M30 3q2-3 4 0" fill="#ef4444" stroke={INK} strokeWidth="1.2"/>
      <path d="M17 26h30" stroke={INK} strokeWidth="2.2"/>
      <path d="M22 30l6 1.6M42 30l-6 1.6" stroke={INK} strokeWidth="2.2" strokeLinecap="round"/>
      <circle cx="25.5" cy="34" r="2.2" fill={INK}/><circle cx="38.5" cy="34" r="2.2" fill={INK}/>
      <circle cx="26.2" cy="33.3" r=".7" fill="#fff"/><circle cx="39.2" cy="33.3" r=".7" fill="#fff"/>
      <path d="M27 40.5h10" stroke={INK} strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M2 34 Q2 28 8 27 L20 27 Q24 28 24 34 L24 44 Q22 54 13 58 Q4 54 2 44 Z" fill="url(#lyt-shield)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M5 33 Q6 30 9 30" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".7"/>
      <text x="13" y="45" textAnchor="middle" fontSize="8.5" fontWeight="900" fontFamily="'Arial Black', Impact, system-ui, sans-serif" fill="#fff" stroke={INK} strokeWidth="1.6" paintOrder="stroke" strokeLinejoin="round">CD4</text>
      <path d="M52 62 L58 14" stroke={INK} strokeWidth="3.6" strokeLinecap="round"/>
      <path d="M52 62 L58 14" stroke="#a16207" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M58 14 L55 5 L61 6 Z" fill="url(#lyt-metal)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round"/>
    </>
  ),
  // Alvéo-Héros (30/11, demande de Lounis : l'équivalent pneumo de l'Érythro-Héros, palier 30 du pass Légendaire,
  // team Pneumo) : une grappe d'alvéoles en super-héros, masque, cape bleue, bronchiole en mèche, bulles « O₂ ». Dessin original.
  alveo: (
    <>
      <defs>
        <radialGradient id="alv-bg" cx=".5" cy=".4" r=".75"><stop offset="0" stopColor="#f0f9ff"/><stop offset="1" stopColor="#bae6fd"/></radialGradient>
        <radialGradient id="alv-sac" cx=".38" cy=".32" r=".7"><stop offset="0" stopColor="#ffe4e6"/><stop offset="1" stopColor="#fb7185"/></radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#alv-bg)"/>
      <path d="M12 6l2 4 4.4.6-3.2 3 .8 4.4L12 16l-4 2 .8-4.4-3.2-3 4.4-.6z" fill="#fde047" stroke={INK} strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M16 34 Q8 46 6 64 L58 64 Q56 46 48 34 Z" fill="#0284c7" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M19 40 Q14 51 13 62M45 40 Q50 51 51 62" stroke="#075985" strokeWidth="1.4" fill="none" strokeLinecap="round"/>
      <path d="M32 17 V11 Q32 7 36 6" stroke="#f9a8d4" strokeWidth="4.4" fill="none" strokeLinecap="round"/>
      <path d="M32 17 V11 Q32 7 36 6" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity=".5"/>
      {[[21, 24, 7], [43, 24, 7], [17, 35, 7], [47, 35, 7], [22, 45, 6.5], [42, 45, 6.5]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="url(#alv-sac)" stroke={INK} strokeWidth="2"/>
      ))}
      <circle cx="32" cy="34" r="14" fill="url(#alv-sac)" stroke={INK} strokeWidth="2.6"/>
      <path d="M22 28q3-6 10-7" stroke="#fff" strokeWidth="2" opacity=".6" fill="none" strokeLinecap="round"/>
      <path d="M19 32 Q32 26 45 32 Q44 38 38 37 Q35 35 32 36 Q29 35 26 37 Q20 38 19 32 Z" fill="#0369a1" stroke={INK} strokeWidth="1.8" strokeLinejoin="round"/>
      <ellipse cx="26.5" cy="33.2" rx="2.6" ry="2" fill="#fff"/><ellipse cx="37.5" cy="33.2" rx="2.6" ry="2" fill="#fff"/>
      <circle cx="27" cy="33.4" r="1.2" fill={INK}/><circle cx="38" cy="33.4" r="1.2" fill={INK}/>
      <path d="M27 41q5 4 10 0" stroke={INK} strokeWidth="2" fill="#9f1239" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="53" cy="13" r="7" fill="#e0f2fe" stroke={INK} strokeWidth="1.6"/>
      <text x="53" y="15.6" textAnchor="middle" fontSize="7" fontWeight="900" fontFamily="system-ui, sans-serif" fill="#0369a1">O₂</text>
      <circle cx="45" cy="20" r="2" fill="#e0f2fe" stroke={INK} strokeWidth="1"/>
    </>
  ),
  // Le Macrophage alvéolaire (30/11, demande de Lounis : l'équivalent pneumo du Lymphocyte T, palier 22 du pass gratuit,
  // team Pneumo) : cellule à pseudopodes, casque, qui avale une particule de poussière dans une alvéole. Dessin original.
  macrophage: (
    <>
      <defs>
        <radialGradient id="mac-bg" cx=".5" cy=".45" r=".8"><stop offset="0" stopColor="#fff1f2"/><stop offset="1" stopColor="#38bdf8"/></radialGradient>
        <radialGradient id="mac-cell" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#fef3c7"/><stop offset="1" stopColor="#f59e0b"/></radialGradient>
        <linearGradient id="mac-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset=".5" stopColor="#94a3b8"/><stop offset="1" stopColor="#475569"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#mac-bg)"/>
      <circle cx="8" cy="52" r="9" fill="#fecdd3" stroke="#fb7185" strokeWidth="1.4" opacity=".8"/>
      <circle cx="57" cy="54" r="8" fill="#fecdd3" stroke="#fb7185" strokeWidth="1.4" opacity=".8"/>
      <path d="M14 40 Q4 38 5 30 Q8 26 13 30 Q12 20 20 17 Q30 12 40 16 Q50 18 51 27 Q58 25 59 32 Q59 39 51 40 Q54 50 46 55 Q40 60 33 56 Q26 61 19 56 Q11 51 14 40 Z"
        fill="url(#mac-cell)" stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>
      <ellipse cx="40" cy="45" rx="6" ry="4.5" fill="#b45309" opacity=".45"/>
      <circle cx="24" cy="48" r="2" fill="#92400e" opacity=".5"/><circle cx="45" cy="34" r="1.6" fill="#92400e" opacity=".5"/>
      <path d="M15 24 Q16 9 32 8 Q48 9 49 24 L44 22 Q42 14 32 13 Q22 14 20 22 Z" fill="url(#mac-metal)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M19 24h26" stroke={INK} strokeWidth="2.2"/>
      <circle cx="26" cy="31" r="3" fill="#fff" stroke={INK} strokeWidth="1.6"/><circle cx="38" cy="31" r="3" fill="#fff" stroke={INK} strokeWidth="1.6"/>
      <circle cx="26.8" cy="31.4" r="1.4" fill={INK}/><circle cx="38.8" cy="31.4" r="1.4" fill={INK}/>
      <path d="M25 38 Q32 46 39 38 Z" fill="#7f1d1d" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M28 39.5h8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M9 9l3 1.5 2.5-2 .8 3 3 1-2.3 2 .4 3-3-1-2.5 2-.6-3.2-3-1.2 2.5-1.8z" fill="#3f3f46" stroke={INK} strokeWidth="1"/>
      <path d="M15 17 Q19 20 22 24" stroke={INK} strokeWidth="1" strokeDasharray="1.5 2" fill="none"/>
      <circle cx="56" cy="12" r="2.4" fill="#52525b"/><circle cx="51" cy="7" r="1.6" fill="#52525b"/>
    </>
  ),
  // Petits emblèmes des cadres animés : poumons (Respiration) et cœur (Battement), en autocollant dans le coin.
  mini_poumons: (
    <>
      <path d="M32 8v20M32 22l-8 6M32 22l8 6" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round"/>
      <path d="M26 20q-16-4-20 14-3 16 8 20 9 2 12-8 2-10 0-26z" fill="#7dd3fc" {...line}/>
      <path d="M38 20q16-4 20 14 3 16-8 20-9 2-12-8-2-10 0-26z" fill="#7dd3fc" {...line}/>
      <path d="M12 30q2-5 6-6M44 26q4 1 6 5" stroke="#fff" strokeWidth="2.6" opacity=".7" fill="none" strokeLinecap="round"/>
    </>
  ),
  mini_coeur: (
    <>
      <path d="M32 56C14 44 5 34 5 23 5 13 12 7 21 7c5 0 9 3 11 7 2-4 6-7 11-7 9 0 16 6 16 16 0 11-9 21-27 33z" fill="#f43f5e" {...line}/>
      <path d="M13 20c1-5 5-8 9-8" stroke="#fff" strokeWidth="3" opacity=".6" fill="none" strokeLinecap="round"/>
      <path d="M12 30h10l4-8 6 16 4-8h16" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </>
  ),
  // Hémoglobine (30/11, skin mythique du palier 50 de la voie Légendaire, team Hémato) : globule rouge en armure
  // (casque à visière, plastron riveté) qui transporte quatre O₂ brillants (un par hème). Dessin original.
  hemoglobine: (
    <>
      <defs>
        <radialGradient id="hb-bg" cx=".5" cy=".45" r=".75"><stop offset="0" stopColor="#450a0a"/><stop offset="1" stopColor="#1c0505"/></radialGradient>
        <radialGradient id="hb-cell" cx=".42" cy=".38" r=".7"><stop offset="0" stopColor="#f87171"/><stop offset="1" stopColor="#991b1b"/></radialGradient>
        <linearGradient id="hb-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
        <radialGradient id="hb-o2" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#ecfeff"/><stop offset=".6" stopColor="#67e8f9"/><stop offset="1" stopColor="#0891b2"/></radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#hb-bg)"/>
      <circle cx="32" cy="34" r="27" fill="#ef4444" opacity=".18"/>
      <ellipse cx="32" cy="38" rx="18" ry="15" fill="url(#hb-cell)" stroke={INK} strokeWidth="2.4"/>
      <path d="M16 40 Q32 50 48 40 L46 50 Q32 57 18 50 Z" fill="url(#hb-steel)" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <circle cx="22" cy="47" r="1.2" fill={INK}/><circle cx="32" cy="50" r="1.2" fill={INK}/><circle cx="42" cy="47" r="1.2" fill={INK}/>
      <path d="M15 33 Q15 18 32 17 Q49 18 49 33 Z" fill="url(#hb-steel)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M32 11 L35 17 L29 17 Z" fill="#dc2626" stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
      <rect x="19" y="29" width="26" height="7" rx="3" fill="#1e293b" stroke={INK} strokeWidth="1.6"/>
      <circle cx="26" cy="32.5" r="1.8" fill="#fde047"/><circle cx="38" cy="32.5" r="1.8" fill="#fde047"/>
      <path d="M27 41q5 3 10 0" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      {[[9, 18], [55, 18], [8, 54], [56, 54]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="7" fill="#22d3ee" opacity=".25"/>
          <circle cx={x} cy={y} r="5.2" fill="url(#hb-o2)" stroke={INK} strokeWidth="1.2"/>
          <text x={x} y={y + 2} textAnchor="middle" fontSize="5" fontWeight="900" fontFamily="system-ui, sans-serif" fill="#0e7490">O₂</text>
        </g>
      ))}
    </>
  ),
  // Le Souffle (30/11, skin mythique du palier 50 de la voie Légendaire, team Pneumo) : avatar serein, yeux fermés,
  // cheveux soulevés par un vent bleu qui tourbillonne autour de lui. Dessin original.
  souffle: (
    <>
      <defs>
        <radialGradient id="sf-bg" cx=".5" cy=".4" r=".75"><stop offset="0" stopColor="#e0f2fe"/><stop offset="1" stopColor="#7dd3fc"/></radialGradient>
        <linearGradient id="sf-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde2cf"/><stop offset="1" stopColor="#f1c19f"/></linearGradient>
      </defs>
      <rect width="64" height="64" fill="url(#sf-bg)"/>
      <path d="M4 22 Q20 10 34 16 Q46 21 58 12" stroke="#0284c7" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".55"/>
      <path d="M2 34 Q12 28 18 34" stroke="#0ea5e9" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".7"/>
      <path d="M46 34 Q54 28 62 34" stroke="#0ea5e9" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".7"/>
      <path d="M14 66 Q14 50 32 48 Q50 50 50 66 Z" fill="#0369a1" stroke={INK} strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M26 48 L32 56 L38 48" fill="none" stroke="#bae6fd" strokeWidth="2" strokeLinejoin="round"/>
      <ellipse cx="32" cy="33" rx="12" ry="13.5" fill="url(#sf-skin)" stroke={INK} strokeWidth="2.2"/>
      <path d="M19 30 Q18 17 32 16 Q44 16 46 26 Q52 20 56 24 Q50 24 47 29 Q44 23 38 22 Q30 24 24 22 Q21 26 19 30 Z" fill="#1e3a8a" stroke={INK} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M46 26 Q53 22 58 20M45 22 Q52 16 57 14" stroke="#1e3a8a" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <path d="M25 33q2.5 2 5 0M34 33q2.5 2 5 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <path d="M29 40q3 2 6 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round"/>
      <ellipse cx="24.5" cy="37" rx="2" ry="1.1" fill="#fb7185" opacity=".35"/><ellipse cx="39.5" cy="37" rx="2" ry="1.1" fill="#fb7185" opacity=".35"/>
      <path d="M6 46 Q14 40 22 46 Q14 52 8 48" stroke="#38bdf8" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
      <path d="M58 46 Q50 40 42 46 Q50 52 56 48" stroke="#38bdf8" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
      <path d="M10 10 Q16 4 22 8M42 6 Q48 2 54 6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8"/>
    </>
  ),
  // Stéthoscope : porté autour du cou, les embouts de part et d'autre du badge et le pavillon qui pend dessous.
  stetho: (
    <>
      <path d="M6 14q0 30 26 30t26-30" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M6 14q0 30 26 30t26-30" fill="none" stroke="#cbd5e1" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="6" cy="12" r="3.6" fill="#475569" stroke={INK} strokeWidth="2" />
      <circle cx="58" cy="12" r="3.6" fill="#475569" stroke={INK} strokeWidth="2" />
      <path d="M32 44v6" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M32 44v6" stroke="#334155" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="32" cy="55" r="7" fill="#e2e8f0" stroke={INK} strokeWidth="2.4" />
      <circle cx="32" cy="55" r="4" fill="#94a3b8" stroke={INK} strokeWidth="1.6" />
      <path d="M28.5 52q1.8-2 4.2-1.8" stroke="#fff" strokeWidth="1.4" opacity=".8" fill="none" strokeLinecap="round" />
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
  // Soutien : cœur vert canard avec une tasse de café (dons Buy Me a Coffee), offert par un admin.
  soutien: (
    <>
      <path d="M32 58C14 46 5 36 5 24 5 14 12 7 21 7c5 0 9 3 11 7 2-4 6-7 11-7 9 0 16 7 16 17 0 12-9 22-27 34z" fill="#14b8a6" {...line} />
      <path d="M13 20c1-5 5-8 9-8" stroke="#fff" strokeWidth="3" opacity=".6" fill="none" strokeLinecap="round" />
      <path d="M21 27h20v9q0 8-10 8t-10-8z" fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M41 29.5h2.5q3.5 0 3.5 3.5t-3.5 3.5H40" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23.5 31h15" stroke="#7c4a2d" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M26 24q-1.5-2.5 0-5M31 23q-1.5-2.5 0-5M36 24q-1.5-2.5 0-5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
};

export function Emblem({ name, className }: { name: string; className?: string }) {
  const art = EMBLEMS[name];
  if (!art) return null;
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true">{art}</svg>;
}
