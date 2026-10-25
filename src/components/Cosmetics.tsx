import type { CSSProperties } from "react";
import type { ShopItem } from "../types";
import { Emblem } from "./Emblems";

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
  const emblem = frame?.style.emblem;
  // L'emblème du cadre se pose sur le badge : en chapeau (faluche) ou en autocollant dans le coin.
  return (
    <div className="badge-wrap" style={{ "--badge-size": `${size}px` } as CSSProperties}>
      <div className={cls} style={vars} aria-hidden="true">{level}</div>
      {emblem && <Emblem name={emblem} className={`badge-emblem emblem-${frame?.style.emblemPos ?? "corner"}`} />}
    </div>
  );
}

// Titre équipé, affiché comme une étiquette.
export function TitleChip({ title }: { title?: ShopItem }) {
  if (!title) return null;
  return <span className="title-chip" style={{ "--title": title.style.a } as CSSProperties}>{title.name}</span>;
}
