FILE = "exnsm-01-rot.html"
UE = "Examen NSM"
TITLE = "Réflexes ostéo-tendineux"
SUB = "Réflexe myotatique, autres réflexes, exploration des ROT et interprétation selon le syndrome"
SRC = "CM « Réflexes ostéo-tendineux » (Y. Devigon, C. Pfeiffer), UE NSM Examen clinique"
DEF = "Le réflexe myotatique est la « contraction réflexe qui s'oppose à l'étirement d'un muscle » : il régule la longueur du muscle face aux perturbations (tonus postural). Le ROT est son exploration clinique au marteau."
SECTIONS = [
 ("L'arc réflexe myotatique (5 composantes)", [
  ("Récepteur", "**fuseau neuromusculaire** (fibre intrafusale) : le centre équatorial est sensible aux variations de **longueur** ; la fibre Ia s'enroule en hélice autour"),
  ("Afférence", "**fibre Ia** (primaire), gros diamètre, myélinisée : décharge ↑ à l'étirement, s'arrête pendant la contraction"),
  ("Centre", "**une seule synapse** Ia → motoneurone α dans la moelle : réflexe **monosynaptique**"),
  ("Efférence", "**motoneurone α** (gros diamètre) → fibres extrafusales"),
  ("Effecteur", "muscle strié")]),
 ("Autres réflexes et rôle du SNC", [
  ("Co-activation α-γ", "le **motoneurone γ** innerve la partie contractile du fuseau : règle sa tension indépendamment de la longueur du muscle → précision proprioceptive, réflexe préservé pendant la contraction"),
  ("Myotatique inverse", "**organes tendineux de Golgi**, fibre **Ib**, sensibles à la **tension** : inhibe le réflexe myotatique, facilite les antagonistes, régule la tension pendant la contraction volontaire"),
  ("Innervation réciproque", "excitation des agonistes et **inhibition des antagonistes**"),
  ("Flexion / extension", "réflexes **polysynaptiques** de protection à la douleur : flexion homolatérale, extension controlatérale")]),
 ("Racines et nerfs explorés", ("table", ["Réflexe", "Racine", "Nerf"], [
  ["Bicipital", "**C5**", "Musculo-cutané"], ["Stylo-radial", "**C6**", "Radial"], ["Tricipital", "**C7**", "Radial"],
  ["Cubito-pronateur", "**C8**", "Ulnaire"], ["Rotulien", "**L4**", "Fémoral"], ["Achilléen", "**S1**", "Tibial"]])),
 ("Interprétation selon le syndrome", ("table", ["Syndrome", "Atteinte", "ROT"], [
  ["**Pyramidal**", "motoneurone supérieur (cortex, sous-cortex, tronc, moelle)", "**vifs, diffusés, polycinétiques** ; abolis à la phase initiale « flasque »"],
  ["**Médullaire**", "moelle", "**abolis au niveau** de la lésion (lésionnel), **vifs en dessous** (sous-lésionnel)"],
  ["**Neurogène périphérique**", "motoneurone inférieur et/ou voie sensitive", "**réduits ou abolis** dans le territoire ; queue de cheval → abolis aux 2 MI ; polyradiculonévrite → abolition diffuse"],
  ["**Myasthénique**", "jonction neuromusculaire", "**normaux**, sauf Lambert-Eaton (faibles ou absents)"],
  ["**Myogène**", "muscle", "atteinte musculaire"]])),
 ("Modalités pratiques", [
  "Indication : **tout déficit moteur ou sensitif**. Marteau, sujet détendu, racines ciblées.",
  "Résultat : comparer **gauche-droite**, rechercher une différence **supérieur-inférieur**, associer aux autres évaluations.",
  "Certains sujets ont constitutionnellement des ROT très faibles ou absents **sans pathologie**."]),
]
TRAPS = [
 "Fuseau = longueur (Ia) ; Golgi = tension (Ib).",
 "Une atteinte centrale peut donner des ROT abolis à la phase flasque initiale.",
 "Une anomalie isolée des ROT ne signe pas forcément une pathologie.",
]
RETENIR = [
 "Arc réflexe monosynaptique : fuseau → Ia → moelle → α → muscle.",
 "Central = hyperréflexie ; périphérique = hypo- ou aréflexie.",
 "C5 bicipital, C6 stylo-radial, C7 tricipital, C8 cubito-pronateur, L4 rotulien, S1 achilléen.",
]
