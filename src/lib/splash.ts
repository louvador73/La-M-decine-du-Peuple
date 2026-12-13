// Écran de chargement animé de index.html (#splash, 12/12) : effacé en fondu une fois la session chargée,
// au plus tôt 1,6 s après l'ouverture de la page pour laisser l'animation se jouer (aussitôt si mouvement réduit).
// Pas d'attente contre le faux Supabase des tests e2e (des centaines de rechargements).
//
// Écran titre (12/12, demande de Lounis : « on n'a pas le temps de lire le texte ») : à la 1re ouverture de la session
// du navigateur, sur l'accueil, le texte reste affiché et un bouton « Commencer » apparaît (Entrée / Espace) ; il ouvre
// le choix de la quête (QuestPicker, sur l'accueil). Contre le faux Supabase, seulement avec ?intro=1 dans l'adresse.
import { siteName } from "./filiere";

const FAKE = String(import.meta.env.VITE_SUPABASE_URL ?? "").includes("fake.supabase.test");
const MIN_MS = FAKE ? 0 : 1600;
const INTRO_MS = FAKE ? 0 : 2600; // le temps que tout le texte soit écrit
const INTRO_KEY = "lmdp-intro-vue";
const SEEN_KEY = "lmdp-splash-vu"; // lu par index.html : pas d'écran de chargement aux rechargements
export const INTRO_EVENT = "lmdp-intro";

let done = false;
let introStarted = false;
let release: (() => void) | null = null;

/** Appelé par le choix de la quête une fois affiché : l'écran titre s'efface par-dessus (le site n'apparaît jamais entre les deux). */
export function releaseSplash() {
  release?.();
  release = null;
}

function wantsIntro(): boolean {
  try {
    if (location.pathname !== "/") return false;
    if (FAKE) return new URLSearchParams(location.search).has("intro");
    return !sessionStorage.getItem(INTRO_KEY);
  } catch {
    return false;
  }
}

/** Vrai une seule fois, après un clic sur « Commencer » : l'accueil ouvre alors le choix de la quête. */
export function takeIntro(): boolean {
  if (!introStarted) return false;
  introStarted = false;
  return true;
}

export function hideSplash() {
  if (done) return;
  done = true;
  const el = document.getElementById("splash");
  if (!el) return;
  clearTimeout((window as unknown as { __lmdpSplashSafety?: number }).__lmdpSplashSafety);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const fadeOut = () => {
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* navigation privée */ }
    el.classList.add("out");
    setTimeout(() => el.remove(), reduced ? 0 : 600);
  };
  const btn = el.querySelector<HTMLButtonElement>("#sp-start");
  if (!btn || !wantsIntro()) {
    setTimeout(fadeOut, reduced ? 0 : Math.max(0, MIN_MS - performance.now()));
    return;
  }
  el.classList.add("intro");
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    document.removeEventListener("keydown", onKey);
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* navigation privée */ }
    introStarted = true;
    // L'accueil annule l'évènement s'il va ouvrir le choix de la quête : l'écran titre reste alors jusqu'à ce que ce choix
    // soit affiché (releaseSplash), au plus 8 s. Sinon (pas connecté), fondu tout de suite.
    const handled = !window.dispatchEvent(new Event(INTRO_EVENT, { cancelable: true }));
    if (!handled) { fadeOut(); return; }
    el.classList.remove("ready");
    const safety = setTimeout(fadeOut, 8000);
    release = () => { clearTimeout(safety); fadeOut(); };
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); start(); }
  };
  setTimeout(() => {
    el.classList.add("ready");
    el.setAttribute("aria-label", `${siteName()} : appuie sur Commencer`);
    btn.tabIndex = 0;
    btn.addEventListener("click", start, { once: true });
    document.addEventListener("keydown", onKey);
    btn.focus({ preventScroll: true });
  }, reduced ? 0 : Math.max(0, INTRO_MS - performance.now()));
}
