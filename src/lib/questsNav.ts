// Lien entre la colonne de droite et la section « Quêtes du jour » de l'accueil.
export const QUESTS_ANCHOR = "quetes-du-jour";
export const QUESTS_CHANGED = "lmdp-quetes-changees";

// Fait défiler jusqu'aux quêtes du jour et met en évidence la première récompense à réclamer.
// Renvoie false si la section n'est pas (encore) affichée.
export function scrollToQuests(): boolean {
  const section = document.getElementById(QUESTS_ANCHOR);
  if (!section) return false;
  const target = section.querySelector<HTMLElement>(".daily-claim") ?? section;
  section.scrollIntoView({ behavior: "smooth", block: "start" });
  target.classList.remove("flash");
  void target.offsetWidth; // relance l'animation si on clique deux fois
  target.classList.add("flash");
  window.setTimeout(() => target.classList.remove("flash"), 1600);
  return true;
}
