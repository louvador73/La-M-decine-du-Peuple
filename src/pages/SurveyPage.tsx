import { useState } from "react";
import { Link } from "react-router-dom";
import { myResponse, submitSurvey } from "../api/survey";
import { useAuth } from "../auth/AuthProvider";
import { ErrorBox, Spinner } from "../components/ui";
import {
  BUDGET, HELP_OPTIONS, LIKE_OPTIONS, P2_SURVEY, PRICING, markSurveyDone, type FeatureAnswer, type SurveyAnswers,
} from "../lib/survey";
import { useAccess } from "../lib/access";
import { useAsync } from "../lib/useAsync";

const DEF = P2_SURVEY;

const EMPTY: SurveyAnswers = {
  note: -1, aide: "", ue: {}, features: {}, choix: {}, polys_attentes: "",
  prix: { formule: "", budget: "", comment: "" }, remarque: "", reco: -1,
};
const STAR_LABEL = ["Pas utilisé", "Inutile", "Bof", "Correct", "Utile", "Indispensable"];

// « Ton avis sur le site » : questionnaire après les partiels (D1 le 26/11, P2 le 17/12, demandes de Lounis).
// Chaque fonctionnalité notée de 1 à 5 avec un commentaire, choix à faire ensemble (+ avis sur un site payant si `pricing`).
// Aujourd'hui : celui des P2 Med (`P2_SURVEY`), réservé aux P2 et à l'équipe.
export function SurveyPage() {
  const { profile } = useAuth();
  const access = useAccess();
  const mine = useAsync(() => (profile ? myResponse(DEF.id, profile.id) : Promise.resolve(null)), [profile?.id]);
  const [a, setA] = useState<SurveyAnswers>(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const set = <K extends keyof SurveyAnswers>(k: K, v: SurveyAnswers[K]) => { setA((x) => ({ ...x, [k]: v })); setError(null); };
  const setFeature = (id: string, v: Partial<FeatureAnswer>) =>
    set("features", { ...a.features, [id]: { ...(a.features[id] ?? { stars: -1, comment: "" }), ...v } });

  async function send() {
    if (a.note < 0) { setError("Donne une note au site (question 1)."); return; }
    if (!a.aide) { setError("Dis-nous si le site t'a aidé (question 2)."); return; }
    setSending(true);
    setError(null);
    try {
      const features = Object.fromEntries(Object.entries(a.features)
        .map(([k, f]) => [k, { stars: f.stars, comment: f.comment.trim() }] as const)
        .filter(([, f]) => f.stars >= 0 || f.comment));
      await submitSurvey(DEF.id, {
        ...a, features, polys_attentes: a.polys_attentes.trim(), remarque: a.remarque.trim(),
        prix: { ...a.prix, comment: a.prix.comment.trim() },
      });
      setSent(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (mine.error) return <ErrorBox message={mine.error} />;
  if (mine.loading) return <Spinner />;

  const staff = profile?.role === "admin" || profile?.role === "editor";
  if (!staff && !access.loaded) return <Spinner />;
  if (!staff && access.info?.exempt !== "p2") {
    return (
      <>
        <h1 className="page-title">Ton avis sur le site</h1>
        <section className="card" data-survey="other"><p>Ce questionnaire est réservé aux P2. Pour une idée ou une remarque, passe par le bouton <Link to="/retours">💬 Avis</Link> : on lit tout.</p></section>
      </>
    );
  }

  if (sent || mine.data) {
    if (profile) markSurveyDone(DEF.id, profile.id);
    return (
      <>
        <h1 className="page-title">Ton avis sur le site</h1>
        <section className="card survey-thanks" data-survey="done">
          <p className="survey-big">💚 Merci !</p>
          <p>{sent ? "Tes réponses sont bien arrivées." : "Tu as déjà répondu à ce questionnaire."} On lit tout : elles vont nous servir à choisir la suite du site.</p>
          <p className="muted small">Une autre idée plus tard ? Le bouton <Link to="/retours">💬 Avis</Link> est toujours là.</p>
          <p className="muted small">— La Médecine du Peuple</p>
          <Link className="btn primary chunky" to="/">Retour à l'accueil</Link>
        </section>
      </>
    );
  }

  if (Date.now() >= DEF.end.getTime()) {
    return (
      <>
        <h1 className="page-title">Ton avis sur le site</h1>
        <section className="card"><p>Ce questionnaire est terminé, merci à tous ceux qui ont répondu ! Pour une idée ou une remarque, passe par le bouton <Link to="/retours">💬 Avis</Link>.</p></section>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">Ton avis sur le site</h1>
      <p className="muted">
        Bravo pour ton partiel, et merci d'avoir révisé avec nous 💚 Le site est participatif : c'est vous qui décidez de ce qu'on
        améliore et de ce qu'on ajoute pour l'anat, la neuro et l'uro. 3 minutes, et seules les questions 1 et 2 sont obligatoires.
      </p>
      <div className="survey">
        <section className="card survey-q">
          <h2>1. Quelle note donnes-tu au site ?</h2>
          <p className="muted small">0 = nul, 10 = parfait.</p>
          <Scale value={a.note} onChange={(v) => set("note", v)} name="note" />
        </section>

        <section className="card survey-q">
          <h2>2. Le site t'a-t-il aidé à réviser tes partiels ?</h2>
          <Choice name="aide" value={a.aide} options={HELP_OPTIONS} onChange={(v) => set("aide", v)} />
        </section>

        <section className="card survey-q">
          <h2>3. Les QCM du site ressemblaient-ils aux questions du partiel ?</h2>
          {DEF.ues.map((ue) => (
            <div key={ue} className="survey-ue">
              <strong>{ue}</strong>
              <Choice name={`ue-${ue}`} value={a.ue[ue] ?? ""} options={LIKE_OPTIONS} onChange={(v) => set("ue", { ...a.ue, [ue]: v })} />
            </div>
          ))}
        </section>

        <section className="card survey-q">
          <h2>4. Note chaque fonctionnalité</h2>
          <p className="muted small">De 1 (inutile) à 5 (indispensable), ou « Pas utilisé ». Un commentaire si tu veux.</p>
          {DEF.features.map(([id, label, icon]) => (
            <FeatureRow key={id} id={id} label={label} icon={icon} value={a.features[id]} onChange={(v) => setFeature(id, v)} />
          ))}
        </section>

        <section className="card survey-q">
          <h2>5. Des choix à faire ensemble</h2>
          {DEF.choices.map(([id, question, help, options]) => (
            <div key={id} className="survey-ue">
              <strong>{question}</strong>
              {help && <span className="muted small">{help}</span>}
              <Choice name={id} value={a.choix[id] ?? ""} options={options} onChange={(v) => set("choix", { ...a.choix, [id]: v })} />
              {DEF.extraText?.choice === id && (
                <textarea rows={2} maxLength={1000} value={a.polys_attentes} onChange={(e) => set("polys_attentes", e.target.value)}
                  placeholder={DEF.extraText.placeholder} data-field="polys" />
              )}
            </div>
          ))}
        </section>

        {DEF.pricing && <section className="card survey-q">
          <h2>6. {DEF.pricingTitle ?? "Si le site devenait en partie payant…"}</h2>
          <p className="muted small" data-pricing-intro>{DEF.pricingIntro ?? "Héberger le site et l'IA qui écrit les QCM coûte chaque mois. Rien n'est décidé : on veut ton avis avant."}</p>
          <h3>{DEF.pricingQuestion ?? "Quelle formule te paraîtrait la plus juste ?"}</h3>
          <div className="survey-pricing" role="radiogroup" data-choice="formule">
            {(DEF.pricingOptions ?? PRICING).map(([v, label, hint]) => (
              <button key={v} type="button" role="radio" aria-checked={a.prix.formule === v} data-value={v}
                className={"survey-price" + (a.prix.formule === v ? " on" : "")} onClick={() => set("prix", { ...a.prix, formule: v })}>
                <strong>{label}</strong>{hint && <span>{hint}</span>}
              </button>
            ))}
          </div>
          {DEF.budget !== false && <>
            <h3>Combien serais-tu prêt à payer par mois ?</h3>
            <Choice name="budget" value={a.prix.budget} options={BUDGET} onChange={(v) => set("prix", { ...a.prix, budget: v })} />
          </>}
          <h3>Un commentaire sur le prix ?</h3>
          <textarea rows={2} maxLength={1000} value={a.prix.comment} onChange={(e) => set("prix", { ...a.prix, comment: e.target.value })} placeholder="Facultatif" data-field="prix" />
        </section>}

        <section className="card survey-q">
          <h2>{DEF.pricing ? 7 : 6}. Une remarque générale, autre chose à nous dire ?</h2>
          <textarea rows={4} maxLength={2000} value={a.remarque} onChange={(e) => set("remarque", e.target.value)} placeholder="Ce qui t'a plu, ce qui manque, une idée…" data-field="remarque" />
        </section>

        <section className="card survey-q">
          <h2>{DEF.pricing ? 8 : 7}. Conseillerais-tu le site à un ami de ta promo ?</h2>
          <p className="muted small">0 = pas du tout, 10 = sans hésiter.</p>
          <Scale value={a.reco} onChange={(v) => set("reco", v)} name="reco" />
        </section>

        {error && <div className="alert bad">{error}</div>}
        <button type="button" className="btn primary chunky survey-send" onClick={send} disabled={sending}>
          {sending ? "Envoi…" : "Envoyer mes réponses"}
        </button>
      </div>
    </>
  );
}

function FeatureRow({ id, label, icon, value, onChange }: {
  id: string; label: string; icon: string; value?: FeatureAnswer; onChange: (v: Partial<FeatureAnswer>) => void;
}) {
  const stars = value?.stars ?? -1;
  const [open, setOpen] = useState(false);
  return (
    <div className="survey-feature" data-feature={id}>
      <div className="survey-feature-head"><span aria-hidden="true">{icon}</span><strong>{label}</strong>
        {stars >= 0 && <span className="muted small">{STAR_LABEL[stars]}</span>}</div>
      <div className="survey-stars" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} sur 5`} data-stars={n}
            className={"survey-star" + (stars >= n ? " on" : "")} onClick={() => onChange({ stars: n })}>★</button>
        ))}
        <button type="button" className={"chip survey-unused" + (stars === 0 ? " on" : "")} aria-pressed={stars === 0} data-stars={0}
          onClick={() => onChange({ stars: 0 })}>Pas utilisé</button>
      </div>
      {open || value?.comment ? (
        <textarea rows={2} maxLength={500} value={value?.comment ?? ""} onChange={(e) => onChange({ comment: e.target.value })}
          placeholder={`Ton commentaire sur : ${label.toLowerCase()}`} autoFocus={open && !value?.comment} />
      ) : (
        <button type="button" className="link small survey-comment" onClick={() => setOpen(true)}>+ Ajouter un commentaire</button>
      )}
    </div>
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
