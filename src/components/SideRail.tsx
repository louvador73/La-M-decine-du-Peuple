import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { leaderboard } from "../api/leaderboard";
import { useAccess } from "../lib/access";
import { dailyQuests } from "../api/quests";
import { loadWallet } from "../api/shop";
import { getStreak, MAX_FREEZES } from "../api/streak";
import { DUEL_SIZE, DUEL_WIN_XP } from "../api/social";
import { useAsync } from "../lib/useAsync";
import { QUESTS_ANCHOR, QUESTS_CHANGED, scrollToQuests } from "../lib/questsNav";

// Colonne de droite (grand écran) : série, pièces et gels, classement du mois de la promo, quêtes du jour.
// Rechargée à chaque changement de page, pour suivre les QCM qu'on vient de faire.
export function SideRail() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { hess } = useAccess();
  const { data, reload } = useAsync(async () => {
    const [wallet, streak, quests, board] = await Promise.all([
      loadWallet(), getStreak(), dailyQuests(), leaderboard("promo", "month").catch(() => []),
    ]);
    return { coins: wallet.coins, streak, quests, board };
  }, [pathname]);
  // Une récompense réclamée sur l'accueil : on met la colonne à jour sans changer de page.
  useEffect(() => {
    window.addEventListener(QUESTS_CHANGED, reload);
    return () => window.removeEventListener(QUESTS_CHANGED, reload);
  }, [reload]);
  if (!data) return <aside className="rail" aria-label="Mon tableau de bord" />;
  const { coins, streak, quests, board } = data;
  const me = board.find((r) => r.is_me);
  const top = board.slice(0, 5);
  const done = quests.filter((q) => q.progress >= q.target).length;

  return (
    <aside className="rail" aria-label="Mon tableau de bord">
      <div className="rail-stats">
        <Link to="/" className={streak.today_done ? "rail-stat fire on" : "rail-stat fire"} title="Ma série">🔥 {streak.streak}</Link>
        <Link to="/boutique" className="rail-stat" title="Mes pièces"><span className="coin" aria-hidden="true" /> {coins}</Link>
        <Link to="/boutique?onglet=gels" className="rail-stat" title="Gels de série">🧊 {streak.freezes}/{MAX_FREEZES}</Link>
      </div>

      {hess ? (
        <section className="rail-card">
          <h2>🔒 Mode Hess</h2>
          <p className="muted small">Classement, duels, ancrage, outils… réservés aux adhérents.</p>
          <Link to="/soutenir" className="btn primary block chunky">Adhérer (1 à 15 €)</Link>
        </section>
      ) : <section className="rail-card">
        <div className="rail-head"><h2>Classement du mois</h2><Link to="/classement" className="small">Voir tout</Link></div>
        {me && <p className="muted small rail-me">Tu es <strong>{me.rank}<sup>{me.rank === 1 ? "er" : "e"}</sup></strong> de ta promo avec {me.xp} XP.</p>}
        <ol className="rail-board">
          {top.map((r) => (
            <li key={`${r.rank}-${r.name}`} className={r.is_me ? "me" : undefined}>
              <span className="rail-rank">{r.rank}</span><span className="rail-name">{r.name}</span><span className="rail-xp">{r.xp} XP</span>
            </li>
          ))}
        </ol>
        {!top.length && <p className="muted small">Personne n'a encore marqué de points ce mois-ci.</p>}
      </section>}

      <section className="rail-card">
        <div className="rail-head"><h2>Quêtes du jour</h2><span className="muted small">{done}/{quests.length}</span></div>
        <ul className="rail-quests">
          {quests.map((q) => (
            <li key={q.id} className={q.progress >= q.target ? "complete" : undefined}>
              <span className="rail-q-title">{q.title}</span>
              <span className="rail-q-bar"><span style={{ width: `${Math.min(100, (100 * q.progress) / q.target)}%` }} /></span>
              <span className="muted small">{Math.min(q.progress, q.target)} / {q.target}{q.claimed ? " ✓" : ""}</span>
            </li>
          ))}
        </ul>
        {quests.some((q) => q.progress >= q.target && !q.claimed) && <a href={`/#${QUESTS_ANCHOR}`} className="btn primary block chunky" onClick={(e) => {
          e.preventDefault();
          if (pathname === "/" && scrollToQuests()) return;
          navigate(`/#${QUESTS_ANCHOR}`);
        }}>Récupérer mes récompenses</a>}
      </section>

      {!hess && <section className="rail-card rail-duel">
        <h2>⚔️ Défie un ami</h2>
        <p className="muted small">{DUEL_SIZE} QCM, les mêmes pour vous deux : +{DUEL_WIN_XP} XP au gagnant.</p>
        <Link to="/duels" className="btn block chunky">Lancer un duel</Link>
      </section>}
    </aside>
  );
}
