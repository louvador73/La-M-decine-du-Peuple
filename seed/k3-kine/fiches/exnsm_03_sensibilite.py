FILE = "exnsm-03-sensibilite.html"
UE = "Examen NSM"
TITLE = "Évaluation et rééducation de la sensibilité"
SUB = "Récepteurs et fibres, lésions nerveuses périphériques, bilan (QST, esthésiographie, 2 points, SPP, allodynographie) et rééducation selon le stade"
SRC = "CM « Évaluation et rééducation de la sensibilité » (A. Cottrant), d'après la méthode de C. Spicher"
DEF = "La sensibilité regroupe la sensibilité extéroceptive (peau), proprioceptive (statesthésie, kinesthésie) et intéroceptive (viscères). Le bilan sensitif définit le stade du trouble pour proposer une rééducation adaptée, ici dans le cadre des lésions axonales (neurologie périphérique)."
SECTIONS = [
 ("Récepteurs et fibres", [
  ("Mécanorécepteurs", "terminaisons libres (follicules), **Meissner**, **Merkel**, **Ruffini**, **Pacini** ; nocicepteurs polymodaux ; thermorécepteurs"),
  ("Fibres Aβ", "grosses, myélinisées, rapides : tact épicritique, vibration → **voie lemniscale**"),
  ("Fibres Aδ et C", "fines (Aδ peu myélinisées : froid, douleur ; C non myélinisées : douleur, chaud) → **voie extralemniscale**, sensibilité grossière"),
  ("Intégration", "thalamus puis **S1** (aires de Brodmann 1, 2, 3), homoncule ; dermatomes (racines), territoires tronculaires (nerfs) ; stéréognosie (objets), graphesthésie (lettres)")]),
 ("Lésion nerveuse et récupération", [
  ("Causes", "récepteurs (brûlure, greffe, cicatrice), fibres (traumatisme, compression, diabète, herpès, chimiothérapie), central (AVC)"),
  ("Types", "neurapraxie, axonotmésis, neurotmésis"),
  ("Repousse", "du **proximal vers le distal** : **8,5 mm/j au bras**, 2 mm/j au poignet, **0,5 mm/j aux doigts** ; passage d'une suture ≈ **45 jours**"),
  ("Ordre de récupération", "terminaisons libres (chaleur, douleur) → Meissner → Merkel → Pacini ; **sensibilité de protection**, puis **2 points mobiles**, puis **2 points statiques**")]),
 ("Vocabulaire", [
  ("Paresthésie / dysesthésie", "sensation anormale **non désagréable** / **désagréable**"),
  ("Hypoesthésie", "sensibilité émoussée au tact ou à la vibration ; **anesthésie** = perte ; **analgésie** = perte de la nociception"),
  ("Hyperalgésie", "réponse **augmentée** à un stimulus normalement douloureux"),
  ("Allodynie", "**douleur** provoquée par un stimulus **normalement non douloureux** (frottement d'un vêtement)")]),
 ("Bilan (conditions et démarche)", [
  "Environnement calme, **30 minutes maximum**, explications claires, **comparatif**, **sans la vue**.",
  "1) **Débroussaillage** par le **QST** + qualificatifs du patient : perte de fonction (hypo/anesthésie), gain de fonction (hyperesthésie, dysesthésies), erreur d'aiguillage (allodynie).",
  ("Anesthésie (stade 0)", "test de **sensibilité de protection** : pic (aiguille, yeux fermés, retrait **≤ 2 s**), chaud/froid → protection et surveillance cutanée"),
  ("Hypoesthésie", "**esthésiographie** (monofilaments : 0,1 g visage, 0,2 g face palmaire, 0,4 g face dorsale, 0,7 g reste du corps ; 4 points cardinaux), **2 points statiques**, **SPP**, **SPV** (100 Hz), 2 points mobiles"),
  ("Allodynie", "qualificatifs, **DN4** (+ si ≥ 4/10), **allodynographie** au monofilament **15 g** (zone ≥ 3 mm², EVA 3/10, toutes les 4 semaines), **arc-en-ciel des douleurs** = sévérité (~1 mois par couleur)"),
  ("Névrome / régénération", "signe de fourmillement (Tinel) : balayage proximal → distal pour le **névrome** (à désensibiliser), distal → proximal pour le **signe de régénération** (laisser faire)")]),
 ("Discrimination de 2 points statiques", [
  "Compas de Weber, **longitudinal** à la branche lésée, pression sous le blanchiment, **2 s**, série de référence de 105 mm à 2 mm ; en cas d'hésitation, 10 essais (5 × 1 point, 5 × 2 points) : **réussi à 7/10**.",
  "Normes : **2 à 6 mm à la pulpe**, 7 à 10 mm à la face palmaire, 7 à 12 mm à la face dorsale, ~20 mm au poignet, 10-15 mm au pied, 25 mm au genou."]),
 ("Stades de l'hypoesthésie (Spicher)", ("table", ["Stade", "SPP", "2 points statiques"], [
  ["S2 pauvre", "100 g à 3,6 g", "absent"], ["S3 passable", "3,5 g à 1,6 g", "≤ 30 mm"],
  ["S3+ correcte", "1,5 g à 0,2 g", "≤ 15 mm"], ["S4 bonne", "**0,1 g**", "**≤ 6 mm**"]])),
 ("Rééducation", [
  ("Anesthésie", "protection, surveillance cutanée, massage, miroir"),
  ("Hypoesthésie", "rééducation des tracés et des aspérités, « touche-à-tout », vibrations (SPV + 4 %) ; **4 × 5 min par jour** : se concentrer, sentir, comparer"),
  ("Allodynie", "**ne plus toucher** la zone (filtres sensitifs : gant de pression, seconde peau) et **contre-stimulation à distance** confortable : **8 × 1 min par jour**, matière très douce, vibrations ; puis rééducation de l'hypoesthésie sous-jacente"),
  ("Cicatrice sensible", "ressemble à une allodynie mais **sans post-effet** : travail tissulaire, vibrations, tapes")]),
]
TRAPS = [
 "Allodynie : on ne stimule pas la zone, on contre-stimule à distance.",
 "Seul le névrome se désensibilise ; le signe de régénération, on laisse faire.",
 "2 points statiques normal à la pulpe : 2 à 6 mm.",
]
RETENIR = [
 "Récupération : protection → 2 points mobiles → 2 points statiques.",
 "Repousse 8,5 mm/j au bras, 0,5 mm/j aux doigts.",
 "Allodynographie au 15 g ; DN4 positif ≥ 4/10.",
]
