import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthProvider";

const MIN = 8;

// Formulaire commun : `forced` = première connexion, sans demander l'ancien mot de passe.
function PasswordForm({ forced, onDone }: { forced: boolean; onDone?: () => void }) {
  const { changePassword } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (next.length < MIN) { setError(`Le mot de passe doit faire au moins ${MIN} caractères.`); return; }
    if (next !== confirm) { setError("Les deux mots de passe ne sont pas identiques."); return; }
    setBusy(true);
    setError(null);
    try {
      await changePassword(next, forced ? undefined : current);
      setCurrent(""); setNext(""); setConfirm("");
      onDone?.();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {!forced && (
        <label className="field">
          <span>Mot de passe actuel</span>
          <input className="input" type="password" value={current} onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password" required />
        </label>
      )}
      <label className="field">
        <span>Nouveau mot de passe ({MIN} caractères minimum)</span>
        <input className="input" type="password" value={next} onChange={(e) => setNext(e.target.value)}
          autoComplete="new-password" required />
      </label>
      <label className="field">
        <span>Confirme le nouveau mot de passe</span>
        <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password" required />
      </label>
      {error && <div className="alert bad">{error}</div>}
      <button className="btn primary block" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le mot de passe"}</button>
    </form>
  );
}

// Affiché à la place du site tant qu'un compte n'a pas choisi son mot de passe.
export function FirstPasswordPage() {
  const { profile, signOut } = useAuth();
  return (
    <div className="login">
      <div className="card login-card">
        <div className="brand big-brand"><img className="logo" src="/favicon.svg" alt="" />La Médecine du Peuple</div>
        <h2>Bienvenue {profile?.display_name || profile?.username} !</h2>
        <p className="muted">Pour commencer, choisis ton propre mot de passe. Celui qu'on t'a donné ne fonctionnera plus.</p>
        <PasswordForm forced />
        <p className="muted small center">
          <button type="button" className="link" onClick={() => signOut()}>Déconnexion</button>
        </p>
      </div>
    </div>
  );
}

export function PasswordPage() {
  const { profile } = useAuth();
  const [done, setDone] = useState(false);
  return (
    <>
      <h1 className="page-title">Mon compte</h1>
      <section className="card form">
        <p className="muted small">Identifiant : <strong>{profile?.username}</strong></p>
        <h2>Changer mon mot de passe</h2>
        {done && <div className="alert ok">Mot de passe modifié.</div>}
        <PasswordForm forced={false} onDone={() => setDone(true)} />
      </section>
    </>
  );
}
