import { useState } from "react";
import { Link } from "react-router-dom";
import { claimPass, myPass, type PassReward, type PassSeason, type PassTier } from "../api/pass";
import { LevelBadge } from "../components/Cosmetics";
import { ErrorBox, Spinner } from "../components/ui";
import { play } from "../lib/fx";
import { useAsync } from "../lib/useAsync";
import type { ShopItem } from "../types";

// Onglet « Pass » (30/11, demande de Lounis) : remplace le Parcours façon Duolingo. Un chemin de 40 paliers débloqués
// par l'XP gagnée pendant la saison ; chaque palier atteint se réclame (pièces, coffre, gel de série, skin au palier 40).

// Skin du dernier palier (même style que la ligne `cadre-erythro-heros` de shop_items).
const FINAL_SKIN: ShopItem = {
  id: "cadre-erythro-heros", kind: "frame", name: "Érythro-Héros", description: "", price: 0,
  style: { a: "#b91c1c", b: "#fecaca", pulse: true, emblem: "erythro", emblemPos: "avatar", exclusive: true, pass: true },
  available: false, position: 0,
};

const fmt = (n: number) => n.toLocaleString("fr-FR");
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

function rewardIcon(r: PassReward) {
  return r.type === "coins" ? "🪙" : r.type === "chest" ? "🎁" : r.type === "freeze" ? "🧊" : "🏆";
}
function rewardLabel(r: PassReward) {
  return r.type === "coins" ? `${r.amount} pièces` : r.type === "chest" ? "Coffre" : r.type === "freeze" ? "Gel de série" : "Skin exclusif Érythro-Héros";
}
function claimedMessage(r: PassReward & { coins_instead?: number }) {
  if (r.type === "coins") return `+${r.amount} pièces 🪙`;
  if (r.type === "chest") return "🎁 Coffre ajouté : ouvre-le sur l'accueil !";
  if (r.type === "freeze") return r.coins_instead ? `Stock de gels plein : +${r.coins_instead} pièces à la place 🪙` : "🧊 Gel de série ajouté";
  return "🏆 Érythro-Héros débloqué ! Équipe-le dans la boutique.";
}

export function ParcoursPage() {
  const { data: pass, error, loading, reload } = useAsync(myPass, []);
  const [busy, setBusy] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (error) return <ErrorBox message={error} />;
  if (loading && !pass) return <Spinner />;
  if (!pass) return (
    <>
      <h1 className="page-title">Pass de combat</h1>
      <section className="card"><p>Pas de pass de combat en ce moment. Le prochain arrive bientôt 🔥</p></section>
    </>
  );
  return <PassView pass={pass} busy={busy} toast={toast} err={err} onClaim={async (tiers) => {
    setErr(null); setBusy(tiers[0]);
    try {
      const msgs: string[] = [];
      for (const t of tiers) msgs.push(claimedMessage(await claimPass(t)));
      play("chest");
      setToast(msgs.length > 1 ? `${msgs.length} récompenses récupérées : ${msgs.join(" · ")}` : msgs[0]);
      reload();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(null); }
  }} />;
}

function PassView({ pass, busy, toast, err, onClaim }: {
  pass: PassSeason; busy: number | null; toast: string | null; err: string | null; onClaim: (tiers: number[]) => void;
}) {
  const now = Date.now();
  const started = now >= Date.parse(pass.starts_at);
  const total = pass.tiers[pass.tiers.length - 1]?.xp ?? 1;
  const reached = pass.tiers.filter((t) => pass.xp >= t.xp);
  const current = reached.length;
  const next = pass.tiers.find((t) => pass.xp < t.xp);
  const ready = reached.filter((t) => !t.claimed).map((t) => t.tier);
  const prev = current ? pass.tiers[current - 1].xp : 0;
  const pct = next ? Math.round(((pass.xp - prev) / (next.xp - prev)) * 100) : 100;

  return (
    <>
      <h1 className="page-title">Pass de combat</h1>
      <section className="card pass-hero" data-pass={pass.id}>
        <div className="pass-hero-top">
          <div>
            <div className="eyebrow">{pass.title}</div>
            <div className="pass-xp"><strong>{fmt(pass.xp)}</strong> / {fmt(total)} XP</div>
            <div className="muted small">
              {started ? `Palier ${current} / ${pass.tiers.length} · l'XP compte jusqu'au ${day(pass.ends_at)}` : `Commence le ${day(pass.starts_at)} : toute l'XP gagnée à partir de là compte`}
            </div>
          </div>
          <div className="pass-final">
            <LevelBadge level={40} frame={FINAL_SKIN} size={76} />
            <span className="muted small">Palier 40</span>
          </div>
        </div>
        <div className="pass-bar" aria-label={`Progression vers le palier suivant : ${pct} %`}><span style={{ width: `${(pass.xp / total) * 100}%` }} /></div>
        {next && <p className="small">Prochain palier : <strong>{next.tier}</strong> à {fmt(next.xp)} XP ({rewardIcon(next.reward)} {rewardLabel(next.reward)}), encore {fmt(next.xp - pass.xp)} XP.</p>}
        {ready.length > 1 && (
          <button type="button" className="btn primary chunky block" disabled={busy !== null} onClick={() => onClaim(ready)} data-claim-all>
            🎁 Tout récupérer ({ready.length})
          </button>
        )}
        {toast && <p className="pass-toast" data-pass-toast>{toast}</p>}
        {err && <p className="error small">{err}</p>}
        <p className="muted small">L'XP vient de tes QCM (une fois par QCM et par jour), des quêtes, des duels et des flashcards. <Link to="/">Les coffres s'ouvrent sur l'accueil</Link>.</p>
      </section>

      <ol className="pass-path">
        {pass.tiers.map((t, i) => <TierNode key={t.tier} t={t} i={i} xp={pass.xp} busy={busy} onClaim={onClaim} started={started} />)}
      </ol>
    </>
  );
}

function TierNode({ t, i, xp, busy, onClaim, started }: {
  t: PassTier; i: number; xp: number; busy: number | null; onClaim: (tiers: number[]) => void; started: boolean;
}) {
  const reached = started && xp >= t.xp;
  const state = t.claimed ? "claimed" : reached ? "ready" : "locked";
  const big = t.reward.type === "chest" || t.reward.type === "skin";
  return (
    <li className={`pass-tier ${state}${big ? " pass-big" : ""}`} style={{ "--shift": `${[0, 1, 2, 1, 0, -1, -2, -1][i % 8] * 34}px` } as React.CSSProperties}
      data-tier={t.tier} data-state={state}>
      <div className="pass-node">
        {t.reward.type === "skin" ? <LevelBadge level={40} frame={FINAL_SKIN} size={58} /> : <span className="pass-icon">{rewardIcon(t.reward)}</span>}
        {t.claimed && <span className="pass-check" aria-label="récupéré">✓</span>}
      </div>
      <div className="pass-info">
        <strong>Palier {t.tier}</strong> <span className="muted small">{fmt(t.xp)} XP</span>
        <div className="small">{rewardLabel(t.reward)}</div>
        {state === "ready" && (
          <button type="button" className="btn primary small-btn" disabled={busy !== null} onClick={() => onClaim([t.tier])}>
            {busy === t.tier ? "…" : "Récupérer"}
          </button>
        )}
      </div>
    </li>
  );
}
