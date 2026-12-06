FILE = "msk-03-lombalgies.html"
UE = "PEC MSK"
TITLE = "Lombalgies : diagnostic, classification et prise en charge"
SUB = "Définitions HAS, drapeaux rouges et jaunes, imagerie, classification CIF (APTA), règles de décision clinique, traitement"
SRC = "CM 1 « Diagnostic et classification des douleurs lombaires » et CM 2 « Prise en charge rééducative » (A. Kechichian)"
DEF = "La lombalgie est une douleur entre la charnière thoraco-lombaire et le pli fessier inférieur, ± radiculalgie ; elle est commune en l'absence de drapeau rouge. 2e motif de consultation en médecine générale, 1re cause de désinsertion professionnelle."
SECTIONS = [
 ("Définitions (HAS 2019)", [
  ("Chronique", "plus de **3 mois**"),
  ("Poussée aiguë", "terme préféré à « lombalgie aiguë » (avec ou sans douleur de fond)"),
  ("À risque de chronicité", "< 3 mois avec **drapeaux jaunes** ; une **récidive dans les 12 mois** est à considérer comme telle"),
  "Réévaluer le patient **2 à 4 semaines** après une poussée aiguë."]),
 ("Drapeaux", [
  ("Rouges les plus validés", "antécédent de **cancer**, **perte de poids** inexpliquée, **traumatisme** important, **corticoïdes** au long cours, **fièvre**, VIH → cancer, fracture, infection ; spécificité faible isolément, chercher une **combinaison**"),
  ("Queue de cheval", "troubles vésicaux ou intestinaux, **anesthésie en selle**, déficit des MI : **urgence médico-chirurgicale**"),
  ("Fracture (Henschke)", "> 70 ans, corticoïdes prolongés, traumatisme significatif"),
  ("Jaunes", "croyances sur la nocivité de la douleur ou de l'activité, préférence pour les traitements **passifs**, manque de soutien social ; à évaluer dès la **1re ou 2e séance**"),
  ("Outils", "**STarT Back** (prise en charge stratifiée), **Örebro** (absentéisme), **FABQ** (peurs et croyances), HAD, Tampa")]),
 ("Imagerie et médicaments", [
  "Pas d'imagerie dans une lombalgie aiguë sans drapeau rouge ; IRM ou scanner à discuter si chronique ; pas de radiographie isolée, sauf instabilité ou trouble de la statique (spondylolisthésis, scoliose).",
  "La connaissance des résultats d'imagerie **aggrave** l'évolution ; les mots « dégénérescence », « usure » renforcent les croyances négatives : expliquer l'**absence de corrélation** images-symptômes."]),
 ("Classification CIF (APTA)", ("table", ["Catégorie", "Éléments et règles de décision"], [
  ["**Douleur mécanique**", "Mobilité, stabilité active, motricité ; **discopathie** : **centralisation** + ; sacro-iliaque : **cluster de Laslett ≥ 3/5** ; arthrose zygapophysaire (> 65 ans, soulagée en décubitus)"],
  ["**Douleur irradiante**", "Compression : ROT (**rotulien L4**, **achilléen S1**), dermatomes, myotomes (L2 flexion hanche, L3 extension genou, L4 flexion dorsale, L5 extension hallux, S1 flexion plantaire) ; **Hancock ≥ 3/4** ; sensibilisation : **SLR**, **Slump**, **PKB** (fémoral) ; DN4"],
  ["**Troubles psycho-sociaux**", "Drapeaux jaunes, questionnaires"],
  ["**Douleur diffuse**", "**Sensibilisation centrale** : douleur disproportionnée + douleur bilatérale/diffuse/allodynie ou **CSI ≥ 40** ; suivi par EIFEL"]])),
 ("Cas particuliers", [
  ("Canal lombaire étroit", "**claudication neurogène** ; règle de Cook ≥ 3/5 : > 48 ans, symptômes **bilatéraux**, douleur plus dans les jambes que dans le dos, douleur à la marche/debout, **soulagée assis**"),
  ("Spondylolisthésis", "glissement antérieur, aggravé par l'**extension** ; glissement palpable + hypermobilité ; Passive Lumbar Extension Test"),
  "Classifications recommandées : orientées traitement (**TBC**, grade B ; **MDT** McKenzie, grade C)."]),
 ("Prise en charge", [
  "Rassurer : pronostic **favorable**, résolution spontanée le plus souvent ; reprise des activités et **activité physique** régulière (grade B) ; supports (« Guide du mal de dos », Activ'Dos) ; médecin du travail si > 4 semaines.",
  ("Discopathie", "exercices de **préférence directionnelle** et de centralisation (grade A), **40 à 60 répétitions/jour**, éviter les postures prolongées aggravantes"),
  ("Mécanique", "mobilisations **actives** (grade A), passives associées à l'actif ; stabilisation et contrôle moteur ; **endurance et renforcement** spinaux/abdominaux, aérobie, balnéothérapie (grade A)"),
  ("Irradiante", "mobilisation dans la direction qui soulage, **neurodynamique** (slide/glide) + actif (grade B) ; **tractions mécaniques non recommandées** ; déficit neurologique → avis médical"),
  ("Psycho-sociale / diffuse", "**éducation à la neurophysiologie de la douleur** (grade A), exercices supervisés et non supervisés (grade A), TCC (grade B), objectifs **SMART**, décision partagée")]),
]
TRAPS = [
 "Une récidive dans les 12 mois = lombalgie à risque de chronicité.",
 "Les tractions mécaniques ne sont pas recommandées dans la douleur irradiante.",
 "Canal lombaire étroit : soulagé assis (flexion) ; spondylolisthésis : aggravé par l'extension.",
]
RETENIR = [
 "Red flags : cancer, perte de poids, trauma, corticoïdes, fièvre ; queue de cheval = urgence.",
 "STarT Back, Örebro, FABQ pour le risque de chronicité.",
 "Traitement actif + éducation ; préférence directionnelle si centralisation.",
]
