import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { checkInvite, signup } from "../api/invites";
import { useAuth } from "../auth/AuthProvider";
import { Spinner } from "../components/ui";
import { useAsync } from "../lib/useAsync";
import { asFiliere, Brand, FILIERES, setPageFiliere, type FiliereId } from "../lib/filiere";

// Inscription gratuite par lien d'invitation : /rejoindre/<code>.
export function SignupPage() {
  const { code = "" } = useParams();
  const { session, signIn } = useAuth();
  const navigate = useNavigate();
  // ?suite=/duel/<code> : après l'inscription, on revient au défi qui a amené ici.
  const [params] = useSearchParams();
  const next = params.get("suite")?.startsWith("/duel/") ? params.get("suite")! : "/";
  const { data: invite, error: linkError } = useAsync(() => checkInvite(code), [code]);
  const [form, setForm] = useState({
    username: "", first_name: "", last_name: "", email: "", password: "", confirm: "", promo_id: "", consent: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<typeof form>) => setForm((f) => ({ ...f, ...p }));
  // Année choisie ; à défaut, celle du lien (présélectionnée), si elle est ouverte.
  const promoId = form.promo_id || (invite?.promos.some((p) => p.id === invite.promo_id) ? invite.promo_id ?? "" : "");
  // Filière (09/12) : choisie d'abord quand les promos ouvertes en couvrent plusieurs (Médecine, Kiné, Pharma) ;
  // le site prend aussitôt ses couleurs, son logo et son nom.
  const [chosenFiliere, setChosenFiliere] = useState<FiliereId | null>(null);
  const filieres = [...new Set((invite?.promos ?? []).map((p) => asFiliere(p.filiere)))];
  const selected = invite?.promos.find((p) => p.id === promoId);
  const filiere: FiliereId | null = chosenFiliere ?? (selected ? asFiliere(selected.filiere) : invite?.filiere ? asFiliere(invite.filiere) : null);
  const years = (invite?.promos ?? []).filter((p) => filieres.length < 2 || asFiliere(p.filiere) === filiere);
  useEffect(() => { setPageFiliere(filiere); }, [filiere]);
  useEffect(() => () => setPageFiliere(null), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirm) { setError("Les deux mots de passe ne sont pas identiques."); return; }
    if (filieres.length > 1 && !filiere) { setError("Choisis ta filière."); return; }
    if (invite?.promos.length && !years.some((p) => p.id === promoId)) { setError("Choisis ton année d'études."); return; }
    if (!form.consent) { setError("Merci d'accepter l'utilisation de tes données pour créer ton compte."); return; }
    setBusy(true);
    try {
      const { username } = await signup({
        code, username: form.username, first_name: form.first_name, last_name: form.last_name, email: form.email,
        password: form.password, promo_id: promoId || null, consent: form.consent,
      });
      await signIn(username, form.password);
      navigate(next, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const brand = <Brand big />;

  if (session) {
    return (
      <div className="login">
        <div className="card login-card">
          {brand}
          <p>Tu es déjà connecté.</p>
          <Link className="btn primary block" to="/">Aller à l'accueil</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="login">
      <form className="card login-card signup-card" onSubmit={submit}>
        {brand}
        {linkError ? (
          <>
            <div className="alert bad">{linkError}</div>
            <Link className="link" to="/">J'ai déjà un compte : me connecter</Link>
          </>
        ) : !invite ? <Spinner /> : (
          <>
            <p className="muted">
              Crée ton compte gratuitement : QCM, ancrage de tes erreurs, fiches de cours, classement de ta promo et
              un Collège à gagner chaque mois.
            </p>
            {filieres.length > 1 && (
              <div className="field">
                <span>Ta filière</span>
                <div className="choice-grid year-choice" role="radiogroup" aria-label="Ta filière">
                  {filieres.map((id) => (
                    <button type="button" key={id} role="radio" aria-checked={filiere === id} data-filiere-choice={id}
                      className={"choice" + (filiere === id ? " on" : "")}
                      onClick={() => { setChosenFiliere(id); if (selected && asFiliere(selected.filiere) !== id) set({ promo_id: "" }); }}>
                      <img className="filiere-choice-logo" src={FILIERES[id].logo} alt="" />
                      <span className="choice-name">{FILIERES[id].label}</span>
                      <span className="muted small">{FILIERES[id].brand}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <label className="field">
              <span>Pseudo</span>
              <input className="input" value={form.username} required minLength={3} maxLength={32}
                pattern="[A-Za-z0-9._\-]{3,32}" title="3 à 32 caractères : lettres sans accent, chiffres, . _ -"
                onChange={(e) => set({ username: e.target.value.toLowerCase().replace(/\s/g, "") })}
                autoComplete="username" autoCapitalize="none" />
              <small className="muted">C'est ton identifiant de connexion et le nom affiché dans le classement.</small>
            </label>
            <div className="grid-2">
              <label className="field">
                <span>Prénom</span>
                <input className="input" value={form.first_name} required maxLength={60} autoComplete="given-name"
                  onChange={(e) => set({ first_name: e.target.value })} />
              </label>
              <label className="field">
                <span>Nom</span>
                <input className="input" value={form.last_name} required maxLength={60} autoComplete="family-name"
                  onChange={(e) => set({ last_name: e.target.value })} />
              </label>
            </div>
            <small className="muted">
              Ton prénom et ton nom servent à vérifier que tu fais bien partie de la promo, et à te contacter si tu
              gagnes un lot. Ils ne sont pas affichés dans le classement, seul ton pseudo l'est.
            </small>
            <label className="field">
              <span>Adresse e-mail</span>
              <input className="input" type="email" value={form.email} required maxLength={200} autoComplete="email"
                onChange={(e) => set({ email: e.target.value })} />
            </label>
            {years.length > 0 && (filieres.length < 2 || filiere) && (
              <div className="field">
                <span>Ton année</span>
                <div className="choice-grid year-choice" role="radiogroup" aria-label="Ton année">
                  {years.map((p) => (
                    <button type="button" key={p.id} role="radio" aria-checked={promoId === p.id}
                      className={"choice" + (promoId === p.id ? " on" : "")} onClick={() => set({ promo_id: p.id })}>
                      <span className="choice-name">{p.level ?? p.name}</span>
                      <span className="muted small">{p.name}</span>
                    </button>
                  ))}
                </div>
                <small className="muted">Tu verras les QCM, annales et fiches de ton année. <strong>Attention : ce choix est définitif</strong>, vérifie bien ton année.</small>
              </div>
            )}
            <div className="grid-2">
              <label className="field">
                <span>Mot de passe</span>
                <input className="input" type="password" value={form.password} required minLength={8} autoComplete="new-password"
                  onChange={(e) => set({ password: e.target.value })} />
              </label>
              <label className="field">
                <span>Confirmation</span>
                <input className="input" type="password" value={form.confirm} required minLength={8} autoComplete="new-password"
                  onChange={(e) => set({ confirm: e.target.value })} />
              </label>
            </div>
            <label className="check consent">
              <input type="checkbox" checked={form.consent} onChange={(e) => set({ consent: e.target.checked })} />
              <span>
                J'accepte que mon prénom, mon nom et mon e-mail soient conservés pour gérer mon compte, vérifier que je
                fais partie de la promo et me contacter (par exemple si je gagne un lot). Ils ne sont visibles que par l'administrateur, jamais partagés, et je
                peux demander leur suppression à tout moment.
              </span>
            </label>
            {error && <div className="alert bad">{error}</div>}
            <button className="btn primary block" disabled={busy}>{busy ? "Création du compte…" : "Créer mon compte"}</button>
            <Link className="link small center" to="/">J'ai déjà un compte : me connecter</Link>
          </>
        )}
      </form>
    </div>
  );
}
