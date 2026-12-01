import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { claimPass, myPass, type PassReward, type PassSeason, type PassTier, type Team, type Track } from "../api/pass";
import { ChestArt, RARITY } from "../components/Chests";
import { LevelBadge } from "../components/Cosmetics";
import { LearningPath } from "../components/LearningPath";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { StudySession } from "../study/StudySession";
import type { Question } from "../types";
import { loadWallet } from "../api/shop";
import { TeamPicker, TEAMS } from "../components/TeamPick";
import { ErrorBox, Spinner } from "../components/ui";
import { play } from "../lib/fx";
import { useAsync } from "../lib/useAsync";
import type { ShopItem } from "../types";

// Onglet « Pass » : pass de combat de la saison 2 « Hémato vs Pneumo » (30/11, demande de Lounis). La carte suit l'air puis le
// sang : Trachée → Bronches → Alvéoles → Capillaires → Moelle osseuse, 10 paliers par zone et un boss au 10e. Deux voies :
// gratuite (tout le monde) et Légendaire (adhérents). Au palier 50 de la voie Légendaire, le skin mythique de son équipe.

export const ZONES = [
  { name: "Trachée", icon: "🌬️", color: "#7dd3fc", boss: "Le Bouchon muqueux", bossIcon: "🟢" },
  { name: "Bronches", icon: "🌿", color: "#38bdf8", boss: "Le Bronchospasme", bossIcon: "🌪️" },
  { name: "Alvéoles", icon: "🫧", color: "#f9a8d4", boss: "L'Œdème alvéolaire", bossIcon: "💧" },
  { name: "Capillaires", icon: "🩸", color: "#f43f5e", boss: "Le Caillot", bossIcon: "🧱" },
  { name: "Moelle osseuse", icon: "🦴", color: "#9f1239", boss: "La Blaste maléfique", bossIcon: "👾" },
];
// Zones selon l'équipe (30/11, demande de Lounis) : la carte suit le thème du camp choisi ; sans équipe, la carte mixte ci-dessus.
export const TEAM_ZONES: Record<Team, typeof ZONES> = {
  pneumo: [
    { name: "Trachée", icon: "🌬️", color: "#7dd3fc", boss: "Le Bouchon muqueux", bossIcon: "🟢" },
    { name: "Bronches", icon: "🌿", color: "#38bdf8", boss: "Le Bronchospasme", bossIcon: "🌪️" },
    { name: "Alvéoles", icon: "🫧", color: "#0ea5e9", boss: "L'Œdème alvéolaire", bossIcon: "💧" },
    { name: "Capillaires pulmonaires", icon: "🫁", color: "#0284c7", boss: "L'Embolie pulmonaire", bossIcon: "🧱" },
    { name: "Plèvre", icon: "🎈", color: "#075985", boss: "Le Pneumothorax", bossIcon: "💥" },
  ],
  hemato: [
    { name: "Moelle osseuse", icon: "🦴", color: "#fda4af", boss: "La Blaste maléfique", bossIcon: "👾" },
    { name: "Sang circulant", icon: "🩸", color: "#fb7185", boss: "L'Hémolyse", bossIcon: "💔" },
    { name: "Rate", icon: "🫘", color: "#f43f5e", boss: "La Splénomégalie géante", bossIcon: "🎈" },
    { name: "Ganglions", icon: "🔮", color: "#e11d48", boss: "Le Lymphome", bossIcon: "👹" },
    { name: "Coagulation", icon: "🧪", color: "#9f1239", boss: "Le Caillot", bossIcon: "🧱" },
  ],
};

const frame = (id: string, name: string, a: string, b: string, emblem: string): ShopItem => ({
  id, kind: "frame", name, description: "", price: 0, available: false, position: 0,
  style: { a, b, pulse: true, emblem, emblemPos: "avatar", exclusive: true, pass: true },
});
const SKINS: Record<string, ShopItem> = {
  "cadre-hemoglobine": frame("cadre-hemoglobine", "Hémoglobine", "#7f1d1d", "#fca5a5", "hemoglobine"),
  "cadre-souffle": frame("cadre-souffle", "Le Souffle", "#0369a1", "#bae6fd", "souffle"),
  "cadre-erythro-heros": frame("cadre-erythro-heros", "Érythro-Héros", "#b91c1c", "#fecaca", "erythro"),
  "cadre-alveo-heros": frame("cadre-alveo-heros", "Alvéo-Héros", "#0284c7", "#fecdd3", "alveo"),
};
// Les autres skins du pass (skins de saison selon l'équipe, 30/11) sont lus dans la liste des articles de la boutique.
let shopItems: Map<string, ShopItem> = new Map();
const skinItem = (id: string) => SKINS[id] ?? shopItems.get(id);
const itemName = (id: string) => ITEM_NAMES[id] ?? (shopItems.get(id) ? `Skin ${shopItems.get(id)!.name}` : undefined);
const ITEM_NAMES: Record<string, string> = {
  "titre-survivant-s2": "Titre « Survivant de la saison 2 »",
  "titre-chasseur-boss": "Titre « Chasseur de boss »",
  "titre-legende-s2": "Titre « Légende du Souffle et du Sang »",
  "emote-inspire": "Émoticône de duel 🫁 « Inspire… expire »",
  "emote-saigne": "Émoticône de duel 🩸 « Ça saigne ! »",
  "cadre-erythro-heros": "Skin Érythro-Héros",
  "cadre-alveo-heros": "Skin Alvéo-Héros",
  "cadre-hemoglobine": "Skin mythique Hémoglobine",
  "cadre-souffle": "Skin mythique Le Souffle",
};

const fmt = (n: number) => n.toLocaleString("fr-FR");
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

function skinOf(r: PassReward, team: Team | null): string | null {
  if (r.type !== "skin") return null;
  if (r.item) return r.item;
  return r.team ? r.team[team ?? "hemato"] : null;
}
function rewardIcon(r: PassReward) {
  if (r.type === "chest" && r.rarity) return <ChestArt kind="gift" rarity={r.rarity} size={34} />;
  return r.type === "coins" ? "🪙" : r.type === "chest" ? "🎁" : r.type === "freeze" ? "🧊" : r.type === "title" ? "🏷️" : r.type === "emote" ? "💬" : "🏆";
}
function rewardLabel(r: PassReward, team: Team | null) {
  if (r.type === "coins") return `${r.amount} pièces`;
  if (r.type === "chest") return r.rarity ? RARITY[r.rarity].name : "Coffre";
  if (r.type === "freeze") return "Gel de série";
  if (r.type === "skin" && r.team && !team) {
    const a = skinItem(r.team.hemato)?.name, b = skinItem(r.team.pneumo)?.name;
    return a && b ? `Skin de ton équipe : ${a} 🩸 ou ${b} 🫁` : "Skin de ton équipe";
  }
  const id = r.type === "skin" ? skinOf(r, team) : r.item;
  return (id && itemName(id)) || "Objet exclusif";
}
function claimedMessage(r: PassReward & { item?: string; coins_instead?: number }) {
  if (r.type === "coins") return `+${r.amount} pièces 🪙`;
  if (r.type === "chest") return `🎁 ${r.rarity ? RARITY[r.rarity].name : "Coffre"} ajouté (à ouvrir sur l'accueil)`;
  if (r.type === "freeze") return r.coins_instead ? `stock de gels plein : +${r.coins_instead} pièces` : "🧊 Gel de série ajouté";
  const name = (r.item && itemName(r.item)) || "Objet";
  return `${rewardIcon(r)} ${name} débloqué !`;
}

export function ParcoursPage() {
  const { data: pass, error, loading, reload } = useAsync(async () => {
    const [p, wallet] = await Promise.all([myPass(), loadWallet().catch(() => null)]);
    if (wallet) shopItems = new Map(wallet.items.map((i) => [i.id, i]));
    return p;
  }, []);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (error) return <ErrorBox message={error} />;
  if (loading && !pass) return <Spinner />;
  // Pas de saison pour sa promo (P2, 01/12, demande de Lounis) : l'ancien Parcours façon Duolingo à la place du pass.
  if (!pass) return <LearningPathPage />;
  const claim = async (list: { tier: number; track: Track }[]) => {
    setErr(null); setBusy(`${list[0].track}-${list[0].tier}`);
    const msgs: string[] = [];
    try {
      for (const t of list) msgs.push(claimedMessage(await claimPass(t.tier, t.track)));
      play("chest");
    } catch (e) { setErr((e as Error).message); }
    if (msgs.length) setToast(msgs.length > 1 ? `${msgs.length} récompenses : ${msgs.join(" · ")}` : msgs[0]);
    setBusy(null); reload();
  };
  // Avant l'ouverture (30/11, demande de Lounis) : pas d'aperçu des paliers ni de choix d'équipe.
  if (Date.now() < Date.parse(pass.starts_at)) return (
    <>
      <h1 className="page-title">Pass de combat</h1>
      <section className="card pass-hero" data-pass-locked>
        <div className="eyebrow">Saison 2 · Hémato vs Pneumo</div>
        <h2>🔒 Ouverture le {new Date(pass.starts_at).toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}</h2>
        <p>50 paliers, deux voies de récompenses et le choix de ton camp : Team Hémato 🩸 ou Team Pneumo 🫁. Reviens à l'ouverture de la saison !</p>
      </section>
    </>
  );
  return <PassView pass={pass} busy={busy} toast={toast} err={err} onClaim={claim} onTeam={reload} />;
}

function PassView({ pass, busy, toast, err, onClaim, onTeam }: {
  pass: PassSeason; busy: string | null; toast: string | null; err: string | null;
  onClaim: (l: { tier: number; track: Track }[]) => void; onTeam: () => void;
}) {
  const started = Date.now() >= Date.parse(pass.starts_at);
  const free = pass.tiers.filter((t) => t.track === "free");
  const total = free[free.length - 1]?.xp ?? 1;
  const reached = started ? free.filter((t) => pass.xp >= t.xp).length : 0;
  const next = free.find((t) => !started || pass.xp < t.xp);
  const ready = pass.tiers.filter((t) => started && pass.xp >= t.xp && !t.claimed && (t.track === "free" || pass.legend)
    && !(t.reward.type === "skin" && t.reward.team && !pass.team));
  const finalSkin = pass.team ? SKINS[pass.team === "hemato" ? "cadre-hemoglobine" : "cadre-souffle"] : null;
  const team = pass.team ? TEAMS[pass.team] : null;

  return (
    <>
      <h1 className="page-title">Pass de combat</h1>
      <section className={`card pass-hero${pass.team ? ` team-${pass.team}` : ""}`} data-pass={pass.id}>
        <div className="pass-hero-top">
          <div>
            <div className="eyebrow">Saison 2 · Hémato vs Pneumo</div>
            {team && <div className="pass-team" data-team={pass.team}>{team.icon} {team.name}</div>}
            <div className="pass-xp"><strong>{fmt(started ? pass.xp : 0)}</strong> / {fmt(total)} XP</div>
            <div className="muted small">
              {started ? `Palier ${reached} / ${free.length} · l'XP compte jusqu'au ${day(pass.ends_at)}` : `Commence le ${day(pass.starts_at)} : toute l'XP gagnée à partir de là compte`}
            </div>
          </div>
          <div className="pass-final">
            {finalSkin ? <LevelBadge level={50} frame={finalSkin} size={76} /> : (
              <span className="pass-final-duo"><LevelBadge level={50} frame={SKINS["cadre-hemoglobine"]} size={54} /><LevelBadge level={50} frame={SKINS["cadre-souffle"]} size={54} /></span>
            )}
            <span className="muted small">Palier 50 · Légendaire</span>
          </div>
        </div>
        <div className="pass-bar"><span style={{ width: `${Math.min(100, ((started ? pass.xp : 0) / total) * 100)}%` }} /></div>
        {next && <p className="small">Prochain palier : <strong>{next.tier}</strong> à {fmt(next.xp)} XP{started ? `, encore ${fmt(next.xp - pass.xp)} XP` : ""}.</p>}
        {!pass.team && <TeamPicker compact onChosen={onTeam} />}
        {!pass.legend && (
          <p className="pass-legend-cta small">👑 La <b>voie Légendaire</b> (skins, titres, émoticônes, plus de pièces et de coffres) est réservée aux adhérents. <Link to="/soutenir">Adhérer (5 à 15 €)</Link></p>
        )}
        {ready.length > 1 && (
          <button type="button" className="btn primary chunky block" disabled={busy !== null} onClick={() => onClaim(ready.map((t) => ({ tier: t.tier, track: t.track })))} data-claim-all>
            🎁 Tout récupérer ({ready.length})
          </button>
        )}
        {toast && <p className="pass-toast" data-pass-toast>{toast}</p>}
        {err && <p className="error small">{err}</p>}
        <p className="muted small">L'XP vient de tes QCM (une fois par QCM et par jour), des quêtes, des duels et des flashcards. Les coffres s'ouvrent sur l'accueil.</p>
      </section>

      <div className="pass-cols muted small" aria-hidden="true"><span>Gratuit</span><span /><span>👑 Légendaire</span></div>
      {(pass.team ? TEAM_ZONES[pass.team] : ZONES).map((z, zi) => (
        <section key={z.name} className="pass-zone" style={{ "--zone": z.color } as CSSProperties} data-zone={zi + 1}>
          <header className="pass-zone-head">
            <span className="pass-zone-icon">{z.icon}</span>
            <div><b>Zone {zi + 1} · {z.name}</b><span className="small">Paliers {zi * 10 + 1} à {zi * 10 + 10} · boss : {z.boss}</span></div>
          </header>
          <ol className="pass-rows">
            {free.slice(zi * 10, zi * 10 + 10).map((f) => {
              const l = pass.tiers.find((t) => t.tier === f.tier && t.track === "legend")!;
              return <TierRow key={f.tier} free={f} legend={l} pass={pass} started={started} busy={busy} onClaim={onClaim}
                boss={f.tier % 10 === 0 ? { name: z.boss, icon: z.bossIcon } : null} />;
            })}
          </ol>
        </section>
      ))}
    </>
  );
}

function TierRow({ free, legend, pass, started, busy, onClaim, boss }: {
  free: PassTier; legend: PassTier; pass: PassSeason; started: boolean; busy: string | null;
  onClaim: (l: { tier: number; track: Track }[]) => void; boss: { name: string; icon: string } | null;
}) {
  const reached = started && pass.xp >= free.xp;
  return (
    <li className={`pass-row${reached ? " reached" : ""}${boss ? " boss" : ""}`} data-tier={free.tier}>
      <Reward t={free} pass={pass} reached={reached} busy={busy} onClaim={onClaim} />
      <div className="pass-num">
        {boss ? <span className="pass-boss" title={boss.name}>{boss.icon}</span> : <span>{free.tier}</span>}
        <small>{fmt(free.xp)} XP</small>
        {boss && <small className="pass-boss-name">{boss.name}</small>}
      </div>
      <Reward t={legend} pass={pass} reached={reached} busy={busy} onClaim={onClaim} />
    </li>
  );
}

function Reward({ t, pass, reached, busy, onClaim }: {
  t: PassTier; pass: PassSeason; reached: boolean; busy: string | null; onClaim: (l: { tier: number; track: Track }[]) => void;
}) {
  const locked = t.track === "legend" && !pass.legend;
  const needTeam = t.reward.type === "skin" && !!t.reward.team && !pass.team;
  const state = t.claimed ? "claimed" : !reached ? "locked" : locked || needTeam ? "blocked" : "ready";
  const skin = skinOf(t.reward, pass.team);
  return (
    <div className={`pass-reward ${t.track} ${state}`} data-track={t.track} data-state={state}>
      <span className="pass-reward-icon">
        {t.reward.type === "skin" && t.reward.team && !pass.team && skinItem(t.reward.team.hemato) && skinItem(t.reward.team.pneumo) ? (
          <span className="pass-final-duo"><LevelBadge level={t.tier} frame={skinItem(t.reward.team.hemato)} size={34} /><LevelBadge level={t.tier} frame={skinItem(t.reward.team.pneumo)} size={34} /></span>
        ) : skin && skinItem(skin) ? <LevelBadge level={t.tier} frame={skinItem(skin)} size={42} /> : rewardIcon(t.reward)}
      </span>
      <span className="pass-reward-label">{rewardLabel(t.reward, pass.team)}</span>
      {state === "claimed" && <span className="pass-check" aria-label="récupéré">✓</span>}
      {state === "ready" && (
        <button type="button" className="btn primary small-btn" disabled={busy !== null} onClick={() => onClaim([{ tier: t.tier, track: t.track }])}>
          {busy === `${t.track}-${t.tier}` ? "…" : "Récupérer"}
        </button>
      )}
      {locked && <span className="pass-lock" title="Réservé aux adhérents">🔒</span>}
    </div>
  );
}

/** Parcours façon Duolingo (15/11) : l'UE en pastilles, les unités et leurs leçons de 10 QCM. Remis le 01/12 pour les promos sans pass (P2). */
function LearningPathPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2, reload } = useProgress();
  const [lesson, setLesson] = useState<{ questions: Question[]; label: string } | null>(null);
  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;
  if (lesson) {
    return (
      <StudySession key={lesson.label} mode="libre" questions={lesson.questions} tags={lib.tagById} label={lesson.label}
        onExit={() => { setLesson(null); reload(); window.scrollTo(0, 0); }} />
    );
  }
  return (
    <>
      <h1 className="page-title">Parcours</h1>
      <LearningPath lib={lib} progress={progress} onStart={(questions, label) => { setLesson({ questions, label }); window.scrollTo(0, 0); }} />
    </>
  );
}
