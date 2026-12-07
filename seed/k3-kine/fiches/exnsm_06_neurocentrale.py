FILE = "exnsm-06-neurocentrale.html"
UE = "Examen NSM"
TITLE = "Examen clinique en neurologie centrale"
SUB = "Bilan en neurologie, fonction motrice, syncinésies, Brunnstrom, Fugl-Meyer, Held et Pierrot-Deseilligny, syndrome cérébelleux, syndrome parkinsonien et mouvements anormaux"
SRC = "E-learning « Évaluation neuro » (capsules 1 à 9) et TP « Examen clinique en neuro centrale : HPD, Fugl-Meyer, AVC, cérébelleux » (C. Pfeiffer)"
DEF = "L'examen en neurologie centrale ne regarde pas la capacité des muscles à se contracter mais la capacité du cerveau à donner la commande motrice. Il établit une mesure de base pour suivre l'évolution (maladie et rééducation), mène au bilan diagnostic kiné (CIF) et aux objectifs de rééducation."
SECTIONS = [
 ("Organiser le bilan", [
  ("Choisir un outil", "**valide**, **fiable** (MDC, MCID), **sensible au changement**, coût et matériel, faisable, possible à distance ou non"),
  ("Bilan type post-AVC (22 points)", "contexte, morphostatique, douleur, cutané-trophique, circulatoire, cardio-respiratoire, nutrition-déglutition, articulaire, sensibilité, sensoriel, musculaire, **motricité**, équilibre, transferts, marche, activités supérieures de marche, MS, vésico-sphinctérien, aphasie, cognition, psycho-affectif, participation"),
  ("Interpréter (CIF)", "déficiences → **limitation d'activité** (générale : ne fait plus ses transferts) → **restriction de participation** (propre à la personne : ne va plus chercher son pain)"),
  ("Objectifs SMARTER", "Simple/Spécifique, Mesurable, Agreed (accepté), Réaliste, Temporel, **Évalué, Révisé**")]),
 ("Fonction motrice", [
  ("Modèle intention-action", "cortex préfrontal → cortex associatif (buts) → ganglions de la base (passage d'une action à l'autre), aire motrice supplémentaire (sélection), cortex prémoteur et cervelet latéral (patrons) → **cortex moteur primaire** (gyrus précentral) ; le cervelet intermédiaire corrige grâce aux entrées somesthésiques → rééducation **top-down**"),
  ("Modèle perception-action", "lobes pariétal, occipital et temporal → modèle interne ; expérience des lunettes inversantes de Stratton → rééducation **bottom-up** (approche sensorimotrice, Perfetti)"),
  ("Atteintes", "préfrontal : apathie (manque) ou état maniaque ; prémoteur : **apraxie** ou tics ; noyaux gris : **syndrome extrapyramidal** ou dyskinésies, dystonie, chorée ; cortex moteur : **syndrome pyramidal** (parésie, plégie) ; cervelet : **syndrome cérébelleux**"),
  ("Syndrome pyramidal", "faiblesse (moins d'unités motrices activées), lenteur, dextérité et coordination diminuées")]),
 ("Syncinésies", [
  "Mouvements involontaires ou renforcements toniques dans des groupes musculaires lors d'un mouvement volontaire d'une autre partie du corps : le cerveau ne sait pas encore commander finement. Parfois utiles, mais à réduire au maximum.",
  ("D'imitation", "sur le **membre opposé** (flexion d'un coude → flexion de l'autre)"),
  ("De coordination", "sur le **même membre** (flexion du coude → flexion du poignet, abduction d'épaule)"),
  ("D'effort (globales)", "sur une **autre partie du corps** (MI, grimace)")]),
 ("Stades de Brunnstrom (7)", ("table", ["Stade", "Description"], [
  ["1", "**flasque** : ni motricité ni spasticité"],
  ["2", "la spasticité apparaît ; mouvements automatico-réflexes (triple flexion en toussant), volontaire impossible"],
  ["3", "spasticité **à son apogée** ; mouvements globaux en synergie, amplitude incomplète"],
  ["4", "la spasticité diminue ; mouvements volontaires qui s'éloignent des synergies"],
  ["5", "diminution importante ; mouvements de plus en plus dissociés"],
  ["6", "spasticité presque disparue ; tous les mouvements possibles, maladroits, syncinésies possibles"],
  ["7", "tonus normal, mouvements normaux"]])),
 ("Fugl-Meyer et Held / Pierrot-Deseilligny", ("table", ["", "Fugl-Meyer (FMA)", "Held et Pierrot-Deseilligny (HPD)"], [
  ["Évalue", "la **récupération motrice** selon les stades de Brunnstrom", "la **force motrice** (commande), évaluation « fonctionnelle »"],
  ["Cotation", "partie motrice **/100 : MS 66, MI 34** ; items 0-1-2 (réflexes, synergies de flexion et d'extension, mouvements dissociés, poignet, main, coordination-vitesse)", "**0 à 5**, sans tenir compte de la pesanteur"],
  ["Points forts", "cote même la motricité en synergie ; bonnes qualités psychométriques ; international ; version anglaise (la française n'est pas validée)", "très utilisée en France, parle aux médecins ; pertinente si fonction > 2-3/5"],
  ["Limites", "moins utile en phase chronique", "peu d'études (Grandmougin 2017, 15 patients) : reproductibilité **inter**-évaluateurs très faible à modérée"]])),
 ("Échelle HPD", [
  "0 absence de contraction ; 1 contraction sans déplacement ; 2 déplacement **quel que soit l'angle** ; 3 contre légère résistance ; 4 contre résistance plus importante ; 5 force identique au côté sain.",
  ("Toujours préciser", "la **position**, l'**amplitude parcourue** (si ≥ 2) et la présence de **syncinésies** (lesquelles)"),
  ("≠ MRC (testing)", "le MRC tient compte de la pesanteur (2 = ne vainc pas la pesanteur, 3 = la vainc) et mesure la force musculaire")]),
 ("Fugl-Meyer : repères de passation", [
  ("Synergie de flexion du MS", "main du genou opposé à l'oreille : rétraction, élévation, abduction, RE d'épaule, flexion du coude, supination"),
  ("Coordination-vitesse", "doigt-nez (MS) ou talon-genou (MI), **yeux fermés**, 5 fois le plus vite possible : tremblement, dysmétrie, temps **0 si ≥ 6 s, 1 si 2-5 s, 2 si < 2 s**"),
  ("Réflexes (qualité)", "0 hyperactifs, 1 vifs, 2 normaux")]),
 ("Syndrome cérébelleux", [
  ("Ataxies", "**cérébelleuse** : instable déjà yeux ouverts, peu aggravée yeux fermés ; **proprioceptive** : compensée yeux ouverts, très aggravée yeux fermés ; **labyrinthique** : yeux fermés, chute toujours du même côté"),
  ("Statique", "polygone élargi, oscillations en tous sens, **danse des tendons** du tibial antérieur (augmente aux poussées et en unipodal)"),
  ("Hypotonie", "lenteur, **Stewart-Holmes** (le patient se frappe quand on lâche la résistance), ballant du poignet, **ROT pendulaires**"),
  ("Cinétique", "**dysmétrie** (cible, hypermétrie), **dyssynergie** (trajectoire, décomposition), **tremblement intentionnel** (~3 Hz, à l'approche de la cible), **adiadococinésie** (marionnettes), **dyschronométrie** (retard d'initiation et d'arrêt : index-nez bilatéral au top), **asynergie** (s'asseoir, ramasser un objet sans relever les talons), dysarthrie scandée"),
  ("Marche", "pseudo-ébrieuse : embardées, bras écartés, pas irréguliers et larges, double appui augmenté, démarche talonnante, fatigabilité"),
  ("Échelle", "**SARA** (/40, dont 18 pour l'équilibre)")]),
 ("Syndrome parkinsonien", [
  ("Tremblement", "**de repos, 4-6 Hz**, distal (émiettement, pédalage), lèvres, menton, **jamais la tête ni la voix**, asymétrique au début, aggravé par l'émotion et le calcul mental, disparaît à l'action et au sommeil ; absent dans 30 % des cas au début"),
  ("Akinésie", "hypokinésie (amplitude), bradykinésie (lenteur) : ballant du bras réduit, petits pas, micrographie, amimie, hypophonie"),
  ("Rigidité (hypertonie plastique)", "résistance **continue**, en **tuyau de plomb**, **non dépendante de la vitesse**, **sans élasticité** (le segment reste où on le lâche) ; **roue dentée** (sensibilisée par le mouvement controlatéral), signe de l'oreiller"),
  ("Signes négatifs", "pas de signe pyramidal (ROT non vifs, pas de Babinski), pas d'amyotrophie, pas de trouble sensitif"),
  ("Marche", "freezing (initiation, porte, demi-tour, double tâche) ou festination (« court derrière son centre de gravité ») ; UPDRS III (troubles primaires), GABS (conséquences)")]),
 ("Rigidité ou spasticité ?", ("table", ["", "Rigidité", "Spasticité"], [
  ["Origine", "extrapyramidale", "pyramidale"], ["Caractère", "**plastique**", "**élastique**"],
  ["Vitesse", "**non** dépendante", "**dépendante**"]])),
 ("Mouvements anormaux", [
  ("Tremblements", "de repos (parkinsonien 4-6 Hz) ; d'action : **postural 6-12 Hz** souvent **essentiel** (bilatéral, tête, cou, voix, début à 15 ou 50 ans, manœuvre du serment) ; **intentionnel 3 Hz** cérébelleux"),
  ("Dystonie", "contractions prolongées → postures anormales, stéréotypées ; focale (torticolis, crampe de l'écrivain, blépharospasme) ou généralisée ; errance diagnostique (~7 ans)"),
  ("Myoclonies", "secousses brusques d'origine centrale (métabolique, épilepsie, iatrogène)"),
  ("Tics", "brefs, stéréotypés, précédés d'une sensation prémonitoire, **contrôlables quelques minutes** puis rebond (Gilles de la Tourette)"),
  ("Chorée", "brusque, anarchique, non stéréotypée, sur fond d'hypotonie (Huntington) ; **ballisme** = proximal et ample (lésion du **noyau sous-thalamique**)"),
  ("Dyskinésies", "surtout induites par la **L-dopa** (pic de dose, biphasiques), en période **ON**")]),
]
TRAPS = [
 "HPD ne tient pas compte de la pesanteur ; le MRC si.",
 "Syncinésie d'imitation = membre opposé ; de coordination = même membre.",
 "Le tremblement parkinsonien ne touche jamais la tête ni la voix (le tremblement essentiel, oui).",
]
RETENIR = [
 "Fugl-Meyer moteur /100 : MS 66, MI 34, suit Brunnstrom.",
 "HPD 0-5 : préciser position, amplitude, syncinésies.",
 "Rigidité plastique non vitesse-dépendante ; spasticité élastique vitesse-dépendante.",
]
