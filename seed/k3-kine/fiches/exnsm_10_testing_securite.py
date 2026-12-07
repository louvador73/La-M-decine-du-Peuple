FILE = "exnsm-10-testing-securite.html"
UE = "Examen NSM"
TITLE = "Testing musculaire et sécurité du patient"
SUB = "Pourquoi et comment évaluer la force, testing manuel (cotations, déroulement, fiabilité), outils instrumentaux, sécurité du patient en neurologie et organisation de l'examen"
SRC = "TD « Évaluation de la force musculaire du muscle squelettique » (A. de la Vaissière), TP « Sécurité du patient » et présentation de l'UE (C. Pfeiffer)"
DEF = "L'évaluation de la force fait partie du BDK : elle objective la force à un instant donné (mesure standardisée et datée), nourrit le raisonnement clinique et aide à planifier les objectifs. Le testing manuel évalue un muscle à la fois (atteinte nerveuse périphérique) ; en neurologie centrale, on évalue plutôt par fonction (Held et Pierrot-Deseilligny)."
SECTIONS = [
 ("Comment évaluer la force ?", [
  ("Modalités", "statique (isométrique) ou dynamique (concentrique, excentrique) ; analytique ou fonctionnelle ; manuelle ou instrumentale"),
  ("Outils", "testing manuel, **1-RM**, **isocinétisme**, **dynamomètre**"),
  ("Muscle par muscle ou par fonction", "testing = atteinte **périphérique** ; par fonction = atteinte **centrale** (HPD)")]),
 ("Avant le test", [
  ("Observation", "couleur, mesures centimétriques (œdème, amyotrophie)"),
  ("Palpation", "température, consistance, reliefs"),
  ("Amplitudes", "mobilité articulaire et extensibilité des **antagonistes**"),
  "Penser aux drapeaux jaunes et rouges."]),
 ("Cotation (MRC)", ("table", ["Cote", "Définition"], [
  ["0", "aucune contraction"], ["1", "contraction visible ou palpable, sans mouvement"],
  ["2", "mouvement dans toute l'amplitude **sans pesanteur**"], ["3", "mouvement dans toute l'amplitude **contre la pesanteur**"],
  ["4", "contre pesanteur **et résistance**"], ["5", "force normale"]])),
 ("Déroulement", [
  "On **commence par la cotation 3** (contre la pesanteur : attention à l'installation). Réussi → on teste 4 puis 5 ; échoué → on teste 2 puis 1 puis 0.",
  ("Affinage", "**+** = légère résistance en plus, **−** = amplitude incomplète ; cotations possibles : 0, 1, 1+, 2−, 2, 2+, 3−, 3, 3+, 4, 5 (**pas** de 4− ou 5−, trop imprécis)"),
  ("Pendant le test", "un seul muscle ; éviter les **compensations** (agonistes mis en insuffisance active ou passive, positions rigoureuses) ; confort : la douleur limite force et amplitude"),
  ("En neurologie centrale", "utilisable « **par analogie** au testing » en adaptant positions et résistances")]),
 ("Fiabilité du testing", [
  ("Sensibilité", "extenseurs du genou : **0,72** pour 30 % de déficit, **63 %** pour 15 % ; **mauvaise pour les cotations 4 et 5**"),
  ("Fidélité", "**intra**-observateur bonne ; **inter**-observateur moins bonne"),
  ("Validité", "un même score ne vaut pas la même chose selon le muscle (un quadriceps à 3 est plus proche de la normale qu'un biceps) ; une cotation 4 au coude ou au genou peut correspondre à **moins de 10 %** de la force maximale ; tendance à **surcoter** (4 contre 5, personnes âgées : à 80 ans, ~50 % de force perdue)"),
  ("Avantages", "rapide, gratuit, sans espace dédié, tous les muscles, score concret"),
  ("Limites", "subjectif au-delà de 3, **effet plafond**, peu sensible au changement ; **bon outil sous la cotation 3**")]),
 ("Outils instrumentaux", ("table", ["Outil", "Avantages", "Limites"], [
  ["**Isocinétisme**", "très précis, reproductible, tous types de contraction, vitesses variables", "onéreux, espace dédié, formation, temps"],
  ["**Dynamomètre**", "pratique, polyvalent, **break test**, sensible aux variations", "**isométrique**, difficile à standardiser"],
  ["Break test", "isométrique en course interne, comparaison rapide des deux côtés", "—"]])),
 ("Sécurité du patient", [
  "Objectifs : ne pas mettre le patient en danger (anticiper **chutes, douleurs, peurs**), ne pas se mettre en danger, affiner la sécurisation pour **permettre la progression**.",
  ("Questions", "où sont les risques ? quelle est la juste distance ?"),
  ("AVC", "épaule, poignet, genou, pied, **pusher**, hyper- ou hypotonie, équilibre, **héminégligence**"),
  ("Blessé médullaire", "**contre-indications**, **hypotension**, **spasmes**, équilibre, genoux et pieds"),
  ("Parkinson", "**freezing**, blocages, équilibre"),
  ("En pratique", "se placer de façon sécuritaire, organiser l'environnement, adapter le niveau de l'exercice et de l'encadrement, **avoir une longueur d'avance** ; à l'examen pratique, **expliciter ses choix**")]),
 ("L'examen de l'UE", ("table", ["Épreuve", "Modalités"], [
  ["Écrit (50 %)", "**10 décembre 2026**, environ **2 h**, validé si **> 10/20**"],
  ["Examen structuré pratique (50 %)", "10 décembre 2026, **3 stations d'environ 10 min**, **quitus : valider 2 stations sur 3**"]])),
]
TRAPS = [
 "On commence toujours le testing par la cotation 3.",
 "Pas de 4− ni de 5− : on n'affine que jusqu'à 3.",
 "Testing fiable sous 3, peu sensible pour 4 et 5.",
]
RETENIR = [
 "MRC : 2 sans pesanteur, 3 contre pesanteur, 4 contre résistance.",
 "Intra-observateur bon, inter-observateur moins bon.",
 "Sécurité : anticiper chutes, douleurs, peurs ; expliciter ses choix.",
]
