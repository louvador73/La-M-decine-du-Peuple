import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createDuel, duelFeed, myDuels, myFriends, removeFriend, requestFriend, searchPlayers,
  DUEL_LOSS_XP, DUEL_SIZE, DUEL_WIN_XP, type Duel, type FeedItem, type Player,
} from "../api/social";
import { StandingsHeader } from "../components/StandingsHeader";
import { Chips, Empty, ErrorBox, Spinner } from "../components/ui";
import { fmtScore } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import { useLibrary } from "../lib/useLibrary";
import { ShareDuel } from "./DuelPlayPage";

// « en Infectiologie », ou « toutes matières confondues ».
const inUe = (ue: string | null) => (ue ? `en ${ue}` : "toutes matières confondues");

// Origine des QCM (tags « Source »), mêmes noms que dans S'entraîner.
const SOURCE_LABELS: Record<string, string> = { "Faculté": "🎓 Annales des profs", "SEPI présentiel": "🏫 SEPI présentiels", Claude: "✨ QCM IA" };
const sourceLabel = (name: string) => SOURCE_LABELS[name] ?? `🧑‍🎓 ${name}`;
const sourceRank = (name: string) => { const i = Object.keys(SOURCE_LABELS).indexOf(name); return i < 0 ? 9 : i; };

// Communauté → Duels : défier un ami ou n'importe qui par un lien, mes duels, mes amis et le fil des duels de la promo.
export function DuelsPage() {
  const navigate = useNavigate();
  const { lib } = useLibrary();
  const data = useAsync(async () => {
    const [friends, duels, feed] = await Promise.all([myFriends(), myDuels(), duelFeed()]);
    return { friends, duels, feed };
  }, []);
  const [opponent, setOpponent] = useState<string>("lien");
  const [ue, setUe] = useState<string>("all");
  const [source, setSource] = useState<string>("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (data.error) return <ErrorBox message={data.error} />;
  if (!data.data || !lib) return <Spinner />;
  const { friends, duels, feed } = data.data;
  const pals = friends.filter((f) => f.status === "ami");
  const ues = lib.tags.filter((t) => t.category === "UE" && lib.questions.some((q) => !q.case_id && q.tag_ids.includes(t.id)));
  // Origines (tags « Source ») qui ont au moins DUEL_SIZE QCM isolés dans la matière choisie.
  const pool = lib.questions.filter((q) => !q.case_id && (ue === "all" || q.tag_ids.includes(ue)));
  const sources = lib.tags.filter((t) => t.category === "Source")
    .map((t) => ({ t, n: pool.filter((q) => q.tag_ids.includes(t.id)).length }))
    .filter((x) => x.n >= DUEL_SIZE)
    .sort((a, b) => sourceRank(a.t.name) - sourceRank(b.t.name) || b.n - a.n);
  const src = sources.some((x) => x.t.id === source) ? source : "all";
  const toPlay = duels.filter((d) => d.my_score === null && !d.expired);
  const played = duels.filter((d) => d.my_score !== null);

  async function launch() {
    setBusy(true);
    setError(null);
    try {
      const d = await createDuel(opponent === "lien" ? null : opponent, ue === "all" ? null : ue, src === "all" ? null : src);
      navigate(`/duel/${d.code}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <StandingsHeader />

      <section className="card duel-new">
        <h2>⚔️ Lancer un duel</h2>
        <p className="muted small">
          {DUEL_SIZE} QCM tirés au hasard, les mêmes pour vous deux, en mode examen chronométré.
          Le meilleur total gagne <strong className="ink">+{DUEL_WIN_XP} XP</strong> (à égalité, le plus rapide), le perdant +{DUEL_LOSS_XP} XP pour avoir participé.
        </p>
        <div className="setting-label">Contre qui ?</div>
        <Chips value={opponent} onChange={setOpponent} options={[
          ["lien", "🔗 Un lien à partager"], ...pals.map((f) => [f.id, f.name] as [string, string])]} />
        <div className="setting-label">Matière</div>
        <Chips value={ue} onChange={setUe} options={[["all", "Toutes"], ...ues.map((t) => [t.id, t.name] as [string, string])]} />
        {sources.length > 1 && (
          <div data-testid="duel-source">
            <div className="setting-label">Origine des QCM</div>
            <Chips value={src} onChange={setSource} options={[["all", "Toutes"],
              ...sources.map(({ t, n }) => [t.id, `${sourceLabel(t.name)} (${n})`] as [string, string])]} />
          </div>
        )}
        {error && <div className="alert bad">{error}</div>}
        <button type="button" className="btn primary block duel-launch" disabled={busy} onClick={launch}>
          {busy ? "Préparation…" : opponent === "lien" ? "Jouer, puis envoyer le lien" : `Défier ${pals.find((f) => f.id === opponent)?.name}`}
        </button>
      </section>

      {toPlay.length > 0 && (
        <section className="card">
          <h2>🔥 À toi de jouer</h2>
          <ul className="duel-list">
            {toPlay.map((d) => (
              <li key={d.id} className="duel-row">
                <span>{d.i_am_challenger ? <>Ton duel {inUe(d.ue_name)}</> : <><strong>{d.other_name}</strong> te défie {inUe(d.ue_name)}</>}</span>
                <Link className="btn primary small-btn" to={`/duel/${d.code}`}>Relever le défi</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2>📜 Le fil des duels</h2>
        {feed.length ? <ul className="duel-feed">{feed.map((f, i) => <FeedLine key={i} f={f} />)}</ul>
          : <Empty>Aucun duel terminé dans ta promo pour l'instant. Lance le premier !</Empty>}
      </section>

      <section className="card">
        <h2>Mes duels</h2>
        {played.length ? <ul className="duel-list">{played.map((d) => <DuelLine key={d.id} d={d} />)}</ul>
          : <Empty>Pas encore de duel.</Empty>}
      </section>

      <Friends friends={friends} onChange={data.reload} onChallenge={(id) => { setOpponent(id); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
    </>
  );
}

function FeedLine({ f }: { f: FeedItem }) {
  const when = new Date(f.finished_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  return (
    <li className="duel-feed-item">
      <span className="duel-feed-icon" aria-hidden="true">{f.tie ? "🤝" : "🏆"}</span>
      <span>
        {f.tie
          ? <><strong>{f.winner_name}</strong> et <strong>{f.loser_name}</strong> à égalité {inUe(f.ue_name)} !</>
          : <><strong>{f.winner_name}</strong> a battu <strong>{f.loser_name}</strong> {inUe(f.ue_name)} !!!</>}
        <span className="muted small"> · {fmtScore(f.winner_score)} à {fmtScore(f.loser_score)} sur {DUEL_SIZE} · {when}</span>
      </span>
    </li>
  );
}

function DuelLine({ d }: { d: Duel }) {
  const score = d.other_score !== null ? `${fmtScore(d.my_score!)} à ${fmtScore(d.other_score)} sur ${DUEL_SIZE}` : `${fmtScore(d.my_score!)} / ${DUEL_SIZE}`;
  const verdict = d.finished ? (d.tie ? "🤝 Égalité" : d.won ? "🏆 Victoire" : "💀 Défaite") : d.expired ? "⌛ Expiré" : "⏳ En attente";
  return (
    <li className={`duel-row${d.finished ? (d.won ? " won" : d.tie ? "" : " lost") : ""}`}>
      <span>
        <strong>{verdict}</strong> {d.other_name ? <>contre {d.other_name}</> : <>(lien pas encore relevé)</>}
        <span className="muted small"> · {d.ue_name ?? "toutes matières"} · {score}</span>
      </span>
      {!d.other_id && !d.expired ? <ShareDuel code={d.code} compact /> : <Link className="link small" to={`/duel/${d.code}`}>Détail</Link>}
    </li>
  );
}

function Friends({ friends, onChange, onChallenge }: { friends: Player[]; onChange: () => void; onChallenge: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Player[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function search(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try { setResults(await searchPlayers(query)); } catch (err) { setError((err as Error).message); }
  }
  async function act(fn: () => Promise<void>) {
    setError(null);
    try {
      await fn();
      onChange();
      if (results) setResults(await searchPlayers(query));
    } catch (err) { setError((err as Error).message); }
  }

  const received = friends.filter((f) => f.status === "reçue");
  const pals = friends.filter((f) => f.status === "ami");
  const sent = friends.filter((f) => f.status === "envoyée");
  return (
    <section className="card friends">
      <h2>👥 Mes amis</h2>
      <form className="friend-search" onSubmit={search}>
        <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Chercher un pseudo…" aria-label="Chercher un joueur" />
        <button className="btn" disabled={query.trim().length < 2}>Chercher</button>
      </form>
      {error && <div className="alert bad">{error}</div>}
      {results && (
        <ul className="duel-list">
          {!results.length && <li className="muted small">Personne avec ce pseudo.</li>}
          {results.map((p) => (
            <li key={p.id} className="duel-row">
              <span><strong>{p.name}</strong> <span className="muted small">{p.promo}</span></span>
              {p.status === "aucun" ? <button type="button" className="btn small-btn primary" onClick={() => act(() => requestFriend(p.id))}>Ajouter</button>
                : p.status === "reçue" ? <button type="button" className="btn small-btn primary" onClick={() => act(() => requestFriend(p.id))}>Accepter</button>
                : <span className="muted small">{p.status === "ami" ? "Déjà ami" : "Demande envoyée"}</span>}
            </li>
          ))}
        </ul>
      )}
      {received.length > 0 && (
        <>
          <h3>Demandes reçues</h3>
          <ul className="duel-list">
            {received.map((p) => (
              <li key={p.id} className="duel-row">
                <span><strong>{p.name}</strong> veut être ton ami</span>
                <span className="row-actions">
                  <button type="button" className="btn small-btn primary" onClick={() => act(() => requestFriend(p.id))}>Accepter</button>
                  <button type="button" className="link small" onClick={() => act(() => removeFriend(p.id))}>Refuser</button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>Amis ({pals.length})</h3>
      {pals.length ? (
        <ul className="duel-list">
          {pals.map((p) => (
            <li key={p.id} className="duel-row">
              <span><Link className="player-link" to={`/joueur/${p.id}`}><strong>{p.name}</strong></Link> <span className="muted small">{p.promo}</span></span>
              <span className="row-actions">
                <button type="button" className="btn small-btn primary" onClick={() => onChallenge(p.id)}>Défier</button>
                <button type="button" className="link small" onClick={() => confirm(`Retirer ${p.name} de tes amis ?`) && act(() => removeFriend(p.id))}>Retirer</button>
              </span>
            </li>
          ))}
        </ul>
      ) : <Empty>Cherche le pseudo d'un ami, ou envoie-lui un lien de défi : relever ton défi vous rend amis.</Empty>}
      {sent.length > 0 && <p className="muted small">En attente de réponse : {sent.map((p) => p.name).join(", ")}</p>}
    </section>
  );
}

