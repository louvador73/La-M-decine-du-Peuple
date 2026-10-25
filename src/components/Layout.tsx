import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

const LINKS: [string, string][] = [
  ["/", "Accueil"],
  ["/libre", "Mode libre"],
  ["/colle", "Colle"],
  ["/ancrage", "Ancrage"],
  ["/fiches", "Fiches de cours"],
  ["/progression", "Progression"],
  ["/classement", "Classement"],
  ["/boutique", "Boutique"],
];

export function Layout() {
  const { profile, canEdit, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <header className="top">
        <div className="top-in">
          <NavLink to="/" className="brand"><span className="logo" aria-hidden="true" />Ancrage QCM</NavLink>
          <div className="user">
            <NavLink to="/mot-de-passe" className="muted small" title="Changer mon mot de passe">
              {profile?.display_name || profile?.username}
            </NavLink>
            <button type="button" className="link" onClick={() => signOut().then(() => navigate("/"))}>Déconnexion</button>
          </div>
        </div>
        <nav className="nav">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>
          ))}
          {canEdit && <NavLink to="/admin">Admin</NavLink>}
        </nav>
      </header>
      <main className="wrap">
        <Outlet />
      </main>
    </>
  );
}
