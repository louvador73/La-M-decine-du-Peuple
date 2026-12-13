import type { CSSProperties } from "react";
import type { Rank } from "../lib/game";

// Pictogrammes des grades, au trait, sur 24 × 24.
const ICONS: Record<string, string> = {
  sprout: "M12 21v-9M12 12c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5zM12 10c0-3.2 2.6-5.5 6.5-5.5 0 3.2-2.6 5.5-6.5 5.5z",
  coffee: "M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3",
  book: "M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z",
  stethoscope: "M5 3v6a4 4 0 0 0 8 0V3M9 13v2a5 5 0 0 0 10 0v-2.5M19 8.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
  clipboard: "M9 3h6v3H9zM9 4.5H6V21h12V4.5h-3M9 11h6M9 15h4",
  syringe: "M17.5 2.5l4 4M16 4l4 4M18 6 8 16H5v-3L15 3M10 8l2 2M7 11l2 2M5 16l-2.5 2.5",
  pulse: "M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1zM4 12h4l2-3 3 6 2-3h5",
  shield: "M12 2.5 4.5 5.5V11c0 4.8 3.2 8.9 7.5 10.5 4.3-1.6 7.5-5.7 7.5-10.5V5.5zM12 8l1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4z",
  cap: "M2 9.5 12 4.5l10 5-10 5zM6 11.5V16c3.5 2.3 8.5 2.3 12 0v-4.5M22 9.5v5.5",
  crown: "M3 7.5l4.5 4L12 4.5l4.5 7 4.5-4-2 11.5H5zM5 19h14",
  // Grades de pharmacie : gélule, mortier et pilon, fiole, croix de pharmacie.
  pill: "M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7zM8.5 8.5l7 7",
  mortar: "M3 11h18M4.5 11a7.5 7.5 0 0 0 15 0M9.5 18.5 9 21h6l-.5-2.5M12.5 11l6.2-6.6a1.6 1.6 0 0 1 2.3 2.2L15.2 11",
  flask: "M9 3h6M10 3v6.5L4.6 18.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 9.5V3M7.2 15h9.6",
  cross: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
};

// Médaillon rond d'un grade : pictogramme sur fond teinté de sa couleur.
export function RankIcon({ rank, size = 56, glow = false, locked = false }: {
  rank: Rank; size?: number; glow?: boolean; locked?: boolean;
}) {
  const cls = ["rank-icon", glow && "glow", locked && "locked"].filter(Boolean).join(" ");
  return (
    <span className={cls} style={{ "--rank": rank.color, width: size, height: size } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5} fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[rank.icon]} /></svg>
    </span>
  );
}
