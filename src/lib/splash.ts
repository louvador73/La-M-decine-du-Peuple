// Écran de chargement animé de index.html (#splash, 12/12) : effacé en fondu une fois la session chargée,
// au plus tôt 1,6 s après l'ouverture de la page pour laisser l'animation se jouer (aussitôt si mouvement réduit).
// Pas d'attente contre le faux Supabase des tests e2e (des centaines de rechargements).
//
// Écran titre (12/12, demande de Lounis : « on n'a pas le temps de lire le texte ») : à la 1re ouverture de la session
// du navigateur, sur l'accueil, le texte reste affiché et un bouton « Commencer » apparaît (Entrée / Espace) ; il ouvre
// le choix de la quête (QuestPicker, sur l'accueil). Contre le faux Supabase, seulement avec ?intro=1 dans l'adresse.
const FAKE = String(import.meta.env.VITE_SUPABASE_URL ?? "").includes("fake.supabase.test");
const MIN_MS = FAKE ? 0 : 1600;
const INTRO_MS = FAKE ? 0 : 2600; // le temps que tout le texte soit écrit
const INTRO_KEY = "lmdp-intro-vue";
export const INTRO_EVENT = "lmdp-intro";

let done = false;
let introStarted = false;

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
    window.dispatchEvent(new Event(INTRO_EVENT));
    fadeOut();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); start(); }
  };
  setTimeout(() => {
    el.classList.add("ready");
    el.setAttribute("aria-label", "La Médecine du Peuple : appuie sur Commencer");
    btn.tabIndex = 0;
    btn.addEventListener("click", start, { once: true });
    document.addEventListener("keydown", onKey);
    btn.focus({ preventScroll: true });
  }, reduced ? 0 : Math.max(0, INTRO_MS - performance.now()));
}
