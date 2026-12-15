import { useEffect } from "react";
import { Link } from "react-router-dom";
import { syncAchievements } from "../api/player";
import { loadWallet } from "../api/shop";
import { useAuth } from "../auth/AuthProvider";
import { myDuels } from "../api/social";
import { getStreak } from "../api/streak";
import { AchievementBadge } from "../components/AchievementBadge";
import { StandingsHeader } from "../components/StandingsHeader";
import { ErrorBox, Spinner } from "../components/ui";
import { achievementsFrom } from "../lib/achievements";
import { useFiliere } from "../lib/filiere";
import { useAsync } from "../lib/useAsync";
import { useLibrary, useProgress } from "../lib/useLibrary";

// Communauté → Succès : les badges débloqués et ceux qui restent, avec la progression de chacun.
export function AchievementsPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2 } = useProgress();
  const extra = useAsync(async () => {
    const [wallet, streak, duels] = await Promise.all([loadWallet(), getStreak(), myDuels().catch(() => [])]);
    return { wallet, streak, duels };
  }, []);
  const { profile } = useAuth();
  const filiere = useFiliere().id;
  const list = lib && progress && extra.data ? achievementsFrom({
    questions: lib.questions, tags: lib.tags, attempts: progress.attempts, duels: extra.data.duels,
    bestStreak: extra.data.streak.best, owned: extra.data.wallet.owned, filiere,
  }) : null;
  const unlockedKey = list?.filter((a) => a.unlocked).map((a) => a.id).join(",") ?? "";
  useEffect(() => {
    if (unlockedKey) syncAchievements(unlockedKey.split(",")).catch(() => undefined);
  }, [unlockedKey]);
  const err = e1 || e2 || extra.error;
  if (err) return <ErrorBox message={err} />;
  if (!list) return <><StandingsHeader /><Spinner /></>;
  const done = list.filter((a) => a.unlocked).length;
  // Débloqués d'abord, puis les plus avancés, les cachés à la fin.
  const sorted = [...list].sort((a, b) => Number(b.unlocked) - Number(a.unlocked)
    || Number(Boolean(a.hidden)) - Number(Boolean(b.hidden)) || b.progress - a.progress);

  return (
    <>
      <StandingsHeader />
      <section className="card ach-head">
        <div className="big">{done} / {list.length}</div>
        <div>
          <strong>succès débloqués</strong>
          <div className="progress"><span style={{ width: `${(100 * done) / list.length}%` }} /></div>
          <p className="muted small">Certains succès sont cachés : à toi de trouver comment les débloquer 👀</p>
          {profile && <span className="small"><Link to={`/joueur/${profile.id}`}>Ma carte joueur →</Link> · <Link to="/recap">Mon récap du mois →</Link></span>}
        </div>
      </section>
      <div className="ach-grid">
        {sorted.map((a) => {
          const secret = a.hidden && !a.unlocked;
          return (
            <article key={a.id} className={"ach" + (a.unlocked ? " on" : "")} data-ach={a.id}>
              <AchievementBadge a={a} />
              <h3>{secret ? "Succès caché" : a.name}</h3>
              <p className="muted small">{secret ? "???" : a.desc}</p>
              {!a.unlocked && !secret && a.label && (
                <div className="ach-progress"><span style={{ width: `${100 * a.progress}%` }} /><em>{a.label}</em></div>
              )}
              {a.unlocked && <span className="ach-ok">Débloqué ✓</span>}
            </article>
          );
        })}
      </div>
    </>
  );
}
