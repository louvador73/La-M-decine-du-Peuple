import { useState } from "react";
import { Link } from "react-router-dom";
import { myResponse, submitSurvey } from "../api/survey";
import { useAuth } from "../auth/AuthProvider";
import { ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { FEATURES, HELP_OPTIONS, LIKE_OPTIONS, SURVEY_COINS, SURVEY_END, SURVEY_ID, SURVEY_UES, type SurveyAnswers } from "../lib/survey";
import { useAsync } from "../lib/useAsync";

// « Ton avis sur les partiels » (26/11, demande de Lounis) : 2 minutes, 30 pièces, lien partagé en story.
export function SurveyPage() {
  const { profile } = useAuth();
  const mine = useAsync(() => (profile ? myResponse(SURVEY_ID, profile.id) : Promise.resolve(null)), [profile?.id]);
  const [a, setA] = useState<SurveyAnswers>({ note: -1, aide: "", ue: {}, outils: [], plus: "", manque: "", idee: "", reco: -1 });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [won, setWon] = useState<number | null>(null);
  const set = <K extends keyof SurveyAnswers>(k: K, v: SurveyAnswers[K]) => { setA((x) => ({ ...x, [k]: v })); setError(null); };

  async function send() {
    if (a.note < 0) { setError("Donne une note au site (question 1)."); return; }
    if (!a.aide) { setError("Dis-nous si le site t'a aidé (question 2)."); return; }
    setSending(true);
    setError(null);
    try {
      const clean = { ...a, plus: a.plus.trim(), manque: a.manque.trim(), idee: a.idee.trim() };
      setWon(await submitSurvey(SURVEY_ID, clean));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (mine.error) return <ErrorBox message={mine.error} />;
  if (mine.loading) return <Spinner />;

  if (won !== null || mine.data) {
    return (
      <>
        <h1 className="page-title">Ton avis sur les partiels</h1>
        <section className="card survey-thanks" data-survey="done">
          <p className="survey-big">💚 Merci !</p>
          <p>Tes réponses sont bien arrivées. Elles vont nous servir à choisir les prochaines nouveautés du site.</p>
          {won ? <p className="survey-won"><span className="coin" aria-hidden="true" /> <strong>+{plural(won, "pièce")}</strong> ajoutées à ton portefeuille</p>
            : <p className="muted small">Tu as déjà répondu à ce questionnaire.</p>}
          <p className="muted small">Une autre idée plus tard ? Le bouton <Link to="/retours">💬 Avis</Link> est toujours là.</p>
          <p className="muted small">— La Médecine du Peuple</p>
          <Link className="btn primary chunky" to="/">Retour à l'accueil</Link>
        </section>
      </>
    );
  }

  if (Date.now() >= SURVEY_END.getTime()) {
    return (
      <>
        <h1 className="page-title">Ton avis sur les partiels</h1>
        <section className="card"><p>Ce questionnaire est terminé, merci à tous ceux qui ont répondu ! Pour une idée ou une remarque, passe par le bouton <Link to="/retours">💬 Avis</Link>.</p></section>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">Ton avis sur les partiels</h1>
      <p className="muted">2 minutes, et <strong>{SURVEY_COINS} pièces 🪙</strong> pour te remercier. Seules les questions 1 et 2 sont obligatoires.</p>
      <div className="survey">
        <section className="card survey-q">
          <h2>1. Quelle note donnes-tu au site ?</h2>
          <Scale value={a.note} onChange={(v) => set("note", v)} name="note" />
        </section>

        <section className="card survey-q">
          <h2>2. Le site t'a-t-il aidé à réviser les partiels ?</h2>
          <Choice name="aide" value={a.aide} options={HELP_OPTIONS} onChange={(v) => set("aide", v)} />
        </section>

        <section className="card survey-q">
          <h2>3. Les QCM du site ressemblaient-ils aux questions du partiel ?</h2>
          {SURVEY_UES.map((ue) => (
            <div key={ue} className="survey-ue">
              <strong>{ue}</strong>
              <Choice name={`ue-${ue}`} value={a.ue[ue] ?? ""} options={LIKE_OPTIONS} onChange={(v) => set("ue", { ...a.ue, [ue]: v })} />
            </div>
          ))}
        </section>

        <section className="card survey-q">
          <h2>4. Qu'est-ce qui t'a le plus servi ?</h2>
          <p className="muted small">Plusieurs choix possibles.</p>
          <div className="survey-choices">
            {FEATURES.map(([v, label]) => {
              const on = a.outils.includes(v);
              return (
                <button key={v} type="button" className={"chip" + (on ? " on" : "")} aria-pressed={on} data-feature={v}
                  onClick={() => set("outils", on ? a.outils.filter((x) => x !== v) : [...a.outils, v])}>{label}</button>
              );
            })}
          </div>
        </section>

        <section className="card survey-q">
          <h2>5. Ce que tu as le plus aimé</h2>
          <textarea rows={3} maxLength={1000} value={a.plus} onChange={(e) => set("plus", e.target.value)} placeholder="Facultatif" data-field="plus" />
          <h2>6. Ce qui manque ou ce qu'on doit améliorer</h2>
          <textarea rows={3} maxLength={1000} value={a.manque} onChange={(e) => set("manque", e.target.value)} placeholder="Facultatif" data-field="manque" />
          <h2>7. Une idée pour la suite (nouvelle matière, outil, fonction…)</h2>
          <textarea rows={3} maxLength={1000} value={a.idee} onChange={(e) => set("idee", e.target.value)} placeholder="Facultatif" data-field="idee" />
        </section>

        <section className="card survey-q">
          <h2>8. Conseillerais-tu le site à un ami de ta promo ?</h2>
          <p className="muted small">0 = pas du tout, 10 = sans hésiter.</p>
          <Scale value={a.reco} onChange={(v) => set("reco", v)} name="reco" />
        </section>

        {error && <div className="alert bad">{error}</div>}
        <button type="button" className="btn primary chunky survey-send" onClick={send} disabled={sending}>
          {sending ? "Envoi…" : `Envoyer et gagner ${SURVEY_COINS} pièces`}
        </button>
      </div>
    </>
  );
}

function Scale({ value, onChange, name }: { value: number; onChange: (v: number) => void; name: string }) {
  return (
    <div className="survey-scale" role="radiogroup" data-scale={name}>
      {Array.from({ length: 11 }, (_, n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} className={"survey-dot" + (value === n ? " on" : "")}
          onClick={() => onChange(n)}>{n}</button>
      ))}
    </div>
  );
}

function Choice({ name, value, options, onChange }: { name: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="survey-choices" role="radiogroup" data-choice={name}>
      {options.map(([v, label]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={"chip" + (value === v ? " on" : "")}
          onClick={() => onChange(v)} data-value={v}>{label}</button>
      ))}
    </div>
  );
}
