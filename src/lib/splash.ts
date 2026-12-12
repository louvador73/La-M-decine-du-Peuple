// Écran de chargement animé de index.html (#splash, 12/12) : effacé en fondu une fois la session chargée,
// au plus tôt 1,6 s après l'ouverture de la page pour laisser l'animation se jouer (aussitôt si mouvement réduit).
// Pas d'attente contre le faux Supabase des tests e2e (des centaines de rechargements).
const MIN_MS = String(import.meta.env.VITE_SUPABASE_URL ?? "").includes("fake.supabase.test") ? 0 : 1600;
let done = false;

export function hideSplash() {
  if (done) return;
  done = true;
  const el = document.getElementById("splash");
  if (!el) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const wait = reduced ? 0 : Math.max(0, MIN_MS - performance.now());
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), reduced ? 0 : 600);
  }, wait);
}
