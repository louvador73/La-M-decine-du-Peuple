import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { checkReset, doReset, requestReset } from "../api/passwordReset";
import { useAuth } from "../auth/AuthProvider";
import { Spinner } from "../components/ui";
import { Brand } from "../lib/filiere";

// Mot de passe ou pseudo oublié (11/12) : /mot-de-passe-oublie. L'étudiant donne son e-mail (celui de l'inscription)
// ou son pseudo ; il reçoit son pseudo et un lien /reinitialiser?jeton=… valable 1 h.
export function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setSent((await requestReset(identifier.trim())).message);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <form className="card login-card forgot-card" onSubmit={submit}>
        <Brand big />
        <h2>Mot de passe ou pseudo oublié</h2>
        {sent ? (
          <>
            <div className="alert ok" data-testid="reset-sent">📩 {sent}</div>
            <p className="muted small">Le lien est valable 1 heure. L'e-mail contient aussi ton pseudo.</p>
          </>
        ) : (
          <>
            <p className="muted">
              Écris l'adresse e-mail donnée à l'inscription (ou ton pseudo si tu t'en souviens) : on t'envoie ton pseudo
              et un lien pour choisir un nouveau mot de passe.
            </p>
            <label className="field">
              <span>E-mail ou pseudo</span>
              <input className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="email" autoCapitalize="none" required minLength={3} />
            </label>
            {error && <div className="alert bad">{error}</div>}
            <button className="btn primary block" disabled={busy}>{busy ? "Envoi…" : "M'envoyer le lien"}</button>
          </>
        )}
        <p className="center"><Link className="link" to="/">← Retour à la connexion</Link></p>
      </form>
    </div>
  );
}

// /reinitialiser?jeton=… : lien reçu par e-mail. Choix du nouveau mot de passe puis connexion directe.
export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("jeton") ?? "";
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [username, setUsername] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    checkReset(token).then((r) => setUsername(r.username)).catch((e: Error) => setLinkError(e.message));
  }, [token]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) { setError("Mot de passe trop court (8 caractères minimum)."); return; }
    if (password !== confirm) { setError("Les deux mots de passe ne sont pas identiques."); return; }
    setBusy(true);
    try {
      const r = await doReset(token, password);
      await signIn(r.username, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <form className="card login-card forgot-card" onSubmit={submit}>
        <Brand big />
        <h2>Nouveau mot de passe</h2>
        {linkError ? (
          <>
            <div className="alert bad">{linkError}</div>
            <Link className="btn block" to="/mot-de-passe-oublie">Refaire une demande</Link>
          </>
        ) : !username ? <Spinner /> : (
          <>
            <p>Ton pseudo : <strong data-testid="reset-username">{username}</strong></p>
            <input type="text" hidden readOnly autoComplete="username" value={username} />
            <label className="field">
              <span>Nouveau mot de passe</span>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password" required minLength={8} />
            </label>
            <label className="field">
              <span>Confirme le mot de passe</span>
              <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password" required minLength={8} />
            </label>
            {error && <div className="alert bad">{error}</div>}
            <button className="btn primary block" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer et me connecter"}</button>
          </>
        )}
        <p className="center"><Link className="link" to="/">← Retour à la connexion</Link></p>
      </form>
    </div>
  );
}
