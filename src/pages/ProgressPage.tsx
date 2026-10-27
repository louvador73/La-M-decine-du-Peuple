import { Link } from "react-router-dom";
import { StandingsHeader } from "../components/StandingsHeader";
import { Spinner, ErrorBox, Stat, Empty } from "../components/ui";
import { tagStyle } from "../components/QuestionView";
import { plural } from "../lib/format";
import { daysFromToday, isDue } from "../lib/srs";
import { useLibrary, useProgress } from "../lib/useLibrary";

// Tableau de bord détaillé : ancrage du jour, statistiques, prévisions, réussite par tag.
export function ProgressPage() {
  const { lib, error: e1 } = useLibrary();
  const { progress, error: e2 } = useProgress();
  if (e1 || e2) return <ErrorBox message={(e1 || e2)!} />;
  if (!lib || !progress) return <Spinner />;

  const now = Date.now();
  const known = new Set(lib.questions.map((q) => q.id));
  const cards = progress.cards.filter((c) => known.has(c.question_id));
  const inAncrage = cards.filter((c) => c.state === "ancrage");
  const due = inAncrage.filter((c) => isDue({ state: c.state, due: Date.parse(c.due) }, now));
  const anchored = cards.filter((c) => c.state === "ancre");
  const tried = lib.questions.filter((q) => progress.lastByQuestion.has(q.id));
  const perfect = tried.filter((q) => progress.lastByQuestion.get(q.id)!.score === 1);

  // Prévision sur 7 jours.
  const forecast = Array.from({ length: 7 }, () => 0);
  inAncrage.forEach((c) => {
    const d = Math.max(0, daysFromToday(Date.parse(c.due), now));
    if (d < 7) forecast[d]++;
  });
  const maxF = Math.max(1, ...forecast);
  const dayNames = forecast.map((_, i) => i === 0 ? "Auj." : i === 1 ? "Dem."
    : new Date(now + i * 86_400_000).toLocaleDateString("fr-FR", { weekday: "short" }));

  // Statistiques par tag : réussite (dernière tentative) et QCM en ancrage.
  const qById = new Map(lib.questions.map((q) => [q.id, q]));
  const tagStats = lib.tags.map((t) => {
    const qs = lib.questions.filter((q) => q.tag_ids.includes(t.id));
    const done = qs.filter((q) => progress.lastByQuestion.has(q.id));
    const ok = done.filter((q) => progress.lastByQuestion.get(q.id)!.score === 1).length;
    const weak = inAncrage.filter((c) => qById.get(c.question_id)?.tag_ids.includes(t.id)).length;
    return { tag: t, total: qs.length, done: done.length, ok, weak };
  }).filter((s) => s.total > 0);
  // Les UE sont trop larges pour cibler une révision : on garde items et matières.
  const weakest = tagStats.filter((s) => s.weak >= 2 && s.tag.category !== "UE").sort((a, b) => b.weak - a.weak).slice(0, 3);

  return (
    <>
      <StandingsHeader />

      <section className="card hero">
        <div>
          <div className="eyebrow">Ancrage du jour</div>
          <div className="big">{due.length}</div>
          <div className="muted">{due.length ? `${plural(due.length, "QCM")} à revoir aujourd'hui` : "Rien à revoir aujourd'hui"}</div>
        </div>
        {due.length
          ? <Link className="btn primary" to="/ancrage?start=1">Lancer l'ancrage</Link>
          : <Link className="btn primary" to="/libre">S'entraîner</Link>}
      </section>

      <section className="stats">
        <Stat value={inAncrage.length} label="en ancrage" />
        <Stat value={anchored.length} label="ancrés" />
        <Stat value={`${tried.length} / ${lib.questions.length}`} label="QCM faits" />
        <Stat value={tried.length ? `${Math.round((100 * perfect.length) / tried.length)} %` : "—"} label="sans faute" />
      </section>

      {lib.questions.length === 0 && (
        <Empty>La banque est vide pour l'instant. Un admin doit ajouter des QCM.</Empty>
      )}

      {weakest.length > 0 && (
        <section className="card">
          <h2>Points faibles</h2>
          {weakest.map((s) => (
            <div key={s.tag.id} className="alert">
              <strong>{plural(s.weak, "QCM")}</strong> en ancrage sur <strong>{s.tag.name}</strong> : relis ce passage du cours.
            </div>
          ))}
        </section>
      )}

      <section className="card">
        <h2>Révisions des 7 prochains jours</h2>
        <div className="forecast">
          {forecast.map((n, i) => (
            <div key={i} className="fc">
              <div className="fc-bar"><span style={{ height: `${(100 * n) / maxF}%` }} /></div>
              <div className="fc-n">{n}</div>
              <div className="fc-d">{dayNames[i]}</div>
            </div>
          ))}
        </div>
      </section>

      {tagStats.length > 0 && (
        <section className="card">
          <h2>Réussite par tag</h2>
          {tagStats.map((s) => {
            const pct = s.done ? Math.round((100 * s.ok) / s.done) : 0;
            return (
              <div key={s.tag.id} className="bar-row">
                <div className="bar-label">
                  <span className="tag" style={tagStyle(s.tag)}>{s.tag.name}</span>
                  <span className="muted small"> {s.done}/{s.total} faits</span>
                </div>
                <div className="bar"><span style={{ width: `${pct}%` }} /></div>
                <div className="bar-val">{s.done ? `${pct} %` : "—"}</div>
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}
