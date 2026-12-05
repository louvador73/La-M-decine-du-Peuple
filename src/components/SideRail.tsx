import { Link } from "react-router-dom";
import { leaderboard } from "../api/leaderboard";
import { useAccess } from "../lib/access";
import { useAsync } from "../lib/useAsync";

// Colonne de droite de l'accueil (grand écran) : seulement le classement du mois de la promo.
// Série, quêtes du jour et duels sont déjà au centre de l'accueil (allègement du 05/12).
export function SideRail() {
  const { hess } = useAccess();
  const { data: board } = useAsync(() => (hess ? Promise.resolve([]) : leaderboard("promo", "month").catch(() => [])), [hess]);
  if (hess) return (
    <aside className="rail" aria-label="Classement">
      <section className="rail-card">
        <h2>🔒 Mode Hess</h2>
        <p className="muted small">Classement, duels, ancrage, outils… réservés aux adhérents.</p>
        <Link to="/soutenir" className="btn primary block chunky">Adhérer (5 à 15 €)</Link>
      </section>
    </aside>
  );
  if (!board) return <aside className="rail" aria-label="Classement" />;
  const me = board.find((r) => r.is_me);
  const top = board.slice(0, 5);
  return (
    <aside className="rail" aria-label="Classement">
      <section className="rail-card">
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
      </section>
    </aside>
  );
}
