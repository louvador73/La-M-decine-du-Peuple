import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { playerCard } from "../api/player";
import { listItems } from "../api/shop";
import { createDuel, requestFriend } from "../api/social";
import { AchievementBadge } from "../components/AchievementBadge";
import { ShareButton } from "../components/Celebrate";
import { LevelBadge, TitleChip } from "../components/Cosmetics";
import { ErrorBox, Spinner } from "../components/ui";
import { achievementCount, unlockedFrom } from "../lib/achievements";
import { levelFor, rankFor } from "../lib/game";
import { useAsync } from "../lib/useAsync";
import { useFiliere, useSiteName } from "../lib/filiere";

const fmt = (n: number) => Number(n).toLocaleString("fr-FR");

// Carte joueur : avatar, niveau, grade, statistiques et succès d'un joueur de sa promo (ou d'un ami).
export function PlayerPage() {
  const site = useSiteName();
  const { id } = useParams();
  const navigate = useNavigate();
  const filiere = useFiliere().id;
  const { data, error, reload } = useAsync(async () => {
    const [card, items] = await Promise.all([playerCard(id!), listItems()]);
    return { card, items: new Map(items.map((i) => [i.id, i])) };
  }, [id]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const { card, items } = data;
  if (!card) {
    return (
      <section className="card">
        <h1 className="page-title">Carte indisponible</h1>
        <p className="muted">Tu peux voir la carte des joueurs de ta promo et de tes amis.</p>
        <Link className="btn" to="/classement">Retour au classement</Link>
      </section>
    );
  }

  const { level, into, needed } = levelFor(Number(card.xp));
  const rank = rankFor(level, filiere);
  const rate = card.answers ? Math.round((100 * card.perfect) / card.answers) : 0;
  const badges = unlockedFrom(card.achievements, filiere);
  const frame = card.frame ? items.get(card.frame) : undefined;

  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setMsg(null);
    try { await fn(); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }

  const stats: [string, string, string][] = [
    ["⚡", fmt(card.xp), "XP"],
    ["📝", fmt(card.answers), "QCM répondus"],
    ["🎯", `${rate} %`, "sans faute"],
    ["📅", fmt(card.active_days), card.active_days > 1 ? "jours d'entraînement" : "jour d'entraînement"],
    ["🗓️", fmt(card.month_answers), "QCM ce mois-ci"],
    ["⚔️", `${card.duels_won} / ${card.duels_played}`, "duels gagnés"],
  ];

  return (
    <div className="player-page">
      <button type="button" className="link" onClick={() => navigate(-1)}>← Retour</button>
      <section className="card player-card" data-player={card.name}>
        <div className="player-card-top">
          <LevelBadge level={level} size={96} frame={frame} skin={card.skin ? items.get(card.skin) : undefined} color={card.color ? items.get(card.color) : undefined} />
          <div>
            <h1 className="player-card-name">{card.name}{card.is_me && <span className="muted small"> (toi)</span>}</h1>
            <TitleChip title={card.title ? items.get(card.title) : undefined} />
            {(card.reviewer || !!card.proposed || !!card.shared_decks) && (
              <div className="contrib-badges" data-testid="contrib-badges">
                {card.reviewer && <Link to="/equipe" className="reviewer-badge" title="Relit les questions de sa promo">🛡️ Relecteur</Link>}
                {!!card.proposed && <span className="contrib-badge">✍️ {card.proposed > 1 ? `${card.proposed} questions publiées` : "1 question publiée"}</span>}
                {!!card.shared_decks && <span className="contrib-badge">🃏 {card.shared_decks > 1 ? `${card.shared_decks} paquets partagés` : "1 paquet partagé"}</span>}
              </div>
            )}
            <div className="player-card-rank">{rank} · niveau {level}</div>
            <div className="progress" title={`${into} / ${needed} XP`}><span style={{ width: `${(100 * into) / needed}%` }} /></div>
            <div className="muted small">
              {card.promo ?? "Sans promo"} · inscrit depuis le {new Date(card.since).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}
              {card.favorite_ue && <> · fan de <strong className="ink">{card.favorite_ue}</strong></>}
            </div>
          </div>
        </div>

        <div className="player-stats">
          {stats.map(([icon, value, label]) => (
            <div key={label} className="player-stat">
              <span className="player-stat-icon" aria-hidden="true">{icon}</span>
              <strong>{value}</strong>
              <span className="muted small">{label}</span>
            </div>
          ))}
        </div>

        <h2 className="player-h2">Succès <span className="muted small">{badges.length} / {achievementCount(filiere)}</span></h2>
        {badges.length ? (
          <div className="player-badges">
            {badges.map((a) => (
              <span key={a.id} className="pc-badge" title={`${a.name} : ${a.desc}`}>
                <AchievementBadge a={a} size={52} />
                <span className="small">{a.name}</span>
              </span>
            ))}
          </div>
        ) : <p className="muted small">Pas encore de succès débloqué.</p>}

        <div className="player-actions">
          {card.is_me ? (
            <>
              <ShareButton className="btn primary" label="📤 Partager ma carte à mes amis" fileName="ma-carte-joueur.png" onDone={setMsg}
                card={{ pill: "MA CARTE JOUEUR", big: String(level), title: rank,
                  subtitle: `${card.name} · ${fmt(card.answers)} QCM · ${rate} % sans faute · ${badges.length} succès` }}
                message={`🪪 Ma carte sur ${site} : niveau ${level} (${rank}), ${fmt(card.answers)} QCM, ${rate} % sans faute, ${badges.length} succès. Viens me défier en duel ⚔️`} />
              <Link className="btn" to="/recap">📊 Mon récap du mois</Link>
              <Link className="btn" to="/succes">Mes succès</Link>
            </>
          ) : card.friend === "ami" ? (
            <button type="button" className="btn primary" disabled={busy} onClick={() => act(async () => {
              const d = await createDuel(card.id, null);
              navigate(`/duel/${d.code}`);
            })}>⚔️ Défier {card.name}</button>
          ) : card.friend === "envoyée" ? (
            <span className="muted">Demande d'ami envoyée ✓</span>
          ) : (
            <button type="button" className="btn primary" disabled={busy} onClick={() => act(async () => {
              await requestFriend(card.id);
              reload();
            })}>{card.friend === "reçue" ? "Accepter sa demande d'ami" : "➕ Ajouter en ami"}</button>
          )}
        </div>
        {msg && <p className="muted small">{msg}</p>}
      </section>
    </div>
  );
}
