FILE = "exnsm-04-equilibre.html"
UE = "Examen NSM"
TITLE = "Évaluation et rééducation des troubles de l'équilibre"
SUB = "Physiologie, dépistage, tests et échelles (Romberg, unipodal, Berg, TUG, FRT, EPA/EPD, ELST, Boubée et Collot), orientation étiologique et rééducation"
SRC = "CM « Évaluation et prise en charge des troubles de l'équilibre » (J. Cuinat) et TD « Évaluation de l'équilibre du tronc en neurologie » (E. Salager)"
DEF = "L'équilibration consiste à maintenir le centre de gravité (CG) dans le polygone de sustentation (PS) malgré des perturbations intrinsèques et extrinsèques (≠ équilibre, état statique). Modèle du pendule inversé : le centre de pression se place sous le CG grâce aux contractions musculaires. Un trouble de l'équilibre expose à la chute, définie par l'OMS comme le fait de se retrouver involontairement au sol ou dans une position de niveau inférieur."
SECTIONS = [
 ("Physiologie", [
  ("Capteurs", "**vue** (environnement, verticalité des objets : référence **extéroceptive**), **vestibule** (position de la tête : référence **intéroceptive**, accélérations et décélérations), **proprioception et sensibilité superficielle** (position du corps)"),
  ("Intégration", "**tronc cérébral et cervelet**"),
  ("Adaptations posturales", "cervelet (coordination), cortex moteur (action musculaire) ; deux natures : **anticipées** et **de réaction** (parachutes)"),
  ("Autres facteurs", "troubles cognitifs, vieillissement, médicaments, ouïe, hypotension orthostatique, chaussage, lieu (tapis, éclairage)"),
  ("Enjeu", "chute = problème de santé publique (37 millions de chutes graves par an) : perte d'autonomie, institutionnalisation, décès ; impact sur toutes les AVQ")]),
 ("Quand soupçonner un trouble ?", [
  ("Le patient décrit des chutes", "mode de survenue, fréquence, conséquences (Dizziness Handicap Inventory), **médicaments** (anti-HTA, sédatifs, hypnotiques, anxiolytiques), **diabète**"),
  ("Il n'en décrit pas", "interroger : trébuchements, appréhension à sortir seul, vertiges"),
  ("Transferts", "aide **verticale** (se tirer vers le haut) = **manque de force** ; aide **horizontale** = trouble de l'**équilibre** postural"),
  ("Posture et marche", "PS augmenté, flexum de genoux, flexion du tronc, bras écartés ; pas traînants, déséquilibres latéraux, **arrêt de la marche quand il parle**, lenteur ou rapidité excessive")]),
 ("Objectiver : tests simples", [
  ("Bipodal pieds serrés", "yeux ouverts (BYO) puis fermés (BYF) : comparer, c'est le **Romberg**"),
  ("Appui unipodal", "**> 30 s : risque de chute faible ; < 5 s : risque fort** (Hurvitz 2000)"),
  ("Tandem", "temps d'appui pieds l'un devant l'autre"),
  ("Pour aller plus loin", "analyse de la marche, testing (dénutrition ?), acuité visuelle (cataracte), sensibilité, **Reach test**, **Pull test** (parachutes), vertiges, ataxie, double tâche (**Stop Walking When Talking**, fluence)")]),
 ("Échelles d'équilibre global", ("table", ["Échelle", "Contenu", "À retenir"], [
  ["Tinetti", "échelle gériatrique", "imprécise, **peu reproductible**"],
  ["Berg (BBS)", "**14 items cotés 0-4 → /56**", "> 45 : risque faible ; **DMCI 8** ; peu sensible"],
  ["Timed Up and Go", "se lever, marcher, revenir s'asseoir", "reproductible, corrélé au Berg ; **> 20 s : risque élevé**"],
  ["Functional Reach Test", "debout le long d'un mur, bras tendu à l'horizontale, se pencher en avant ; **3 essais, moyenne**", "**norme 25 cm**, risque de chute **≤ 15 cm** ; diminue avec l'âge"]])),
 ("Échelles d'équilibre du tronc (TD)", ("table", ["Échelle", "Passation", "Population, intérêt"], [
  ["Boubée et Collot", "assis sur plan dur, **pieds au sol**, cuisse-jambe 90°, coussin derrière qui **ne touche pas** ; 3 répétitions", "**blessé médullaire** (paraplégique) ; suivi (dater !) ; inadaptée à certains niveaux lésionnels"],
  ["ELST (évaluation ludique)", "assis **sans dossier, pieds sans appui** ; 0 = ne tient pas assis → 5 = claquer des mains au-dessus de la tête", "large population ; **non validée**"],
  ["EPA / EPD (Bourges)", "position acquise si tenue **> 1 min** ; chaque item réalisé ou non ; hésitation entre N et N+1 → **N**", "**validés chez l'hémiplégique vasculaire** ; déséquilibres intrinsèques et extrinsèques ; EPD : transfert d'appui, unipodal"],
  ["Trunk Impairment Scale", "statique et dynamique, **/23**", "qualité du redressement, réactions d'équilibration et parachutes"]])),
 ("Orientation étiologique (Romberg)", ("table", ["Résultat BYO / BYF", "Origine évoquée", "Tests complémentaires"], [
  ["Oscillations augmentées, **temps égaux** YO et YF", "**cérébelleuse**", "marionnettes, Stewart-Holmes, polygone élargi, embardées latérales"],
  ["Temps inégaux, Romberg **rapide, multidirectionnel**", "**proprioceptive**", "statesthésie, kinesthésie, démarche talonnante"],
  ["Romberg **lent, unidirectionnel**", "**vestibulaire**", "Fukuda, marche en étoile, index, nystagmus, acouphènes, marche déviée"],
  ["Rien de tout cela", "posturale, attentionnelle", "double tâche, parachutes, adaptations anticipées, dépendance visuelle"]])),
 ("Rééducation (selon le BDK)", [
  "Conseils (lunettes, chaussures, aménagement du domicile), renforcement, sensibilité et proprioception des MI.",
  ("Vestibulaire", "lutte contre la kinésiophobie, **habituation** (point fixe puis sans)"),
  ("Posture", "lutte contre la **rétropulsion**"),
  ("Cérébelleux", "coordination, ciblage du membre, PNF, schéma de marche"),
  ("Toujours", "réactions parachutes (poussées aléatoires), **double tâche** motrice et cognitive, **relever du sol**")]),
 ("Cas cliniques du cours", ("table", ["Tableau", "Diagnostic retenu"], [
  ["75 ans, chutes répétées, rétropulsion, refuse de fermer les yeux, parachutes absents, force et sensibilité normales", "**syndrome post-chute**"],
  ["82 ans, BYO = BYF, ataxie du MID, tremblement intentionnel, dysmétrie, hypotonie", "**syndrome cérébelleux droit**"],
  ["Vertiges rotatoires, nystagmus, acouphènes, Fukuda dévié, BYF chute lente d'un côté", "**syndrome vestibulaire**"],
  ["Démarche talonnante, ataxie aggravée yeux fermés, atteinte proprioceptive", "**syndrome proprioceptif** (+ cérébelleux, rétropulsion)"]])),
]
TRAPS = [
 "Aide verticale aux transferts = force ; aide horizontale = équilibre.",
 "Temps égaux yeux ouverts / fermés : pense cervelet, pas proprioception.",
 "EPA/EPD : en cas d'hésitation, on cote le niveau inférieur.",
]
RETENIR = [
 "Unipodal > 30 s risque faible, < 5 s risque fort ; TUG > 20 s risque élevé.",
 "Berg /56 (14 items), > 45 risque faible ; FRT norme 25 cm, risque ≤ 15 cm.",
 "Relever du sol et double tâche dans toute rééducation de l'équilibre.",
]
