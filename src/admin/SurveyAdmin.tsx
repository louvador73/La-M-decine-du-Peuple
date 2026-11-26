import { listResponses } from "../api/survey";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { FEATURES, HELP_OPTIONS, LIKE_OPTIONS, SURVEY_ID, SURVEY_UES } from "../lib/survey";
import { useAsync } from "../lib/useAsync";

const avg = (xs: number[]) => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1).replace(".", ",") : "—");
const pct = (n: number, total: number) => (total ? `${Math.round((100 * n) / total)} %` : "—");

// Admin → Questionnaire : synthèse des réponses au questionnaire d'après les partiels, puis les textes libres.
export function SurveyAdmin() {
  const { data, error } = useAsync(() => listResponses(SURVEY_ID), []);
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  if (!data.length) return <Empty>Pas encore de réponse au questionnaire (page /avis).</Empty>;

  const n = data.length;
  const answers = data.map((r) => r.answers);
  const notes = answers.map((a) => a.note).filter((x) => x >= 0);
  const recos = answers.map((a) => a.reco).filter((x) => x >= 0);
  // Recommandation façon NPS : % de 9-10 moins % de 0-6.
  const nps = recos.length ? Math.round((100 * (recos.filter((x) => x >= 9).length - recos.filter((x) => x <= 6).length)) / recos.length) : null;
  const count = (pick: (a: (typeof answers)[number]) => boolean) => answers.filter(pick).length;
  const texts = (k: "plus" | "manque" | "idee") => data.filter((r) => r.answers[k]).map((r) => ({ id: r.id, text: r.answers[k], at: r.created_at }));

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
          <tbody>{SURVEY_UES.map((ue) => (
            <tr key={ue}><td>{ue}</td>{LIKE_OPTIONS.map(([v]) => <td key={v}>{count((a) => a.ue?.[ue] === v)}</td>)}</tr>
          ))}</tbody>
        </table>
        <h3>Ce qui a le plus servi</h3>
        <ul>{[...FEATURES].sort((x, y) => count((a) => a.outils?.includes(y[0])) - count((a) => a.outils?.includes(x[0])))
          .map(([v, l]) => <li key={v}>{l} : {count((a) => a.outils?.includes(v))}</li>)}</ul>
      </section>
      {([["plus", "Ce qu'ils ont le plus aimé"], ["manque", "Ce qui manque / à améliorer"], ["idee", "Idées pour la suite"]] as const).map(([k, title]) => (
        <section key={k} className="card">
          <h2>{title} ({texts(k).length})</h2>
          {texts(k).length ? texts(k).map((t) => (
            <blockquote key={t.id} className="survey-text">{t.text}<span className="muted small"> · {new Date(t.at).toLocaleDateString("fr-FR")}</span></blockquote>
          )) : <p className="muted">Rien pour l'instant.</p>}
        </section>
      ))}
    </div>
  );
}
