import type { CSSProperties } from "react";
import type { ShopItem } from "../types";
import { Emblem } from "./Emblems";

// Badge de niveau, avec le skin, le badge (cadre) et la couleur équipés. Depuis le 30/11, un skin (avatar) et un badge
// se portent ensemble : le skin remplit le badge, le badge donne l'anneau et pose son emblème (chapeau, coin, cou).
// Un cadre « avatar » passé en `frame` sans `skin` est pris comme skin (aperçus de la boutique, du pass, des coffres).
export function LevelBadge({ level, frame, skin, color, size = 64 }: {
  level: number | string; frame?: ShopItem; skin?: ShopItem; color?: ShopItem; size?: number;
}) {
  const sk = skin ?? (frame?.style.emblemPos === "avatar" ? frame : undefined);
  const badge = frame?.style.emblemPos === "avatar" ? undefined : frame;
  const ring = badge ?? sk;
  const vars = {
    "--badge-a": color?.style.a, "--badge-b": color?.style.b,
    "--frame-a": ring?.style.a, "--frame-b": ring?.style.b,
    width: size, height: size, fontSize: size * 0.4,
  } as CSSProperties;
  const cls = ["player-badge", ring && "framed", ring?.style.pulse && "pulse", ring?.style.anim && `anim-${ring.style.anim}`, sk && "avatar"]
    .filter(Boolean).join(" ");
  const badgeEmblem = badge?.style.emblem
    ? <Emblem name={badge.style.emblem} className={`badge-emblem emblem-${badge.style.emblemPos ?? "corner"}`} /> : null;
  if (sk) {
    return (
      <div className="badge-wrap" style={{ "--badge-size": `${size}px` } as CSSProperties}>
        <div className={cls} style={vars} aria-hidden="true"><Emblem name={sk.style.emblem!} className="badge-avatar" /></div>
        {badgeEmblem}
        <span className="badge-level" aria-hidden="true">{level}</span>
      </div>
    );
  }
  return (
    <div className="badge-wrap" style={{ "--badge-size": `${size}px` } as CSSProperties}>
      <div className={cls} style={vars} aria-hidden="true">{level}</div>
      {badgeEmblem}
    </div>
  );
}

// Titre équipé, affiché comme une étiquette.
export function TitleChip({ title }: { title?: ShopItem }) {
  if (!title) return null;
  return <span className="title-chip" style={{ "--title": title.style.a } as CSSProperties}>{title.name}</span>;
}
