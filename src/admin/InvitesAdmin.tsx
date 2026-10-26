import { useState } from "react";
import { listPromos } from "../api/leaderboard";
import { createInvite, inviteUrl, listInvites, setInviteActive } from "../api/invites";
import { Empty, ErrorBox, Spinner } from "../components/ui";
import { plural } from "../lib/format";
import { useAsync } from "../lib/useAsync";

// « Instagram bio » → « instagram-bio »
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

// Liens d'inscription gratuite : chaque personne qui l'ouvre peut se créer un compte.
export function InvitesAdmin() {
  const { data, error, reload } = useAsync(() => Promise.all([listInvites(), listPromos()]), []);
  const [form, setForm] = useState({ label: "", code: "", promo_id: "", max_uses: "", expires_at: "" });
  const [problem, setProblem] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  const [invites, promos] = data;
  const code = form.code || slug(form.label);

  async function add() {
    if (!form.label.trim() || code.length < 3) { setProblem("Donne un nom au lien (3 caractères minimum)."); return; }
    try {
      await createInvite({
        code, label: form.label.trim(), promo_id: form.promo_id || null,
        max_uses: form.max_uses ? Number(form.max_uses) : null,
        expires_at: form.expires_at ? new Date(`${form.expires_at}T23:59:59`).toISOString() : null,
      });
      setForm({ label: "", code: "", promo_id: "", max_uses: "", expires_at: "" });
      setProblem(null);
      reload();
    } catch (e) {
      setProblem(/duplicate|unique/i.test((e as Error).message) ? "Ce code de lien existe déjà." : (e as Error).message);
    }
  }

  function copy(c: string) {
    navigator.clipboard.writeText(inviteUrl(c)).then(() => { setCopied(c); setTimeout(() => setCopied(null), 2000); });
  }

  return (
    <>
      <section className="card form">
        <h2>Nouveau lien d'inscription</h2>
        <p className="muted small">Toute personne qui ouvre le lien peut se créer un compte gratuit en choisissant son pseudo.</p>
        <div className="grid-2">
          <label className="field"><span>Nom du lien</span>
            <input className="input" placeholder="Instagram" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          </label>
          <label className="field"><span>Adresse</span>
            <input className="input mono" value={code} onChange={(e) => setForm({ ...form, code: slug(e.target.value) })} />
            <small className="muted">{inviteUrl(code || "…")}</small>
          </label>
          <label className="field"><span>Promo attribuée</span>
            <select className="input" value={form.promo_id} onChange={(e) => setForm({ ...form, promo_id: e.target.value })}>
              <option value="">Au choix de l'étudiant</option>
              {promos.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Nombre d'inscriptions max</span>
            <input className="input" type="number" min={1} placeholder="Illimité" value={form.max_uses}
              onChange={(e) => setForm({ ...form, max_uses: e.target.value })} />
          </label>
          <label className="field"><span>Valable jusqu'au</span>
            <input className="input" type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
          </label>
        </div>
        {problem && <ErrorBox message={problem} />}
        <div className="actions"><button type="button" className="btn primary" onClick={add}>Créer le lien</button></div>
      </section>

      <section className="card">
        <h2>Liens</h2>
        {invites.length === 0 ? <Empty>Aucun lien pour l'instant.</Empty> : (
          <ul className="qlist">
            {invites.map((i) => {
              const expired = i.expires_at && Date.parse(i.expires_at) < Date.now();
              const full = i.max_uses !== null && i.uses >= i.max_uses;
              return (
                <li key={i.code} className={i.active && !expired && !full ? "" : "muted"}>
                  <span>
                    <strong>{i.label}</strong> <span className="muted small mono">/rejoindre/{i.code}</span><br />
                    <span className="small">
                      {plural(i.uses, "inscription")}{i.max_uses ? ` sur ${i.max_uses}` : ""}
                      {i.expires_at ? ` · jusqu'au ${new Date(i.expires_at).toLocaleDateString("fr-FR")}` : ""}
                      {promos.find((p) => p.id === i.promo_id) ? ` · ${promos.find((p) => p.id === i.promo_id)!.name}` : ""}
                      {!i.active ? " · désactivé" : expired ? " · expiré" : full ? " · complet" : ""}
                    </span>
                  </span>
                  <span className="qx">
                    <button type="button" className="link" onClick={() => copy(i.code)}>{copied === i.code ? "Copié ✓" : "Copier le lien"}</button>
                    <button type="button" className="link" onClick={() => setInviteActive(i.code, !i.active).then(reload)}>
                      {i.active ? "Désactiver" : "Réactiver"}
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
