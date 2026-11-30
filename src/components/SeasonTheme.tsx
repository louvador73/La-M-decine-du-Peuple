import { useEffect, useState, type CSSProperties } from "react";

// Thème exclusif de la saison 2 « Souffle & Sang » (pneumo-hémato) : rouge sang et bleu oxygène sur fond nuit,
// globules rouges qui flottent sur l'accueil, barre d'XP en seringue. Le joueur l'active ou le coupe ;
// le choix est gardé dans le navigateur. Le thème s'applique par l'attribut data-season de <html>.
export const SEASON_THEME = {
  id: "souffle",
  name: "Souffle & Sang",
  from: new Date("2026-11-29T23:00:00Z"), // lundi 30/11 0 h Paris
  until: new Date("2027-03-01T00:00:00Z"),
};
const KEY = "lmdp-theme-souffle-sang";
const SEEN_KEY = "lmdp-theme-souffle-sang-vu";
const EVENT = "lmdp-season-theme";

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string | null) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* navigation privée */ }
}

export function seasonThemeAvailable(now = new Date()): boolean {
  return now >= SEASON_THEME.from && now < SEASON_THEME.until;
}

export function seasonThemeOn(): boolean {
  return seasonThemeAvailable() && read(KEY) === "1";
}

export function setSeasonTheme(on: boolean) {
  write(KEY, on ? "1" : null);
  write(SEEN_KEY, "1");
  window.dispatchEvent(new Event(EVENT));
}

/** État du thème, mis à jour quand il change ailleurs (autre composant, autre onglet). */
export function useSeasonTheme(): boolean {
  const [on, setOn] = useState(seasonThemeOn);
  useEffect(() => {
    const update = () => setOn(seasonThemeOn());
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener(EVENT, update); window.removeEventListener("storage", update); };
  }, []);
  return on;
}

/** À appeler une fois (Layout) : pose ou retire data-season sur <html>. */
export function useApplySeasonTheme() {
  const on = useSeasonTheme();
  useEffect(() => {
    const root = document.documentElement;
    if (on) root.dataset.season = SEASON_THEME.id;
    else delete root.dataset.season;
    return () => { delete root.dataset.season; };
  }, [on]);
}

/** Pastille de l'accueil pour activer ou couper le thème. */
export function SeasonThemeChip() {
  const on = useSeasonTheme();
  return (
    <button type="button" className={"home-chip season-chip" + (on ? " on" : "")} aria-pressed={on}
      data-testid="season-theme-toggle" onClick={() => setSeasonTheme(!on)}
      title={on ? "Revenir au thème habituel" : `Activer le thème ${SEASON_THEME.name}`}>
      <span aria-hidden="true">{on ? "🩸" : "🫁"}</span>
      <span className="season-chip-label">Thème saison</span>
    </button>
  );
}

/** Présentation du thème, une fois, tant qu'il n'a été ni activé ni refusé. */
export function SeasonThemeIntro() {
  const on = useSeasonTheme();
  const [seen, setSeen] = useState(() => read(SEEN_KEY) === "1");
  if (on || seen) return null;
  return (
    <section className="season-intro" data-testid="season-theme-intro">
      <div className="season-intro-cells" aria-hidden="true">
        <RedCell size={46} /><RedCell size={30} /><span className="season-o2">O₂</span>
      </div>
      <div className="season-intro-text">
        <span className="season-intro-tag">Saison 2 · thème exclusif</span>
        <h2>Souffle &amp; Sang</h2>
        <p>Pour la saison pneumo-hémato, passe le site en rouge sang et bleu oxygène : fond de nuit, globules qui flottent, barre d'XP en seringue.</p>
        <div className="season-intro-actions">
          <button className="btn primary" onClick={() => setSeasonTheme(true)}>Activer le thème</button>
          <button className="btn" onClick={() => { write(SEEN_KEY, "1"); setSeen(true); }}>Plus tard</button>
        </div>
      </div>
    </section>
  );
}

/** Globule rouge biconcave (disque plus clair au centre). */
export function RedCell({ size = 40, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg className="red-cell" width={size} height={size} viewBox="0 0 40 40" style={style} aria-hidden="true">
      <defs>
        <radialGradient id="rc-g" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#ff6b81" />
          <stop offset=".38" stopColor="#d61f45" />
          <stop offset=".72" stopColor="#e0284f" />
          <stop offset="1" stopColor="#8f0f2c" />
        </radialGradient>
      </defs>
      <ellipse cx="20" cy="20" rx="18" ry="16" fill="url(#rc-g)" />
      <ellipse cx="20" cy="19.5" rx="8" ry="6.5" fill="#a3102f" opacity=".55" />
      <ellipse cx="15" cy="13" rx="5" ry="2.4" fill="#fff" opacity=".22" />
    </svg>
  );
}

// Globules qui dérivent lentement derrière le contenu (positions fixes : pas de tirage à chaque rendu).
const CELLS = [
  { x: 2, y: 16, s: 54, d: 26, r: -14 }, { x: 90, y: 10, s: 40, d: 31, r: 20 }, { x: 84, y: 58, s: 62, d: 34, r: 8 },
  { x: 1, y: 66, s: 44, d: 29, r: -30 }, { x: 46, y: 90, s: 36, d: 24, r: 40 }, { x: 95, y: 36, s: 46, d: 37, r: -6 },
  { x: 30, y: 40, s: 30, d: 22, r: 16 }, { x: 58, y: 4, s: 34, d: 33, r: -22 }, { x: 70, y: 82, s: 28, d: 27, r: 12 },
];
const BUBBLES = [{ x: 22, y: 30 }, { x: 80, y: 80 }, { x: 52, y: 54 }, { x: 8, y: 50 }, { x: 66, y: 8 }];

export function BloodCells() {
  const on = useSeasonTheme();
  if (!on) return null;
  return (
    <div className="blood-cells" aria-hidden="true">
      {CELLS.map((c, i) => (
        <RedCell key={i} size={c.s} style={{ left: `${c.x}%`, top: `${c.y}%`, animationDuration: `${c.d}s`, animationDelay: `${-i * 3}s`, "--rot": `${c.r}deg` } as CSSProperties} />
      ))}
      {BUBBLES.map((b, i) => <span key={i} className="o2-bubble" style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${-i * 4}s` }}>O₂</span>)}
    </div>
  );
}

/** Barre d'XP : barre habituelle, ou seringue qui se remplit de sang avec le thème de saison. */
export function XpBar({ into, needed }: { into: number; needed: number }) {
  const on = useSeasonTheme();
  const pct = Math.max(0, Math.min(100, (100 * into) / needed));
  const aria = { role: "progressbar", "aria-label": "Expérience", "aria-valuemin": 0, "aria-valuemax": needed, "aria-valuenow": into } as const;
  if (!on) return <div className="xp" {...aria}><span style={{ width: `${pct}%` }} /></div>;
  return (
    <div className="syringe" {...aria}>
      <span className="syringe-plunger" />
      <span className="syringe-barrel">
        <span className="syringe-blood" style={{ width: `${pct}%` }} />
        <span className="syringe-ticks" />
      </span>
      <span className="syringe-hub" />
      <span className="syringe-needle" />
    </div>
  );
}
