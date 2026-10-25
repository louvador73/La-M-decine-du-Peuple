import { useState } from "react";
import { deletePromo, listPrizes, listPromos, savePrize, savePromo } from "../api/leaderboard";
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
    <>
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
    <PrizesAdmin />
    </>
  );
}

// Lots des 3 premiers du classement mensuel, affichés sur la page Classement.
function PrizesAdmin() {
  const { data: prizes, error, reload } = useAsync(listPrizes, []);
  const [draft, setDraft] = useState<Record<number, string>>({});
  const [saved, setSaved] = useState(false);

  if (error) return <ErrorBox message={error} />;
  if (!prizes) return <Spinner />;
  const value = (rank: number) => draft[rank] ?? prizes.find((p) => p.rank === rank)?.label ?? "";

  async function save() {
    for (const rank of [1, 2, 3]) {
      if (value(rank).trim()) await savePrize(rank, value(rank).trim());
    }
    setDraft({});
    setSaved(true);
    reload();
  }

  return (
    <section className="card">
      <h2>Lots du classement mensuel</h2>
      <p className="muted small">Pour les 3 premiers de chaque promo. Le classement repart de zéro le 1er de chaque mois.</p>
      {[1, 2, 3].map((rank) => (
        <label key={rank} className="field">
          <span>{rank === 1 ? "1er" : `${rank}e`}</span>
          <input className="input" value={value(rank)} onChange={(e) => { setSaved(false); setDraft({ ...draft, [rank]: e.target.value }); }} />
        </label>
      ))}
      <div className="actions">
        <button type="button" className="btn primary" onClick={save}>Enregistrer les lots</button>
        {saved && <span className="muted small">Lots enregistrés.</span>}
      </div>
    </section>
  );
}
