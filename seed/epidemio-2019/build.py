"""Annales d'épidémiologie 2019-2020 (UE MAWA0040, Master 1, Grenoble), Drive du tutorat « Méthodologie en recherche épidémiologique / Annales / 2019 ».
- Examen du 19/12/2019 (session 1) : 34 questions en 3 exercices -> 3 dossiers progressifs. Pas de corrigé : correction rédigée par Claude, items discutables signalés « Point discuté ».
- Contrôle continu du 14/11/2019 : 20 questions isolées, corrigé fourni avec le sujet (« CC : 1. CDE … »), suivi sauf la Q15 (item inversé).
Usage : python3 build.py <fichier SQL de sortie>"""
import json, sys, uuid
BANK = "3cca24cb-07a1-485a-aa1b-238ff6da9339"
SRC_EX = "Annales des profs · Épidémiologie M1 2019-2020"
SRC_CC = "Annales des profs · Épidémiologie M1 2019-2020 (contrôle continu)"
TAG_EX = "Épidémio 2019-2020"
TAG_CC = "Épidémio 2019-2020 · Contrôle continu"
IMG = "/annales-epidemio/"
T, F = True, False

cases = {
"ex1": ("Épidémio 2019 · Exercice 1 : facteurs de risque non contrôlés et mortalité dans le diabète de type 2",
"""Annale Master 1 UE MAWA0040 « Méthodes en épidémiologie », examen du 19 décembre 2019, session 1 (questions 1 à 15). Énoncé tiré de Rawshani et al., N Engl J Med 2018;379:633-644 (certains aspects simplifiés).

Une étude a été réalisée pour estimer l'effet du contrôle de certains facteurs de risque sur la survenue des décès et des événements cardiovasculaires chez des patients atteints de diabète de type 2.

L'étude a porté sur 1 627 044 personnes : 271 174 patients atteints de diabète de type 2, identifiés à partir d'un registre de patients diabétiques, ont été appariés sur l'âge, le sexe et le lieu de résidence à 1 355 870 personnes contrôles (5 contrôles par cas) indemnes de diabète, sélectionnées aléatoirement dans la population suédoise.

Après leur inclusion, les personnes étaient suivies jusqu'à l'apparition d'un des événements étudiés ou jusqu'au 31/12/2013.

Événements étudiés : décès toutes causes, infarctus du myocarde, accident vasculaire cérébral, hospitalisation pour insuffisance cardiaque. Leur survenue était identifiée à partir des dossiers médicaux des hôpitaux.

Analyse statistique :
- Première analyse : plusieurs modèles multivariés (modèles de Cox) pour estimer l'association entre le nombre de facteurs de risque non contrôlés chez les diabétiques de type 2 et chacun des événements, par rapport aux personnes contrôles. La variable comprenait 7 catégories : personne contrôle, diabétique avec 0 facteur de risque non contrôlé, … jusqu'à diabétique avec 5 facteurs non contrôlés. Les 5 facteurs : hémoglobine glyquée (normale < 7 %), pression artérielle (normale < 140 mm Hg systolique et < 80 mm Hg diastolique), albuminurie (normale : 0), tabagisme (normale : non-fumeur), LDL cholestérol (normal < 2,5 mmol/L).
- Les modèles étaient ajustés sur le statut socio-économique (revenu, statut marital, statut d'immigrant, niveau d'éducation) et sur des pathologies dépendant de l'événement : décès toutes causes → maladie coronaire et insuffisance cardiaque ; infarctus → fibrillation auriculaire et insuffisance cardiaque ; AVC → fibrillation auriculaire, insuffisance cardiaque et maladie coronarienne ; hospitalisation pour insuffisance cardiaque → fibrillation auriculaire, insuffisance cardiaque.
- Pour chaque événement, un modèle multivarié différent pour chaque classe d'âge (< 55 ans, 55-64 ans, 65-79 ans, ≥ 80 ans).
- Seconde analyse : même type de modèle, mais l'association entre chacun des 5 facteurs de risque et chacun des événements était modélisée par des splines cubiques.

Figure 1 : hazard ratios ajustés de décès toutes causes selon le nombre de facteurs de risque non contrôlés chez les diabétiques de type 2, par rapport aux contrôles, selon la classe d'âge.
Figure 2 : hazard ratios ajustés de décès toutes causes selon la valeur de l'hémoglobine glyquée, de la pression artérielle systolique et du LDL cholestérol (splines).""",
 IMG + "diabete-figure-1.jpg|" + IMG + "diabete-figure-2.jpg"),
"ex2": ("Épidémio 2019 · Exercice 2 : méta-analyse, troubles hypertensifs de la grossesse et rétinopathie du prématuré",
"""Annale Master 1 UE MAWA0040 « Méthodes en épidémiologie », examen du 19 décembre 2019, session 1 (questions 16 à 24).

Une revue systématique avec méta-analyse publiée en 2017 visait à évaluer l'association entre les troubles hypertensifs de la grossesse et le risque de développement d'une rétinopathie du prématuré (ROP).

Les auteurs ont interrogé avec une requête de mots clés les bases The Cochrane Library, MEDLINE, EMBASE et Web of Science.

Les figures de l'article (diagramme de sélection des études, forest plot, analyse de l'hétérogénéité, funnel plot) sont données avec les questions qui s'y rapportent.""", None),
"ex3": ("Épidémio 2019 · Exercice 3 : exposition professionnelle des parents aux champs électromagnétiques et leucémies de l'enfant",
"""Annale Master 1 UE MAWA0040 « Méthodes en épidémiologie », examen du 19 décembre 2019, session 1 (questions 25 à 34). Énoncé élaboré à partir de Hug et al., Am J Epidemiol 2010;171:27-35 (certains points modifiés).

Les champs électromagnétiques de très faible fréquence sont classés cancérogènes possibles (groupe 2B) par le Centre international de recherche sur le cancer. Des études ont montré une augmentation du risque de leucémie chez des enfants exposés à des champs au-dessus de 0,3-0,4 µT. En dehors de l'exposition des enfants eux-mêmes, l'exposition des parents avant la conception ou pendant la grossesse pourrait jouer un rôle dans les cancers de l'enfant.

Les auteurs ont réalisé une étude cas-témoins pour estimer l'association entre l'exposition professionnelle des parents aux champs électromagnétiques de très faible fréquence et la survenue de leucémies aiguës chez leurs enfants.

Les cas étaient les enfants atteints de leucémie aiguë, obtenus à partir du registre allemand des cancers de l'enfant, qui inclut l'ensemble des cas incidents de cancer chez les enfants. Pour chaque cas, un témoin apparié sur le sexe et l'année de naissance a été recruté en population générale.

Les données ont été recueillies par questionnaires et interviews téléphoniques avec les parents, qui devaient notamment renseigner l'ensemble des professions qu'ils avaient exercées. L'exposition moyenne aux champs électromagnétiques était estimée par un groupe d'experts de l'évaluation des expositions professionnelles pour chaque type de profession, puis catégorisée en 6 classes.

Première analyse : régression logistique incluant le statut socio-économique (élevé ou autre), le type de zone d'habitation (urbaine, rurale, mixte) et la catégorie d'exposition professionnelle. Risque alpha : 5 %.""", None),
}

Q = []
def q(num, case, stem, opts, g, img=None):
    Q.append((num, case, stem, opts, g, img))

# ---------- EXERCICE 1 ----------
q(1,"ex1","Il s'agit d'une étude :",[
("Randomisée",F,"Faux : le diabète et ses facteurs de risque ne sont pas attribués par tirage au sort."),
("Cas-témoins",F,"Faux : on ne recrute pas sur la maladie (décès, événement) ; on recrute des diabétiques (exposés) et des contrôles non diabétiques, puis on les suit."),
("Appariée",T,"Vrai : chaque diabétique est apparié sur l'âge, le sexe et le lieu de résidence à 5 contrôles."),
("Expérimentale",F,"Faux : étude observationnelle, sans intervention des chercheurs."),
("De cohorte",T,"Vrai : cohorte exposés (diabétiques) / non exposés (contrôles) suivie jusqu'aux événements ou jusqu'au 31/12/2013."),
],"Cohorte exposés-non exposés appariée : on part de l'exposition (diabète) et on suit la survenue des événements.")

q(2,"ex1","Dans cette étude, la date du 31/12/2013 correspond à :",[
("La date de point",T,"Vrai : date de fin de l'étude, au-delà de laquelle on ne tient plus compte des informations."),
("La date des dernières nouvelles pour tous les individus",F,"Faux : la date des dernières nouvelles est propre à chacun (date de l'événement, du décès, de la perte de vue, ou date de point pour les exclus vivants)."),
("La date d'entrée dans la cohorte",F,"Faux : c'est la date de fin du suivi."),
("La date à laquelle tous les individus exclus vivants sont perdus de vue",F,"Faux : un exclu vivant est suivi jusqu'à la date de point sans événement ; ce n'est pas un perdu de vue."),
("La date au-delà de laquelle on arrête de tenir compte des informations sur les individus pour l'analyse",T,"Vrai : c'est la définition de la date de point."),
],"Date de point = date de fin de l'étude, commune à tous ; date des dernières nouvelles = propre à chaque individu.")

q(3,"ex1","Les données de cette étude permettent d'estimer :",[
("L'incidence du diabète de type 2 dans la population générale",F,"Faux : les diabétiques sont recrutés déjà malades dans un registre, et les contrôles sont choisis indemnes de diabète."),
("L'incidence des accidents vasculaires cérébraux dans la population générale",F,"Faux : la population étudiée (diabétiques + contrôles appariés sur eux) n'est pas représentative de la population générale."),
("Le taux de mortalité toutes causes chez des patients atteints de diabète de type 2",T,"Vrai : les diabétiques sont suivis, on connaît les décès et les personnes-temps."),
("Le taux de mortalité par insuffisance cardiaque dans la population générale",F,"Faux : l'événement étudié est l'hospitalisation pour insuffisance cardiaque, pas le décès par insuffisance cardiaque, et la population n'est pas la population générale."),
("L'incidence du diabète de type 2 parmi les patients ayant eu un infarctus du myocarde",F,"Faux : le diabète est l'exposition de départ, pas un événement suivi."),
],"On peut estimer des taux dans les groupes suivis (diabétiques, contrôles), pas dans la population générale.")

q(4,"ex1","Les mesures d'association suivantes peuvent être estimées à partir de cette étude :",[
("Hazard ratio brut estimant l'association entre la valeur de l'hémoglobine glyquée et la survenue d'accident vasculaire cérébral",T,"Vrai : l'hémoglobine glyquée est mesurée chez les diabétiques et l'AVC est un événement suivi (c'est l'objet de la seconde analyse) ; un HR brut est toujours calculable."),
("Rapport de prévalence ajusté estimant l'association entre le sexe et les décès toutes causes",F,"Faux : dans une cohorte, les décès sont des événements incidents ; on estime un HR, pas un rapport de prévalence."),
("Hazard ratio ajusté estimant l'association entre le lieu de résidence et les décès toutes causes",T,"Point discuté. Vrai : dans une cohorte appariée sur l'exposition, l'appariement rend le lieu de résidence indépendant du diabète, mais son lien avec les décès reste estimable. C'est en cas-témoins que l'on ne peut plus étudier un facteur d'appariement ; un correcteur pourrait toutefois appliquer cette règle ici."),
("Hazard ratio ajusté estimant l'association entre la valeur de la pression artérielle systolique et les décès toutes causes",T,"Vrai : c'est la figure 2 (seconde analyse)."),
("Hazard ratio brut estimant l'association entre la valeur du LDL cholestérol et les décès toutes causes",T,"Vrai : les données le permettent (la figure 2 en donne la version ajustée)."),
],"Une cohorte permet d'estimer des HR, bruts ou ajustés, pour toute variable recueillie avant les événements.")

q(5,"ex1","Le recrutement de 5 personnes contrôles au lieu d'une seule par patient diabétique de type 2 a permis :",[
("D'augmenter la puissance statistique",T,"Vrai : plus de non-exposés, donc des estimations plus précises (gain de puissance jusqu'à 4-5 contrôles par cas environ)."),
("De limiter les biais de sélection",F,"Faux : le nombre de contrôles ne change pas la façon dont ils sont choisis."),
("De limiter le biais d'attrition",F,"Faux : l'attrition (perdus de vue) dépend du suivi, pas du nombre de contrôles."),
("De limiter les facteurs de confusion",F,"Faux : c'est l'appariement (sur l'âge, le sexe, le lieu), pas le nombre de contrôles, qui limite la confusion."),
("De limiter l'inflation du risque alpha",F,"Faux : l'inflation du risque alpha vient des comparaisons multiples."),
],"Plusieurs contrôles par exposé : gain de puissance, rien de plus.")

q(6,"ex1","L'appariement réalisé dans cette étude a permis de prendre en compte :",[
("Une interaction entre l'âge et la valeur d'hémoglobine glyquée",F,"Faux : l'appariement contrôle la confusion, il n'étudie pas une interaction."),
("Le facteur de confusion lieu de résidence",T,"Vrai : facteur d'appariement."),
("Le facteur de confusion sexe",T,"Vrai : facteur d'appariement."),
("Une interaction entre le sexe et la valeur d'hémoglobine glyquée",F,"Faux : même raison que pour l'âge."),
("Le facteur de confusion lié à la présence d'une fibrillation auriculaire",F,"Faux : la fibrillation auriculaire n'est pas un facteur d'appariement ; elle est prise en compte par ajustement dans certains modèles."),
],"L'appariement porte sur l'âge, le sexe et le lieu de résidence : il neutralise ces facteurs de confusion.")

q(7,"ex1","La méthode retenue pour enregistrer la survenue des événements cardiovasculaires (accidents vasculaires cérébraux, infarctus du myocarde, hospitalisation pour insuffisance cardiaque) peut être à l'origine :",[
("De perdus de vue",F,"Faux : les perdus de vue sont des personnes dont on n'a plus de nouvelles ; la source des données ne les crée pas."),
("D'un biais de sélection",F,"Faux : elle ne change pas qui entre dans l'étude."),
("D'un biais dans l'estimation de l'association entre le nombre de facteurs de risque non contrôlés et les décès toutes causes",F,"Faux : cette association porte sur les décès, pas sur les événements cardiovasculaires."),
("D'une augmentation de la puissance statistique de l'étude",F,"Faux."),
("D'un biais de classement",T,"Vrai : les dossiers hospitaliers manquent les événements non hospitalisés et peuvent contenir des erreurs de codage, d'où une erreur de classement sur l'événement."),
],"Recueil des événements dans les dossiers hospitaliers : risque d'erreur de mesure (biais de classement) de ces événements.")

q(8,"ex1","Dans cette étude, la survenue des décès au cours du suivi :",[
("Est considérée comme une censure",T,"Vrai : pour l'analyse des événements cardiovasculaires, un décès d'une autre cause arrête l'observation (censure)."),
("Est à l'origine de perdus de vue",F,"Faux : un décédé n'est pas perdu de vue : on connaît son devenir."),
("Est à l'origine d'un biais de sélection",F,"Faux."),
("Est l'un des événements étudiés",T,"Vrai : le décès toutes causes est un des événements."),
("Diminue la puissance statistique de l'étude",F,"Faux : le décès est un événement (il apporte de l'information) ; il raccourcit seulement le suivi pour les autres événements."),
],"Le décès est un événement étudié, et une censure dans l'analyse des autres événements.")

q(9,"ex1","Les auteurs ont limité l'effet des facteurs de confusion potentiels en utilisant :",[
("Des modèles ajustés sur des facteurs de confusion potentiels",T,"Vrai : statut socio-économique et pathologies associées."),
("Des analyses multivariées",T,"Vrai : modèles de Cox multivariés."),
("Le recrutement des patients diabétiques de type 2 à partir d'un registre",F,"Faux : c'est un mode de recrutement, il ne traite pas la confusion."),
("Le recueil des événements cardiovasculaires à partir de dossiers médicaux",F,"Faux : mode de mesure de l'événement."),
("Un appariement des patients diabétiques de type 2 avec des personnes contrôles issues de la population générale",T,"Vrai : appariement sur l'âge, le sexe et le lieu de résidence."),
],"Confusion : appariement à la conception, ajustement (analyse multivariée) à l'analyse.")

q(10,"ex1","Le modèle statistique utilisé pour expliquer l'événement accident vasculaire cérébral permet d'estimer des hazard ratios. Un hazard ratio correspond à un rapport :",[
("D'incidence cumulée",F,"Faux : c'est le risque relatif."),
("De taux d'incidence instantanée",T,"Vrai : rapport des fonctions de risque instantané (hazard) entre deux groupes."),
("De prévalence",F,"Faux."),
("De risque relatif",F,"Faux : le risque relatif est un rapport d'incidences cumulées ; le HR en est proche mais différent."),
("D'odds",F,"Faux : c'est l'odds ratio (régression logistique)."),
],"Modèle de Cox → hazard ratio = rapport de taux d'incidence instantanés.")

q(11,"ex1","D'après les résultats présentés sur la figure 1 :",[
("La catégorie de référence des hazard ratios correspond aux patients diabétiques de type 2 sans facteur de risque non contrôlé",F,"Faux : la référence est le groupe des contrôles non diabétiques (« Reference » sur la ligne Control)."),
("Parmi les personnes âgées de moins de 55 ans, la mortalité est supérieure chez les patients diabétiques de type 2 sans facteur de risque non contrôlé par rapport aux personnes non diabétiques",F,"Faux : HR 1,29 (0,94-1,77), l'intervalle contient 1 : différence non significative."),
("Sept modèles multivariés différents ont été réalisés pour obtenir ces résultats",F,"Faux : un modèle par classe d'âge, soit 4 modèles ; les 7 catégories sont celles d'une même variable."),
("Parmi les patients diabétiques de type 2 ayant 5 facteurs de risque non contrôlés, la mortalité est supérieure chez les patients âgés de moins de 55 ans par rapport à ceux âgés de plus de 80 ans",T,"Point discuté. Vrai si l'on parle de surmortalité relative : HR 4,99 avant 55 ans contre 1,39 après 80 ans, chacun par rapport aux contrôles du même âge. La mortalité absolue n'est pas donnée par la figure (et elle est bien sûr plus élevée après 80 ans) : un correcteur strict compterait l'item faux."),
("La classe d'âge est l'une des variables de chaque modèle",F,"Faux : les modèles sont réalisés séparément dans chaque classe d'âge (stratification) ; la classe d'âge n'est donc pas une variable du modèle."),
],"Les HR sont calculés par rapport aux contrôles du même âge, dans un modèle par classe d'âge.", IMG + "diabete-figure-1.jpg")

q(12,"ex1","Dans la figure 1, les auteurs rapportent un hazard ratio de décès toutes causes de 1,39 (IC 95 % : 0,51-3,80) chez les patients diabétiques de type 2 ayant 5 facteurs de risque non contrôlés par rapport aux personnes contrôles, parmi les patients âgés de plus de 80 ans, et un hazard ratio de 4,99 (IC 95 % : 3,43-7,27) chez les patients âgés de moins de 55 ans. D'après ces résultats et en considérant que ces valeurs de hazard ratio sont significativement différentes, vous pouvez affirmer :",[
("Que la fréquence des décès toutes causes augmente avec le nombre de facteurs de risque non contrôlés",F,"Faux : ces deux résultats portent sur le même nombre de facteurs (5) ; ils ne disent rien d'un gradient selon le nombre de facteurs."),
("Que le fait d'avoir 5 facteurs de risque non contrôlés n'a pas le même effet sur la fréquence des décès toutes causes selon la classe d'âge",T,"Vrai : l'effet diffère selon l'âge, c'est une modification d'effet."),
("Qu'il y a une interaction entre les personnes contrôles et les patients diabétiques de type 2",F,"Faux : une interaction se définit entre une exposition et un tiers facteur (ici l'âge), pas entre deux groupes de comparaison."),
("Que le taux de mortalité instantané (décès toutes causes) est significativement supérieur chez les patients diabétiques de type 2 ayant 5 facteurs de risque non contrôlés par rapport aux personnes contrôles, pour toutes les classes d'âge",F,"Faux : après 80 ans, l'IC (0,51-3,80) contient 1 : non significatif."),
("Qu'il y a une interaction entre le fait d'avoir 5 facteurs de risque non contrôlés et la classe d'âge",T,"Vrai : HR significativement différents selon l'âge = interaction (modification de l'effet par l'âge)."),
],"Des HR significativement différents selon une variable traduisent une interaction (modification d'effet) avec cette variable.", IMG + "diabete-figure-1.jpg")

q(13,"ex1","Dans le modèle multivarié expliquant l'événement accident vasculaire cérébral, l'association entre le nombre de facteurs de risque non contrôlés et les accidents vasculaires cérébraux peut être expliquée par :",[
("L'effet du lieu de résidence",F,"Faux : le lieu de résidence est un facteur d'appariement, sa confusion est neutralisée."),
("Le facteur de confusion fibrillation auriculaire",F,"Faux : le modèle AVC est ajusté sur la fibrillation auriculaire."),
("Le facteur de confusion hospitalisation pour une insuffisance cardiaque",F,"Faux : le modèle AVC est ajusté sur l'insuffisance cardiaque."),
("Un facteur de confusion non pris en compte dans l'étude",T,"Vrai : une confusion résiduelle par un facteur non mesuré reste toujours possible dans une étude observationnelle."),
("Le facteur de confusion accident vasculaire cérébral",F,"Faux : l'AVC est l'événement étudié, il ne peut pas être son propre facteur de confusion."),
],"Après ajustement et appariement, reste la confusion résiduelle par des facteurs non mesurés.")

q(14,"ex1","À la lecture de la figure 2, vous pouvez affirmer que :",[
("L'association entre la valeur de l'hémoglobine glyquée et l'événement étudié est linéaire",F,"Faux : les courbes ne sont pas des droites (splines cubiques, formes en J ou en U)."),
("La pression artérielle systolique a été modélisée en considérant des catégories de pression artérielle systolique",F,"Faux : elle a été modélisée en continu par des splines cubiques (courbe continue, pas de marches)."),
("Une valeur de pression artérielle systolique inférieure à 100 mm Hg augmente le taux de mortalité instantané",T,"Point discuté. Vrai d'après l'article d'origine : la relation entre pression systolique et décès est en J, avec un HR supérieur à 1 aux valeurs basses. Sur la photocopie, les trois courbes ne sont pas légendées, ce qui rend la lecture incertaine."),
("Il existe une interaction entre l'effet de l'hémoglobine glyquée et l'effet de la pression artérielle systolique",F,"Faux : chaque facteur est modélisé séparément ; aucune interaction n'est testée ni montrée."),
("L'événement étudié est le décès lié au diabète de type 2",F,"Faux : décès toutes causes (« Death from Any Cause »)."),
],"Splines cubiques : relation continue et non linéaire, ici en J ou en U.", IMG + "diabete-figure-2.jpg")

q(15,"ex1","Au vu de l'énoncé et des résultats, les arguments en faveur d'une relation causale entre le fait d'avoir 5 facteurs de risque non contrôlés chez les patients diabétiques de type 2 et les décès toutes causes comprennent :",[
("Preuve expérimentale",F,"Faux : étude observationnelle."),
("Respect de la séquence temporelle",T,"Vrai : cohorte, les facteurs de risque sont connus à l'inclusion, avant les décès."),
("Spécificité de l'association",F,"Faux : décès toutes causes, et ces facteurs sont liés à bien d'autres événements."),
("Analogie",F,"Faux : rien dans l'énoncé."),
("Constance de l'association",F,"Faux : la constance (cohérence) se juge sur plusieurs études concordantes ; une seule étude est présentée, et l'association n'est même pas significative après 80 ans."),
],"Critères de Bradford Hill : ici seule la séquence temporelle est démontrée (on pourrait ajouter un gradient dose-effet, non proposé).")

# ---------- EXERCICE 2 ----------
q(16,"ex2","Afin d'identifier les études pouvant répondre à cet objectif, les auteurs expliquent utiliser une requête comportant un certain nombre de mots clés dans les bases bibliographiques suivantes : The Cochrane Library, MEDLINE, EMBASE et Web of Science. Pour diminuer le risque de biais dans leur stratégie globale de recherche, les auteurs peuvent :",[
("Analyser les abstracts de congrès médicaux spécifiques du sujet pour repérer des études non publiées",T,"Vrai : littérature grise, limite le biais de publication."),
("Contacter les experts du domaine pour repérer des études non publiées",T,"Vrai : même objectif."),
("Restreindre la requête aux seuls essais cliniques",F,"Faux : restreindre augmente le risque de passer à côté d'études ; ici la question est étiologique, les études sont observationnelles."),
("Restreindre la requête aux articles publiés en anglais",F,"Faux : crée un biais de langue."),
("Restreindre la requête aux articles publiés dans les journaux avec relecture par des pairs",F,"Faux : exclut la littérature grise, augmente le biais de publication."),
],"Recherche exhaustive : plusieurs bases, littérature grise, experts, sans restriction de langue.")

q(17,"ex2","À la lecture de cette figure (diagramme de sélection des études), vous pouvez dire que :",[
("351 références ont été repérées par la stratégie de recherche",T,"Point discuté. Vrai pour la stratégie globale : 339 par les bases de données + 12 par d'autres sources = 351. Faux si l'on ne compte que la requête dans les bases (339)."),
("317 références ont fait l'objet d'un tri rapide sur titre et résumé",T,"Vrai : « Records screened (n = 317) »."),
("296 références ont été exclues après lecture de l'article entier",F,"Faux : ces 296 ont été exclues au tri sur titre et résumé ; après lecture complète (21 articles), 8 ont été exclus."),
("2 articles ont été exclus car rapportant les résultats d'études déjà considérées",T,"Vrai : « Overlapped participant (n = 2) »."),
("13 études qualitatives ont été incluses",F,"Faux : 13 études incluses dans la synthèse qualitative (descriptive) ; ce ne sont pas des « études qualitatives »."),
],"Diagramme PRISMA : identification → tri sur titre et résumé → éligibilité sur texte intégral → inclusion.", IMG + "retino-flow.jpg")

q(18,"ex2","Les auteurs présentent les résultats de leur méta-analyse (figure 2 : « Association between any stage retinopathy of prematurity and hypertensive disorders in pregnancy »). À la lecture de cette figure, vous pouvez en déduire que :",[
("11 études ont été incluses dans la méta-analyse",F,"Faux : 10 lignes d'études dans le forest plot (df = 9 pour le test d'hétérogénéité)."),
("Aucune étude incluse ne montrait d'association significative entre la rétinopathie du prématuré et les troubles hypertensifs de la grossesse",F,"Faux : plusieurs IC ne contiennent pas 1 (Mehmet, O'zkan, Shah, Yang, Zayed vers une hausse ; Fortes, Seiberth, Yu vers une baisse)."),
("La méta-analyse concernait un total de 100 patients",F,"Faux : 100,0 % est la somme des poids, pas un effectif."),
("L'étude d'O'zkan était de meilleure qualité méthodologique que les autres études",F,"Faux : son poids (14,3 %) reflète sa précision (petit écart-type), pas sa qualité méthodologique."),
("L'étude de Fortes a le moins influencé les résultats de la méta-analyse",T,"Vrai : plus petit poids (5,9 %)."),
],"Dans un forest plot, le poids reflète la précision (inverse de la variance), pas la qualité.", IMG + "retino-forest.jpg")

q(19,"ex2","Dans cette même figure 2, le rapport des cotes (odds ratio) de 1,12 qui a été calculé par un modèle à effets aléatoires :",[
("Correspond à l'estimation du rapport des cotes réel supposé commun à l'ensemble des études incluses",F,"Faux : c'est l'hypothèse du modèle à effets fixes ; le modèle à effets aléatoires estime la moyenne d'effets qui varient d'une étude à l'autre."),
("N'est pas statistiquement significatif car compris entre les bornes de l'intervalle de confiance [0,90-1,40]",F,"Faux : une estimation est toujours dans son propre IC ; c'est la présence de 1 dans l'IC qui compte."),
("N'est pas statistiquement significatif car le losange noir chevauche le segment vertical d'abscisse 1",T,"Vrai : le losange (IC 0,90-1,40) croise 1 ; p = 0,31."),
("N'est pas statistiquement significatif car I² = 93 %",F,"Faux : I² mesure l'hétérogénéité, pas la significativité de l'effet global."),
("Toutes les autres réponses sont fausses",F,"Faux : une des propositions précédentes est juste."),
],"Effets aléatoires = moyenne d'effets différents ; significativité lue sur l'IC (ou le p du test de l'effet global).", IMG + "retino-forest.jpg")

q(20,"ex2","Les auteurs commentent ce rapport des cotes avec la phrase « Substantial heterogeneity existed in this estimate ». Ce constat est suggéré par :",[
("Les poids différents pris par les études dans la méta-analyse",F,"Faux : les poids reflètent la taille et la précision des études, pas l'hétérogénéité."),
("L'absence de répartition symétrique autour du segment vertical d'abscisse 1 des rapports de cotes de chacune des études incluses",F,"Faux : la symétrie autour de 1 n'a pas de sens ; l'hétérogénéité se juge sur la dispersion des résultats entre eux."),
("Le I² égal à 93 %",T,"Vrai : I² > 75 % = hétérogénéité importante (test du chi-deux p < 0,00001)."),
("Le faible chevauchement des intervalles de confiance",T,"Vrai : des IC qui ne se recouvrent pas traduisent des résultats incompatibles entre eux."),
("Le faible chevauchement des segments de droite dans la partie la plus à droite de la figure 2",T,"Vrai : ces segments sont les IC représentés graphiquement."),
],"Hétérogénéité : I², test Q (chi-deux), et IC qui se recouvrent mal.", IMG + "retino-forest.jpg")

q(21,"ex2","Afin d'investiguer cette hétérogénéité, les auteurs présentent le tableau ci-dessus (OR poolés et hétérogénéité selon le schéma d'étude : rétrospectif ou prospectif). L'analyse réalisée ici est :",[
("Une analyse en sous-groupe",T,"Vrai : méta-analyses séparées selon le type d'étude (6 rétrospectives, 4 prospectives)."),
("Une analyse de sensibilité",F,"Faux : une analyse de sensibilité refait l'analyse en retirant certaines études (par exemple celles à haut risque de biais) pour tester la robustesse du résultat."),
("Une méta-régression",F,"Faux : la méta-régression modélise l'effet en fonction d'une ou plusieurs covariables d'étude par régression."),
("Une analyse restrictive",F,"Faux : terme non standard ici."),
("Toutes les propositions précédentes sont fausses",F,"Faux : une des propositions est juste."),
],"Résultats présentés séparément par catégorie d'études = analyse en sous-groupes.", IMG + "retino-sousgroupes.jpg")

q(22,"ex2","Dans la partie résultats, les auteurs proposent également la figure ci-dessus (SE du log(OR) en fonction de l'OR de chaque étude). Cette figure :",[
("Est un « forest plot »",F,"Faux : c'est un funnel plot (graphique en entonnoir)."),
("Représente chaque étude incluse dans la méta-analyse par un point blanc cerclé de noir",T,"Vrai : chaque cercle est une étude (OR en abscisse, erreur standard en ordonnée)."),
("Permet de discuter d'une éventuelle association entre les résultats des études et le fait qu'elles aient été incluses dans la revue systématique",T,"Vrai : c'est le principe du biais de publication (les études publiées, donc retrouvées, dépendent de leurs résultats)."),
("Est un outil d'évaluation du risque de biais de publication",T,"Vrai : une asymétrie de l'entonnoir évoque un biais de publication."),
("Est un nuage de points",T,"Vrai : le funnel plot est un nuage de points."),
],"Funnel plot : un point par étude, asymétrie → suspicion de biais de publication.", IMG + "retino-funnel.jpg")

q(23,"ex2","Le niveau de preuve d'une revue systématique peut être analysé par :",[
("PRISMA",F,"Faux : recommandations pour rédiger une revue systématique (qualité du rapport), pas pour grader la preuve."),
("GRADE",T,"Vrai : système de gradation du niveau de preuve et de la force des recommandations."),
("PRESS",F,"Faux : grille de relecture des stratégies de recherche bibliographique."),
("QUIPS",F,"Faux : outil d'évaluation du risque de biais des études pronostiques."),
("CONSORT",F,"Faux : recommandations pour rédiger un essai randomisé."),
],"GRADE = niveau de preuve ; PRISMA, CONSORT, STROBE = qualité du rapport.")

q(24,"ex2","Comparativement à chacune des études incluses dans une revue systématique, une méta-analyse :",[
("Permet d'augmenter la puissance statistique pour répondre à la question de recherche",T,"Vrai : regroupe plus de sujets."),
("Permet d'augmenter la précision des résultats",T,"Vrai : intervalle de confiance plus étroit."),
("Permet de mieux discuter de la généralisation des effets constatés",T,"Vrai : études de populations et de contextes variés."),
("Permet d'estimer un effet global (ou une moyenne d'effets) dénué de biais",F,"Faux : elle hérite des biais des études incluses et peut subir le biais de publication."),
("N'est pas soumise aux erreurs dues aux fluctuations d'échantillonnage",F,"Faux : elle les réduit sans les supprimer (il reste un IC)."),
],"Méta-analyse : plus de puissance et de précision, meilleure généralisation, mais pas de suppression des biais.")

# ---------- EXERCICE 3 ----------
q(25,"ex3","Les auteurs ont choisi de réaliser une étude cas-témoins plutôt qu'une étude de cohorte en raison :",[
("De la faible fréquence des leucémies aiguës",T,"Vrai : maladie rare → cas-témoins."),
("De la durée de latence importante entre l'exposition aux champs électromagnétiques et la possible survenue de leucémies aiguës",T,"Vrai : une cohorte devrait suivre les enfants pendant des années."),
("De l'objectif étiologique de l'étude",F,"Faux : cohorte et cas-témoins sont tous deux des études étiologiques."),
("De l'utilisation de données provenant de la population générale",F,"Faux : sans rapport avec le choix du schéma."),
("Du recueil de données à partir de questionnaires",F,"Faux : c'est une conséquence du schéma, pas sa justification."),
],"Maladie rare et latence longue : indications de l'étude cas-témoins.")

q(26,"ex3","Par rapport à l'étude cas-témoins qui a été réalisée, la réalisation d'une étude de cohorte prospective aurait présenté :",[
("L'avantage de pouvoir mesurer plus précisément les expositions",T,"Vrai : exposition mesurée au moment où elle a lieu, éventuellement par des mesures objectives."),
("L'inconvénient d'un suivi de plusieurs années des participants",T,"Vrai."),
("L'avantage d'un biais de mémorisation limité",T,"Vrai : l'exposition est recueillie avant la maladie."),
("L'inconvénient de nécessiter un échantillon de taille importante",T,"Vrai : maladie rare, il faudrait suivre énormément d'enfants."),
("L'avantage de respecter la séquence temporelle entre l'exposition et la maladie",T,"Vrai : l'exposition est connue avant la survenue de la maladie."),
],"La cohorte prospective mesure mieux l'exposition et respecte la temporalité, mais elle est longue et lourde pour une maladie rare.")

q(27,"ex3","La régression logistique qui a été réalisée permettait :",[
("De prendre en compte des facteurs de confusion",T,"Vrai : ajustement sur le statut socio-économique et la zone d'habitation."),
("De prendre en compte un biais de sélection",F,"Faux : un modèle ne corrige pas un biais de sélection."),
("De calculer le risque pour un enfant d'être atteint d'une leucémie",F,"Faux : en cas-témoins, la proportion de cas est fixée par le schéma ; on ne peut pas estimer de risque absolu."),
("D'estimer des hazard ratios",F,"Faux : la régression logistique donne des odds ratios."),
("D'estimer des mesures d'association ajustées",T,"Vrai : OR ajustés."),
],"Régression logistique : OR ajustés sur les facteurs de confusion mesurés.")

q(28,"ex3","La régression logistique qui a été réalisée incluait comme variables indépendantes :",[
("Le sexe",F,"Faux : facteur d'appariement, non cité parmi les variables du modèle."),
("Le statut socio-économique",T,"Vrai."),
("Le statut cas ou témoin",F,"Faux : c'est la variable dépendante (expliquée)."),
("Le type d'habitation",T,"Vrai : type de zone d'habitation."),
("La catégorie d'exposition aux champs électromagnétiques",T,"Vrai : exposition étudiée."),
],"Variable dépendante = cas ou témoin ; variables indépendantes = exposition et facteurs d'ajustement.")

q(29,"ex3","Le résultat de la régression logistique pour l'association entre l'exposition professionnelle des parents aux champs électromagnétiques de très faible fréquence et la survenue de leucémies aiguës chez leurs enfants était le suivant (tableau 1, mesure d'association ajustée) :\n- ≤ 0,2 µT : 1,0\n- > 0,2 µT : 0,85 (IC 95 % : 0,70-1,03)\n\nD'après les résultats du tableau 1 :",[
("Le risque absolu de leucémie aiguë est de 1,0",F,"Faux : 1,0 est la valeur de la catégorie de référence (OR = 1)."),
("L'exposition aux champs électromagnétiques de très faible fréquence ≤ 0,2 µT est la catégorie de référence pour la mesure d'association",T,"Vrai."),
("Il n'y a pas d'association entre la catégorie d'exposition professionnelle des parents (≤ 0,2 µT ou > 0,2 µT) et les leucémies aiguës chez leurs enfants",F,"Point discuté. Faux au sens strict : l'IC contient 1, l'association n'est pas statistiquement significative, mais on ne peut pas affirmer l'absence d'association. Certains corrigés acceptent cette formulation."),
("La mesure d'association obtenue est un hazard ratio",F,"Faux : odds ratio (régression logistique, cas-témoins)."),
("La mesure d'association obtenue prend en compte le facteur de confusion lié au type de zone d'habitation",T,"Vrai : variable incluse dans le modèle."),
],"OR ajusté = 0,85 (0,70-1,03) : non significatif, ajusté sur le statut socio-économique et la zone d'habitation.")

q(30,"ex3","Les auteurs ont réalisé une seconde analyse statistique (régression logistique) qui incluait en plus l'âge de la mère à la naissance de l'enfant comme variable indépendante. Mesure d'association ajustée obtenue (tableau 2) :\n- ≤ 0,2 µT : 1,0\n- > 0,2 µT : 0,84 (IC 95 % : 0,68-1,02)\n\nL'âge de la mère :",[
("Est un facteur de confusion important",F,"Faux : l'OR passe de 0,85 à 0,84, ce qui est négligeable."),
("Est associé à une diminution de la survenue des leucémies aiguës chez les enfants",F,"Faux : on ne connaît pas l'OR de l'âge maternel."),
("Est associé à une augmentation des expositions aux champs électromagnétiques de très faible fréquence > 0,2 µT",F,"Faux : non renseigné."),
("Est à l'origine d'une interaction entre l'exposition professionnelle des parents et la survenue de leucémies aiguës chez leurs enfants",F,"Faux : une interaction se recherche par des analyses stratifiées ou un terme d'interaction, pas par un simple ajustement."),
("Toutes les autres propositions sont fausses",T,"Vrai."),
],"Ajouter une variable qui ne modifie pas l'OR : pas de confusion notable par cette variable.")

q(31,"ex3","Les auteurs ont calculé que la puissance statistique était de 94 % pour détecter une mesure d'association de 1,5 entre une exposition professionnelle des parents aux champs électromagnétiques de très faible fréquence supérieure à 0,2 µT et la survenue d'une leucémie aiguë chez les enfants. Vous pouvez affirmer que :",[
("La puissance statistique de l'étude est faible",F,"Faux : 94 % est une puissance élevée (on vise souvent ≥ 80-90 %)."),
("La probabilité de conclure à une association qui existe en réalité entre l'exposition et la survenue de leucémies aiguës chez les enfants est de 94 %",T,"Vrai, pour une association de 1,5 : c'est la définition de la puissance (1 − β)."),
("La probabilité de conclure à une association qui n'existe pas en réalité entre l'exposition étudiée et la survenue de leucémies aiguës chez les enfants est de 5 %",T,"Vrai : risque alpha fixé à 5 %."),
("La probabilité de ne pas conclure à une association qui existe en réalité entre l'exposition étudiée et la survenue de leucémies aiguës chez les enfants est de 6 %",T,"Vrai : risque β = 1 − 0,94 (pour un OR de 1,5)."),
("Toutes les autres propositions sont fausses",F,"Faux."),
],"Puissance = 1 − β (conclure à raison à une association) ; α = conclure à tort à une association.")

q(32,"ex3","La validité des résultats de cette étude peut être altérée par :",[
("Un biais lié aux perdus de vue",F,"Faux : pas de suivi dans une étude cas-témoins."),
("Un biais de Berkson",F,"Faux : biais propre aux témoins hospitaliers ; ici les témoins viennent de la population générale."),
("Le non-respect de la séquence temporelle entre l'exposition étudiée et la survenue des leucémies aiguës",T,"Point discuté. Vrai : les parents renseignaient toutes les professions exercées, y compris éventuellement après la naissance ou le diagnostic ; l'exposition retenue peut alors être postérieure à la maladie. Un correcteur pourrait attendre « toutes fausses »."),
("Un biais du travailleur sain",F,"Faux : ce biais concerne la comparaison de travailleurs à la population générale ; ici on compare des enfants malades et non malades."),
("Toutes les autres propositions sont fausses",F,"Faux si l'on retient le problème de temporalité."),
],"En cas-témoins, il faut s'assurer que l'exposition mesurée précède bien la maladie.")

q(33,"ex3","Les auteurs ont limité la présence d'un biais de classement par :",[
("Le recueil des données par un questionnaire",F,"Faux : le questionnaire auprès des parents expose au biais de mémorisation, donc de classement."),
("Le recrutement des témoins en population générale",F,"Faux : c'est une mesure contre le biais de sélection."),
("Le recours à un groupe d'experts spécialisés dans l'évaluation des expositions professionnelles pour déterminer l'exposition",T,"Vrai : l'exposition est attribuée de façon standardisée, à l'aveugle du statut cas ou témoin, selon la profession déclarée."),
("La sélection de cas hospitalisés",F,"Faux : les cas viennent d'un registre, et ce choix concerne la sélection."),
("Toutes les autres propositions sont fausses",F,"Faux."),
],"Biais de classement : mesurer l'exposition de façon objective et identique chez les cas et les témoins.")

q(34,"ex3","La confiance que l'on peut avoir dans les résultats de cette étude est :",[
("Augmentée par la puissance statistique élevée",T,"Vrai : un résultat non significatif avec 94 % de puissance rend peu probable une association de 1,5 ou plus."),
("Augmentée par l'inclusion des cas à partir d'un registre de cancers en population générale",T,"Vrai : registre exhaustif des cas incidents, ce qui limite le biais de sélection des cas."),
("Diminuée par l'absence de mesure individuelle de l'exposition",T,"Vrai : l'exposition est estimée par profession (matrice emploi-exposition), pas mesurée pour chaque parent : erreur de classement possible."),
("Diminuée par le recrutement des témoins en population générale",F,"Faux : des témoins en population générale sont un point fort (pas de biais de Berkson)."),
("Diminuée par l'absence de prise en compte des facteurs de confusion",F,"Faux : les OR sont ajustés (statut socio-économique, zone d'habitation, âge de la mère)."),
],"Points forts : puissance, registre exhaustif, témoins en population générale. Limite : exposition estimée par profession.")

# ---------- CONTRÔLE CONTINU (isolées) ----------
CC = []
def c(num, stem, opts, g): CC.append((num, stem, opts, g))

c(1,"Les mesures suivantes renseignent sur la fréquence d'une maladie :",[
("Le risque attribuable",F,"Faux : mesure d'impact d'une exposition."),
("Le risque relatif",F,"Faux : mesure d'association."),
("Le taux d'incidence brut",T,"Vrai."),
("Le taux d'incidence standardisé",T,"Vrai."),
("La prévalence",T,"Vrai."),
],"Fréquence : incidence (brute ou standardisée) et prévalence ; association : RR, OR, HR ; impact : risque attribuable.")

c(2,"L'incidence d'une maladie :",[
("Est une proportion",F,"Faux selon le corrigé : l'incidence est présentée comme un taux (nouveaux cas rapportés aux personnes-temps), même si l'incidence cumulée est une proportion."),
("Concerne la fréquence d'apparition des nouveaux cas",T,"Vrai : définition."),
("Dépend de la mortalité",F,"Faux : c'est la prévalence qui dépend de la durée de la maladie (guérison, décès)."),
("Est un taux",T,"Vrai : taux d'incidence."),
("Peut être estimée à partir d'une étude transversale",F,"Faux : l'étude transversale mesure la prévalence ; l'incidence demande un suivi."),
],"Incidence = nouveaux cas sur une période (taux) ; prévalence = cas présents à un instant (étude transversale).")

c(3,"Dans le suivi d'une cohorte dont l'objectif est de déterminer le taux d'incidence d'une maladie :",[
("La date de point correspond à la date de survenue de la maladie",F,"Faux : c'est la date de fin de l'étude, commune à tous."),
("La date des dernières nouvelles correspond à la date de recueil d'information la plus récente concernant l'état de santé",T,"Vrai."),
("Les individus qui refusent de continuer à participer à l'étude sont des perdus de vue",T,"Vrai : on n'a plus de nouvelles d'eux après leur sortie."),
("Un exclu vivant est un individu qui n'a pas encore subi l'événement à la fin de l'étude",T,"Vrai : suivi jusqu'à la date de point sans événement."),
("Un perdu de vue est un individu qui a quitté l'étude à une date à laquelle il n'avait pas encore subi l'événement",T,"Vrai."),
],"Date de point (fin d'étude), date des dernières nouvelles, perdus de vue et exclus vivants (tous deux censurés).")

c(4,"La valeur neutre qui indique une absence d'association entre une exposition et une maladie est :",[
("0 pour le risque relatif",F,"Faux : 1 pour les rapports (RR, OR, HR, rapport de prévalence)."),
("1 pour l'odds ratio",T,"Vrai."),
("1 pour l'excès de risque",F,"Faux : l'excès de risque est une différence, sa valeur neutre est 0."),
("0 pour le hazard ratio",F,"Faux : 1."),
("1 pour le rapport de prévalence",T,"Vrai."),
],"Rapports : valeur neutre 1 ; différences (excès de risque) : valeur neutre 0.")

c(5,"Dans un modèle additif, l'association entre une exposition et une maladie peut être estimée par :",[
("Un risque relatif",F,"Faux : mesure multiplicative (rapport)."),
("Un odds ratio",F,"Faux : rapport."),
("Un excès de risque",T,"Vrai : différence de risques, mesure additive."),
("Un rapport de prévalence",F,"Faux : rapport."),
("Une incidence cumulée",F,"Faux : mesure de fréquence, pas d'association."),
],"Modèle additif → différence de risques (excès de risque) ; modèle multiplicatif → rapports.")

c(6,"Une étude cas-cohorte :",[
("Implique d'utiliser les données d'une étude de cohorte déjà réalisée",T,"Vrai : elle est construite dans une cohorte."),
("Permet de calculer le risque relatif",T,"Vrai : la sous-cohorte tirée au sort représente toute la cohorte."),
("Présente moins de risque de biais de mémorisation par rapport à une étude cas-témoins classique",T,"Vrai : les expositions sont recueillies avant la maladie."),
("Définit les témoins par un échantillon d'individus restant dans la cohorte lors de l'apparition du cas",F,"Faux : c'est le cas-témoins niché (témoins tirés parmi les sujets à risque au moment de chaque cas) ; en cas-cohorte, la sous-cohorte est tirée au sort dès le début."),
("Respecte la temporalité entre l'exposition et la maladie",T,"Vrai."),
],"Cas-cohorte : sous-cohorte aléatoire tirée au départ ; cas-témoins niché : témoins tirés au moment de chaque cas.")

c(7,"L'étude écologique :",[
("Est le type d'étude épidémiologique le moins exposé aux biais",F,"Faux : c'est au contraire l'une des plus exposées (biais écologique, confusion)."),
("Comprend un suivi individuel des participants",F,"Faux : l'unité d'analyse est le groupe."),
("Utilise des données agrégées au niveau de groupes de population",T,"Vrai : définition."),
("Peut présenter un biais d'agrégation",T,"Vrai : biais (erreur) écologique."),
("Reflète toujours l'association entre exposition et maladie existante au niveau individuel",F,"Faux : c'est justement l'erreur écologique."),
],"Étude écologique : données de groupes, génératrice d'hypothèses, exposée à l'erreur écologique.")

c(8,"Une étude cas-témoins dont l'objectif est d'estimer l'association entre l'exposition au benzène et la survenue de leucémie retrouve le résultat suivant : OR = 1,4 (IC 95 % : 0,9-1,9). Quelles sont les explications possibles de ce résultat ?",[
("Absence d'association entre l'exposition au benzène et la leucémie",T,"Vrai : l'IC contient 1."),
("Présence d'un facteur de confusion",T,"Vrai : une confusion peut masquer une vraie association."),
("Présence d'un biais de sélection",T,"Vrai : un mauvais choix des témoins peut rapprocher l'OR de 1."),
("Manque de puissance statistique",T,"Vrai : effectif peut-être insuffisant pour un OR de 1,4."),
("Présence d'un biais de classement",T,"Vrai : une erreur non différentielle sur l'exposition rapproche l'OR de 1."),
],"Résultat non significatif : absence réelle d'effet, manque de puissance, biais ou confusion.")

c(9,"Dans le suivi d'une étude de cohorte, les données censurées à droite correspondent aux individus :",[
("Perdus de vue",T,"Vrai."),
("Qui ne satisfont pas aux critères d'inclusion",F,"Faux : ils ne sont pas inclus."),
("Exclus vivants",T,"Vrai."),
("Qui ont présenté la maladie étudiée au cours du suivi",F,"Faux : ils ont l'événement, ils ne sont pas censurés."),
("Qui n'ont pas encore subi l'événement lors de leur dernière observation",T,"Vrai : définition générale de la censure à droite."),
],"Censure à droite : événement non observé à la dernière nouvelle (perdus de vue, exclus vivants).")

c(10,"La fraction de risque attribuable :",[
("Mesure le nombre de cas qui seraient évités si l'exposition au facteur de risque était supprimée",T,"Vrai, selon le corrigé (au sens strict, elle mesure la proportion des cas évités)."),
("Est interprétable uniquement au niveau individuel",F,"Faux : c'est une mesure de santé publique, au niveau de la population."),
("N'a de sens que si l'exposition est un agent causal de la maladie",T,"Vrai : supprimer une exposition non causale n'éviterait aucun cas."),
("Mesure l'impact quantitatif d'une cause de maladie dans la population",T,"Vrai."),
("N'a de sens que pour les facteurs qui diminuent le risque de maladie",F,"Faux : elle concerne les facteurs de risque ; pour un facteur protecteur, on parle de fraction prévenue."),
],"Fraction attribuable : part des cas due à une exposition causale, à l'échelle de la population.")

c(11,"Deux études de cohorte distinctes (A et B) sont réalisées pour étudier l'association entre l'exposition aux radiations ionisantes et les décès par cancers parmi les employés de 2 centrales nucléaires (A et B). Les structures d'âge des employés de ces 2 centrales sont très différentes, les employés de la centrale A étant plus âgés que ceux de la centrale B. Dans le cadre de l'analyse statistique de ces études de cohorte :",[
("Le SMR (Standardized Mortality Ratio) est une mesure de standardisation directe",F,"Faux : standardisation indirecte."),
("La fréquence des décès par cancer dans chacune des cohortes peut être comparée par le rapport des SMR calculés dans les cohortes A et B",F,"Faux : deux SMR, calculés chacun sur la structure d'âge de sa propre cohorte, ne sont pas comparables entre eux."),
("Le calcul du SMR nécessite de connaître la structure d'âge d'une population de référence",F,"Faux : c'est la standardisation directe ; le SMR utilise la structure d'âge de la cohorte étudiée."),
("Le calcul du SMR nécessite de connaître les taux spécifiques de l'âge de décès par cancer d'une population de référence",T,"Vrai : on les applique à la cohorte pour obtenir les décès attendus."),
("Le SMR de la cohorte A est égal au rapport du nombre de décès par cancer observés dans cette cohorte sur le nombre de décès par cancer observés dans la cohorte B",F,"Faux : SMR = observés / attendus (attendus calculés avec les taux de référence)."),
],"SMR = décès observés / décès attendus avec les taux par âge d'une population de référence (standardisation indirecte).")

c(12,"Dans le département de l'Isère, le taux d'incidence de cancer du poumon standardisé sur la population mondiale :",[
("Peut être directement comparé au taux d'incidence de cancer du poumon standardisé sur la population mondiale du département de Loire-Atlantique",T,"Vrai : même population de référence."),
("Est égal au taux d'incidence brut de cancer du poumon du département de l'Isère",F,"Faux : sauf hasard, la standardisation modifie le taux."),
("Est égal au taux d'incidence de cancer du poumon du département de l'Isère standardisé sur la population européenne",F,"Faux : la valeur dépend de la population de référence."),
("Permet de quantifier le risque au cours de la vie d'avoir un cancer du poumon",F,"Faux : c'est le taux cumulé (ou risque cumulé) qui s'en approche."),
("Permet des comparaisons de taux d'incidence de cancer du poumon dans différentes populations après avoir pris en compte leurs différences de structure d'âge",T,"Vrai : objectif de la standardisation."),
],"Taux standardisé (direct) : comparable entre populations standardisées sur la même référence.")

c(13,"Un facteur de confusion entre une exposition et une maladie :",[
("Est associé de manière statistiquement significative à la maladie",T,"Vrai, selon le corrigé (il doit être lié à la maladie)."),
("Est toujours associé causalement avec l'exposition",F,"Faux : il doit être associé à l'exposition, pas forcément de façon causale."),
("Peut être pris en compte au moment de l'analyse statistique",T,"Vrai : stratification, ajustement."),
("Est associé de manière statistiquement significative à l'exposition",T,"Vrai, selon le corrigé."),
("Peut masquer une association réelle entre exposition et maladie",T,"Vrai : confusion négative."),
],"Facteur de confusion : lié à l'exposition et à la maladie, sans être un intermédiaire ; il peut créer ou masquer une association.")

c(14,"Pour réduire le risque de biais de confusion dans une étude cas-témoins, on peut :",[
("Randomiser l'affectation des individus à un des groupes comparés",F,"Faux : impossible en cas-témoins (on ne choisit pas qui est malade)."),
("Apparier les individus a priori sur un ou plusieurs facteurs de confusion potentiels",T,"Vrai."),
("Stratifier la population d'étude sur un ou plusieurs facteurs de confusion potentiels et calculer les odds ratios dans chaque strate",T,"Vrai."),
("Ajuster les odds ratios a posteriori sur les facteurs connus de confusion potentiels par une analyse multivariée",T,"Vrai."),
("Toutes les propositions précédentes sont fausses",F,"Faux."),
],"Confusion : appariement ou restriction à la conception ; stratification ou ajustement à l'analyse.")

c(15,"Une étude de cohorte a pour objectif d'estimer l'association entre l'utilisation d'une contraception hormonale et la survenue d'un cancer du pancréas. En considérant que le hazard ratio brut pour l'utilisation d'une contraception hormonale est de 0,90 (IC 95 % : 0,68-1,19), vous pouvez affirmer :",[
("Qu'il n'y a pas dans cette étude d'association statistiquement significative entre la contraception hormonale et la survenue de cancer du pancréas",T,"Vrai : l'IC contient 1."),
("Que l'incidence instantanée de cancer du pancréas est multipliée par 0,9 chez les non-utilisatrices de contraception hormonale par rapport aux utilisatrices",F,"Point discuté. Le corrigé fourni avec le sujet compte cet item juste, mais il est inversé : le HR de 0,90 compare les utilisatrices aux non-utilisatrices. Chez les non-utilisatrices, l'incidence est multipliée par 1/0,90 ≈ 1,11."),
("Que ce résultat peut être dû au hasard",T,"Vrai : non significatif."),
("Que ce résultat peut être expliqué par la présence d'un facteur de confusion",T,"Vrai : HR brut, non ajusté."),
("Que ce résultat peut être expliqué par un biais dans l'étude",T,"Vrai."),
],"HR non significatif et brut : hasard, confusion et biais restent possibles.")

c(16,"Une étude cas-témoins est conduite pour estimer l'association entre la consommation de café et la survenue d'un cancer du pancréas. En considérant que l'odds ratio brut de cancer du pancréas chez les consommateurs de café est de 5,6 (IC 95 % : 2,3-8,9) et que l'odds ratio ajusté sur le tabagisme est de 1,2 (IC 95 % : 0,6-1,8), vous pouvez affirmer :",[
("Que le tabagisme est un facteur de confusion entre la consommation de café et la survenue de cancer du pancréas",T,"Vrai : l'OR passe de 5,6 (significatif) à 1,2 (non significatif) après ajustement."),
("Qu'il existe une interaction entre la consommation de café et le tabagisme",F,"Faux : une interaction se montre par des OR différents selon les strates, pas par un changement entre OR brut et ajusté."),
("Que la consommation de café est un facteur causal du cancer du pancréas",F,"Faux : l'association disparaît après ajustement."),
("Que le tabagisme est un facteur causal du cancer du pancréas",F,"Faux : on ne connaît pas l'OR du tabac, et une étude observationnelle ne suffit pas à affirmer la causalité."),
("Qu'il n'y a aucune association entre le tabagisme et la consommation de café",F,"Faux : pour être un facteur de confusion, le tabac doit justement être associé au café."),
],"OR brut très différent de l'OR ajusté : confusion par la variable d'ajustement.")

c(17,"Dans une étude cas-témoins, la présence d'une interaction selon le statut tabagique entre une exposition E et la survenue d'une maladie M signifie que :",[
("L'effet de E sur M diffère selon le statut tabagique",T,"Vrai : définition de l'interaction (modification d'effet)."),
("Le statut tabagique est un facteur de confusion entre E et M",F,"Faux : interaction et confusion sont deux notions distinctes."),
("Le statut tabagique est statistiquement associé à E et à M",F,"Faux : c'est la définition d'un facteur de confusion."),
("L'étude présente un biais de sélection",F,"Faux."),
("La valeur de l'odds ratio entre E et M est différente selon le statut tabagique",T,"Vrai : OR différents dans les strates fumeurs et non-fumeurs."),
],"Interaction = OR (effet) différent selon les strates d'un tiers facteur ; on présente alors les résultats par strate.")

c(18,"Dans une étude cas-témoins, les situations suivantes sont à risque de biais de sélection :",[
("Les témoins recherchent plus attentivement leurs expositions passées par rapport aux cas",F,"Faux : biais de mémorisation, donc de classement."),
("L'exposition déclarée est la conséquence de la maladie",F,"Faux : causalité inverse ou biais protopathique."),
("L'exposition étudiée est associée à la probabilité d'hospitalisation des témoins lorsqu'on recrute des témoins hospitalisés",T,"Vrai : biais de Berkson."),
("La reconnaissance d'une exposition présente un enjeu personnel pour le patient",F,"Faux : biais de déclaration (classement)."),
("Une importante proportion de patients est perdue de vue au cours du suivi",F,"Faux : pas de suivi en cas-témoins."),
],"Biais de sélection : la façon de choisir les sujets dépend de l'exposition (Berkson avec des témoins hospitaliers).")

c(19,"Pour affirmer qu'une association statistique entre une exposition E et une maladie M est causale, il est obligatoire :",[
("Qu'il existe une relation dose-effet entre E et M",F,"Faux : argument en faveur, non obligatoire."),
("Qu'il existe une preuve expérimentale provenant de modèles animaux",F,"Faux : argument en faveur, non obligatoire."),
("Que la séquence temporelle entre E et M soit respectée",T,"Vrai : seul critère indispensable, la cause précède l'effet."),
("Qu'il existe une association analogue entre E et une autre maladie",F,"Faux."),
("Qu'il existe une hypothèse biologique pouvant expliquer le mécanisme d'action de E",F,"Faux : plausibilité biologique, souhaitable mais non obligatoire."),
],"Parmi les critères de Bradford Hill, seule la temporalité est obligatoire.")

c(20,"Un registre départemental du cancer a enregistré 760 nouveaux cas de cancers du sein en 2007 et 789 cas en 2010. Cette variation du nombre de cas peut s'expliquer par :",[
("Une augmentation du taux d'incidence du cancer du sein",T,"Vrai."),
("Une augmentation de la taille de la population",T,"Vrai : plus de personnes à risque, plus de cas."),
("Une augmentation de l'exposition aux facteurs de risque de cancer du sein",T,"Vrai."),
("Une augmentation de la survie des cancers du sein",F,"Faux : la survie modifie la prévalence, pas le nombre de nouveaux cas."),
("Des fluctuations aléatoires",T,"Vrai : 760 et 789 sont des effectifs proches."),
],"Un nombre de nouveaux cas dépend de l'incidence, de la taille et de la structure de la population, et du hasard ; pas de la survie.")

def lit(s): return "'" + s.replace("'", "''") + "'"
out = ["begin;"]
for name in (TAG_EX, TAG_CC):
    out.append(f"insert into tags(name,category) select {lit(name)},'Annales' where not exists (select 1 from tags where name={lit(name)} and category='Annales');")
common = ["(select id from tags where name='Épidémio' and category='UE')",
          "(select id from tags where name='Épidémiologie' and category='Matière')",
          "(select id from tags where name='Faculté' and category='Source')",
          "(select id from tags where name='Moyen' and category='Difficulté')"]
cid = {}
for k, (title, intro, img) in cases.items():
    cid[k] = str(uuid.uuid4())
    out.append(f"insert into case_files(id,bank_id,title,intro,source,image_url,created_by) values ('{cid[k]}','{BANK}',{lit(title)},{lit(intro)},{lit(SRC_EX)},{lit(img) if img else 'null'},null);")

def emit(num, case, step, stem, opts, g, img, src, tag):
    assert len(opts) == 5 and any(c for _, c, _ in opts), num
    qid = str(uuid.uuid4())
    o = [{"key": "ABCDE"[i], "text": t, "correct": c, "explanation": e} for i, (t, c, e) in enumerate(opts)]
    out.append("insert into questions(id,bank_id,type,stem,options,explanation,image_url,source,position,case_id,case_step,created_by) values ("
               f"'{qid}','{BANK}','multiple',{lit(stem)},{lit(json.dumps(o, ensure_ascii=False))}::jsonb,{lit(g)},{lit(img) if img else 'null'},{lit(src)},{num},"
               f"{lit(cid[case]) if case else 'null'},{step if step else 'null'},null);")
    for tg in common + [f"(select id from tags where name={lit(tag)} and category='Annales')"]:
        out.append(f"insert into question_tags(question_id,tag_id) values ('{qid}',{tg});")
    return "".join(x["key"] for x in o if x["correct"])

step = {}
for num, case, stem, opts, g, img in Q:
    step[case] = step.get(case, 0) + 1
    print("Examen", num, emit(num, case, step[case], stem, opts, g, img, SRC_EX, TAG_EX))
for num, stem, opts, g in CC:
    print("CC", num, emit(num, None, None, stem, opts, g, None, SRC_CC, TAG_CC))
out.append("commit;")
open(sys.argv[1], "w").write("\n".join(out))
