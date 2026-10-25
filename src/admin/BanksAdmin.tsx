import { useState } from "react";
import { bankUsage, deleteBank, listBanks, saveBank } from "../api/content";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";
import type { Bank } from "../types";

export function BanksAdmin() {
  const { data, error, reload } = useAsync(() => Promise.all([listBanks(), bankUsage()]), []);
  const [editing, setEditing] = useState<Partial<Bank> | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const [banks, usage] = data;

  async function save() {
    if (!editing?.name?.trim()) { setProblem("Le nom est obligatoire."); return; }
    try {
      await saveBank(editing.id ?? null, { name: editing.name.trim(), description: editing.description?.trim() || null });
      setEditing(null);
      setProblem(null);
      reload();
    } catch (e) {
      setProblem(/duplicate|unique/i.test((e as Error).message) ? "Une banque porte déjà ce nom." : (e as Error).message);
    }
  }

  async function remove(b: Bank) {
    const n = usage.get(b.id) ?? 0;
    if (!confirm(`Supprimer la banque « ${b.name} » ?${n ? ` Ses ${plural(n, "QCM")} sont conservés, sans banque.` : ""}`)) return;
    await deleteBank(b.id);
    reload();
  }

  return (
    <>
      <section className="card form">
        <div className="toolbar">
          <h2>{editing?.id ? "Modifier la banque" : "Banques de QCM"}</h2>
          {!editing && <button type="button" className="btn primary" onClick={() => setEditing({ name: "" })}>Nouvelle banque</button>}
        </div>
        <p className="muted small">Une banque regroupe des QCM : une annale, une colle, un chapitre…</p>
        {editing && (
          <>
            <label className="field">
              <span>Nom</span>
              <input className="input" value={editing.name ?? ""} autoFocus onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </label>
            <label className="field">
              <span>Description (facultatif)</span>
              <input className="input" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </label>
            {problem && <div className="alert bad">{problem}</div>}
            <div className="actions">
              <button type="button" className="btn" onClick={() => { setEditing(null); setProblem(null); }}>Annuler</button>
              <button type="button" className="btn primary" onClick={save}>Enregistrer</button>
            </div>
          </>
        )}
      </section>

      <section className="card">
        {banks.length === 0 ? <Empty>Aucune banque.</Empty> : (
          <ul className="qlist">
            {banks.map((b) => (
              <li key={b.id}>
                <span className="qlink"><strong>{b.name}</strong>{b.description && <span className="muted small"> · {b.description}</span>}</span>
                <span className="qx">
                  <span className="muted small">{plural(usage.get(b.id) ?? 0, "QCM")}</span>
                  <button type="button" className="link" onClick={() => setEditing(b)}>Modifier</button>
                  <button type="button" className="link danger-link" onClick={() => remove(b)}>Supprimer</button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
