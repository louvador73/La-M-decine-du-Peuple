import { useState } from "react";
import { getMySettings, leaderboard, listPrizes, listPromos, setLeaderboardVisible, setMyPromo } from "../api/leaderboard";
import { listItems } from "../api/shop";
import { useAuth } from "../auth/AuthProvider";
import { LevelBadge, TitleChip } from "../components/Cosmetics";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import type { LeaderboardPeriod, LeaderboardRow, LeaderboardScope, ShopItem } from "../types";

const MEDALS = ["", "or", "argent", "bronze"];

// Fin du mois en cours, heure locale du navigateur (le serveur compte en heure de Paris).
function monthInfo(now = new Date()) {
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const days = Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
  const month = now.toLocaleDateString("fr-FR", { month: "long" });
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleDateString("fr-FR", { month: "long" });
  return { days, month, last };
}

export function LeaderboardPage() {
  const { profile } = useAuth();
  const [scope, setScope] = useState<LeaderboardScope>("promo");
  const [period, setPeriod] = useState<LeaderboardPeriod>("month");
  const [saving, setSaving] = useState(false);

  const setup = useAsync(async () => {
    const [promos, settings, items, prizes] = await Promise.all([listPromos(), getMySettings(profile!.id), listItems(), listPrizes()]);
    return { promos, settings, items: new Map(items.map((i) => [i.id, i])), prizes };
  }, [profile?.id]);
  const board = useAsync(() => leaderboard(scope, period), [scope, period, setup.data?.settings.promo_id]);
  const winners = useAsync(() => leaderboard("promo", "lastmonth"), [setup.data?.settings.promo_id]);

  if (setup.error || board.error) return <ErrorBox message={(setup.error || board.error)!} />;
  if (!setup.data) return <Spinner />;
  const { promos, settings, items, prizes } = setup.data;
  const { days, month, last } = monthInfo();
  const prizeFor = (rank: number) => (period === "month" ? prizes.find((p) => p.rank === rank)?.label : undefined);
  const lastWinners = (winners.data ?? []).filter((r) => r.rank <= 3);
  const myPromo = promos.find((p) => p.id === settings.promo_id);

  async function change(fn: () => Promise<void>) {
    setSaving(true);
    try {
      await fn();
      setup.reload();
    } finally {
      setSaving(false);
    }
  }

  const rows = board.data ?? [];
  const podium = rows.filter((r) => r.rank <= 3 && r.xp > 0).slice(0, 3);
  const me = rows.find((r) => r.is_me);

  return (
    <>
      <h1 className="page-title">Classement</h1>

      <section className="card board-settings">
        <label className="field">
          <span>Ma promo</span>
          <select className="input" value={settings.promo_id ?? ""} disabled={saving}
            onChange={(e) => change(() => setMyPromo(e.target.value || null))}>
            <option value="">— Choisir —</option>
            {promos.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.leaderboard_visible} disabled={saving}
            onChange={(e) => change(() => setLeaderboardVisible(e.target.checked))} />
          Apparaître dans le classement des autres
        </label>
      </section>

      {prizes.length > 0 && (
        <section className="card prize-banner">
          <div className="prize-head">
            <h2>Classement de {month}</h2>
            <span className="prize-countdown">{days > 1 ? `Fin dans ${days} jours` : "Dernier jour !"}</span>
          </div>
          <p className="muted small">Remis à zéro le 1er de chaque mois. Les 3 premiers de chaque promo gagnent :</p>
          <ol className="prize-list">
            {prizes.map((p) => (
              <li key={p.rank} className={`medal-${MEDALS[p.rank]}`}>
                <span className="board-rank">{p.rank}</span> {p.label}
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="board-filters">
        <Chips value={period} onChange={setPeriod} options={[["month", "Ce mois-ci"], ["week", "Cette semaine"], ["all", "Depuis toujours"]]} />
        <Chips value={scope} onChange={setScope} options={[["promo", myPromo ? myPromo.name : "Ma promo"], ["all", "Tout le site"]]} />
      </div>

      {scope === "promo" && !myPromo ? (
        <Empty>Choisis ta promo ci-dessus pour voir son classement.</Empty>
      ) : !board.data ? <Spinner /> : rows.length === 0 ? (
        <Empty>Personne n'a encore gagné d'XP {period === "week" ? "cette semaine" : ""}. À toi de jouer !</Empty>
      ) : (
        <>
          {podium.length > 0 && (
            <div className="podium">
              {[podium[1], podium[0], podium[2]].filter(Boolean).map((r) => (
                <div key={`${r.rank}-${r.name}`} className={`podium-step medal-${MEDALS[r.rank]}${r.is_me ? " me" : ""}`}>
                  <Avatar row={r} items={items} size={r.rank === 1 ? 68 : 56} />
                  <div className="podium-name">{r.name}</div>
                  <TitleChip title={r.title ? items.get(r.title) : undefined} />
                  <div className="podium-xp">{r.xp} XP</div>
                  {prizeFor(r.rank) && <div className="podium-prize">{prizeFor(r.rank)}</div>}
                  <div className="podium-block">{r.rank}</div>
                </div>
              ))}
            </div>
          )}

          <ol className="board">
            {rows.map((r) => (
              <li key={`${r.rank}-${r.name}`} className={r.is_me ? "board-row me" : "board-row"}>
                <span className={`board-rank medal-${MEDALS[r.rank] ?? ""}`}>{r.rank}</span>
                <Avatar row={r} items={items} size={40} />
                <span className="board-who">
                  <span className="board-name">{r.name}{r.is_me && <span className="muted small"> (toi)</span>}</span>
                  <TitleChip title={r.title ? items.get(r.title) : undefined} />
                  {scope === "all" && r.promo && <span className="muted small board-promo">{r.promo}</span>}
                </span>
                <span className="board-xp">
                  <strong>{r.xp} XP</strong>
                  <span className="muted small">{plural(r.answers, "réponse")}</span>
                </span>
              </li>
            ))}
          </ol>
          {myPromo && lastWinners.length > 0 && (
            <section className="card hall">
              <h2>Gagnants de {last}</h2>
              <ol className="board">
                {lastWinners.map((r) => (
                  <li key={`w-${r.rank}-${r.name}`} className={r.is_me ? "board-row me" : "board-row"}>
                    <span className={`board-rank medal-${MEDALS[r.rank]}`}>{r.rank}</span>
                    <span className="board-who"><span className="board-name">{r.name}</span></span>
                    <span className="board-xp"><strong>{r.xp} XP</strong></span>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {me && !settings.leaderboard_visible && (
            <p className="muted small center">Tu es masqué : les autres ne voient pas ta ligne.</p>
          )}
        </>
      )}
    </>
  );
}

// Badge d'un joueur avec ses cosmétiques et l'initiale de son nom.
function Avatar({ row, items, size }: { row: LeaderboardRow; items: Map<string, ShopItem>; size: number }) {
  return (
    <LevelBadge level={row.name.charAt(0).toUpperCase()} size={size}
      frame={row.frame ? items.get(row.frame) : undefined} color={row.color ? items.get(row.color) : undefined} />
  );
}
