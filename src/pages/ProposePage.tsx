import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { myProposals, submitProposal, type ProposalOption, type ProposalStatus, type ProposalType } from "../api/contrib";
import { useAuth } from "../auth/AuthProvider";
import { SubjectIcon } from "../components/SubjectIcon";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";
import { useLibrary } from "../lib/useLibrary";

const STATUS: Record<ProposalStatus, [string, string]> = {
  pending: ["⏳ En relecture", "pending"],
  accepted: ["✅ Publiée", "accepted"],
  rejected: ["✖️ Pas retenue", "rejected"],
};
const emptyOptions = (): ProposalOption[] => Array.from({ length: 5 }, () => ({ text: "", correct: false, explanation: "" }));

// « Proposer une question » (15/12) : un étudiant écrit un QCM d'une matière de son année ; un rédacteur de l'année le relit
// (Admin → Propositions), puis il est publié avec « Proposée par <pseudo>, <année> » sous la correction.
export function ProposePage() {
  const { profile } = useAuth();
  const { lib, error: libError } = useLibrary();
  const [sent, setSent] = useState(0);
  const mine = useAsync(() => myProposals(), [profile?.id, sent]);
  const [ue, setUe] = useState("");
  const [sepi, setSepi] = useState("");
  const [type, setType] = useState<ProposalType>("multiple");
  const [stem, setStem] = useState("");
  const [options, setOptions] = useState<ProposalOption[]>(emptyOptions);
  const [explanation, setExplanation] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Matières de son année (celles qui ont des QCM) et SEPI déjà utilisés dans la matière choisie.
  const ues = useMemo(() => (lib ? lib.tags.filter((t) => t.category === "UE" && lib.questions.some((q) => q.tag_ids.includes(t.id)))
    .sort((a, b) => a.name.localeCompare(b.name)) : []), [lib]);
  const sepis = useMemo(() => {
    if (!lib || !ue) return [];
    const ids = new Set(lib.questions.filter((q) => q.tag_ids.includes(ue)).flatMap((q) => q.tag_ids));
    const num = (n: string) => Number(/SEPI\s*(\d+)/i.exec(n)?.[1] ?? 99);
    return lib.tags.filter((t) => t.category === "SEPI" && ids.has(t.id)).sort((a, b) => num(a.name) - num(b.name) || a.name.localeCompare(b.name));
  }, [lib, ue]);

  if (libError) return <ErrorBox message={libError} />;
  if (!lib) return <Spinner />;

  const setOpt = (i: number, patch: Partial<ProposalOption>) =>
    setOptions((l) => l.map((o, k) => (k === i ? { ...o, ...patch } : type === "single" && patch.correct ? { ...o, correct: false } : o)));
  const filled = options.filter((o) => o.text.trim());
  const good = filled.filter((o) => o.correct).length;

  async function send() {
    setError(null);
    if (!ue) return setError("Choisis la matière.");
    if (stem.trim().length < 10) return setError("Écris l'énoncé de la question.");
    if (filled.length < 2) return setError("Écris au moins 2 propositions.");
    if (!good) return setError("Coche au moins une bonne réponse.");
    if (type === "single" && good !== 1) return setError("Une question à réponse unique a une seule bonne réponse.");
    setBusy(true);
    try {
      await submitProposal({ ue, sepi: sepi || null, type, stem, options: filled, explanation, anonymous });
      setDone(true);
      setStem(""); setOptions(emptyOptions()); setExplanation("");
      setSent((n) => n + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page propose-page">
      <h1 className="page-title">Proposer une question</h1>
      <section className="card support-hero">
        <span className="support-heart" aria-hidden="true">✍️</span>
        <p className="support-lead">
          Le site, c'est aussi toi. Écris un QCM sur ton cours : un relecteur de ta promo le vérifie, puis il est publié pour toute
          ta promo avec <strong>« Proposée par {profile?.display_name || profile?.username} »</strong> sous la correction.
        </p>
      </section>

      {done && (
        <div className="alert ok" role="status" data-testid="proposal-sent">
          Merci ! Ta question est partie en relecture. Tu verras ici si elle est publiée. Tu peux en proposer une autre.
        </div>
      )}

      <section className="card propose-form">
        <label className="field">
          <span>Matière</span>
          <select className="input" value={ue} onChange={(e) => { setUe(e.target.value); setSepi(""); setDone(false); }} data-testid="propose-ue">
            <option value="">Choisis la matière</option>
            {ues.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        {ue && sepis.length > 0 && (
          <label className="field">
            <span>SEPI (facultatif)</span>
            <select className="input" value={sepi} onChange={(e) => setSepi(e.target.value)}>
              <option value="">Je ne sais pas</option>
              {sepis.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
        )}
        <div className="field">
          <span>Type de question</span>
          <div className="chips">
            <button type="button" className={"chip" + (type === "multiple" ? " on" : "")} aria-pressed={type === "multiple"}
              onClick={() => setType("multiple")}>Plusieurs bonnes réponses</button>
            <button type="button" className={"chip" + (type === "single" ? " on" : "")} aria-pressed={type === "single"}
              onClick={() => { setType("single"); setOptions((l) => { const first = l.findIndex((o) => o.correct); return l.map((o, k) => ({ ...o, correct: k === first })); }); }}>
              Une seule bonne réponse</button>
          </div>
        </div>
        <label className="field">
          <span>Énoncé</span>
          <textarea className="input" rows={3} maxLength={3000} value={stem} onChange={(e) => { setStem(e.target.value); setDone(false); }}
            placeholder="Ex. : Concernant l'histologie du foie, quelle(s) proposition(s) est (sont) exacte(s) ?" data-testid="propose-stem" />
        </label>

        <div className="field">
          <span>Propositions <span className="muted small">(coche les bonnes réponses ; « Pourquoi » est facultatif mais très utile)</span></span>
          <ol className="propose-options">
            {options.map((o, i) => (
              <li key={i} className={"propose-option" + (o.correct ? " good" : "")}>
                <span className="opt-l">{String.fromCharCode(65 + i)}</span>
                <div className="propose-option-body">
                  <input className="input" maxLength={600} value={o.text} onChange={(e) => setOpt(i, { text: e.target.value })}
                    placeholder={`Proposition ${String.fromCharCode(65 + i)}`} data-testid={`propose-opt-${i}`} />
                  <input className="input small" maxLength={1500} value={o.explanation ?? ""} onChange={(e) => setOpt(i, { explanation: e.target.value })}
                    placeholder="Pourquoi ? (ex. : Faux : ce sont des macrophages)" />
                </div>
                <label className="propose-correct">
                  <input type={type === "single" ? "radio" : "checkbox"} name="propose-correct" checked={o.correct}
                    onChange={(e) => setOpt(i, { correct: e.target.checked })} data-testid={`propose-good-${i}`} /> Juste
                </label>
                {options.length > 2 && (
                  <button type="button" className="link danger" aria-label={`Retirer la proposition ${String.fromCharCode(65 + i)}`}
                    onClick={() => setOptions((l) => l.filter((_, k) => k !== i))}>✕</button>
                )}
              </li>
            ))}
          </ol>
          {options.length < 6 && <button type="button" className="link" onClick={() => setOptions((l) => [...l, { text: "", correct: false, explanation: "" }])}>+ Ajouter une proposition</button>}
        </div>

        <label className="field">
          <span>Commentaire de correction (facultatif)</span>
          <textarea className="input" rows={2} maxLength={4000} value={explanation} onChange={(e) => setExplanation(e.target.value)}
            placeholder="La notion à retenir, la source (diapo, fiche, SEPI…)" />
        </label>

        <details className="propose-tips">
          <summary>💡 Les règles d'une bonne question</summary>
          <ul>
            <li>Seulement ce qui est dans le cours (diapos, ronéos, SEPI) : indique ta source dans le commentaire.</li>
            <li>1 à 3 bonnes réponses le plus souvent, rarement 4.</li>
            <li>Les propositions fausses sont des pièges réalistes, pas des blagues.</li>
            <li>Ne cite pas de lettre dans les explications (« voir l'item B ») : les propositions sont mélangées.</li>
            <li>Pas de copie d'annale : elles sont déjà sur le site.</li>
          </ul>
        </details>

        <label className="propose-anon">
          <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
          Ne pas afficher mon pseudo (« Proposée par un étudiant »)
        </label>

        {error && <div className="alert bad">{error}</div>}
        <div className="actions">
          <button type="button" className="btn primary chunky" disabled={busy} onClick={send} data-testid="propose-send">
            {busy ? "Envoi…" : "Envoyer ma question"}
          </button>
        </div>
      </section>

      <section className="card">
        <h2>Mes propositions</h2>
        {mine.error && <ErrorBox message={mine.error} />}
        {!mine.data ? <Spinner /> : !mine.data.length ? (
          <Empty>Tu n'as encore rien proposé. Ta première question t'attend !</Empty>
        ) : (
          <ul className="proposal-list">
            {mine.data.map((p) => (
              <li key={p.id} className="proposal-item" data-status={p.status}>
                <div className="proposal-head">
                  <span className="proposal-ue"><SubjectIcon name={p.ue} /> {p.ue}{p.sepi ? ` · ${p.sepi.split("·").pop()?.trim()}` : ""}</span>
                  <span className={"proposal-status " + STATUS[p.status][1]}>{STATUS[p.status][0]}</span>
                </div>
                <p className="proposal-stem">{p.stem}</p>
                {p.review_note && <p className="proposal-note"><strong>Mot du relecteur :</strong> {p.review_note}</p>}
              </li>
            ))}
          </ul>
        )}
        <p className="muted small">Les relecteurs de ta promo sont présentés dans <Link to="/equipe">L'équipe</Link>.</p>
      </section>
    </div>
  );
}
