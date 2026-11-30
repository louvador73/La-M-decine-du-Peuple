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
  const emblem = frame?.style.emblem;
  const avatar = frame?.style.emblemPos === "avatar";
  const cls = ["player-badge", frame && "framed", frame?.style.pulse && "pulse", frame?.style.anim && `anim-${frame.style.anim}`, avatar && "avatar"].filter(Boolean).join(" ");
  // L'emblème du cadre se pose sur le badge : en chapeau (faluche), en autocollant dans le coin,
  // autour du cou (stéthoscope), ou en avatar qui remplit le badge (le niveau passe alors dans une pastille en bas).
  if (avatar) {
    return (
      <div className="badge-wrap" style={{ "--badge-size": `${size}px` } as CSSProperties}>
        <div className={cls} style={vars} aria-hidden="true"><Emblem name={emblem!} className="badge-avatar" /></div>
        <span className="badge-level" aria-hidden="true">{level}</span>
      </div>
    );
  }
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
