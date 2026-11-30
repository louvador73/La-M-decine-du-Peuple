import { useEffect, useState, type CSSProperties } from "react";

// Thèmes exclusifs de la saison 2 « Souffle & Sang » (pneumo-hémato), au choix du joueur :
// - « Hémato » (sombre) : rouge sang et bleu oxygène sur fond nuit, globules rouges qui flottent, barre d'XP en seringue ;
// - « Pneumo » (clair) : bleu ciel et rose alvéolaire, bulles d'air, alvéoles et appareils respiratoires qui flottent,
//   barre d'XP en bronche qui se remplit d'air.
// Le choix est gardé dans le navigateur ; il s'applique par l'attribut data-season de <html> (styles en fin de global.css).
export const SEASON_THEME = {
  name: "Souffle & Sang",
  from: new Date("2026-11-30T23:00:00Z"), // mardi 1er/12 0 h Paris, ouverture de la saison 2
  until: new Date("2027-03-01T00:00:00Z"),
};
export type SeasonThemeId = "hemato" | "pneumo";
export const SEASON_THEMES: { id: SeasonThemeId; name: string; desc: string; icon: string; attr: string }[] = [
  { id: "hemato", name: "Hémato", desc: "sombre · rouge sang", icon: "🩸", attr: "souffle" },
  { id: "pneumo", name: "Pneumo", desc: "clair · grand air", icon: "🫁", attr: "pneumo" },
];
const KEY = "lmdp-theme-souffle-sang";
const SEEN_KEY = "lmdp-theme-saison2-vu";
const EVENT = "lmdp-season-theme";

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string | null) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* navigation privée */ }
}

/** Équipe de la saison choisie dans le pass (src/components/TeamPick.tsx) : seul son thème est proposé. */
function myTeam(): string | null {
  const v = read("lmdp-equipe-saison-2");
  return v === "hemato" || v === "pneumo" ? v : null;
}

const EARLY_KEY = "lmdp-saison2-debut";

/** Accès anticipé à la saison (pass_early_access) : début renvoyé par my_pass, gardé dans le navigateur. */
export function noteSeasonStart(startsAt: string) {
  const t = Date.parse(startsAt);
  if (!Number.isFinite(t)) return;
  const early = t < SEASON_THEME.from.getTime();
  if (early === (read(EARLY_KEY) === startsAt)) return;
  write(EARLY_KEY, early ? startsAt : null);
  window.dispatchEvent(new Event(EVENT));
}

export function seasonThemeAvailable(now = new Date()): boolean {
  const early = Date.parse(read(EARLY_KEY) ?? "");
  const from = Number.isFinite(early) && early < SEASON_THEME.from.getTime() ? new Date(early) : SEASON_THEME.from;
  return now >= from && now < SEASON_THEME.until;
}

/** Thème choisi (null = thème habituel). « 1 » = ancien réglage du 30/11, avant le thème pneumo : hémato. */
export function currentSeasonTheme(): SeasonThemeId | null {
  if (!seasonThemeAvailable()) return null;
  const v = read(KEY);
  if (v === "1" || v === "hemato") return "hemato";
  if (v === "pneumo") return "pneumo";
  return null;
}

export function setSeasonTheme(theme: SeasonThemeId | null) {
  write(KEY, theme);
  write(SEEN_KEY, "1");
  window.dispatchEvent(new Event(EVENT));
}

/** Thème en cours, mis à jour quand il change ailleurs (autre composant, autre onglet). */
export function useSeasonTheme(): SeasonThemeId | null {
  const [theme, setTheme] = useState(currentSeasonTheme);
  useEffect(() => {
    const update = () => setTheme(currentSeasonTheme());
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener(EVENT, update); window.removeEventListener("storage", update); };
  }, []);
  return theme;
}

/** À appeler une fois (Layout) : pose ou retire data-season sur <html>. */
export function useApplySeasonTheme() {
  const theme = useSeasonTheme();
  useEffect(() => {
    const root = document.documentElement;
    const attr = SEASON_THEMES.find((t) => t.id === theme)?.attr;
    if (attr) root.dataset.season = attr;
    else delete root.dataset.season;
    return () => { delete root.dataset.season; };
  }, [theme]);
}

/** Pastille de l'accueil : ouvre un petit menu Classique / Hémato / Pneumo. */
/** `all` : les deux thèmes proposés même avec une équipe (admin, pour essayer). */
export function SeasonThemeChip({ all }: { all?: boolean } = {}) {
  const theme = useSeasonTheme();
  const [open, setOpen] = useState(false);
  const cur = SEASON_THEMES.find((t) => t.id === theme);
  const pick = (t: SeasonThemeId | null) => { setSeasonTheme(t); setOpen(false); };
  return (
    <span className="season-chip-wrap">
      <button type="button" className={"home-chip season-chip" + (cur ? ` on ${cur.id}` : "")} aria-expanded={open}
        data-testid="season-theme-toggle" onClick={() => setOpen(!open)} title="Choisir le thème de la saison">
        <span aria-hidden="true">{cur ? cur.icon : "🎨"}</span>
        <span className="season-chip-label">{cur ? cur.name : "Thème saison"}</span>
      </button>
      {open && (
        <span className="season-picker" role="menu">
          <button role="menuitemradio" aria-checked={!cur} className={!cur ? "on" : ""} onClick={() => pick(null)}>
            <span className="sw sw-classic" aria-hidden="true" /><span><b>Classique</b><small>le thème habituel</small></span>
          </button>
          {SEASON_THEMES.filter((t) => all || !myTeam() || t.id === myTeam()).map((t) => (
            <button key={t.id} role="menuitemradio" aria-checked={theme === t.id} className={theme === t.id ? "on" : ""}
              data-testid={`season-theme-${t.id}`} onClick={() => pick(t.id)}>
              <span className={`sw sw-${t.id}`} aria-hidden="true" /><span><b>{t.icon} {t.name}</b><small>{t.desc}</small></span>
            </button>
          ))}
        </span>
      )}
    </span>
  );
}

/** Présentation des thèmes, une fois, tant qu'aucun n'a été choisi ni refusé. */
export function SeasonThemeIntro() {
  const theme = useSeasonTheme();
  const [seen, setSeen] = useState(() => read(SEEN_KEY) === "1");
  if (theme || seen) return null;
  return (
    <section className="season-intro" data-testid="season-theme-intro">
      <div className="season-intro-cells" aria-hidden="true">
        <RedCell size={44} /><Alveoli size={38} /><span className="season-o2">O₂</span>
      </div>
      <div className="season-intro-text">
        <span className="season-intro-tag">Saison 2 · thèmes exclusifs</span>
        <h2>Souffle &amp; Sang</h2>
        <p>Choisis l'ambiance de ta saison pneumo-hémato : <b>Hémato</b>, sombre, rouge sang, globules qui flottent et barre d'XP en seringue ; ou <b>Pneumo</b>, clair, bulles d'air, alvéoles et barre d'XP en bronche qui se remplit d'air.</p>
        <div className="season-intro-actions">
          <button className="btn primary" onClick={() => setSeasonTheme("hemato")}>🩸 Thème Hémato</button>
          <button className="btn pneumo" onClick={() => setSeasonTheme("pneumo")}>🫁 Thème Pneumo</button>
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

/** Grappe d'alvéoles au bout d'une bronchiole (sphères rose saumon). */
export function Alveoli({ size = 48, style }: { size?: number; style?: CSSProperties }) {
  const balls = [[22, 14], [32, 18], [14, 22], [26, 25], [36, 28], [18, 32], [29, 35], [10, 31], [22, 40]];
  return (
    <svg className="alveoli" width={size} height={size} viewBox="0 0 48 48" style={style} aria-hidden="true">
      <defs>
        <radialGradient id="alv-g" cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#ffe1d8" />
          <stop offset=".55" stopColor="#f59a86" />
          <stop offset="1" stopColor="#d9614f" />
        </radialGradient>
      </defs>
      <path d="M24 2 C24 6 23 9 22 12" stroke="#e88a7a" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M38 8 C34 14 36 20 40 24" stroke="#6aa9e0" strokeWidth="1.6" fill="none" opacity=".8" />
      {balls.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7.2} fill="url(#alv-g)" stroke="#e0806e" strokeWidth=".6" />)}
    </svg>
  );
}

/** Inhalateur (aérosol doseur). */
function Inhaler({ size = 40, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg className="resp-device" width={size} height={size} viewBox="0 0 40 40" style={style} aria-hidden="true">
      <rect x="15" y="3" width="11" height="22" rx="4" fill="#5aa9e6" />
      <rect x="15" y="3" width="11" height="5" rx="2" fill="#2f86c9" />
      <path d="M13 22 h15 a3 3 0 0 1 3 3 v4 h-7 v7 a2 2 0 0 1 -2 2 h-7 a2 2 0 0 1 -2 -2 v-11 a3 3 0 0 1 3 -3z" fill="#f4f8fb" stroke="#9fc4e0" strokeWidth="1.2" />
      <circle cx="35" cy="27" r="1.6" fill="#9fd3f5" /><circle cx="38" cy="24" r="1.1" fill="#9fd3f5" />
    </svg>
  );
}

/** Spiromètre incitatif (trois chambres à billes). */
function Spirometer({ size = 44, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg className="resp-device" width={size} height={size} viewBox="0 0 44 44" style={style} aria-hidden="true">
      <rect x="6" y="6" width="32" height="26" rx="4" fill="#eef7fd" stroke="#9fc4e0" strokeWidth="1.4" />
      {[13, 22, 31].map((x, i) => (
        <g key={x}><rect x={x - 3.5} y="9" width="7" height="20" rx="3.5" fill="#fff" stroke="#bcd8ec" />
          <circle cx={x} cy={[13, 19, 25][i]} r="3" fill={["#f2777a", "#f6b64f", "#5ab0e8"][i]} /></g>
      ))}
      <rect x="10" y="32" width="24" height="5" rx="2" fill="#c9e2f3" />
      <path d="M38 22 C44 24 44 34 34 38" stroke="#7fb8e0" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Masque à oxygène. */
function OxygenMask({ size = 42, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg className="resp-device" width={size} height={size} viewBox="0 0 42 42" style={style} aria-hidden="true">
      <path d="M21 5 C30 5 34 13 33 22 C32 30 27 34 21 34 C15 34 10 30 9 22 C8 13 12 5 21 5z" fill="#dff1fb" fillOpacity=".85" stroke="#8cc4e8" strokeWidth="1.4" />
      <circle cx="21" cy="22" r="4" fill="#bfe3f7" stroke="#8cc4e8" />
      <path d="M9 18 C3 18 2 26 6 28 M33 18 C39 18 40 26 36 28" stroke="#9db7c9" strokeWidth="1.3" fill="none" />
      <path d="M21 34 C21 38 24 40 28 40" stroke="#7fb8e0" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// Décor qui dérive derrière l'accueil (positions fixes : pas de tirage à chaque rendu).
const CELLS = [
  { x: 2, y: 16, s: 54, d: 26, r: -14 }, { x: 90, y: 10, s: 40, d: 31, r: 20 }, { x: 84, y: 58, s: 62, d: 34, r: 8 },
  { x: 1, y: 66, s: 44, d: 29, r: -30 }, { x: 46, y: 90, s: 36, d: 24, r: 40 }, { x: 95, y: 36, s: 46, d: 37, r: -6 },
  { x: 30, y: 40, s: 30, d: 22, r: 16 }, { x: 58, y: 4, s: 34, d: 33, r: -22 }, { x: 70, y: 82, s: 28, d: 27, r: 12 },
];
const BUBBLES = [{ x: 22, y: 30 }, { x: 80, y: 80 }, { x: 52, y: 54 }, { x: 8, y: 50 }, { x: 66, y: 8 }];
const AIR = [
  { x: 4, y: 88, s: 26, d: 18 }, { x: 14, y: 95, s: 14, d: 14 }, { x: 30, y: 92, s: 34, d: 22 }, { x: 47, y: 97, s: 18, d: 16 },
  { x: 62, y: 90, s: 28, d: 20 }, { x: 76, y: 96, s: 16, d: 15 }, { x: 88, y: 90, s: 38, d: 24 }, { x: 96, y: 98, s: 20, d: 17 },
  { x: 38, y: 99, s: 12, d: 13 }, { x: 70, y: 99, s: 22, d: 19 },
];
const PNEUMO_DECOR = [
  { el: "alv", x: 1, y: 14, s: 74, d: 30, r: -10 }, { el: "alv", x: 88, y: 30, s: 64, d: 34, r: 14 },
  { el: "alv", x: 80, y: 74, s: 56, d: 28, r: -20 }, { el: "inh", x: 92, y: 6, s: 46, d: 26, r: 18 },
  { el: "spi", x: 2, y: 56, s: 52, d: 32, r: -8 }, { el: "mask", x: 44, y: 3, s: 44, d: 29, r: 10 },
  { el: "alv", x: 30, y: 82, s: 46, d: 31, r: 6 },
];

export function BloodCells() {
  const theme = useSeasonTheme();
  if (theme === "pneumo") return <AirDecor />;
  if (theme !== "hemato") return null;
  return (
    <div className="blood-cells" aria-hidden="true">
      {CELLS.map((c, i) => (
        <RedCell key={i} size={c.s} style={{ left: `${c.x}%`, top: `${c.y}%`, animationDuration: `${c.d}s`, animationDelay: `${-i * 3}s`, "--rot": `${c.r}deg` } as CSSProperties} />
      ))}
      {BUBBLES.map((b, i) => <span key={i} className="o2-bubble" style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${-i * 4}s` }}>O₂</span>)}
    </div>
  );
}

function AirDecor() {
  return (
    <>
    <div className="blood-cells air-decor" aria-hidden="true">
      {PNEUMO_DECOR.map((c, i) => {
        const style = { left: `${c.x}%`, top: `${c.y}%`, animationDuration: `${c.d}s`, animationDelay: `${-i * 4}s`, "--rot": `${c.r}deg` } as CSSProperties;
        if (c.el === "alv") return <Alveoli key={i} size={c.s} style={style} />;
        if (c.el === "inh") return <Inhaler key={i} size={c.s} style={style} />;
        if (c.el === "spi") return <Spirometer key={i} size={c.s} style={style} />;
        return <OxygenMask key={i} size={c.s} style={style} />;
      })}
    </div>
    {/* Bulles d'air devant le contenu, transparentes et sans gêner les clics */}
    <div className="air-front" aria-hidden="true">
      {AIR.map((b, i) => (
        <span key={`b${i}`} className="air-bubble" style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.s, height: b.s, animationDuration: `${b.d}s`, animationDelay: `${-i * 2.3}s` }} />
      ))}
    </div>
    </>
  );
}

/** Barre d'XP : habituelle, en seringue (hémato) ou en bronche qui se remplit d'air jusqu'aux alvéoles (pneumo). */
export function XpBar({ into, needed }: { into: number; needed: number }) {
  const theme = useSeasonTheme();
  const pct = Math.max(0, Math.min(100, (100 * into) / needed));
  const aria = { role: "progressbar", "aria-label": "Expérience", "aria-valuemin": 0, "aria-valuemax": needed, "aria-valuenow": into } as const;
  if (theme === "hemato") return (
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
  if (theme === "pneumo") return (
    <div className="bronchus" {...aria}>
      <span className="bronchus-tube">
        <span className="bronchus-air" style={{ width: `${pct}%` }}>
          <i /><i /><i /><i />
        </span>
        <span className="bronchus-rings" />
      </span>
      <Alveoli size={34} style={{ "--fill": pct / 100 } as CSSProperties} />
    </div>
  );
  return <div className="xp" {...aria}><span style={{ width: `${pct}%` }} /></div>;
}
