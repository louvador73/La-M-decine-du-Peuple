import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { invalidate } from "../lib/dataCache";
import { LOGIN_DOMAIN, supabase } from "../lib/supabase";
import type { Profile } from "../types";

interface AuthState {
  loading: boolean;
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  /** Admin ou rédacteur : peut gérer le contenu (QCM, tags, banques, import). */
  canEdit: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Sans mot de passe actuel : premier changement, juste après la connexion. */
  changePassword: (newPassword: string, currentPassword?: string) => Promise<void>;
  /** Une seule fois : change le pseudo, qui est aussi l'identifiant de connexion. */
  changeUsername: (newUsername: string) => Promise<string>;
}

const AuthContext = createContext<AuthState | null>(null);
const AUTH_RESET_KEY = "lmdp-session-reinit";

// L'identifiant peut être tapé seul (« lounis ») ou comme adresse complète.
export function toEmail(username: string): string {
  const u = username.trim().toLowerCase();
  return u.includes("@") ? u : `${u}@${LOGIN_DOMAIN}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Session coincée (13/12 : page blanche après l'écran de chargement, chez un compte qui venait de se déconnecter) :
  // si la session n'est pas chargée au bout de 8 s, on oublie la session gardée dans ce navigateur et on recharge
  // une fois ; si ça bloque encore, on affiche la page de connexion plutôt qu'une page blanche.
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => {
      let retried = false;
      try {
        retried = sessionStorage.getItem(AUTH_RESET_KEY) === "1";
        if (!retried) {
          sessionStorage.setItem(AUTH_RESET_KEY, "1");
          Object.keys(localStorage).filter((k) => k.startsWith("sb-") && k.endsWith("-auth-token")).forEach((k) => localStorage.removeItem(k));
        }
      } catch { /* navigation privée */ }
      if (!retried) location.reload();
      else { setSession(null); setProfile(null); setLoading(false); }
    }, 8000);
    return () => clearTimeout(t);
  }, [loading]);
  useEffect(() => {
    if (!loading) try { sessionStorage.removeItem(AUTH_RESET_KEY); } catch { /* navigation privée */ }
  }, [loading]);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    supabase.from("profiles").select("id, username, display_name, role, must_change_password, username_changed_at").eq("id", userId).single()
      .then(({ data }) => {
        setProfile(data as Profile | null);
        setLoading(false);
      }, () => setLoading(false));
  }, [userId]);

  const value: AuthState = {
    loading,
    session,
    profile,
    isAdmin: profile?.role === "admin",
    canEdit: profile?.role === "admin" || profile?.role === "editor",
    async signIn(username, password) {
      const { error } = await supabase.auth.signInWithPassword({ email: toEmail(username), password });
      if (error) {
        throw new Error(/invalid/i.test(error.message) ? "Identifiant ou mot de passe incorrect" : error.message);
      }
    },
    async signOut() {
      await supabase.auth.signOut();
      invalidate(); // plus aucune donnée du compte en mémoire
    },
    async changePassword(newPassword, currentPassword) {
      if (currentPassword !== undefined) {
        const { error } = await supabase.auth.signInWithPassword({ email: session!.user.email!, password: currentPassword });
        if (error) throw new Error("Mot de passe actuel incorrect");
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        throw new Error(/different|same/i.test(error.message) ? "Le nouveau mot de passe doit être différent de l'ancien" : error.message);
      }
      await supabase.rpc("password_changed");
      setProfile((p) => (p ? { ...p, must_change_password: false } : p));
    },
    async changeUsername(newUsername) {
      const { data, error } = await supabase.rpc("change_username", { p_new: newUsername.trim().toLowerCase() });
      if (error) throw new Error(error.message);
      const username = String(data);
      // L'adresse du compte a changé : on rafraîchit la session (sinon l'ancien identifiant reste en mémoire).
      await supabase.auth.refreshSession().catch(() => undefined);
      setProfile((p) => (p ? { ...p, username, display_name: null, username_changed_at: new Date().toISOString() } : p));
      invalidate();
      return username;
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return ctx;
}
