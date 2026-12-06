FILE = "nsm-02-douleur-somesthesie.html"
UE = "Anatomie NSM"
TITLE = "Douleur et somesthésie"
SUB = "Séquence 3 · nociception et douleur, récepteurs et fibres, voies lemniscale et spinothalamique, sensibilisation, neuromatrice, modulation"
SRC = "CM et TD « Douleur et somesthésie » (J. Antunes)"
DEF = "La nociception est un mécanisme physiologique (une entrée, un INPUT) ; la douleur est une perception produite par le cerveau (une sortie, un OUTPUT). La nociception n'est ni nécessaire ni suffisante pour avoir mal : la prise en charge est bio-psycho-sociale."
SECTIONS = [
 ("Définitions", [
  ("Somesthésie", "sensibilité **consciente** du corps ; toutes les informations sensitives ne deviennent pas des perceptions conscientes"),
  ("Nociception", "encodage neural des stimuli nociceptifs (mécaniques, thermiques, chimiques) en flux électrique dans le neurone afférent primaire"),
  ("Douleur (IASP 2020)", "« expérience sensorielle et émotionnelle désagréable associée à, ou ressemblant à celle associée à, une lésion tissulaire réelle ou potentielle »"),
  ("Dimensions", "**sensori-discriminative** (lieu, modalité, intensité) et **émotionnelle** (désagrément)"),
  ("Processus", "transduction → conduction → transmission → perception, avec modulation")]),
 ("Classer les sensibilités", [
  ("Selon la provenance", "**extéroceptive** (superficielle), **proprioceptive** (position et mouvement), **intéroceptive** (viscérale)"),
  ("Selon la qualité", "tactile, thermique, « douloureuse », kinesthésique"),
  ("Sous-modalités", "**protopathique** = tact grossier ; **épicritique** = tact fin ; proprioception statique et dynamique"),
  "Organisation commune : chaîne de **3 neurones** ; corps cellulaire du protoneurone (neurone en T) dans le **ganglion spinal** (jusqu'à 70 000 corps cellulaires)."]),
 ("Fibres afférentes primaires", ("table", ["Fibre", "Seuil", "Myéline", "Diamètre (µm)", "Vitesse (m/s)"], [
  ["Aα", "Bas", "Oui", "13-20", "80-120"], ["Aβ", "Bas", "Oui", "6-12", "30-90"],
  ["Aδ", "Haut", "Oui (peu)", "1-5", "5-30"], ["C", "Haut", "Non", "< 1", "< 2"]])),
 ("Récepteurs", [
  "Le récepteur assure la **transduction** (énergie → potentiels d'action) ; chacun a son stimulus adéquat.",
  ("Peau", "mécanorécepteurs encapsulés (Pacini, Meissner, Merkel, Ruffini) reliés aux fibres **Aβ**"),
  ("Thermorécepteurs", "terminaisons libres ; froid → **Aδ**, chaud → **C** (chaud 30 à 50 °C, froid 40 à 10 °C)"),
  ("Nocicepteurs", "terminaisons libres des fibres **Aδ et C** ; les **polymodaux** (fibres C ++) répondent à tous les stimuli"),
  ("Muscles, tendons", "fuseaux neuromusculaires et organes tendineux de Golgi (fibres Aα)"),
  ("Peau velue", "fibres C des follicules = « toucher émotionnel », récepteurs de la caresse"),
  ("Viscères", "fibres C presque exclusivement ; peu sensibles en l'absence d'inflammation"),
  "Les fibres C représentent **60 à 80 %** des fibres afférentes ; ≥ 600 terminaisons libres/cm² de peau.",
  "Terminaisons libres : détection large mais **faible précision spatiale** (douleurs référées, avec la convergence dans la corne dorsale)."]),
 ("Voies ascendantes", ("table", ["", "Nociception, thermique, tact grossier", "Proprioception, tact fin (épicritique)"], [
  ["Fibres", "Aδ et C", "Aα, Aβ"],
  ["1er relais", "Corne dorsale de la moelle **homolatérale**", "Noyaux **gracile et cunéiforme** (bulbe)"],
  ["Voie", "**Spinothalamique** (cordon antéro-latéral)", "**Lemniscale** (cordons postérieurs puis lemnisque médial)"],
  ["Décussation", "Dans la moelle, **au même étage**", "Au niveau du **bulbe**"],
  ["2e relais", "Thalamus", "Thalamus"]])),
 ("Somatotopie et cortex", [
  "Somatotopie à tous les étages ; membre inférieur → **noyau gracile**, parties supérieures → **noyau cunéiforme**.",
  "Projection sur **S1**, cortex pariétal en arrière du sillon central (Rolando) ; S1 reçoit l'hémicorps **controlatéral**.",
  "Homonculus : face en bas, membre inférieur en haut ; taille proportionnelle à la **densité d'innervation** (mains, lèvres, langue ++)."]),
 ("Sensibilisation", [
  ("Périphérique", "l'inflammation abaisse le seuil des nocicepteurs, élargit le champ récepteur (inflammation neurogénique) ; un mécanonocicepteur peut devenir sensible au chaud"),
  ("Hyperalgésie", "réponse douloureuse **augmentée** à un stimulus normalement nociceptif"),
  ("Allodynie", "douleur déclenchée par un stimulus **non nociceptif** (ex. coup de soleil)"),
  ("Centrale", "réactivité accrue des neurones nociceptifs du SNC ; plasticité synaptique proche de l'apprentissage et de la mémoire (Woolf)")]),
 ("Neuromatrice et modulation", [
  ("Neuromatrice (Melzack, 1989)", "réseaux cérébraux qui intègrent entrées sensorielles, cognitives (croyances, attention, mémoire) et émotionnelles ; sortie = **neurotag**"),
  "Pas de « récepteurs », « voies » ni « centres » de la douleur ; douleur sans lésion possible (membre fantôme).",
  ("Gate control (Melzack et Wall, 1965)", "les fibres **Aβ** (tact, proprioception) inhibent le neurone nociceptif via un **interneurone** de la corne dorsale"),
  ("Autres", "modulation conditionnée de la douleur, analgésie induite par l'**exercice** (endorphines), par le **stress** (endocannabinoïdes, endorphines)"),
  "Première synapse : neurones descendants, interneurones (90 % des neurones de la moelle), cellules gliales (synapse tripartite)."]),
]
TRAPS = [
 "Nociception ≠ douleur : on peut avoir mal sans nociception et une nociception sans douleur.",
 "Voie spinothalamique : décussation dans la moelle au même étage. Voie lemniscale : décussation dans le bulbe.",
]
RETENIR = [
 "Aβ = tact fin/proprioception ; Aδ = froid et nociception rapide ; C = chaud, nociception, polymodaux, amyéliniques.",
 "Hyperalgésie = plus mal à un stimulus douloureux ; allodynie = mal à un stimulus non douloureux.",
 "Gate control : frotter (Aβ) ferme la porte via un interneurone inhibiteur.",
]
