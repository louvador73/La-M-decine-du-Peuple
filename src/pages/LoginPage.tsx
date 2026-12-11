import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Brand } from "../lib/filiere";

export function LoginPage() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Lien de défi (/duel/<code>) ouvert sans être connecté.
  const duelCode = window.location.pathname.match(/^\/duel\/([\w-]+)/)?.[1];

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(username, password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <form className="card login-card" onSubmit={submit}>
        <Brand big />
        {duelCode ? (
          <div className="alert ok duel-invite">
            ⚔️ <strong>On te défie en duel de QCM !</strong> Connecte-toi pour relever le défi.<br />
            Pas encore de compte ? <a href={`/rejoindre/inscription?suite=/duel/${duelCode}`}>Inscris-toi gratuitement</a>, le duel t'attendra.
          </div>
        ) : <p className="muted">Connecte-toi avec les identifiants qu'on t'a donnés.</p>}
        <label className="field">
          <span>Identifiant</span>
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)}
            autoComplete="username" autoCapitalize="none" required />
        </label>
        <label className="field">
          <span>Mot de passe</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password" required />
        </label>
        {error && <div className="alert bad">{error}</div>}
        <button className="btn primary block" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
        <p className="center"><Link className="link" to="/mot-de-passe-oublie" data-testid="forgot-link">Mot de passe ou pseudo oublié ?</Link></p>
      </form>
    </div>
  );
}
