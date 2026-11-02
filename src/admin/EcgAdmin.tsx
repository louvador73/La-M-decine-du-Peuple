import { useState } from "react";
import { deleteEcgCard, listEcgCards, saveEcgCard } from "../api/ecg";
import { uploadImage } from "../api/content";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { ECG_FAMILIES, type EcgCard } from "../lib/ecgAtlas";
import { useAsync } from "../lib/useAsync";

interface Draft { id?: string; family: string; title: string; signs: string; tip: string; image_url: string; credit: string; position: number }

const EMPTY: Draft = { family: ECG_FAMILIES[1], title: "", signs: "", tip: "", image_url: "", credit: "", position: 0 };

const toDraft = (c: EcgCard & { position?: number }): Draft => ({
  id: c.id, family: c.family, title: c.title, signs: c.signs.join("\n"), tip: c.tip ?? "",
  image_url: c.image_url ?? "", credit: c.credit ?? "", position: c.position ?? 0,
});

// Atlas ECG : ajout de tracés en image (cours, internet), avec leur source.
export function EcgAdmin() {
  const { data: cards, error, reload } = useAsync(listEcgCards, []);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!cards) return <Spinner />;

  const set = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));

  async function pickImage(file?: File) {
    if (!file) return;
    setBusy("Envoi de l'image…");
    try {
      set({ image_url: await uploadImage(file) });
      setProblem(null);
    } catch (e) {
      setProblem((e as Error).message);
    }
    setBusy(null);
  }

  async function save() {
    if (!draft.title.trim()) { setProblem("Indique le nom de l'anomalie."); return; }
    if (!draft.image_url) { setProblem("Ajoute l'image du tracé."); return; }
    if (!draft.credit.trim()) { setProblem("Indique la source de l'image (cours, site, licence)."); return; }
    setBusy("Enregistrement…");
    try {
      await saveEcgCard({
        family: draft.family, title: draft.title.trim(), tip: draft.tip.trim() || null,
        signs: draft.signs.split("\n").map((s) => s.trim()).filter(Boolean),
        image_url: draft.image_url, credit: draft.credit.trim(), position: draft.position,
      }, draft.id);
      setDraft(EMPTY);
      setProblem(null);
      reload();
    } catch (e) {
      setProblem((e as Error).message);
    }
    setBusy(null);
  }

  async function remove(c: EcgCard) {
    if (!confirm(`Supprimer « ${c.title} » de l'atlas ?`)) return;
    await deleteEcgCard(c.id);
    reload();
  }

  return (
    <>
      <section className="card form">
        <h2>{draft.id ? "Modifier un ECG" : "Ajouter un ECG à l'atlas"}</h2>
        <p className="muted small">
          Les tracés dessinés par le site sont déjà dans l'atlas. Ajoute ici les vrais ECG (cours, annales, internet).
          La source est obligatoire : pour une image d'internet, choisis-la sous licence libre (par exemple Wikimedia Commons) et cite l'auteur.
        </p>
        <div className="grid-2">
          <label className="field">
            <span>Famille</span>
            <select className="input" value={draft.family} onChange={(e) => set({ family: e.target.value })}>
              {ECG_FAMILIES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Nom de l'anomalie</span>
            <input className="input" value={draft.title} placeholder="Bloc de branche droit" onChange={(e) => set({ title: e.target.value })} />
          </label>
        </div>
        <label className="field">
          <span>Signes clés (un par ligne)</span>
          <textarea className="input" rows={4} value={draft.signs} placeholder={"QRS ≥ 120 ms\nAspect rSR' en V1"}
            onChange={(e) => set({ signs: e.target.value })} />
        </label>
        <label className="field">
          <span>À retenir (facultatif)</span>
          <input className="input" value={draft.tip} onChange={(e) => set({ tip: e.target.value })} />
        </label>
        <div className="grid-2">
          <label className="field">
            <span>Image du tracé</span>
            <input className="input" type="file" accept="image/*" onChange={(e) => pickImage(e.target.files?.[0])} />
          </label>
          <label className="field">
            <span>Source de l'image</span>
            <input className="input" value={draft.credit} placeholder="Cours de cardio D1, SEPI 5 · ou Wikimedia Commons, auteur, CC BY-SA"
              onChange={(e) => set({ credit: e.target.value })} />
          </label>
        </div>
        {draft.image_url && <img className="ecg-admin-preview" src={draft.image_url} alt="" />}
        {problem && <div className="alert bad">{problem}</div>}
        {busy && <div className="alert ok">{busy}</div>}
        <div className="actions">
          {draft.id && <button type="button" className="btn" onClick={() => setDraft(EMPTY)}>Annuler</button>}
          <button type="button" className="btn primary" disabled={!!busy} onClick={save}>{draft.id ? "Enregistrer" : "Ajouter à l'atlas"}</button>
        </div>
      </section>

      <section className="card">
        <h2>ECG en image</h2>
        {cards.length === 0 ? <Empty>Aucun ECG en image pour l'instant.</Empty> : (
          <ul className="qlist">
            {cards.map((c) => (
              <li key={c.id}>
                <span className="qlink">{c.title} <span className="muted small">· {c.family}</span></span>
                <span className="qx">
                  <button type="button" className="link" onClick={() => setDraft(toDraft(c))}>Modifier</button>
                  <button type="button" className="link danger-link" onClick={() => remove(c)}>Supprimer</button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
