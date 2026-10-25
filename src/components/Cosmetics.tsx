import type { CSSProperties } from "react";
import type { ShopItem } from "../types";

// Badge de niveau, avec le cadre et la couleur équipés.
export function LevelBadge({ level, frame, color, size = 64 }: {
  level: number | string; frame?: ShopItem; color?: ShopItem; size?: number;
}) {
  const vars = {
    "--badge-a": color?.style.a, "--badge-b": color?.style.b,
    "--frame-a": frame?.style.a, "--frame-b": frame?.style.b,
    width: size, height: size, fontSize: size * 0.4,
  } as CSSProperties;
  const cls = ["player-badge", frame && "framed", frame?.style.pulse && "pulse"].filter(Boolean).join(" ");
  return <div className={cls} style={vars} aria-hidden="true">{level}</div>;
}

// Titre équipé, affiché comme une étiquette.
export function TitleChip({ title }: { title?: ShopItem }) {
  if (!title) return null;
  return <span className="title-chip" style={{ "--title": title.style.a } as CSSProperties}>{title.name}</span>;
}
