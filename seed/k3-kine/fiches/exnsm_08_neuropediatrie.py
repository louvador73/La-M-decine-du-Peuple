FILE = "exnsm-08-neuropediatrie.html"
UE = "Examen NSM"
TITLE = "Examen clinique en neuropédiatrie"
SUB = "Enjeux, échelles du nourrisson (GMs, HNNE, HINE, AIMS), bilans moteur, musculaire, articulaire, douleur et marche, échelles spécifiques (EMFG, MFM, AHA…) et objectifs"
SRC = "CM « L'examen clinique en neuropédiatrie » et TP (M. Naffrechoux), CM « Évaluation neuro-pédiatrique et échelles » (S. Moreau)"
DEF = "Le bilan en neuropédiatrie aide au diagnostic, sert de point de départ à la prise en charge, mesure l'évolution (par rapport à l'enfant lui-même et à une norme), adapte la rééducation et soutient les décisions thérapeutiques (appareillage, chirurgie, toxine). Il commence toujours par l'anamnèse avec les parents, pendant laquelle on observe la motricité spontanée de l'enfant. Il est répété, avec des outils standardisés, dans le cadre de la CIF."
SECTIONS = [
 ("Contextes", [
  "Lésion neurologique **stable** (paralysie cérébrale, traumatisme crânien, spina bifida) ; pathologie **dégénérative** (dystrophies, amyotrophie spinale) ; **suspicion** sans diagnostic ; **retard moteur isolé**.",
  ("Facteurs de haut risque (HAS)", "prématurité, encéphalopathie, AVC périnatal, anomalie de croissance, infections, cardiopathie, exposition prénatale aux toxiques → **rééducation précoce**"),
  ("Prématuré (< 37 SA)", "tenir compte de l'**âge corrigé jusqu'à 2 ans**")]),
 ("Échelles du nourrisson", ("table", ["Échelle", "Âge", "Intérêt"], [
  ["**Mouvements généraux (Prechtl)**", "naissance à **15-20 semaines** post-terme, au moins une fois à **12 semaines** (fidgety)", "motricité spontanée sans interaction ; **prédictive** de la PC"],
  ["**HNNE**", "naissance (même prématuré) à **6 semaines d'âge corrigé**", "6 catégories (tonus, tonus prédominant, réflexes, mouvements, signes anormaux, orientation-comportement) ; score **/34**, optimal **30,5** à terme, **26** prématuré < 34 SA ; meilleure que les GMs à 1 mois"],
  ["**HINE**", "**2 à 24 mois**", "5 sections scorées (nerfs crâniens, posture, mouvements, tonus, réflexes) ; score **/78** ; **prédictive à 90 %** de la PC ; **4 asymétries** = forte disposition ; facile, sans formation certifiée"],
  ["**AIMS (Alberta)**", "jusqu'à **18 mois**", "motricité globale, 84 items ; **ni pronostique ni prédictive** ; normes canadiennes ; ne voit pas les asymétries (→ HINE) ; **< 10e percentile → kiné**"]])),
 ("Passation de la HNNE", [
  "Bébé calme (état 4-5 de Brazelton), **2 h après le repas**, lumière tamisée, en couche, parents présents ; connaître l'âge, l'âge gestationnel, les traitements ; chaque manœuvre **3 fois**, meilleur résultat retenu ; case grise = 1, blanche = 0, ligne = 0,5."]),
 ("Bilan moteur", [
  ("Réactions posturales", "suspensions dorsale, ventrale et latérales : qualité, asymétrie, absence"),
  ("NEM (niveaux d'évolution motrice)", "dans chaque position : tonus, posture, équilibre statique et dynamique, changements de position ; dans les positions verticales : réactions d'équilibration et parachutes"),
  ("Équilibre", "Berg ; **Pediatric Balance Scale** (5-15 ans)")]),
 ("Bilan musculaire", [
  ("Commande motrice sélective (CMS)", "**qualité** : 0 pas de CMS, 0,5 minime ou beaucoup de co-contractions, 1 mauvais, 1,5 correct mais peu fluide, 2 parfait"),
  ("Échelle de Boyd", "sélectivité de la **dorsiflexion** : 0 aucun mouvement, 1-2 par les extenseurs des orteils, 3 complète par le tibial antérieur **avec flexion de hanche et de genou**, 4 **isolée et complète**"),
  ("Force", "« quantité » : évaluable **seulement si la CMS est bonne (1,5 ou 2)** ; Held et Pierrot-Deseilligny ou dynamomètre (position et consigne standardisées)"),
  ("Spasticité", "augmentation **vitesse-dépendante** du tonus (Lance 1980) ; retentit sur la croissance osseuse et musculaire, la fluidité, la locomotion, la force, l'énergie ; évolue beaucoup les premières années ; Ashworth modifiée **peu sensible au changement** et dépendante de l'état émotionnel → l'évaluer plutôt **dans l'activité**")]),
 ("Bilan articulaire", [
  "Goniomètre et mesures **standardisées** au MI (psoas, adducteurs, droit fémoral, ischio-jambiers, soléaire, gastrocnémiens).",
  ("Angle poplité bilatéral", "MI opposé en flexion de hanche, MI testé à 90° de flexion de hanche, extension du genou ; **plus reproductible** que l'angle poplité unilatéral"),
  ("Autres", "torsion tibiale (angle cuisse-pied), antéversion fémorale, **patella alta** (genou à 30°, distance interligne-pointe de la patella)"),
  ("Problèmes fréquents dans la PC", "scoliose, pieds **valgus** (manque de flexion dorsale) ou varus")]),
 ("Douleur", ("table", ["Enfant", "Outil"], [
  ["Communiquant ≥ 6 ans", "**EVA**"], ["Communiquant < 6 ans", "**échelle des visages**"],
  ["Non communiquant (polyhandicap)", "**San Salvadour (DESS)** : 10 items de 0 à 4, sur **8 h** ; douleur suspectée dès **2**, **traiter à partir de 6**"]])),
 ("Marche", [
  ("Vidéo", "face et profil, **avec et sans appareillage**, corps entier, en sous-vêtements, piste suffisante, fond neutre ; vitesse réelle puis ralenti (Kinovea) : contact initial, milieu et fin d'appui, milieu d'oscillation, articulation par articulation, plan par plan"),
  ("5 principes de Gage", "stabilité en appui, **passage libre du pied** en oscillation, pré-positionnement du pied, longueur du pas adéquate, **conservation d'énergie**"),
  ("Diplégie (Sutherland)", "**crouch gait** = excès de flexion du genou en **milieu** d'appui ; **jump knee** = excès de flexion en **début** d'appui ; **recurvatum knee** = excès d'extension en milieu d'appui ; **stiff knee** = défaut de flexion en **oscillation**"),
  ("Quantitatif", "vitesse (selon âge et taille), **test de marche de 6 min**, **IDE** = FC / vitesse (m/min) après 5 min de marche")]),
 ("Échelles spécifiques", ("table", ["Échelle", "Population", "Ce qu'elle mesure"], [
  ["**EMFG (GMFM-88/66)**", "PC, ostéogenèse imparfaite, éveil de coma, trisomie 21 ; **6 mois à 16 ans**", "meilleure capacité motrice, **quantitative** (pas les compensations) ; 5 rubriques (couché, assis, 4 pattes et genoux, debout, marche-course-saut), items de **0 à 3**, 3 essais ; 100 % à 5 ans sans pathologie ; 45 min à 1 h"],
  ["**MFM**", "maladies **neuromusculaires**", "**tient compte des compensations** ; 32 items (20 avant 7 ans) ; D1 debout et transferts, D2 axial et proximal, D3 distal ; en % de la normale"],
  ["**MA-2 (Melbourne)**", "PC unilatérale, 5-15 ans", "fonction du MS atteint"],
  ["**AHA**", "PC unilatérale (BoHA si bilatérale)", "utilisation **spontanée** de la main atteinte en tâche **bimanuelle** ; formation nécessaire"],
  ["Box and Block / Jebsen-Taylor", "dès 6 / 5 ans", "dextérité grossière / dextérité manuelle"]])),
 ("Objectifs", [
  "Objectifs **SMART** ; **MCRO** (soins personnels, productivité, loisirs ; importance, rendement, satisfaction cotés de 0 à 10, par les parents avant 6-7 ans) ; **GAS** (Goal Attainment Scale) pour fixer et mesurer l'atteinte des objectifs."]),
]
TRAPS = [
 "AIMS : repère un retard, mais n'est ni prédictive ni pronostique.",
 "La force ne s'évalue que si la commande sélective est bonne.",
 "Crouch gait = milieu d'appui ; jump knee = début d'appui.",
]
RETENIR = [
 "GMs → 20 sem ; HNNE → 6 sem d'âge corrigé ; HINE 2-24 mois ; AIMS → 18 mois.",
 "EMFG quantitative sans compensations ; MFM avec compensations.",
 "San Salvadour : traiter à partir de 6.",
]
