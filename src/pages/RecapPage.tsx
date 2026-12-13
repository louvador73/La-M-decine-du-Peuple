import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { leaderboard } from "../api/leaderboard";
import { myDuels } from "../api/social";
import { useAuth } from "../auth/AuthProvider";
import { ShareButton } from "../components/Celebrate";
import { ErrorBox, Spinner } from "../components/ui";
import { questionInfoFrom } from "../lib/achievements";
import { currentMonth, monthLabel, prevMonth, recapFor, recapMonths, type Recap } from "../lib/recap";
import { useAsync } from "../lib/useAsync";
import { useLibrary, useProgress } from "../lib/useLibrary";
import { siteName, useSiteName } from "../lib/filiere";

const fmt = (n: number) => n.toLocaleString("fr-FR");
const dayLabel = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

interface Slide { key: string; pill: string; body: ReactNode }

// Récap du mois façon « Wrapped » : une diapo par chiffre marquant, à faire défiler en touchant l'écran.
export function RecapPage() {
  const site = useSiteName();
  const [params, setParams] = useSearchParams();
  const { profile } = useAuth();
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2 } = useProgress();
  const duels = useAsync(() => myDuels().catch(() => []), []);
  const months = progress ? recapMonths(progress.attempts) : [];
  const month = params.get("mois") ?? months[0] ?? currentMonth();
  const now = currentMonth();
  const period = month === now ? "month" : month === prevMonth(now) ? "lastmonth" : null;
  const rank = useAsync(async () => {
    if (!period) return null;
    const rows = await leaderboard("promo", period).catch(() => []);
    const me = rows.find((r) => r.is_me);
    return me ? { rank: me.rank, of: rows.length } : null;
  }, [period]);
  const [i, setI] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { setI(0); }, [month]);

  const err = e1 || e2 || duels.error;
  if (err) return <ErrorBox message={err} />;
  if (!lib || !progress || !duels.data) return <Spinner />;

  const recap = recapFor(month, {
    attempts: progress.attempts,
    questionInfo: questionInfoFrom(lib.questions, lib.tags),
    duels: duels.data,
  });
  const slides = slidesFor(recap, rank.data ?? null, month === now);
  const name = profile?.display_name || profile?.username || "Moi";
  const s = slides[Math.min(i, slides.length - 1)];
  const last = i >= slides.length - 1;

  return (
    <div className="recap-page">
      <div className="recap-top">
        <h1 className="page-title">Ton récap</h1>
        {months.length > 1 && (
          <select className="input recap-month" value={month} onChange={(e) => setParams({ mois: e.target.value })} aria-label="Mois">
            {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </select>
        )}
      </div>

      <div className="recap-story" data-slide={s.key}>
        <div className="recap-bars" aria-hidden="true">
          {slides.map((x, j) => <span key={x.key} className={j < i ? "done" : j === i ? "cur" : ""} />)}
        </div>
        <button type="button" className="recap-tap prev" aria-label="Diapo précédente" onClick={() => setI(Math.max(0, i - 1))} />
        <button type="button" className="recap-tap next" aria-label="Diapo suivante" onClick={() => setI(Math.min(slides.length - 1, i + 1))} />
        <div key={s.key} className="recap-slide">
          <span className="recap-pill">{s.pill}</span>
          {s.body}
          {last && recap.answers > 0 && (
            <div className="recap-actions">
              <ShareButton className="btn primary" label="📤 Partager mon récap à mes amis" fileName={`recap-${month}.png`} onDone={setMsg}
                card={{
                  pill: `MON MOIS DE ${recap.label.split(" ")[0].toUpperCase()}`, big: "📊", title: name, subtitle: "",
                  lines: [
                    [fmt(recap.answers), "QCM répondus"],
                    [`${recap.rate} %`, "sans faute"],
                    [recap.ues[0]?.name ?? `${recap.activeDays} j`, recap.ues[0] ? "ma matière n°1" : "d'entraînement"],
                    rank.data ? [`${rank.data.rank}ᵉ`, `sur ${rank.data.of} de ma promo`] : [fmt(recap.xp), "XP gagnés"],
                  ],
                }}
                message={`📊 Mon mois de ${recap.label.split(" ")[0]} sur ${site} : ${fmt(recap.answers)} QCM, ${recap.rate} % sans faute${recap.ues[0] ? `, matière n°1 : ${recap.ues[0].name}` : ""}${rank.data ? `, ${rank.data.rank}ᵉ de ma promo` : ""}. Et toi ? 👀`} />
              <button type="button" className="btn" onClick={() => setI(0)}>Revoir</button>
            </div>
          )}
          {last && msg && <p className="recap-msg">{msg}</p>}
        </div>
      </div>
      <p className="muted small recap-hint">Touche à droite pour avancer, à gauche pour revenir. <Link to="/succes">Mes succès</Link></p>
    </div>
  );
}

function slidesFor(r: Recap, rank: { rank: number; of: number } | null, ongoing: boolean): Slide[] {
  const month = r.label.split(" ")[0];
  if (!r.answers) {
    return [{ key: "vide", pill: r.label, body: <><div className="recap-big">😴</div><p className="recap-text">Pas encore de QCM en {month}. Lance une session, ton récap se remplira tout seul !</p><Link className="btn primary" to="/libre">S'entraîner</Link></> }];
  }
  const out: Slide[] = [{
    key: "intro", pill: r.label,
    body: <><div className="recap-big">📊</div><h2 className="recap-title">{ongoing ? `Ton mois de ${month}, pour l'instant` : `Ton mois de ${month}`}</h2><p className="recap-text">Ce que tu as fait sur {siteName()}. Prêt ?</p></>,
  }];
  const diff = r.prevAnswers ? Math.round((100 * (r.answers - r.prevAnswers)) / r.prevAnswers) : null;
  out.push({
    key: "qcm", pill: "QCM répondus",
    body: <><div className="recap-big">{fmt(r.answers)}</div><h2 className="recap-title">QCM en {month}</h2>
      <p className="recap-text">Sur {r.activeDays} jour{r.activeDays > 1 ? "s" : ""} d'entraînement.{diff !== null && <> {diff >= 0 ? `+${diff} %` : `${diff} %`} par rapport au mois d'avant {diff >= 0 ? "📈" : "📉"}</>}</p></>,
  });
  out.push({
    key: "reussite", pill: "Réussite",
    body: <><div className="recap-big">{r.rate} %</div><h2 className="recap-title">sans aucune faute</h2>
      <p className="recap-text">{fmt(r.perfect)} QCM parfaits. {r.rate >= 60 ? "Solide 💪" : r.rate >= 40 ? "Ça progresse, continue !" : "Chaque erreur part en ancrage : c'est comme ça qu'on retient."}</p></>,
  });
  if (r.ues.length) {
    out.push({
      key: "matiere", pill: "Ta matière n°1",
      body: <><div className="recap-big recap-big-text">{r.ues[0].name}</div>
        <ol className="recap-ues">{r.ues.map((u) => <li key={u.name}><span>{u.name}</span><strong>{fmt(u.n)} QCM</strong><em>{u.rate} %</em></li>)}</ol></>,
    });
  }
  if (r.bestDay && r.moment) {
    out.push({
      key: "rythme", pill: "Ton rythme",
      body: <><div className="recap-big">{r.moment.emoji}</div><h2 className="recap-title">Tu es plutôt {r.moment.label}</h2>
        <p className="recap-text">{r.moment.share} % de tes QCM. Ton plus gros jour : <strong>{dayLabel(r.bestDay.day)}</strong>, avec {fmt(r.bestDay.n)} QCM.</p></>,
    });
  }
  out.push({
    key: "serie", pill: "Ta meilleure série",
    body: <><div className="recap-big">🔥 {r.bestRun}</div><h2 className="recap-title">bonnes réponses d'affilée</h2>
      <p className="recap-text">{r.duelsPlayed ? `Et ${r.duelsWon} duel${r.duelsWon > 1 ? "s" : ""} gagné${r.duelsWon > 1 ? "s" : ""} sur ${r.duelsPlayed} ⚔️` : "Prochain objectif : défier un ami en duel ⚔️"}</p></>,
  });
  out.push({
    key: "classement", pill: "Classement",
    body: rank
      ? <><div className="recap-big">{rank.rank === 1 ? "🥇" : rank.rank === 2 ? "🥈" : rank.rank === 3 ? "🥉" : `${rank.rank}ᵉ`}</div><h2 className="recap-title">{rank.rank <= 3 ? `${rank.rank}ᵉ de ta promo !` : `sur ${rank.of} dans ta promo`}</h2><p className="recap-text">Avec {fmt(r.xp)} XP grâce aux QCM{ongoing ? ", et le mois n'est pas fini 👀" : "."}</p></>
      : <><div className="recap-big">⚡ {fmt(r.xp)}</div><h2 className="recap-title">XP gagnés avec tes QCM</h2><p className="recap-text">Chaque QCM rapporte de 10 à 20 XP selon ta note.</p></>,
  });
  out.push({
    key: "fin", pill: "À partager",
    body: <><div className="recap-big">🎉</div><h2 className="recap-title">Bravo pour ce mois !</h2><p className="recap-text">Envoie ton récap à tes amis et lance-leur le défi pour le mois prochain.</p></>,
  });
  return out;
}
