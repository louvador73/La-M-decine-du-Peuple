import type { CSSProperties } from "react";

// Pictogramme et couleur de chaque matière (UE), au trait, sur 24 × 24. Une UE inconnue prend le livre.
const SUBJECTS: { match: RegExp; color: string; path: string }[] = [
  // Cœur avec un tracé ECG
  { match: /cardio/i, color: "#e11d48", path: "M12 20.5 4.2 12.8a4.9 4.9 0 0 1 7-6.9l.8.8.8-.8a4.9 4.9 0 0 1 7 6.9zM3.5 12h4l1.6-2.6 2.4 5 1.8-3.4h7.2" },
  // Microbe (virus à spicules)
  { match: /infectio/i, color: "#16a34a", path: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2M10.5 11h.01M13.5 13h.01" },
  // Article et loupe
  { match: /lca|lecture/i, color: "#2563eb", path: "M14 3.5H6.5A1.5 1.5 0 0 0 5 5v14a1.5 1.5 0 0 0 1.5 1.5h5M14 3.5 18 7.5V10M14 3.5v4h4M8 9h4M8 12.5h3M16.5 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.7 19.2l2 2" },
  // Os
  { match: /locomoteur|loco/i, color: "#d97706", path: "M8.2 15.8 15.8 8.2M8.2 15.8a2.6 2.6 0 1 1-3.6.4 2.6 2.6 0 1 1 .4-3.6M15.8 8.2a2.6 2.6 0 1 1 3.6-.4 2.6 2.6 0 1 1-.4 3.6M8.2 15.8l-2.8-3.2M15.8 8.2l2.8 3.2" },
  // Estomac avec l'œsophage et le duodénum
  { match: /digestif/i, color: "#db2777", path: "M10.5 2.5v3.8C6.8 7.2 4.6 10.5 5.4 14.8c.9 4.4 6.3 6.6 10.8 4.5l1.6 1.2h3M13.5 2.5v4.3c0 2.3-1.4 3.8-1.4 6.1 0 2.6 2.5 3.9 5 3l2 1.1h2" },
  // Poumons et trachée
  { match: /pneumo/i, color: "#0284c7", path: "M12 3v8M12 11c-1.2 1.2-2.6 1.6-3.6 1.4M12 11c1.2 1.2 2.6 1.6 3.6 1.4M8.6 6.2C5.6 7 3.4 11 3.6 16c.1 2.3 1.6 3.4 3.4 2.8 2-.7 3-2.2 3-4.6V8.3c0-1.4-.5-2.3-1.4-2.1zM15.4 6.2c3 .8 5.2 4.8 5 9.8-.1 2.3-1.6 3.4-3.4 2.8-2-.7-3-2.2-3-4.6V8.3c0-1.4.5-2.3 1.4-2.1z" },
  // Goutte de sang avec trois cellules
  { match: /h[ée]mato|canc[ée]ro/i, color: "#b91c1c", path: "M12 2.8s-6.5 7.4-6.5 11.9a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.8 12 2.8zM10 14.5h.01M14 13h.01M12.5 17h.01" },
  // Fiole
  { match: /endocrino|pharmaco|biophy|anapath/i, color: "#7c3aed", path: "M9.5 3.5h5M10.5 3.5v5.2L5.4 18a2 2 0 0 0 1.8 2.9h9.6a2 2 0 0 0 1.8-2.9l-5.1-9.3V3.5M7.6 14.5h8.8" },
  // Flacon de gel hydroalcoolique et goutte
  { match: /hygi[èe]ne/i, color: "#0891b2", path: "M9 3.5h4M11 3.5V6M8.5 6h5a1 1 0 0 1 1 1v1.5H7.5V7a1 1 0 0 1 1-1zM7.5 8.5h7l.5 11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1zM18.5 10.5s-2 2.3-2 3.6a2 2 0 0 0 4 0c0-1.3-2-3.6-2-3.6z" },
  // Population : trois silhouettes
  { match: /sant[ée] publique/i, color: "#ca8a04", path: "M12 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7.5 19.5v-1.5a4.5 4.5 0 0 1 9 0v1.5M5.5 11.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18.5 11.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM2.5 18v-.8a3 3 0 0 1 4-2.8M21.5 18v-.8a3 3 0 0 0-4-2.8" },
  // Balance de la justice
  { match: /l[ée]gal/i, color: "#475569", path: "M12 4v16M8 20h8M4 7h16M4 7l-2.5 7a2.5 2.5 0 0 0 5 0zM20 7l-2.5 7a2.5 2.5 0 0 0 5 0z" },
  // Cerveau et moelle (K3 kiné, Anatomie NSM)
  { match: /\bNSM\b|neuro/i, color: "#9333ea", path: "M12 5.5c-1-1.6-3.4-2-4.8-.8-1.6-.2-3 1.2-2.7 2.8-1.6.9-1.8 3.1-.6 4.2-.7 1.6.3 3.4 2 3.6.6 1.5 2.4 2 3.7 1.3.9.6 1.9.7 2.4.4M12 5.5c1-1.6 3.4-2 4.8-.8 1.6-.2 3 1.2 2.7 2.8 1.6.9 1.8 3.1.6 4.2.7 1.6-.3 3.4-2 3.6-.6 1.5-2.4 2-3.7 1.3-.9.6-1.9.7-2.4.4M12 5.5v11.5M12 17v4.5" },
  // Genou : fémur, tibia et ligament (K3 kiné, PEC MSK)
  { match: /\bMSK\b|kin[ée]/i, color: "#ea580c", path: "M9 2.5v8.5c0 1.4.9 2.3 2.2 2.3h1.6c1.3 0 2.2-.9 2.2-2.3V2.5M9.5 15.2h5M10 15.2v6.3M14 15.2v6.3M15 9.5c1.6.8 2 2.6 1.2 4.2" },
];
const BOOK = { color: "#0f766e", path: "M4 5.5C6.5 4.3 9.5 4.3 12 6c2.5-1.7 5.5-1.7 8-.5V19c-2.5-1.2-5.5-1.2-8 .5-2.5-1.7-5.5-1.7-8-.5zM12 6v13.5" };
// « Toutes les matières » : quatre carrés
const ALL = { color: "#0f766e", path: "M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z" };

export function subjectStyle(name: string | null) {
  if (name === null) return ALL;
  return SUBJECTS.find((s) => s.match.test(name)) ?? BOOK;
}

// Médaillon d'une matière : pictogramme dans un rond teinté de sa couleur (name = null : toutes les matières).
export function SubjectIcon({ name, size = 52 }: { name: string | null; size?: number }) {
  const s = subjectStyle(name);
  return (
    <span className="subject-icon" style={{ "--subject": s.color, width: size, height: size } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 24 24" width={size * 0.56} height={size * 0.56} fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={s.path} /></svg>
    </span>
  );
}
