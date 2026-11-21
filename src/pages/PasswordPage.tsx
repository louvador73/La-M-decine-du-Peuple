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

// Changer son pseudo (= identifiant de connexion), une seule fois.
function UsernameForm() {
  const { profile, changeUsername } = useAuth();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const used = !!profile?.username_changed_at && profile.role !== "admin";

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next = value.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(next)) { setError("Pseudo invalide : 3 à 32 caractères, lettres sans accent, chiffres, . _ -"); return; }
    if (!confirm(`Ton pseudo deviendra « ${next} ». Tu ne pourras plus le changer ensuite, et tu te connecteras avec « ${next} » (même mot de passe). Continuer ?`)) return;
    setBusy(true);
    setError(null);
    try { setDone(await changeUsername(next)); setValue(""); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  return (
    <section className="card form username-form">
      <h2>Mon pseudo</h2>
      <p>Pseudo actuel : <strong>{profile?.username}</strong> <span className="muted small">(c'est aussi ton identifiant de connexion, et le nom affiché au classement et en duel)</span></p>
      {done && <div className="alert ok">C'est fait : ton pseudo est maintenant <strong>{done}</strong>. À ta prochaine connexion, tape <strong>{done}</strong> avec ton mot de passe habituel.</div>}
      {used ? (
        !done && <p className="muted small">Tu as déjà changé ton pseudo une fois. Besoin d'un autre changement ? Écris-nous via le bouton « 💬 Avis ».</p>
      ) : (
        <form onSubmit={submit}>
          <label className="field">
            <span>Nouveau pseudo (un seul changement possible)</span>
            <input className="input" value={value} onChange={(e) => setValue(e.target.value)} maxLength={32} autoCapitalize="none"
              autoComplete="off" placeholder="ex. dr.tachycarde" required />
          </label>
          {error && <div className="alert bad">{error}</div>}
          <button className="btn primary block" disabled={busy || !value.trim()}>{busy ? "Enregistrement…" : "Changer mon pseudo"}</button>
        </form>
      )}
    </section>
  );
}

export function PasswordPage() {
  const { profile } = useAuth();
  const [done, setDone] = useState(false);
  return (
    <>
      <h1 className="page-title">Mon compte</h1>
      <UsernameForm />
      <section className="card form">
        <p className="muted small">Identifiant : <strong>{profile?.username}</strong></p>
        <h2>Changer mon mot de passe</h2>
        {done && <div className="alert ok">Mot de passe modifié.</div>}
        <PasswordForm forced={false} onDone={() => setDone(true)} />
      </section>
    </>
  );
}
