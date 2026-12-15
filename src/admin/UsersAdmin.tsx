import { useState } from "react";
import { listPromos } from "../api/leaderboard";
import { memberList, setMember, setSupporter, supporterIds } from "../api/support";
import { createUser, deleteUser, listUsers, updateUser } from "../api/users";
import { useAuth } from "../auth/AuthProvider";
import { Chips, ErrorBox, Spinner } from "../components/ui";
import { invalidate, LIBRARY } from "../lib/dataCache";
import { useAsync } from "../lib/useAsync";
import type { ManagedUser, Role } from "../types";

// Mot de passe lisible, facile à transmettre (sans caractères ambigus).
function randomPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

const ROLES: [Role, string][] = [["user", "Étudiant"], ["editor", "Rédacteur"], ["admin", "Admin"]];

interface NewUser { username: string; display_name: string; password: string; role: Role }

export function UsersAdmin() {
  const { profile } = useAuth();
  const { data: users, error, reload } = useAsync(listUsers, []);
  const { data: supporters, reload: reloadSupporters } = useAsync(supporterIds, []);
  const { data: members, reload: reloadMembers } = useAsync(memberList, []);
  const { data: promos } = useAsync(listPromos, []);
  const [form, setForm] = useState<NewUser | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [created, setCreated] = useState<{ username: string; password: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetDone, setResetDone] = useState<{ id: string; username: string; password: string } | null>(null);
  const [search, setSearch] = useState("");

  if (error) {
    return <ErrorBox message={`Impossible de charger les comptes (${error}). Vérifie que la fonction « admin-users » est déployée sur Supabase.`} />;
  }
  if (!users) return <Spinner />;

  async function submit() {
    if (!form) return;
    setBusy(true);
    setProblem(null);
    try {
      await createUser({ ...form, username: form.username.trim().toLowerCase() });
      setCreated({ username: form.username.trim().toLowerCase(), password: form.password });
      setForm(null);
      reload();
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function act(fn: () => Promise<unknown>) {
    try {
      await fn();
      reload();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function resetPassword(u: ManagedUser) {
    const pwd = randomPassword();
    if (!confirm(`Réinitialiser le mot de passe de ${u.username} ?`)) return;
    act(async () => {
      await updateUser(u.id, { password: pwd });
      // Affiché juste sous l'étudiant : la liste est longue, un bandeau en haut de page passait inaperçu.
      setResetDone({ id: u.id, username: u.username, password: pwd });
    });
  }

  const admins = users.filter((u) => u.role === "admin").length;
  const q = search.trim().toLowerCase();
  const shown = q ? users.filter((u) => [u.username, u.display_name, u.first_name, u.last_name, u.contact_email]
    .some((v) => v?.toLowerCase().includes(q))) : users;

  return (
    <>
      <section className="card form">
        <div className="toolbar">
          <h2>Comptes</h2>
          {!form && (
            <button type="button" className="btn primary" onClick={() => {
              setCreated(null);
              setForm({ username: "", display_name: "", password: randomPassword(), role: "user" });
            }}>Nouveau compte</button>
          )}
        </div>
        <p className="muted small">
          Pas d'inscription libre : seuls les admins créent les comptes. Les rédacteurs gèrent les QCM, l'import, les tags et les banques. Les admins ont en plus la main sur les comptes.
        </p>

        {created && (
          <div className="alert ok">
            Identifiants à transmettre : <strong>{created.username}</strong> / <code>{created.password}</code>
            <button type="button" className="link" onClick={() =>
              navigator.clipboard.writeText(`Identifiant : ${created.username}\nMot de passe : ${created.password}\nSite : ${location.origin}`)}>
              Copier
            </button>
          </div>
        )}

        {form && (
          <>
            <div className="grid-2">
              <label className="field">
                <span>Identifiant</span>
                <input className="input" value={form.username} autoFocus autoCapitalize="none" placeholder="prenom.nom"
                  onChange={(e) => setForm({ ...form, username: e.target.value })} />
              </label>
              <label className="field">
                <span>Nom affiché</span>
                <input className="input" value={form.display_name} placeholder="Prénom"
                  onChange={(e) => setForm({ ...form, display_name: e.target.value })} />
              </label>
            </div>
            <label className="field">
              <span>Mot de passe (8 caractères minimum)</span>
              <div className="inline-add">
                <input className="input mono" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                <button type="button" className="btn" onClick={() => setForm({ ...form, password: randomPassword() })}>Générer</button>
              </div>
            </label>
            <div className="field">
              <span>Rôle</span>
              <Chips value={form.role} onChange={(role) => setForm({ ...form, role })}
                options={ROLES} />
            </div>
            {problem && <div className="alert bad">{problem}</div>}
            <div className="actions">
              <button type="button" className="btn" onClick={() => { setForm(null); setProblem(null); }}>Annuler</button>
              <button type="button" className="btn primary" disabled={busy} onClick={submit}>{busy ? "Création…" : "Créer le compte"}</button>
            </div>
          </>
        )}
      </section>

      <section className="card">
        <label className="field">
          <span>Rechercher un compte ({users.length})</span>
          <input className="input users-search" type="search" value={search} placeholder="Pseudo, prénom, nom ou e-mail"
            onChange={(e) => setSearch(e.target.value)} />
        </label>
        <ul className="qlist">
          {shown.map((u) => {
            const me = u.id === profile?.id;
            return (
              <li key={u.id}>
                <span className="qlink">
                  <strong>{u.display_name || u.username}</strong> <span className="muted small">@{u.username}</span>
                  {(u.first_name || u.contact_email) && (
                    <span className="muted small user-contact">
                      {[u.first_name, u.last_name].filter(Boolean).join(" ")}{u.contact_email ? ` · ${u.contact_email}` : ""}
                      {u.invite_code ? ` · inscrit via « ${u.invite_code} »` : ""}
                    </span>
                  )}
                  {u.role === "admin" && <span className="tag t-ok">Admin</span>}
                  {u.role === "editor" && <span className="tag">Rédacteur</span>}
                  {me && <span className="tag">Toi</span>}
                  {supporters?.includes(u.id) && <span className="tag t-ok">💚 Soutien</span>}
                  {members?.has(u.id) && <span className="tag t-ok" title={`Accès complet jusqu'au ${new Date(members.get(u.id)!).toLocaleDateString("fr-FR")}`}>✅ Adhérent</span>}
                  <br />
                  <span className="muted small">
                    {u.last_sign_in_at ? `Dernière connexion le ${new Date(u.last_sign_in_at).toLocaleDateString("fr-FR")}` : "Jamais connecté"}
                  </span>
                </span>
                <span className="qx wrap-x">
                  <button type="button" className="link" onClick={() => resetPassword(u)}>Nouveau mot de passe</button>
                  {members && (
                    <button type="button" className="link" data-member={u.username} onClick={() => {
                      const on = !members.has(u.id);
                      if (on || confirm(`Retirer l'adhésion de ${u.username} ? Il repassera en Mode Hess.`)) act(() => setMember(u.id, on).then(reloadMembers));
                    }}>
                      {members.has(u.id) ? "Retirer l'adhésion" : "Adhérent ✅ (jusqu'au 1er mars)"}
                    </button>
                  )}
                  {promos && (
                    <label className="user-promo">
                      <span className="muted small">Promo</span>
                      <select className="input" data-promo-of={u.username} value={u.promo_id ?? ""} onChange={(e) => {
                        const id = e.target.value || null;
                        const name = promos.find((p) => p.id === id)?.name ?? "sans promo";
                        if (!confirm(`Passer ${u.username} en ${name} ?`)) return;
                        act(async () => {
                          await updateUser(u.id, { promo_id: id });
                          if (me) invalidate(LIBRARY);
                        });
                      }}>
                        <option value="">Sans promo</option>
                        {promos.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </label>
                  )}
                  {supporters && (
                    <button type="button" className="link" data-supporter={u.username} onClick={() => {
                      const on = !supporters.includes(u.id);
                      if (on || confirm(`Retirer le cadre « Soutien » de ${u.username} ?`)) act(() => setSupporter(u.id, on).then(reloadSupporters));
                    }}>
                      {supporters.includes(u.id) ? "Retirer le cadre Soutien" : "Offrir le cadre Soutien 💚"}
                    </button>
                  )}
                  {!me && ROLES.filter(([r]) => r !== u.role).map(([r, label]) => (
                    <button key={r} type="button" className="link" onClick={() => act(() => updateUser(u.id, { role: r }))}>
                      Passer {label.toLowerCase()}
                    </button>
                  ))}
                  {!me && !(u.role === "admin" && admins <= 1) && (
                    <button type="button" className="link danger-link" onClick={() =>
                      confirm(`Supprimer le compte ${u.username} et toute sa progression ?`) && act(() => deleteUser(u.id))}>
                      Supprimer
                    </button>
                  )}
                </span>
                {resetDone?.id === u.id && (
                  <div className="alert ok reset-done">
                    Nouveau mot de passe de <strong>{resetDone.username}</strong> : <code>{resetDone.password}</code>
                    <button type="button" className="link" onClick={() =>
                      navigator.clipboard.writeText(`Identifiant : ${resetDone.username}\nMot de passe : ${resetDone.password}\nSite : ${location.origin}\nLe site te demandera de choisir ton propre mot de passe à la connexion.`)}>
                      Copier le message
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
