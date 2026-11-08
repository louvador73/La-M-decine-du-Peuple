import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { STANDINGS_PATHS } from "./StandingsHeader";
import { TRAINING_PATHS } from "./TrainingHeader";
import { useAuth } from "../auth/AuthProvider";

const LINKS: [string, string][] = [
  ["/", "Accueil"],
  ["/libre", "S'entraîner"],
  ["/fiches", "Fiches de cours"],
  ["/outils", "Outils"],
  ["/classement", "Communauté"],
  ["/boutique", "Boutique"],
];

export function Layout() {
  const { profile, canEdit, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <>
      <header className="top">
        <div className="top-in">
          <NavLink to="/" className="brand"><img className="logo" src="/favicon.svg" alt="" /><span className="brand-name">La Médecine du Peuple</span></NavLink>
          <div className="user">
            <NavLink to="/soutenir" className="support-link" title="Soutenir le site" aria-label="Soutenir le site">💚<span className="support-text"> Soutenir</span></NavLink>
            <NavLink to="/mot-de-passe" className="muted small" title="Changer mon mot de passe">
              {profile?.display_name || profile?.username}
            </NavLink>
            <button type="button" className="link" onClick={() => signOut().then(() => navigate("/"))}>Déconnexion</button>
          </div>
        </div>
        <nav className="nav">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"}
              className={({ isActive }) => (isActive || (to === "/libre" && TRAINING_PATHS.includes(pathname))
                || (to === "/classement" && (STANDINGS_PATHS.includes(pathname) || pathname.startsWith("/duel/")))
                || (to === "/outils" && pathname.startsWith("/outils")) ? "active" : "")}>
              {label}
            </NavLink>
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
