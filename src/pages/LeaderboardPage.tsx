import { useState } from "react";
import { Link } from "react-router-dom";
import { StandingsHeader } from "../components/StandingsHeader";
import { getMySettings, leaderboard, listPrizes, listPromos, setMyPromo } from "../api/leaderboard";
import { lastSeasonEnd } from "../api/season";
import { inIntersaison, SeasonEndScreen } from "../components/SeasonEnd";
import { listItems } from "../api/shop";
import { useAuth } from "../auth/AuthProvider";
import { LevelBadge, TitleChip } from "../components/Cosmetics";
import { RankIcon } from "../components/RankIcon";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { levelFor, rankIndexFor, ranksFor, SEASON_ONE_START, seasonOf } from "../lib/game";
import { useFiliere } from "../lib/filiere";
import { useAsync } from "../lib/useAsync";
import type { LeaderboardPeriod, LeaderboardRow, LeaderboardScope, Promo, ShopItem } from "../types";

const MEDALS = ["", "or", "argent", "bronze"];

// Fin du mois en cours et saisons, heure locale du navigateur (le serveur compte en heure de Paris).
function monthInfo(now = new Date()) {
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const days = Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
  const month = now.toLocaleDateString("fr-FR", { month: "long" });
  const lastDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const last = lastDate.toLocaleDateString("fr-FR", { month: "long" });
  return { days, month, last, season: seasonOf(now), lastSeason: seasonOf(lastDate) };
}

// Saison longue de la promo en cours (promos.season_from / season_until), sinon null.
function longSeason(promo: Promo | undefined, now = new Date()) {
  if (!promo?.season_from) return null;
  const from = new Date(promo.season_from);
  const until = promo.season_until ? new Date(promo.season_until) : null;
  if (from > now || (until && until <= now)) return null;
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const fmt = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  return {
    season: promo.season ?? seasonOf(from),
    from: fmt(from),
    // Dernier jour : la veille de season_until (borne exclue).
    until: until ? fmt(new Date(until.getTime() - 1)) : null,
    days: until ? Math.ceil((until.getTime() - now.getTime()) / 86_400_000) : null,
    lastMonthInside: from <= lastMonth,
  };
}

// La saison close s'est-elle terminée le mois dernier ? Ses résultats figés sont alors les « gagnants du mois dernier ».
function endedLastMonth(end: { ended_at: string }, now = new Date()) {
  const d = new Date(end.ended_at);
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return d.getFullYear() === last.getFullYear() && d.getMonth() === last.getMonth();
}

export function LeaderboardPage() {
  const { profile } = useAuth();
  const [scope, setScope] = useState<LeaderboardScope>("promo");
  const [period, setPeriod] = useState<LeaderboardPeriod>("month");
  const [saving, setSaving] = useState(false);
  const [ceremony, setCeremony] = useState(false);

  const setup = useAsync(async () => {
    const [promos, settings, items, prizes] = await Promise.all([listPromos(), getMySettings(profile!.id), listItems(), listPrizes()]);
    return { promos, settings, items: new Map(items.map((i) => [i.id, i])), prizes };
  }, [profile?.id]);
  const board = useAsync(() => leaderboard(scope, period), [scope, period, setup.data?.settings.promo_id]);
  const winners = useAsync(() => leaderboard("promo", "lastmonth"), [setup.data?.settings.promo_id]);
  // Saison close plus tôt (28/11, partiels passés) : résultats figés de la promo (season_results).
  const seasonEnd = useAsync(() => lastSeasonEnd(profile!.id), [profile?.id]);

  if (setup.error || board.error) return <ErrorBox message={(setup.error || board.error)!} />;
  if (!setup.data) return <Spinner />;
  const { promos, settings, items, prizes: commonPrizes } = setup.data;
  const { days, month, last, season, lastSeason } = monthInfo();
  const warmup = season === 0;
  // Pendant l'échauffement, pas de lots ; et ses « gagnants » ne sont pas affichés le mois suivant.
  const myPromo = promos.find((p) => p.id === settings.promo_id);
  // Saison longue (17/12) : la saison dure jusqu'à la fin des partiels de la promo, sans remise à zéro le 1er du mois.
  const long = longSeason(myPromo);
  const end = seasonEnd.data ?? null;
  const frozen = (end?.results ?? []).map((r): LeaderboardRow => ({ ...r, is_me: r.player_id === profile?.id, promo: null }));
  const endMine = !!end && end.promo_id === settings.promo_id;
  // Entre la clôture et le 1er du mois suivant, le classement « Ce mois-ci » de la promo montre les résultats définitifs.
  const intersaison = endMine && inIntersaison(end);
  const showFrozen = intersaison && period === "month" && scope === "promo";
  // Gagnants du mois dernier : ceux de la saison figée s'il y en a une (les XP gagnés après la clôture ne comptent pas).
  const lastWinners = lastSeason <= 0 || (long && long.lastMonthInside) ? [] : endMine && endedLastMonth(end!)
    ? frozen.filter((r) => r.rank <= 3) : (winners.data ?? []).filter((r) => r.rank <= 3);
  // Une promo peut avoir ses propres lots (les P2, encore peu nombreux : lots surprise), sinon les lots communs.
  const prizes = myPromo?.prizes?.length ? [...myPromo.prizes].sort((a, b) => a.rank - b.rank) : commonPrizes;
  // Classement figé : les lots de la saison close (season_ends.prizes) s'il y en a.
  const shownPrizes = showFrozen && end!.prizes?.length ? end!.prizes : prizes;
  const prizeOf = (rank: number) => (period === "month" && !warmup ? shownPrizes.find((p) => p.rank === rank) : undefined);
  const prizeFor = (rank: number) => prizeOf(rank)?.label;

  async function change(fn: () => Promise<void>) {
    setSaving(true);
    try {
      await fn();
      setup.reload();
    } finally {
      setSaving(false);
    }
  }

  const rows = showFrozen ? frozen : board.data ?? [];
  const podium = rows.filter((r) => r.rank <= 3 && r.xp > 0).slice(0, 3);

  return (
    <>
      <StandingsHeader />

      <section className="card board-settings">
        {/* L'année se choisit une seule fois (à l'inscription) ; un admin peut toujours changer la sienne. */}
        {myPromo && profile?.role !== "admin" ? (
          <div className="field">
            <span>Ma promo</span>
            <strong className="my-promo">{myPromo.name}</strong>
            <small className="muted">Choisie à l'inscription, elle ne peut plus être modifiée. Une erreur ? Écris-nous sur Instagram.</small>
          </div>
        ) : (
          <label className="field">
            <span>Ma promo</span>
            <select className="input" value={settings.promo_id ?? ""} disabled={saving}
              onChange={(e) => {
                if (!e.target.value) return;
                const name = promos.find((p) => p.id === e.target.value)?.name;
                if (profile?.role === "admin" || confirm(`Tu choisis la promo ${name}. Ce choix est définitif : tu ne pourras plus en changer. Continuer ?`)) {
                  change(() => setMyPromo(e.target.value));
                }
              }}>
              <option value="">— Choisir —</option>
              {/* Les promos fermées ne sont proposées qu'à ceux qui y sont déjà. */}
              {promos.filter((p) => p.open !== false || p.id === settings.promo_id)
                .map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        )}
      </section>

      {ceremony && end && <SeasonEndScreen end={end} userId={profile!.id} onClose={() => setCeremony(false)} />}

      {intersaison ? (
        <section className="card prize-banner season-banner" data-testid="season-over">
          <div className="prize-head">
            <h2>🏁 Saison {end!.season} terminée</h2>
            <span className="prize-countdown">Saison {end!.season + 1} {days > 1 ? `dans ${days} jours` : "demain"}</span>
          </div>
          <p className="muted small">
            Les partiels sont passés : le classement de la saison {end!.season} est figé, voici les résultats définitifs
            ({plural(end!.players, "joueur")} classés). Le {new Date(end!.next_start).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })},
            la saison {end!.season + 1} démarre et le classement repart de zéro.
          </p>
          <button type="button" className="btn" onClick={() => setCeremony(true)}>🎬 Revoir la cérémonie</button>
        </section>
      ) : prizes.length > 0 && (
        <section className={"card prize-banner" + (warmup ? " warmup" : "")}>
          <div className="prize-head">
            <h2>{warmup ? "Échauffement" : long ? `Saison ${long.season} · jusqu'aux partiels` : `Saison ${season} · ${month}`}</h2>
            <span className="prize-countdown" data-testid="season-countdown">
              {warmup ? `Saison 1 dans ${plural(days, "jour")}`
                : long ? (long.days === null ? "Fin des partiels" : long.days > 1 ? `Fin dans ${long.days} jours` : "Dernier jour !")
                : days > 1 ? `Fin dans ${days} jours` : "Dernier jour !"}
            </span>
          </div>
          {warmup ? (
            <p className="muted small">
              Le classement de {month} sert d'entraînement, sans lots. Le <strong>1er {SEASON_ONE_START.toLocaleDateString("fr-FR", { month: "long" })}</strong>,
              il repart à zéro et la <strong>saison 1</strong> est lancée : les 3 premiers de chaque promo gagneront :
            </p>
          ) : (
            long ? (
              <p className="muted small" data-testid="long-season">
                Une saison jusqu'à la fin des partiels : commencée le {long.from}, elle se termine {long.until ? <>le <strong>{long.until}</strong></> : "à la fin de tes partiels"}
                {" "}(<Link to="/agenda">voir l'agenda</Link>). Pas de remise à zéro le 1er du mois. Les 3 premiers {myPromo?.prizes?.length ? "de ta promo" : "de chaque promo"} gagnent :
              </p>
            ) : (
              <p className="muted small">Une saison par mois, remise à zéro le 1er. Les 3 premiers {myPromo?.prizes?.length ? "de ta promo" : "de chaque promo"} gagnent :</p>
            )
          )}
          <ol className="prize-list">
            {prizes.map((p) => (
              <li key={p.rank} className={`medal-${MEDALS[p.rank]}`}>
                <span className="board-rank">{p.rank}</span>{p.image && <img className="prize-img" src={p.image} alt="" loading="lazy" />} {p.label}
              </li>
            ))}
          </ol>
          {myPromo?.prize_note && <p className="prize-note small">{myPromo.prize_note}</p>}
        </section>
      )}

      <div className="board-filters">
        <Chips value={period} onChange={setPeriod} options={[["month", long ? "Cette saison" : "Ce mois-ci"], ["week", "Cette semaine"], ["all", "Depuis toujours"]]} />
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
                  <div className={`podium-name board-name${r.team ? ` team-${r.team}` : ""}`}>
                    {r.team && <span className="board-team">{r.team === "hemato" ? "🩸" : "🫁"}</span>}<PlayerLink row={r} />
                  </div>
                  <TitleChip title={r.title ? items.get(r.title) : undefined} />
                  <div className="podium-xp">{r.xp} XP</div>
                  {prizeOf(r.rank)?.image && <img className="podium-prize-img" src={prizeOf(r.rank)!.image!} alt="" loading="lazy" />}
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
                  <span className={`board-name${r.team ? ` team-${r.team}` : ""}`} data-team={r.team ?? undefined}>
                    {r.team && <span className="board-team" title={r.team === "hemato" ? "Team Hémato" : "Team Pneumo"}>{r.team === "hemato" ? "🩸" : "🫁"}</span>}
                    <PlayerLink row={r} />{r.is_me && <span className="muted small"> (toi)</span>}
                  </span>
                  <TitleChip title={r.title ? items.get(r.title) : undefined} />
                  {scope === "all" && r.promo && <span className="muted small board-promo">{r.promo}</span>}
                </span>
                <Grade row={r} />
                <span className="board-xp">
                  <strong>{r.xp} XP</strong>
                  <span className="muted small">{plural(r.answers, "réponse")}</span>
                </span>
              </li>
            ))}
          </ol>
          {myPromo && lastWinners.length > 0 && (
            <section className="card hall">
              <h2>Gagnants de la saison {endMine && endedLastMonth(end!) ? end!.season : lastSeason} ({last})</h2>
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
        </>
      )}
    </>
  );
}

// Badge d'un joueur avec ses cosmétiques et l'initiale de son nom.
function Avatar({ row, items, size }: { row: LeaderboardRow; items: Map<string, ShopItem>; size: number }) {
  return (
    <LevelBadge level={row.name.charAt(0).toUpperCase()} size={size}
      frame={row.frame ? items.get(row.frame) : undefined} skin={row.skin ? items.get(row.skin) : undefined} color={row.color ? items.get(row.color) : undefined} />
  );
}

// Grade du joueur au classement : d'après l'XP de la période affichée (remise à zéro chaque mois),
// pour qu'il suive toujours la place. Le grade de l'accueil, lui, garde l'XP depuis l'inscription.
function Grade({ row }: { row: LeaderboardRow }) {
  const filiere = useFiliere().id;
  const rank = ranksFor(filiere)[rankIndexFor(levelFor(Number(row.xp)).level, filiere)];
  return (
    <span className="board-grade" title={`Grade : ${rank.name}`}>
      <RankIcon rank={rank} size={30} />
      <span className="board-grade-name">{rank.name}</span>
    </span>
  );
}

// Nom cliquable : ouvre la carte du joueur.
function PlayerLink({ row }: { row: LeaderboardRow }) {
  return row.player_id ? <Link className="player-link" to={`/joueur/${row.player_id}`}>{row.name}</Link> : <>{row.name}</>;
}
