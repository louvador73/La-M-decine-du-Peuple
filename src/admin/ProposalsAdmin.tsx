import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { levelLabel, listProposals, reviewProposal, type Proposal, type ProposalOption, type ProposalStatus, type ProposalType } from "../api/contrib";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";
import { useLibrary } from "../lib/useLibrary";

const TABS: [ProposalStatus, string][] = [["pending", "À relire"], ["accepted", "Publiées"], ["rejected", "Refusées"]];

// Admin → Propositions (15/12) : les questions proposées par les étudiants des UE de son année. Le relecteur corrige si besoin,
// puis publie (la question part dans S'entraîner, origine « Questions des étudiants », avec le crédit de l'auteur) ou refuse
// avec un mot d'explication, que l'étudiant lit dans « Mes propositions ».
export function ProposalsAdmin() {
  const [status, setStatus] = useState<ProposalStatus>("pending");
  const { data, error, reload } = useAsync(() => listProposals(status), [status]);
  return (
    <section className="card">
      <p className="muted small">
        Questions proposées par les étudiants des matières de ton année. Vérifie le contenu d'après le cours, corrige si besoin, puis publie :
        la question est créée avec « Proposée par &lt;pseudo&gt; » (sauf si l'étudiant a choisi l'anonymat).
      </p>
      <div className="chips">
        {TABS.map(([v, label]) => (
          <button key={v} type="button" className={"chip" + (status === v ? " on" : "")} onClick={() => setStatus(v)}>{label}</button>
        ))}
      </div>
      {error && <ErrorBox message={error} />}
      {!data ? <Spinner /> : !data.length ? <Empty>Rien ici pour l'instant.</Empty> : (
        <div className="proposal-admin-list">
          {data.map((p) => status === "pending"
            ? <ReviewCard key={p.id} p={p} onDone={reload} />
            : (
              <article key={p.id} className="proposal-item" data-status={p.status}>
                <div className="proposal-head">
                  <span>{p.ue}{p.sepi ? ` · ${p.sepi}` : ""}</span>
                  <span className="muted small">{p.anonymous ? "anonyme" : p.author} · {levelLabel(p.author_level)}</span>
                </div>
                <p className="proposal-stem">{p.stem}</p>
                {p.review_note && <p className="proposal-note">{p.review_note}</p>}
                {p.question_id && <Link className="link" to={`/admin/qcm/${p.question_id}`}>Voir la question publiée</Link>}
              </article>
            ))}
        </div>
      )}
    </section>
  );
}

function ReviewCard({ p, onDone }: { p: Proposal; onDone: () => void }) {
  const { lib } = useLibrary({ all: true });
  const [stem, setStem] = useState(p.stem);
  const [type, setType] = useState<ProposalType>(p.type);
  const [options, setOptions] = useState<ProposalOption[]>(p.options.map((o) => ({ ...o, explanation: o.explanation ?? "" })));
  const [explanation, setExplanation] = useState(p.explanation ?? "");
  const [sepi, setSepi] = useState(p.sepi_tag_id ?? "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const sepis = useMemo(() => {
    if (!lib) return [];
    const ids = new Set(lib.questions.filter((q) => q.tag_ids.includes(p.ue_tag_id)).flatMap((q) => q.tag_ids));
    return lib.tags.filter((t) => t.category === "SEPI" && (ids.has(t.id) || t.id === p.sepi_tag_id)).sort((a, b) => a.name.localeCompare(b.name));
  }, [lib, p.ue_tag_id, p.sepi_tag_id]);

  const setOpt = (i: number, patch: Partial<ProposalOption>) => setOptions((l) => l.map((o, k) => (k === i ? { ...o, ...patch } : o)));

  async function decide(accept: boolean) {
    setError(null);
    if (!accept && note.trim().length < 3) { setError("Écris un mot pour l'étudiant : pourquoi la question n'est pas retenue."); return; }
    setBusy(true);
    try {
      await reviewProposal(p.id, accept, note, accept ? { stem, type, options, explanation, sepi: sepi || null } : undefined);
      setDone(accept ? "Publiée ✓" : "Refusée");
      setTimeout(onDone, 600);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) return <article className="proposal-item"><strong>{done}</strong> · {p.stem.slice(0, 80)}…</article>;
  return (
    <article className="proposal-item review" data-proposal={p.id}>
      <div className="proposal-head">
        <span><strong>{p.ue}</strong> · proposée par {p.author} ({levelLabel(p.author_level) || "sans promo"}){p.anonymous && " · veut rester anonyme"}</span>
        <span className="muted small">{new Date(p.created_at).toLocaleDateString("fr-FR")}</span>
      </div>
      <label className="field"><span>Énoncé</span>
        <textarea className="input" rows={3} value={stem} onChange={(e) => setStem(e.target.value)} />
      </label>
      <div className="chips">
        <button type="button" className={"chip" + (type === "multiple" ? " on" : "")} onClick={() => setType("multiple")}>Plusieurs réponses</button>
        <button type="button" className={"chip" + (type === "single" ? " on" : "")} onClick={() => setType("single")}>Réponse unique</button>
      </div>
      <ol className="propose-options">
        {options.map((o, i) => (
          <li key={i} className={"propose-option" + (o.correct ? " good" : "")}>
            <span className="opt-l">{String.fromCharCode(65 + i)}</span>
            <div className="propose-option-body">
              <input className="input" value={o.text} onChange={(e) => setOpt(i, { text: e.target.value })} />
              <input className="input small" value={o.explanation ?? ""} placeholder="Explication" onChange={(e) => setOpt(i, { explanation: e.target.value })} />
            </div>
            <label className="propose-correct"><input type="checkbox" checked={o.correct} onChange={(e) => setOpt(i, { correct: e.target.checked })} /> Juste</label>
          </li>
        ))}
      </ol>
      <label className="field"><span>Commentaire de correction</span>
        <textarea className="input" rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
      </label>
      {sepis.length > 0 && (
        <label className="field"><span>SEPI</span>
          <select className="input" value={sepi} onChange={(e) => setSepi(e.target.value)}>
            <option value="">Sans SEPI</option>
            {sepis.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
      )}
      <label className="field"><span>Mot pour l'étudiant (obligatoire pour refuser)</span>
        <input className="input" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Merci ! / Pas dans le cours de cette année…" />
      </label>
      {error && <div className="alert bad">{error}</div>}
      <div className="actions">
        <button type="button" className="btn primary" disabled={busy} onClick={() => decide(true)} data-testid="proposal-accept">Publier</button>
        <button type="button" className="btn" disabled={busy} onClick={() => decide(false)} data-testid="proposal-reject">Refuser</button>
      </div>
    </article>
  );
}
