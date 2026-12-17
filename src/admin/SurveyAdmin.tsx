import { useState } from "react";
import { listResponses, type SurveyResponse } from "../api/survey";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { BUDGET, HELP_OPTIONS, LIKE_OPTIONS, PRICING, SURVEYS, type SurveyDef } from "../lib/survey";
import { useAsync } from "../lib/useAsync";

const avgNum = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const avg = (xs: number[]) => (xs.length ? avgNum(xs).toFixed(1).replace(".", ",") : "—");
const pct = (n: number, total: number) => (total ? `${Math.round((100 * n) / total)} %` : "—");
const date = (at: string) => new Date(at).toLocaleDateString("fr-FR");

// Admin → Questionnaire : un onglet par questionnaire (P2 de décembre, D1 de novembre), puis sa synthèse.
export function SurveyAdmin() {
  const [id, setId] = useState(SURVEYS[0].id);
  const def = SURVEYS.find((s) => s.id === id) ?? SURVEYS[0];
  return (
    <>
      <div className="survey-choices" role="tablist" data-survey-tabs>
        {SURVEYS.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={s.id === def.id} className={"chip" + (s.id === def.id ? " on" : "")}
            onClick={() => setId(s.id)} data-survey-tab={s.id}>{s.label}</button>
        ))}
      </div>
      <SurveyResults key={def.id} def={def} />
    </>
  );
}

// Synthèse des réponses (notes, fonctionnalités, choix, prix) puis les commentaires.
function SurveyResults({ def }: { def: SurveyDef }) {
  const { data, error } = useAsync(() => listResponses(def.id), [def.id]);
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  if (!data.length) return <Empty>Pas encore de réponse à ce questionnaire (page /avis).</Empty>;

  const n = data.length;
  const answers = data.map((r) => r.answers);
  const notes = answers.map((a) => a.note).filter((x) => x >= 0);
  const recos = answers.map((a) => a.reco).filter((x) => x >= 0);
  // Recommandation façon NPS : % de 9-10 moins % de 0-6.
  const nps = recos.length ? Math.round((100 * (recos.filter((x) => x >= 9).length - recos.filter((x) => x <= 6).length)) / recos.length) : null;
  const count = (pick: (a: (typeof answers)[number]) => boolean) => answers.filter(pick).length;
  const features = def.features.map(([id, label, icon]) => {
    const rows = data.map((r) => ({ at: r.created_at, f: r.answers.features?.[id] })).filter((x) => x.f);
    const rated = rows.map((x) => x.f!.stars).filter((s) => s >= 1);
    return { id, label, icon, rated, unused: rows.filter((x) => x.f!.stars === 0).length,
      comments: rows.filter((x) => x.f!.comment).map((x) => ({ text: x.f!.comment, stars: x.f!.stars, at: x.at })) };
  }).sort((x, y) => avgNum(y.rated) - avgNum(x.rated));
  const texts = (pick: (r: SurveyResponse) => string | undefined) =>
    data.filter((r) => pick(r)).map((r) => <blockquote key={r.id} className="survey-text">{pick(r)}<span className="muted small"> · {date(r.created_at)}</span></blockquote>);

  return (
    <div className="survey-admin" data-survey-admin={n}>
      <section className="card">
        <h2>{n} réponse{n > 1 ? "s" : ""}</h2>
        <p>Note du site : <strong>{avg(notes)} / 10</strong> · Recommandation : <strong>{avg(recos)} / 10</strong>{nps !== null && <> (score NPS {nps > 0 ? "+" : ""}{nps})</>}</p>
        <h3>Le site t'a-t-il aidé ?</h3>
        <ul>{HELP_OPTIONS.map(([v, l]) => <li key={v}>{l} : {count((a) => a.aide === v)} ({pct(count((a) => a.aide === v), n)})</li>)}</ul>
        <h3>QCM proches du partiel ?</h3>
        <table className="survey-table">
          <thead><tr><th>UE</th>{LIKE_OPTIONS.map(([v, l]) => <th key={v}>{l}</th>)}</tr></thead>
          <tbody>{def.ues.map((ue) => (
            <tr key={ue}><td>{ue}</td>{LIKE_OPTIONS.map(([v]) => <td key={v}>{count((a) => a.ue?.[ue] === v)}</td>)}</tr>
          ))}</tbody>
        </table>
      </section>

      <section className="card">
        <h2>Fonctionnalités (note sur 5)</h2>
        <table className="survey-table">
          <thead><tr><th>Fonctionnalité</th><th>Note</th><th>Notes</th><th>Pas utilisé</th><th>Commentaires</th></tr></thead>
          <tbody>{features.map((f) => (
            <tr key={f.id} data-feature-row={f.id}><td>{f.icon} {f.label}</td><td><strong>{avg(f.rated)}</strong></td><td>{f.rated.length}</td><td>{f.unused}</td><td>{f.comments.length}</td></tr>
          ))}</tbody>
        </table>
      </section>

      <section className="card">
        <h2>Choix à faire ensemble</h2>
        {def.choices.map(([id, question, , options]) => (
          <div key={id} data-choice-row={id}>
            <h3>{question}</h3>
            <ul>{options.map(([v, l]) => <li key={v}>{l} : {count((a) => a.choix?.[id] === v)} ({pct(count((a) => a.choix?.[id] === v), n)})</li>)}</ul>
          </div>
        ))}
        {def.extraText && <>
          <h3>{def.extraText.title}</h3>
          {texts((r) => r.answers.polys_attentes)}
        </>}
      </section>

      {def.pricing && <section className="card">
        <h2>{def.pricingTitle ?? "Si le site devenait payant"}</h2>
        {def.pricingQuestion && <h3>{def.pricingQuestion}</h3>}
        <ul>{(def.pricingOptions ?? PRICING).map(([v, l]) => <li key={v}>{l} : {count((a) => a.prix?.formule === v)} ({pct(count((a) => a.prix?.formule === v), n)})</li>)}</ul>
        {def.budget !== false && <>
          <h3>Budget par mois</h3>
          <ul>{BUDGET.map(([v, l]) => <li key={v}>{l} : {count((a) => a.prix?.budget === v)}</li>)}</ul>
        </>}
        {texts((r) => r.answers.prix?.comment)}
      </section>}

      {features.filter((f) => f.comments.length).map((f) => (
        <section key={f.id} className="card">
          <h2>{f.icon} {f.label} ({f.comments.length})</h2>
          {f.comments.map((c, i) => (
            <blockquote key={i} className="survey-text">{c.text}<span className="muted small"> · {c.stars > 0 ? `${c.stars}/5` : "pas utilisé"} · {date(c.at)}</span></blockquote>
          ))}
        </section>
      ))}

      <section className="card">
        <h2>Remarques générales ({data.filter((r) => r.answers.remarque).length})</h2>
        {texts((r) => r.answers.remarque)}
      </section>
    </div>
  );
}
