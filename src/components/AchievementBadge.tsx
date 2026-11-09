import type { Achievement } from "../lib/achievements";

const TIER: Record<Achievement["tier"], [string, string]> = {
  bronze: ["#c2410c", "#fdba74"],
  argent: ["#64748b", "#e2e8f0"],
  or: ["#b45309", "#fde047"],
  secret: ["#0f766e", "#5eead4"],
};

// Médaille hexagonale : couleur selon le palier, grisée tant que le succès n'est pas débloqué.
export function AchievementBadge({ a, size = 72 }: { a: Achievement; size?: number }) {
  const [dark, light] = a.unlocked ? TIER[a.tier] : ["#9ca3af", "#e5e7eb"];
  const secret = a.hidden && !a.unlocked;
  const id = `ach-${a.id}`;
  return (
    <svg className={"ach-badge" + (a.unlocked ? " on" : "")} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <path d="M32 3 57 17.5v29L32 61 7 46.5v-29z" fill={`url(#${id})`} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 10 51 21v22L32 54 13 43V21z" fill="#fff" opacity={a.unlocked ? 0.92 : 0.7} />
      <text x="32" y="34" textAnchor="middle" dominantBaseline="central" fontSize={secret ? 22 : 24}
        fontWeight="900" fill="#6b7280" style={a.unlocked ? undefined : { filter: "grayscale(1)", opacity: 0.55 }}>
        {secret ? "?" : a.icon}
      </text>
    </svg>
  );
}
