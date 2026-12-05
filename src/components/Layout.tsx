import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { STANDINGS_PATHS } from "./StandingsHeader";
import { TRAINING_MENU, TRAINING_PATHS } from "./TrainingHeader";
import { SideRail } from "./SideRail";
import { DuelBell } from "./DuelBell";
import { AdhesionNotice, HessPill } from "./Hess";
import { useAccess } from "../lib/access";
import { AvisLink } from "./AvisLink";
import { useAuth } from "../auth/AuthProvider";
import { Spinner } from "./ui";
import { useApplySeasonTheme } from "./SeasonTheme";

// Icônes maison de la navigation (traits épais, arrondis, dans la couleur du lien).
const ICON: Record<string, ReactNode> = {
  "/": <path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h5v-6h3v6h5V9.5" />,
  "/parcours": <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4zM14 6v12" />,
  "/libre": <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" /></>,
  "/fiches": <path d="M4 5.5C6.5 4.3 9.5 4.3 12 6c2.5-1.7 5.5-1.7 8-.5V19c-2.5-1.2-5.5-1.2-8 .5-2.5-1.7-5.5-1.7-8-.5zM12 6v13.5" />,
  "/outils": <path d="M14.5 4.5a4.5 4.5 0 0 0-4.3 5.8L4 16.5 7.5 20l6.2-6.2a4.5 4.5 0 0 0 5.8-4.3l-2.7 2.7-3-3z" />,
  "/classement": <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />,
  "/boutique": <path d="M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8" />,
  "/admin": <><circle cx="12" cy="12" r="3" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
};

const LINKS: [string, string][] = [
  ["/", "Accueil"],
  ["/parcours", "Pass"],
  ["/libre", "S'entraîner"],
  ["/fiches", "Fiches de cours"],
  ["/outils", "Outils"],
  ["/classement", "Communauté"],
  ["/boutique", "Boutique"],
];

const WIDE = "(min-width: 1200px)";

function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => typeof window !== "undefined" && window.matchMedia?.(query).matches === true);
  useEffect(() => {
    const m = window.matchMedia?.(query);
    if (!m) return;
    const change = () => setOn(m.matches);
    change();
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, [query]);
  return on;
}

// Colonne de droite (série, pièces, classement, quêtes) : seulement sur grand écran et sur l'accueil, pour ne rien charger sur téléphone.
const useWide = () => useMedia(WIDE);

function NavIcon({ to }: { to: string }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICON[to]}</svg>
  );
}

// Mise en page façon jeu : barre latérale d'icônes sur ordinateur, barre d'onglets en bas sur téléphone,
// et colonne de droite avec la série, les pièces, le classement et les quêtes du jour sur grand écran.
export function Layout() {
  const { profile, canEdit, signOut } = useAuth();
  const { hess, notMember, info: access } = useAccess();
  // P2 : pas de pass de combat cette saison (01/12), l'onglet garde son ancien nom « Parcours ».
  const navLabel = (to: string, label: string) => (to === "/parcours" && access?.exempt === "p2" ? "Parcours" : label);
  useApplySeasonTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Colonne de droite seulement sur l'accueil (demande de Lounis, 10/11).
  const wide = useWide() && pathname === "/";
  const [trainOpen, setTrainOpen] = useState(false);
  const trainRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  // Sur téléphone, le sous-menu est rendu hors de la barre d'onglets (qui défile) : Safari sur iPhone
  // rogne ou ignore un panneau fixe placé dans un conteneur qui défile.
  const phone = useMedia("(max-width: 999px)");
  // Le sous-menu se ferme quand on change de page ou qu'on clique ailleurs.
  useEffect(() => setTrainOpen(false), [pathname]);
  useEffect(() => {
    if (!trainOpen) return;
    const close = (e: Event) => {
      const t = e.target as Node;
      if (!trainRef.current?.contains(t) && !subRef.current?.contains(t)) setTrainOpen(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setTrainOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [trainOpen]);
  const active = (to: string, isActive: boolean) => isActive || (to === "/libre" && TRAINING_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/")))
    || (to === "/classement" && (STANDINGS_PATHS.includes(pathname) || pathname.startsWith("/duel/")))
    || (to === "/outils" && pathname.startsWith("/outils"));
  return (
    <>
      <header className={notMember ? "top with-hess" : "top"}>
        <div className="top-in">
          <NavLink to="/" className="brand"><img className="logo" src="/favicon.svg" alt="" /><span className="brand-name">La Médecine du Peuple</span></NavLink>
          <div className="user">
            <AvisLink />
            {/* Sans adhésion, la pastille « Mode Hess » remplace le lien « Soutenir » (même page). */}
            {notMember ? <HessPill inline /> : (
              // P2 (accès gratuit) : « 💚 Don » écrit en toutes lettres, même sur téléphone (05/12 : des P2 ne trouvaient pas le don).
              access?.exempt === "p2"
                ? <NavLink to="/soutenir" className="support-link" title="Faire un don" aria-label="Faire un don" data-p2-don-link>💚 Don</NavLink>
                : <NavLink to="/soutenir" className="support-link" title="Soutenir le site" aria-label="Soutenir le site">💚<span className="support-text"> Soutenir</span></NavLink>
            )}
            <NavLink to="/mot-de-passe" className="muted small" title="Changer mon mot de passe">
              {profile?.display_name || profile?.username}
            </NavLink>
            <button type="button" className="link" onClick={() => signOut().then(() => navigate("/"))}>Déconnexion</button>
          </div>
        </div>
        <nav className="nav" aria-label="Navigation principale">
          {LINKS.map(([to, label]) => to === "/libre" ? (
            // « S'entraîner » ouvre un sous-menu : QCM, Ancrage ou Duels.
            <div key={to} className={"nav-group" + (trainOpen ? " open" : "")} ref={trainRef}>
              <button type="button" className={active(to, false) ? "nav-btn active" : "nav-btn"} aria-expanded={trainOpen} aria-haspopup="menu"
                onClick={() => setTrainOpen((o) => !o)}>
                <NavIcon to={to} /><span className="nav-label">{label}</span>
              </button>
              {trainOpen && (() => {
                const menu = (
                  <div className="nav-sub" role="menu" ref={subRef}>
                    {TRAINING_MENU.map(([sub, name, hint]) => (
                      <NavLink key={sub} to={sub} role="menuitem" onClick={() => setTrainOpen(false)}>
                        <span className="nav-sub-name">{name}</span><span className="nav-sub-hint">{hint}</span>
                      </NavLink>
                    ))}
                  </div>
                );
                return phone ? createPortal(menu, document.body) : menu;
              })()}
            </div>
          ) : (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (active(to, isActive) ? "active" : "")}>
              <NavIcon to={to} /><span className="nav-label">{navLabel(to, label)}</span>
            </NavLink>
          ))}
          {canEdit && <NavLink to="/admin"><NavIcon to="/admin" /><span className="nav-label">Admin</span></NavLink>}
        </nav>
      </header>
      {hess ? <HessPill /> : <><HessPill beside /><DuelBell /></>}
      <AdhesionNotice />
      <div className={wide ? "shell with-rail" : "shell"}>
        <main className="wrap">
          {/* Pages chargées à la demande (voir App.tsx) : la navigation reste affichée pendant le chargement. */}
          <Suspense fallback={<Spinner />}><Outlet /></Suspense>
        </main>
        {wide && <SideRail />}
      </div>
    </>
  );
}
