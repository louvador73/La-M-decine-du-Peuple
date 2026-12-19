// Filières (09/12, demande de Lounis) : un seul site pour toutes les filières de santé de la ville.
// La filière vient de la promo de l'étudiant (`promos.filiere`) et donne au site ses couleurs
// (attribut data-filiere sur <html>, styles en fin de global.css), son logo et son nom.
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { getMySettings, listPromos } from "../api/leaderboard";
import type { Profile } from "../types";

export type FiliereId = "medecine" | "kine" | "pharma" | "maieutique";

export interface Filiere {
  id: FiliereId;
  /** Nom du site pour cette filière. */
  brand: string;
  /** Nom court (écran d'accueil du téléphone, boutons). */
  short: string;
  /** Manifeste de l'appli installable (icône et nom sur l'écran d'accueil). Par défaut, celui de l'index. */
  manifest?: string;
  /** Icône de l'appli sur iPhone (« Sur l'écran d'accueil »). Par défaut, celle de l'index. */
  appleIcon?: string;
  /** Logo de l'onglet, dessiné pour 16-32 px. Par défaut, le logo de la filière. */
  favicon?: string;
  /** Nom de la filière, pour le choix à l'inscription. */
  label: string;
  logo: string;
  /** Couleur de la barre du navigateur sur téléphone. */
  themeColor: string;
}

export const FILIERES: Record<FiliereId, Filiere> = {
  medecine: { id: "medecine", brand: "La Médecine du Peuple", short: "Méd. du Peuple", label: "Médecine", logo: "/favicon.svg", themeColor: "#0f766e" },
  kine: { id: "kine", brand: "Les Kinés du Peuple", short: "Kinés du Peuple", label: "Kiné", logo: "/logo-kine.svg", themeColor: "#eab308" },
  pharma: { id: "pharma", brand: "La Pharma du Peuple", short: "Pharma du Peuple", label: "Pharma", logo: "/logo-pharma.svg", themeColor: "#15803d", manifest: "/manifest-pharma.webmanifest", appleIcon: "/icons/pharma-apple-touch-icon.png", favicon: "/favicon-pharma.svg" },
  maieutique: { id: "maieutique", brand: "La Maïeu du Peuple", short: "Maïeu du Peuple", label: "Maïeutique", logo: "/logo-maieu.svg", themeColor: "#0ea5e9" },
};

export const DEFAULT_FILIERE: FiliereId = "medecine";

export function asFiliere(v: unknown): FiliereId {
  return v === "kine" || v === "pharma" || v === "maieutique" || v === "medecine" ? v : DEFAULT_FILIERE;
}

// La dernière filière est gardée dans le navigateur : la page de connexion et le premier affichage
// gardent les couleurs de l'étudiant, sans passer par le vert canard le temps du chargement.
const KEY = "lmdp-filiere";
// Aperçu de l'admin (Admin → Promos) : prime sur la filière de la promo, dans ce navigateur seulement.
const PREVIEW_KEY = "lmdp-filiere-apercu";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function subscribe(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

function read(key: string): FiliereId | null {
  try {
    const v = localStorage.getItem(key);
    return v ? asFiliere(v) : null;
  } catch {
    return null;
  }
}

function write(key: string, v: FiliereId | null) {
  try {
    if (v) localStorage.setItem(key, v);
    else localStorage.removeItem(key);
  } catch { /* navigation privée */ }
  emit();
}

// Filière affichée sur une page publique (inscription) avant d'avoir un compte : elle passe devant le reste.
let pageOverride: FiliereId | null = null;

export function currentFiliere(): FiliereId {
  return pageOverride ?? read(PREVIEW_KEY) ?? read(KEY) ?? DEFAULT_FILIERE;
}

export function useFiliere(): Filiere {
  return FILIERES[useSyncExternalStore(subscribe, currentFiliere, () => DEFAULT_FILIERE)];
}

/** Nom du site dans les messages de partage et les signatures (13/12, demande de Rayan) :
 *  « La Pharma du Peuple » pour les pharma ; les autres filières gardent « La Médecine du Peuple ». */
export function siteName(f: FiliereId = currentFiliere()): string {
  return f === "pharma" ? FILIERES.pharma.brand : FILIERES.medecine.brand;
}

export function useSiteName(): string {
  return siteName(useFiliere().id);
}

export function rememberFiliere(f: FiliereId) {
  if (read(KEY) !== f) write(KEY, f);
}

export function filierePreview(): FiliereId | null {
  return read(PREVIEW_KEY);
}

export function setFilierePreview(f: FiliereId | null) {
  write(PREVIEW_KEY, f);
}

/** Page d'inscription : montre la filière de la promo choisie (null = revenir à la filière gardée). */
export function setPageFiliere(f: FiliereId | null) {
  pageOverride = f;
  emit();
}

/** Filière de l'étudiant : celle de sa promo ; sans promo, médecine. */
export async function myFiliere(profile: Profile | null): Promise<FiliereId> {
  if (!profile) return DEFAULT_FILIERE;
  const { promo_id } = await getMySettings(profile.id);
  if (!promo_id) return DEFAULT_FILIERE;
  return asFiliere((await listPromos()).find((p) => p.id === promo_id)?.filiere);
}

/** À appeler une fois (App) : pose data-filiere sur <html>, le logo de l'onglet, la couleur de la barre et le titre. */
export function useApplyFiliere(profile: Profile | null) {
  const filiere = useFiliere();
  // Une fois connecté, la promo fait foi (et la filière est gardée pour la prochaine ouverture).
  useEffect(() => {
    if (!profile) return;
    let live = true;
    myFiliere(profile).then((f) => { if (live) rememberFiliere(f); }).catch(() => { /* garde la dernière connue */ });
    return () => { live = false; };
  }, [profile]);
  useEffect(() => {
    const root = document.documentElement;
    if (filiere.id === DEFAULT_FILIERE) delete root.dataset.filiere;
    else root.dataset.filiere = filiere.id;
    document.title = filiere.brand;
    document.querySelector('link[rel="icon"]')?.setAttribute("href", filiere.favicon ?? filiere.logo);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", filiere.themeColor);
    document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute("content", filiere.short);
    // Appli installée : icône et nom de la filière sur l'écran d'accueil (19/12, demande de Rayan).
    document.querySelector('link[rel="manifest"]')?.setAttribute("href", filiere.manifest ?? "/manifest.webmanifest");
    document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute("href", filiere.appleIcon ?? "/icons/apple-touch-icon.png");
  }, [filiere]);
}

/** Logo + nom du site, aux couleurs de la filière. */
export function Brand({ big, children }: { big?: boolean; children?: ReactNode }) {
  const f = useFiliere();
  return (
    <div className={big ? "brand big-brand" : "brand"}>
      <img className="logo" src={f.logo} alt="" />{children ?? f.brand}
    </div>
  );
}
