import { useState } from "react";
import { deletePromo, listPromos, savePromo } from "../api/leaderboard";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";

// Liste des promos proposées aux joueurs pour le classement.
export function PromosAdmin() {
  const { data: promos, error, reload } = useAsync(listPromos, []);
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!promos) return <Spinner />;

  async function add() {
    if (!name.trim()) return;
    try {
      await savePromo(name.trim());
      setName("");
      setProblem(null);
      reload();
    } catch (e) {
      setProblem(/duplicate|unique/i.test((e as Error).message) ? "Cette promo existe déjà." : (e as Error).message);
    }
  }

  async function remove(id: string, label: string) {
    if (!confirm(`Supprimer la promo « ${label} » ? Ses membres devront en choisir une autre.`)) return;
    await deletePromo(id);
    reload();
  }

  return (
    <section className="card">
      <h2>Promos</h2>
      <p className="muted small">Chaque joueur choisit sa promo sur la page Classement.</p>
      <div className="toolbar">
        <input className="input" placeholder="D1 2026-2027" value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()} />
        <button type="button" className="btn primary" onClick={add}>Ajouter</button>
      </div>
      {problem && <ErrorBox message={problem} />}
      {promos.length === 0 ? <Empty>Aucune promo.</Empty> : (
        <ul className="qlist">
          {promos.map((p) => (
            <li key={p.id}>
              <span>{p.name}</span>
              <span className="qx"><button type="button" className="link" onClick={() => remove(p.id, p.name)}>Supprimer</button></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
