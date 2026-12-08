import json, uuid
SRC = "Annales des profs · Épidémiologie M1 2023-2024"
BANK = "3cca24cb-07a1-485a-aa1b-238ff6da9339"

cases = {
"ex1": ("Épidémio 2023 · Exercice 1 : syndrome congénital du Zika et mortalité infantile",
"""Annale Master 1 UE MAWA0040 « Méthodes en épidémiologie », session 1, 14 décembre 2023 (questions 1 à 10). Énoncé adapté de Paixao et al., N Engl J Med 2022.

Les infections par le virus Zika pendant la grossesse peuvent être transmises par voie transplacentaire au fœtus et avoir des effets tératogènes, notamment des anomalies graves du système nerveux central. La plupart des fœtus exposés ne présentent aucune anomalie détectable, mais certains présentent un syndrome congénital du Zika, aux conséquences cliniques.

Le pronostic des enfants atteints n'est pas entièrement décrit, et le rôle dans ce pronostic de facteurs comme l'âge gestationnel et le poids à la naissance reste inconnu.

En 2021, une étude en population générale a été réalisée, incluant toutes les naissances vivantes non gémellaires au Brésil entre le 1er janvier 2015 et le 31 décembre 2018. Ces naissances ont été suivies de la naissance jusqu'au 31 décembre 2018, jusqu'au décès ou jusqu'à l'âge de 36 mois.

Données utilisées :
- présence d'un syndrome congénital du Zika : registre des événements de santé publique, qui enregistrait toutes les suspicions de microcéphalie et/ou d'altérations du système nerveux central possiblement liées à une infection congénitale par le Zika ;
- mère (âge, éducation, statut marital, ethnicité), grossesse (consultations prénatales, durée de gestation, fœtus multiples) et nouveau-né (poids de naissance, sexe) : Système d'information sur les naissances vivantes ;
- décès : système d'information sur la mortalité, basé sur les certificats de décès (96,1 % des décès couverts au Brésil).

Analyse : méthode de Kaplan-Meier et modèles de Cox ajustés sur l'âge maternel, le niveau d'éducation, le statut marital, le nombre de consultations prénatales, le sexe de l'enfant et l'année de naissance. Les modèles de Cox ont été stratifiés sur l'âge gestationnel (< 32, 32-36, ≥ 37 semaines), le poids de naissance (< 1500, 1500-2499, ≥ 2500 g) et la petite taille pour l'âge gestationnel (< 10e percentile, standards INTERGROWTH-21st).

FIGURE 1 (courbes de Kaplan-Meier). Ordonnée : « Proportion of deaths among live born » (proportion de décès parmi les naissances vivantes), de 0 à 0,18. Abscisse : âge en mois (0 à 36).
- Syndrome congénital Zika : la courbe monte vite dès la naissance (≈ 0,04 dans les premiers jours), ≈ 0,10 à 12 mois, ≈ 0,11 à 24 mois et ≈ 0,125 à 36 mois (IC 95 % ≈ 0,115-0,14), et continue de monter jusqu'à 36 mois.
- Sans syndrome congénital Zika : la courbe reste plate autour de 0,01.
Effectif à risque (0 / 6 / 12 / 18 / 24 / 30 / 36 mois) :
- sans syndrome : 11,5 millions / 9 997 496 / 8 505 972 / 7 125 492 / 5 667 138 / 4 374 716 / 2 900 641 ;
- syndrome Zika : 3 308 / 2 973 / 2 820 / 2 661 / 2 478 / 1 893 / 1 099.

FIGURE 2 (forest plot). HR de décès associé à la présence d'un syndrome congénital Zika (IC 95 %), par strate. Entre parenthèses : décès / naissances vivantes, d'abord dans le groupe syndrome Zika (total 3 308 naissances), puis sans syndrome (total 11 500 000).
Âge gestationnel à la naissance :
- < 32 sem. (26/87 ; 37 979/138 402) : HR 1,0 (0,7-1,5)
- 32-36 sem. (98/486 ; 19 968/913 254) : HR 8,9 (7,3-10,9)
- ≥ 37 sem. (198/2 298 ; 45 851/9 388 582) : HR 14,3 (12,4-16,4)
Poids de naissance :
- < 1500 g (53/134 ; 39 057/113 027) : HR 1,1 (0,9-1,5)
- 1500-2499 g (144/933 ; 20 985/645 027) : HR 4,6 (3,9-5,4)
- ≥ 2500 g (139/1 875 ; 45 171/9 829 232) : HR 12,9 (10,9-15,3)
Petite taille pour l'âge gestationnel :
- Oui (155/1 042 ; 22 818/722 048) : HR 4,8 (4,1-5,6)
- Non (161/1 801 ; 72 844/9 614 014) : HR 9,3 (7,9-10,8)"""),
"ex2": ("Épidémio 2023 · Exercice 2 : disulfure de carbone (CS₂) et mortalité coronarienne",
"""Annale Master 1 UE MAWA0040 « Méthodes en épidémiologie », session 1, 14 décembre 2023 (questions 11 à 20).

Une étude de la mortalité par maladie coronarienne chez des travailleurs exposés au disulfure de carbone (CS₂) a débuté en 1967. Deux groupes de 343 travailleurs ont été constitués : un groupe exposé au CS₂ et un groupe non exposé.

Le groupe exposé était constitué de travailleurs d'une usine fondée en 1942, ayant cumulé au moins 5 ans de travail depuis 1942 à un poste exposé au CS₂. Le groupe non exposé a été choisi parmi les employés d'une usine de pâte à papier de la même ville, où le CS₂ n'était pas utilisé : tous les sujets ayant cumulé au moins 5 ans de travail dans cette usine depuis 1942. Les participants étaient suivis pendant 10 ans après leur entrée dans l'étude.

Un auto-questionnaire recueillait notamment les habitudes tabagiques, les activités physiques de loisir et les antécédents familiaux.

La survenue des décès et leur cause étaient recueillies à partir du fichier national d'identification des décès, qui enregistre de façon exhaustive les décès dans ce pays.

Les hazard ratios obtenus par un modèle de Cox sont présentés dans le tableau ci-dessous (résultats fictifs ; ajustement sur le statut tabagique, fumeur ou non-fumeur)."""),
"ex3": ("Épidémio 2023 · Exercice 3 : magnésium et cancer du pancréas",
"""Annale Master 1 UE MAWA0040 « Méthodes en épidémiologie », session 1, 14 décembre 2023 (questions 21 à 30). Énoncé élaboré à partir de Kesavan et al., Am J Epidemiol 2010;171:233-241 (certains points modifiés).

L'association entre la consommation de magnésium et la survenue d'un cancer du pancréas a été peu étudiée.

Des chercheurs ont réalisé une étude sur 51 529 professionnels de santé des États-Unis âgés de 40 à 75 ans à l'inclusion en 1986. Le suivi a duré jusqu'à la date de point, le 31/12/2006.

La consommation de magnésium était évaluée par un questionnaire sur les habitudes alimentaires, en tenant compte de la composition des aliments fournie par le département de l'Agriculture des États-Unis.

La survenue des cancers du pancréas était déterminée par des questionnaires de suivi envoyés aux participants. En cas de déclaration d'un cancer du pancréas, l'information était confirmée par le dossier médical.

La proportion de perdus de vue était de 3 %. Au cours du suivi, 300 cancers du pancréas ont été enregistrés.

Une première analyse sur l'ensemble des participants a été réalisée avec un modèle de Cox ajusté sur l'âge et le tabagisme. Deux analyses supplémentaires (Cox ajustés sur l'âge et le tabagisme) ont été réalisées : l'une chez les participants avec un IMC ≥ 25 kg/m², l'autre chez ceux avec un IMC < 25 kg/m².

Le risque alpha a été fixé à 5 %."""),
}

T, F = True, False
# (num, case, stem, [(text, correct, expl)], global_expl)
Q = []
def q(num, case, stem, opts, g): Q.append((num, case, stem, opts, g))

q(1,"ex1","Il s'agit d'une étude :",[
("Cas-témoins",F,"Faux : on ne recrute pas sur la maladie (décès) pour comparer l'exposition ; on suit des naissances dans le temps."),
("Appariée",F,"Faux : aucun appariement ; toutes les naissances vivantes du Brésil sont incluses et l'on ajuste dans un modèle de Cox."),
("De cohorte",T,"Vrai : des enfants exposés (syndrome congénital Zika) et non exposés sont suivis de la naissance jusqu'au décès ou jusqu'à 36 mois."),
("Prospective",F,"Faux : l'étude est réalisée en 2021 sur des données de registres déjà enregistrées (naissances 2015-2018) : cohorte historique (rétrospective)."),
("Transversale",F,"Faux : il y a un suivi dans le temps (survie), pas une mesure à un instant donné."),
],"Cohorte historique (rétrospective) en population générale, construite à partir de bases de données nationales.")

q(2,"ex1","Dans cette étude :",[
("La naissance vivante est l'événement étudié",F,"Faux : la naissance vivante est le critère d'inclusion (point de départ du suivi) ; l'événement étudié est le décès."),
("La durée maximale de suivi est de 36 mois",T,"Vrai : les enfants sont suivis jusqu'à l'âge de 36 mois au maximum."),
("Les décès au cours de la première année de suivi sont considérés comme des censures",F,"Faux : un décès, quelle que soit sa date, est l'événement d'intérêt, pas une censure."),
("Le syndrome congénital du Zika est l'exposition étudiée",T,"Vrai : on compare la mortalité des enfants avec et sans syndrome congénital du Zika."),
("Les décès au-delà de la troisième année de suivi ne sont pas pris en compte dans l'analyse statistique",T,"Vrai : le suivi s'arrête à 36 mois (3 ans) ; un enfant vivant à 36 mois est censuré, donc un décès ultérieur n'est pas compté."),
],"Inclusion = naissance vivante ; exposition = syndrome congénital du Zika ; événement = décès ; suivi maximal 36 mois.")

q(3,"ex1","Le modèle de Cox réalisé :",[
("Permettait d'estimer des mesures d'association",T,"Vrai : il estime des hazard ratios."),
("Prenait en compte des facteurs de confusion potentiels dans l'association entre les caractéristiques du fœtus et la survie",T,"Vrai : l'ajustement (âge maternel, éducation, statut marital, consultations prénatales, sexe, année de naissance) prend en compte des facteurs de confusion potentiels de l'association entre le syndrome congénital du Zika (caractéristique du fœtus) et la survie."),
("Permettait d'estimer l'effet de l'âge gestationnel sur la mortalité",F,"Faux : l'âge gestationnel est une variable de stratification ; on estime le HR du syndrome Zika dans chaque strate, pas l'effet propre de l'âge gestationnel."),
("Permettait d'estimer l'effet de l'âge maternel sur la mortalité",T,"Vrai : l'âge maternel est une covariable d'ajustement ; le modèle estime un coefficient (donc un HR) pour elle."),
("Faisait l'hypothèse que l'effet de la présence d'un syndrome congénital du Zika sur la mortalité était identique quel que soit le délai après le diagnostic",T,"Vrai : c'est l'hypothèse des risques proportionnels (HR constant au cours du temps)."),
],"Cox = HR ajustés sur les covariables, sous l'hypothèse des risques proportionnels. Les variables de stratification n'ont pas d'effet estimé. Item B discutable selon le sens donné à « caractéristiques du fœtus ».")

q(4,"ex1","À propos de la figure 1 :",[
("Les courbes correspondent à la proportion d'enfants en vie selon le délai depuis la naissance",F,"Faux : l'ordonnée est la proportion de décès (« proportion of deaths ») : c'est la mortalité cumulée (1 − survie), pas la survie."),
("Aucun décès n'est survenu après 24 mois dans le groupe des enfants présentant un syndrome congénital Zika",F,"Faux : la courbe continue de monter entre 24 et 36 mois (≈ 0,11 → 0,125), donc des décès surviennent encore."),
("Les courbes ont été obtenues en prenant en compte les éventuelles censures",T,"Vrai : c'est le principe de la méthode de Kaplan-Meier."),
("Les courbes sont ajustées sur des facteurs de confusion",F,"Faux : Kaplan-Meier est une méthode descriptive, non ajustée (brute)."),
("1099 décès ont été enregistrés entre la naissance et 36 mois",F,"Faux : 1 099 est l'effectif à risque (enfants encore suivis) à 36 mois dans le groupe syndrome Zika, pas le nombre de décès."),
],"Figure 1 = mortalité cumulée par Kaplan-Meier, brute, avec prise en compte des censures. Le tableau sous la courbe donne l'effectif à risque.")

q(5,"ex1","La formule générale du modèle statistique correspondant au modèle de Cox est :",[
("h(t) = h₀(t) · exp(βX)",T,"Vrai : risque instantané = risque de base h₀(t) × exp(combinaison linéaire des covariables)."),
("Z(1−β) = Z(α/2) …",F,"Faux : c'est une formule de calcul du nombre de sujets nécessaire / de puissance."),
("P(X) = 1 / (1 + e^−(α + ΣβiXi))",F,"Faux : c'est la régression logistique (forme probabilité)."),
("logit P(X) = α + ΣβiXi",F,"Faux : c'est la régression logistique (forme logit), qui donne des odds ratios."),
("log(taux d'incidence) = α + ΣβiXi",F,"Faux : c'est le modèle de Poisson, qui donne des rapports de taux d'incidence."),
],"Cox : h(t) = h₀(t)·exp(βX) ; exp(β) = HR.")

q(6,"ex1","Dans cette étude, le modèle de Cox permet d'estimer :",[
("Des hazard ratios",T,"Vrai : exp(β) = HR."),
("Des odds ratios",F,"Faux : les OR viennent de la régression logistique."),
("La fonction de mortalité de base",F,"Faux : le modèle de Cox est semi-paramétrique ; le risque de base h₀(t) n'est pas estimé (il s'élimine dans le HR)."),
("La fonction de survie entre 0 et 36 mois",F,"Faux : c'est la méthode de Kaplan-Meier qui estime la fonction de survie."),
("La fonction de répartition des décès entre 0 et 36 mois",F,"Faux : elle découle de la survie (1 − S(t)), estimée par Kaplan-Meier, pas par le Cox."),
],"Le Cox sert à estimer des HR, et seulement eux.")

q(7,"ex1","À propos des résultats rapportés sur la figure 2 :",[
("La figure rapporte des hazard ratios de décès pour les enfants atteints d'un syndrome congénital Zika par rapport aux enfants sans syndrome congénital Zika",T,"Vrai : chaque ligne donne le HR syndrome Zika vs pas de syndrome, dans une strate."),
("La catégorie < 32 semaines est la catégorie de référence pour calculer les hazard ratios de l'âge gestationnel à la naissance",F,"Faux : il n'y a pas de HR de l'âge gestationnel. Le HR de 1,0 pour < 32 semaines est le HR du syndrome Zika dans cette strate, pas une référence."),
("Le poids de naissance supérieur à 2500 grammes multiplie par 12,9 (IC 95 % : 10,9-15,3) le taux de mortalité instantané par rapport au poids de naissance < 1500 grammes",F,"Faux : 12,9 est le HR du syndrome Zika vs pas de syndrome chez les enfants de ≥ 2500 g, pas une comparaison entre classes de poids."),
("L'âge gestationnel à la naissance est un facteur d'interaction entre la présence d'un syndrome congénital Zika et le décès",T,"Vrai : le HR varie fortement selon l'âge gestationnel (1,0 ; 8,9 ; 14,3), avec des IC qui ne se chevauchent pas : c'est une modification d'effet (interaction)."),
("L'effet de la présence d'un syndrome congénital Zika sur la mortalité n'est pas le même selon le poids de naissance",T,"Vrai : HR 1,1 (< 1500 g), 4,6 (1500-2499 g), 12,9 (≥ 2500 g)."),
],"Forest plot = HR du syndrome Zika dans chaque strate. Des HR très différents d'une strate à l'autre traduisent une interaction (modification d'effet).")

q(8,"ex1","La différence de hazard ratio entre les enfants de poids de naissance supérieur à 2500 g (12,9 ; IC 95 % 10,9-15,3) et ceux de poids inférieur à 1500 g (1,1 ; IC 95 % 0,9-1,5) peut s'expliquer par des différences, selon le poids de naissance :",[
("D'année de naissance",F,"Faux : variable d'ajustement du modèle, son effet est déjà pris en compte dans chaque strate."),
("D'âge maternel",F,"Faux : variable d'ajustement."),
("De niveau d'éducation",F,"Faux : variable d'ajustement."),
("D'effet du syndrome congénital Zika",T,"Vrai : c'est une modification d'effet. Chez les < 1500 g, la mortalité est déjà très élevée quel que soit le statut Zika, donc le syndrome n'ajoute presque rien (HR ≈ 1)."),
("De statut marital",F,"Faux : variable d'ajustement."),
],"Les HR sont ajustés sur A, B, C et E : la différence entre strates reflète une modification de l'effet du syndrome selon le poids.")

q(9,"ex1","Cette étude inclut un possible biais :",[
("Protopathique",F,"Faux : ce biais existe quand l'exposition est modifiée par les premiers symptômes de la maladie ; ce n'est pas le cas ici (syndrome présent dès la naissance)."),
("De Berkson",F,"Faux : c'est un biais de recrutement hospitalier ; ici, l'étude porte sur toute la population (registres nationaux)."),
("Lié à des facteurs de confusion non pris en compte dans les analyses",T,"Vrai : étude observationnelle, donc confusion résiduelle toujours possible. Par exemple, l'ethnicité a été recueillie mais ne figure pas dans l'ajustement, et le niveau socio-économique ou l'accès aux soins sont mal mesurés."),
("D'autosélection",F,"Faux : pas de volontariat ; toutes les naissances vivantes sont incluses de façon exhaustive."),
("De mémorisation",F,"Faux : les données viennent de registres et ne reposent pas sur le souvenir des sujets."),
],"Dans une étude observationnelle, la confusion résiduelle est toujours possible.")

q(10,"ex1","Afin d'évaluer l'éventuelle présence d'un certain type de biais de sélection dans cette étude, il faudrait connaître l'effectif :",[
("Des enfants perdus de vue à 36 mois",F,"Faux : le décès est recueilli passivement par le système de mortalité ; il n'y a pas de perdus de vue au sens classique. Le défaut d'enregistrement des décès (3,9 %) relève plutôt du classement."),
("Des enfants non décédés à 36 mois",F,"Faux : ce sont les enfants censurés à 36 mois ; ils ne renseignent pas sur une sélection."),
("Des fœtus décédés in utero",T,"Vrai : seules les naissances vivantes sont incluses. Les fœtus atteints les plus sévères, morts in utero (ou les IMG), sont exclus d'emblée : c'est un biais de sélection (biais de « naissance vivante » / de survie)."),
("Des enfants exclus-vivants à 36 mois",F,"Faux : ce sont des censures administratives, sans lien avec un biais de sélection."),
("Des enfants décédés entre la naissance et 36 mois",F,"Faux : ce sont les événements de l'étude."),
],"En ne retenant que les naissances vivantes, on écarte les fœtus Zika les plus graves : la mortalité liée au syndrome est probablement sous-estimée.")

# EX2
q(11,"ex2","Il s'agit d'une étude :",[
("De cohorte",T,"Vrai : deux groupes définis par l'exposition, suivis 10 ans."),
("Prospective",T,"Vrai : les sujets sont inclus en 1967 puis suivis 10 ans dans le futur (questionnaire à l'inclusion, décès recueillis au fil du suivi)."),
("Observationnelle",T,"Vrai : l'exposition n'est pas attribuée par l'investigateur."),
("Exposé-non exposé",T,"Vrai : on sélectionne un groupe exposé (usine CS₂) et un groupe non exposé (usine de papier)."),
("À visée étiologique",T,"Vrai : on cherche si le CS₂ est un facteur de risque de mortalité coronarienne."),
],"Cohorte prospective exposés/non exposés, observationnelle, étiologique : tout est vrai.")

q(12,"ex2","La méthodologie de cette étude :",[
("Expose au biais du travailleur sain",F,"Faux : le biais du travailleur sain apparaît quand on compare des travailleurs à la population générale. Ici, des travailleurs sont comparés à d'autres travailleurs, ce qui limite ce biais."),
("Est adaptée à l'étude des expositions rares",T,"Vrai : on sélectionne directement des sujets exposés (usine utilisant le CS₂), ce qui est l'intérêt du schéma exposés/non exposés."),
("Expose à un biais de classement différentiel",F,"Faux : les décès et leur cause viennent du même fichier national exhaustif pour les deux groupes, et l'exposition est définie par le poste, sans lien avec l'issue."),
("Permet de calculer le taux de mortalité par maladie coronarienne chez les travailleurs exposés au CS₂",T,"Vrai : suivi longitudinal, donc décès rapportés aux personnes-temps des exposés."),
("Permet de calculer la prévalence de l'exposition au CS₂ dans la population générale",F,"Faux : la proportion d'exposés (50 %) est fixée par le design ; elle ne reflète pas la population générale."),
],"Schéma exposés/non exposés : adapté aux expositions rares ; on peut calculer des taux, mais pas la fréquence de l'exposition dans la population.")

q(13,"ex2","On suspecte que les antécédents familiaux aient été mal renseignés par les participants, ce qui pourrait entraîner :",[
("Un biais de sélection",F,"Faux : c'est un problème de mesure d'une variable, pas de constitution de l'échantillon."),
("Une interaction entre les antécédents familiaux et la mortalité coronarienne",F,"Faux : une interaction est un phénomène réel de modification d'effet, pas une conséquence d'une erreur de mesure."),
("Un biais non différentiel",T,"Vrai : le questionnaire est rempli à l'inclusion, avant la survenue des décès, et de la même façon dans les deux groupes. L'erreur ne dépend donc a priori ni de l'exposition ni de l'issue."),
("Un biais de classement",T,"Vrai : une variable mal mesurée entraîne une erreur de classement (biais d'information)."),
("Un phénomène de fluctuation d'échantillonnage",F,"Faux : la fluctuation d'échantillonnage est une erreur aléatoire liée à la taille de l'échantillon, pas à une mauvaise déclaration."),
],"Variable mal renseignée = biais de classement (d'information), ici probablement non différentiel car le recueil a lieu avant l'événement.")

q(14,"ex2","Certains sujets ont quitté leur entreprise avant la fin du suivi de 10 ans sans laisser d'informations pour les contacter, ce qui dans cette étude :",[
("Correspond à des perdus de vue",F,"Faux : on ne peut plus les contacter, mais leur statut vital et la cause du décès restent connus grâce au fichier national exhaustif des décès. Ils ne sont donc pas perdus de vue pour le critère de jugement."),
("Entraîne un biais de sélection",F,"Faux : le critère de jugement étant recueilli pour tous, il n'y a pas de sélection différentielle."),
("N'a pas de conséquence pour le recueil du critère de jugement principal",T,"Vrai : les décès et leur cause sont obtenus par le fichier national, de façon exhaustive, que les sujets soient joignables ou non."),
("Peut être corrigé par une analyse multivariée",F,"Faux : une analyse multivariée corrige la confusion, pas un problème de suivi ou de sélection."),
("Correspond à un biais de confusion",F,"Faux : sans rapport avec la confusion."),
],"Grâce au recueil passif et exhaustif des décès, ces sujets ne sont pas perdus de vue pour le critère de jugement.")

q(15,"ex2","La non-inclusion des personnes ayant travaillé moins de 5 ans dans l'usine pourrait :",[
("Être la source d'un biais de sélection",T,"Vrai : on ne garde que les « survivants » au poste (effet du travailleur sain survivant)."),
("Biaiser la valeur de l'association entre l'exposition au CS₂ et la mortalité coronarienne",T,"Vrai : si les travailleurs exposés les plus fragiles ont quitté leur poste (ou sont décédés) avant 5 ans, l'association est sous-estimée."),
("Exclure de l'étude des personnes ayant été très exposées au CS₂",F,"Faux : avec moins de 5 ans de travail, leur exposition cumulée est plus faible que celle des inclus (exposition définie par la durée)."),
("Exclure de l'étude des personnes à risque élevé de décéder",T,"Vrai : ceux qui quittent tôt leur emploi le font souvent pour raison de santé."),
("Exclure de l'étude des personnes décédées d'une maladie coronarienne",T,"Vrai : un travailleur mort d'une maladie coronarienne avant d'avoir cumulé 5 ans n'est pas inclus."),
],"Critère « ≥ 5 ans de travail » : on sélectionne des survivants, d'où un biais de sélection qui sous-estime l'association. L'item C est discutable (intensité vs durée d'exposition).")

q(16,"ex2","Dans l'association entre l'exposition au CS₂ et la mortalité coronarienne, le tabagisme :",[
("Est un facteur de confusion potentiel",T,"Vrai : lié à la mortalité coronarienne et possiblement à l'exposition (ouvriers d'usine chimique vs papeterie), sans être sur le chemin causal."),
("Peut être pris en compte par une analyse ajustée",T,"Vrai : c'est ce qui est fait (HR ajusté)."),
("Peut être pris en compte par une analyse multivariée",T,"Vrai : par exemple un modèle de Cox incluant le tabac."),
("Peut être pris en compte par une analyse stratifiée",T,"Vrai : analyse séparée chez les fumeurs et les non-fumeurs (Mantel-Haenszel)."),
("Expose à un biais différentiel",F,"Faux : « différentiel » qualifie un biais de classement, pas la confusion."),
],"La confusion se gère par ajustement, analyse multivariée ou stratification (et à la conception par appariement, restriction ou randomisation).")

q(17,"ex2","Une analyse supplémentaire a été réalisée pour déterminer si l'effet de l'exposition au CS₂ était différent chez les fumeurs et les non-fumeurs. Il s'agit de la recherche :",[
("D'un biais lié à l'échantillonnage",F,"Faux."),
("D'un biais de confusion entre l'exposition au CS₂ et le statut tabagique",F,"Faux : on ne cherche pas si le tabac fausse l'association globale, mais si l'effet du CS₂ diffère selon le tabac."),
("De la modification de l'effet de l'exposition au CS₂ selon le statut tabagique",T,"Vrai : c'est la définition de la modification d'effet."),
("D'une interaction entre l'exposition au CS₂ et le statut tabagique",T,"Vrai : interaction = modification d'effet."),
("D'un biais de mesure",F,"Faux."),
],"« L'effet est-il différent selon… » = interaction (modification d'effet), ce qui n'est pas un biais.")

q(18,"ex2","Les résultats présentés dans le tableau :",[
("Montrent que le tabagisme est un facteur de confusion dans l'association entre l'exposition au CS₂ et la mortalité coronarienne",T,"Vrai : le HR passe de 5,0 (brut) à 2,5 (ajusté sur le tabac), une variation importante qui traduit une confusion."),
("Montrent que l'exposition au CS₂ est associée à une augmentation de la mortalité coronarienne",T,"Vrai : HR ajusté 2,5 [1,2-3,6], IC qui ne contient pas 1."),
("Montrent que l'exposition au CS₂ est associée à une augmentation de la mortalité non coronarienne",F,"Faux : HR 6,0 [0,8-45,0] et 4,0 [0,7-22,8] ; les IC contiennent 1, donc ce n'est pas significatif."),
("Correspondent à des rapports de taux d'incidence instantanée",T,"Vrai : c'est la définition du hazard ratio."),
("Correspondent à des mesures d'association",T,"Vrai."),
],"Coronarien : association significative, avec une confusion par le tabac (5,0 → 2,5). Non coronarien : pas significatif.")

q(19,"ex2","Le résultat du tableau concernant la mortalité non coronarienne peut s'expliquer par :",[
("Une absence d'association entre l'exposition au CS₂ et la mortalité non coronarienne",T,"Vrai : un résultat non significatif est compatible avec une absence d'association."),
("Un manque de puissance statistique",T,"Vrai : l'IC très large (0,7-22,8) traduit peu d'événements, donc un manque de puissance."),
("Un biais de sélection lié aux perdus de vue",F,"Faux : les décès sont recueillis de façon exhaustive par le fichier national, sans perdus de vue pour le critère."),
("Un effet protecteur de l'exposition au CS₂",F,"Faux : le HR estimé est > 1 (4,0) ; rien n'évoque un effet protecteur."),
("La présence d'un facteur de confusion non pris en compte dans l'analyse",T,"Vrai : un facteur de confusion non mesuré peut masquer (ou créer) une association ; l'ajustement ne porte que sur le tabac."),
],"Résultat non significatif : absence d'effet, manque de puissance ou confusion résiduelle.")

q(20,"ex2","Les critères de causalité entre le CS₂ et la mortalité coronarienne présents dans cet article incluent :",[
("Le respect de la séquence temporelle",T,"Vrai : cohorte, donc l'exposition (≥ 5 ans de travail avant 1967) précède les décès survenus pendant le suivi."),
("La plausibilité biologique",F,"Faux : aucun mécanisme biologique n'est présenté dans l'énoncé."),
("Une relation dose-effet",F,"Faux : l'exposition est binaire (exposé / non exposé)."),
("Une analogie",F,"Faux : aucune comparaison avec un toxique similaire."),
("Une preuve expérimentale",F,"Faux : étude observationnelle."),
],"Seul le critère de temporalité est présent ici (critères de Bradford Hill).")

# EX3
q(21,"ex3","Il s'agit d'une étude :",[
("De cohorte",T,"Vrai : des participants indemnes sont suivis de 1986 à 2006 pour la survenue de cancer."),
("Étiologique",T,"Vrai : on étudie le magnésium comme facteur de risque (ou protecteur) du cancer du pancréas."),
("Observationnelle",T,"Vrai : la consommation de magnésium n'est pas imposée."),
("Interventionnelle",F,"Faux : aucune intervention attribuée."),
("Hybride",F,"Faux : pas de schéma hybride (cas-cohorte, cas-témoins niché…)."),
],"Cohorte prospective, étiologique, observationnelle.")

q(22,"ex3","Les participants suivis jusqu'à la date de point et qui n'ont pas présenté de cancer du pancréas :",[
("Correspondent à des perdus de vue",F,"Faux : ils ont été suivis jusqu'au bout."),
("Correspondent à des exclus-vivants",T,"Vrai : vivants et sans événement à la date de point."),
("Correspondent à des participants censurés à droite",T,"Vrai : on sait seulement que l'événement n'est pas survenu avant la date de point."),
("Sont exclus de l'analyse statistique",F,"Faux : ils contribuent à l'analyse avec leur temps de suivi (personnes-temps)."),
("Entraînent un biais de classement",F,"Faux : la censure administrative n'entraîne aucun biais."),
],"Exclus-vivants = censures à droite non informatives : ils sont analysés avec leur temps de suivi.")

q(23,"ex3","Les données de cette étude permettent de calculer dans cette population :",[
("Le taux d'incidence du cancer du pancréas",T,"Vrai : 300 cas rapportés aux personnes-années de suivi."),
("La survie à 5 ans du cancer du pancréas",F,"Faux : l'étude ne suit pas les patients après le diagnostic ; ni les décès ni leur délai après le cancer ne sont recueillis."),
("L'incidence cumulée de cancer du pancréas",T,"Vrai : population fermée suivie sur une période définie (par exemple 1 − survie de Kaplan-Meier, ou approximation 300/51 529)."),
("La prévalence du cancer du pancréas à l'inclusion dans l'étude",F,"Faux : on suit des sujets à risque, indemnes à l'inclusion ; la présence d'un cancer à l'inclusion n'est pas étudiée."),
("La mesure d'association entre la consommation de magnésium et la survenue de décès",F,"Faux : le critère de jugement est la survenue d'un cancer du pancréas, pas le décès."),
],"Une cohorte permet de calculer une incidence (taux et incidence cumulée), pas une prévalence.")

q(24,"ex3","La survenue d'un cancer du pancréas était :",[
("Le critère de jugement de l'étude",T,"Vrai."),
("Recueillie à partir des déclarations des participants",T,"Vrai : questionnaires de suivi, avec ensuite confirmation par le dossier médical."),
("Recueillie à partir d'un croisement avec les données des registres des cancers",F,"Faux : aucun registre n'est mentionné ; la confirmation se fait par le dossier médical."),
("À l'origine d'un biais de sélection",F,"Faux."),
("À l'origine d'un biais de confusion",F,"Faux : le critère de jugement ne peut pas être un facteur de confusion."),
],"Critère de jugement auto-déclaré puis validé par le dossier médical.")

q(25,"ex3","Les auteurs ont calculé un hazard ratio, qui :",[
("Est une mesure d'association",T,"Vrai."),
("Est un rapport de taux d'incidence instantanée",T,"Vrai : définition du HR."),
("Est toujours égal à la valeur d'un odds ratio",F,"Faux : HR ≈ OR seulement quand la maladie est rare ; ce n'est jamais « toujours »."),
("Ne peut pas être calculé dans une étude cas-témoins",T,"Vrai : sans suivi ni temps jusqu'à l'événement, l'étude cas-témoins donne des OR."),
("Peut être calculé par une régression logistique",F,"Faux : la régression logistique donne des OR ; le HR vient du modèle de Cox."),
],"HR = rapport de taux instantanés, issu d'un modèle de Cox, dans une étude avec suivi.")

q(26,"ex3","Les perdus de vue de l'étude peuvent être à l'origine :",[
("D'un biais de sélection",T,"Vrai : si les perdus de vue diffèrent des sujets suivis selon l'exposition et le risque de cancer (attrition)."),
("D'un biais de classement",F,"Faux : les perdus de vue posent un problème de sélection, pas de mesure."),
("D'un biais de confusion",F,"Faux."),
("D'une diminution de la puissance statistique de l'étude",T,"Vrai : moins de temps de suivi et moins d'événements observés."),
("D'un biais d'évaluation",F,"Faux : le biais d'évaluation est un biais de mesure du critère de jugement."),
],"Perdus de vue : risque de biais de sélection (d'attrition) et perte de puissance. Ici, 3 % seulement.")

q(27,"ex3","Les auteurs ont réalisé une analyse stratifiée par classe d'IMC (< 25 et ≥ 25 kg/m²) :",[
("Car l'effet de la quantité de magnésium consommée sur la survenue des cancers du pancréas pourrait différer selon la catégorie d'IMC",T,"Vrai : on recherche une modification d'effet."),
("Pour augmenter la puissance statistique de l'étude",F,"Faux : stratifier découpe l'échantillon, ce qui diminue la puissance dans chaque strate."),
("Car il existe une interaction possible entre la catégorie d'IMC et l'effet de la consommation de magnésium",T,"Vrai : interaction = modification d'effet."),
("Pour étudier une relation dose-effet entre la consommation de magnésium et la survenue des cancers du pancréas",F,"Faux : la relation dose-effet s'étudie avec des niveaux croissants de magnésium, pas en stratifiant sur l'IMC."),
("Car la valeur de la mesure d'association entre la consommation de magnésium et la survenue des cancers du pancréas pourrait être différente selon la catégorie d'IMC",T,"Vrai : c'est la même idée que A et C."),
],"Analyse en sous-groupes selon l'IMC = recherche d'une interaction ; elle fait perdre de la puissance.")

q(28,"ex3","""Le tableau suivant présente les résultats d'un modèle de Cox réalisé chez les participants avec un IMC ≥ 25 kg/m². Le hazard ratio de cancer du pancréas a été ajusté sur le tabagisme et l'âge.

Tableau 3 (IMC ≥ 25 kg/m²), consommation de magnésium faible / moyenne / élevée :
- Nombre de personnes-années : 82 565 / 78 785 / 69 779
- Hazard ratio ajusté : 1,0 / 0,74 (0,51-1,08) / 0,67 (0,46-0,99)

D'après le tableau 3 :""",[
("La consommation de magnésium a été prise en compte sous la forme d'une variable quantitative continue",F,"Faux : variable qualitative ordinale en 3 classes (faible / moyenne / élevée)."),
("Le hazard ratio a été estimé par un modèle incluant plusieurs variables indépendantes",T,"Vrai : magnésium, âge et tabagisme (modèle multivarié)."),
("La consommation élevée de magnésium est associée à une augmentation du taux d'incidence instantanée de cancer du pancréas",F,"Faux : HR = 0,67 < 1, donc une diminution (significative de justesse, IC 0,46-0,99)."),
("Le risque de cancer du pancréas au cours du suivi est de 1,0 % pour les participants ayant une consommation faible de magnésium",F,"Faux : 1,0 est le HR de la catégorie de référence, pas un risque en %."),
("82 565 participants présentaient une consommation faible de magnésium",F,"Faux : 82 565 est un nombre de personnes-années, pas de participants."),
],"Catégorie de référence HR = 1,0 ; les valeurs indiquées sont des personnes-années ; HR < 1 = association inverse.")

q(29,"ex3","Dans le tableau 3, la valeur du hazard ratio de 0,67 entre la consommation élevée de magnésium et la survenue de cancer du pancréas, chez les participants avec un IMC ≥ 25 kg/m² :",[
("Peut être expliquée par un manque de puissance statistique",F,"Faux : le résultat est significatif (IC 0,46-0,99, qui ne contient pas 1). Le manque de puissance explique un résultat non significatif, pas un résultat significatif."),
("Peut correspondre à une relation causale entre la consommation de magnésium et la survenue de cancer du pancréas",T,"Vrai : c'est une explication possible, à côté du hasard, des biais et de la confusion résiduelle."),
("Peut être expliquée par l'effet de la consommation tabagique",F,"Faux : le modèle est ajusté sur le tabagisme."),
("Signifie que la consommation élevée de magnésium diminue la survenue des cancers du pancréas par rapport à une consommation faible",F,"Faux : une étude observationnelle montre une association ; elle ne permet pas de conclure qu'il y a causalité (« diminue »)."),
("A été obtenue à partir d'un modèle ajusté",T,"Vrai : ajusté sur l'âge et le tabagisme."),
],"Association inverse significative : compatible avec une causalité, mais pas une preuve. Le tabac est déjà pris en compte.")

q(30,"ex3","La puissance statistique de l'étude aurait pu être diminuée par :",[
("Un effectif de participants plus élevé",F,"Faux : plus de sujets, donc plus de puissance."),
("La présence d'un biais de classement",T,"Vrai : un biais de classement non différentiel rapproche la mesure d'association de 1, ce qui rend plus difficile la mise en évidence d'une différence."),
("L'utilisation d'un risque d'erreur alpha de 1 %",T,"Vrai : quand α diminue, β augmente, donc la puissance diminue."),
("La réduction du nombre de perdus de vue",F,"Faux : moins de perdus de vue, donc plus de suivi et plus de puissance."),
("La sélection d'une population à risque plus important de cancer du pancréas",F,"Faux : plus d'événements, donc plus de puissance."),
],"La puissance augmente avec l'effectif, le nombre d'événements, α et l'ampleur de l'effet ; elle baisse avec les erreurs de classement.")

# isolées
q(31,None,"Une analyse multivariée peut être réalisée avec :",[
("Un modèle de Cox",T,"Vrai."),
("Une régression logistique",T,"Vrai."),
("Une régression linéaire",T,"Vrai."),
("Un modèle de Poisson",T,"Vrai."),
("Un test du chi-deux",F,"Faux : test univarié (bivarié) qui compare des proportions ; il ne permet pas d'ajuster."),
],"Cox, logistique, linéaire et Poisson sont des modèles de régression multivariés ; le chi-deux n'est qu'un test.")

q(32,None,"Une étude réalisée au CHU de Grenoble a réuni 219 patients atteints d'un cancer de la vessie et 196 patients hospitalisés pour une autre maladie. Les sujets ont été inclus entre janvier 2008 et mai 2010, au fur et à mesure de leur hospitalisation. Les auteurs voulaient étudier la relation entre le cancer de la vessie et la consommation de tabac. Il s'agit d'une étude :",[
("Descriptive",F,"Faux : on étudie une relation (étiologique, analytique)."),
("De cohorte exposés-non exposés",F,"Faux : les sujets sont recrutés selon la maladie, pas selon l'exposition."),
("Cas-témoins",T,"Vrai : des cas (cancer de la vessie) et des témoins hospitaliers sont comparés sur leur exposition au tabac."),
("Prospective",F,"Faux : le recrutement est incident, mais l'exposition au tabac est recherchée dans le passé. Une étude cas-témoins est par nature rétrospective."),
("Interventionnelle",F,"Faux."),
],"Recrutement selon la maladie, puis recherche de l'exposition passée : étude cas-témoins (avec des témoins hospitaliers).")

q(33,None,"Une étude avait pour objectif d'estimer l'association entre la réalisation de scanners thoraciques et la survenue d'une leucémie. Les dossiers médicaux de l'ensemble des patients hospitalisés en pédiatrie entre 1980 et 1985 ont été consultés pour recueillir la réalisation de scanners dans l'enfance ; le diagnostic de leucémie à l'âge adulte a été obtenu à partir d'un registre du cancer. Il s'agit d'une étude :",[
("De cohorte prospective",F,"Faux : exposition et événements sont déjà survenus et sont recueillis a posteriori."),
("Cas-témoins",F,"Faux : on ne recrute pas sur la leucémie."),
("Exposé non exposé",F,"Faux : on prend tous les enfants hospitalisés (cohorte générale), on ne sélectionne pas un groupe exposé et un groupe non exposé."),
("Cas-cohorte",F,"Faux : pas de sous-cohorte aléatoire comparée à tous les cas."),
("De cohorte rétrospective",T,"Vrai : cohorte constituée dans le passé (1980-1985) à partir des dossiers, avec un suivi reconstitué par le registre."),
],"Cohorte historique : on remonte le temps pour constituer la cohorte et l'on reconstitue le suivi jusqu'à aujourd'hui.")

q(34,None,"Dans une étude de cohorte dont l'objectif est d'étudier l'association entre le tabagisme et le décès parmi les salariés d'une usine, il est possible d'estimer :",[
("La survie des individus inclus dans la cohorte",T,"Vrai : par Kaplan-Meier."),
("La fraction de risque attribuable au tabagisme en population générale",F,"Faux : les salariés d'une usine ne sont pas représentatifs de la population générale (prévalence du tabac et risque de base différents)."),
("Le hazard ratio de décès des fumeurs par rapport aux non-fumeurs",T,"Vrai : par un modèle de Cox."),
("L'odds ratio de décès des fumeurs par rapport aux non-fumeurs",T,"Vrai : on peut toujours calculer un OR dans une cohorte (régression logistique), même si le RR et le HR sont plus adaptés."),
("Le taux de mortalité",T,"Vrai : décès rapportés aux personnes-temps."),
],"Une cohorte permet tout calculer (survie, taux, RR, HR, OR), mais seulement pour la population étudiée.")

q(35,None,"Le choix de réaliser une étude exposé-non exposé prospective plutôt qu'une étude cas-témoins se justifie lorsque :",[
("L'exposition étudiée est rare",T,"Vrai : on recrute directement des exposés."),
("La maladie étudiée est rare",F,"Faux : c'est l'indication de l'étude cas-témoins."),
("On veut éviter les perdus de vue",F,"Faux : les perdus de vue sont justement l'inconvénient des cohortes prospectives."),
("La période de latence entre l'exposition et la maladie est longue",F,"Faux : une latence longue rend la cohorte prospective longue et coûteuse ; elle oriente vers le cas-témoins ou la cohorte rétrospective."),
("Toutes les propositions précédentes sont fausses",F,"Faux : A est vraie."),
],"Exposition rare : exposés/non exposés. Maladie rare ou latence longue : cas-témoins.")

q(36,None,"Une étude cas-témoins a montré que le risque de cancer du nasopharynx est associé à la consommation d'harissa : OR = 4,4 (IC 95 % : 2,1-9,3). Cette association :",[
("Est statistiquement significative car l'IC 95 % ne contient pas la valeur 1",T,"Vrai."),
("Peut être due au hasard",T,"Vrai : avec un risque α de 5 %, un résultat significatif peut toujours être un faux positif."),
("Peut traduire une vraie relation entre le cancer et la consommation d'harissa",T,"Vrai."),
("Peut être due à un facteur de confusion",T,"Vrai : par exemple une autre habitude alimentaire liée à l'harissa (salaisons…)."),
("Peut être due à un manque de puissance statistique",F,"Faux : le manque de puissance explique l'absence de significativité, pas un résultat significatif."),
],"Face à une association significative, il faut discuter le hasard, les biais, la confusion et la causalité. Le manque de puissance ne s'applique qu'à un résultat non significatif.")

q(37,None,"Un registre départemental du cancer a enregistré 76 nouveaux cas de cancer du sein in situ en 2007 et 89 en 2010. En considérant qu'il n'y a pas de fluctuations aléatoires du nombre de cas, vous pouvez affirmer que :",[
("Le taux d'incidence du cancer du sein est en augmentation",F,"Faux : ce sont des nombres de cas, sans dénominateur. La population a pu augmenter ou vieillir. De plus, seuls les cancers in situ sont comptés."),
("La prévalence du cancer du sein est en augmentation",F,"Faux : nouveaux cas = incidence ; la prévalence dépend aussi de la durée de la maladie."),
("L'exposition aux facteurs de risque du cancer du sein est de plus en plus fréquente",F,"Faux : la hausse peut venir du dépistage (cancers in situ !), de la démographie, etc."),
("Le taux standardisé sur la population mondiale augmente",F,"Faux : impossible à dire sans les populations ni la structure d'âge."),
("Toutes les réponses précédentes sont fausses",T,"Vrai : un nombre absolu de cas ne permet aucune de ces conclusions."),
],"Un effectif n'est pas un taux : il faut un dénominateur (population à risque) et une standardisation sur l'âge.")

q(38,None,"Les études de cohorte rétrospectives :",[
("Comparent la fréquence de l'exposition chez les cas et chez les témoins",F,"Faux : c'est la définition de l'étude cas-témoins."),
("Permettent le calcul du taux d'incidence de la maladie",T,"Vrai : suivi reconstitué, avec des personnes-temps."),
("Présentent comme limite de se baser sur les informations disponibles dans les dossiers",T,"Vrai : données souvent incomplètes, non standardisées, et facteurs de confusion parfois non recueillis."),
("Sont adaptées à l'étude des maladies rares",F,"Faux : pour une maladie rare, on choisit le cas-témoins."),
("Sont adaptées lorsque le temps d'induction d'une maladie est long",T,"Vrai : le suivi a déjà eu lieu, donc pas besoin d'attendre des décennies."),
],"Cohorte historique : rapide en cas de latence longue, permet des taux, mais dépend de la qualité des archives.")

q(39,None,"L'étude écologique :",[
("Est le type d'étude épidémiologique le moins exposé aux biais",F,"Faux : c'est au contraire l'une des plus exposées (biais écologique, confusion)."),
("Comprend un suivi individuel des participants",F,"Faux : l'unité d'analyse est le groupe, pas l'individu."),
("Utilise des données agrégées au niveau de groupes de population",T,"Vrai : c'est sa définition."),
("Peut présenter un biais d'agrégation",T,"Vrai : biais écologique, ou erreur écologique."),
("Reflète toujours l'association entre exposition et maladie existante au niveau individuel",F,"Faux : c'est justement l'erreur écologique ; on ne peut pas transposer au niveau individuel."),
],"Étude écologique : données agrégées, génératrice d'hypothèses, exposée à l'erreur écologique.")

q(40,None,"Une étude cas-témoins dont l'objectif est d'estimer l'association entre l'exposition au benzène et la survenue de leucémie retrouve le résultat brut suivant : OR = 1,4 (IC 95 % : 0,9-1,9). Quelles sont les explications possibles de ce résultat ?",[
("Absence d'association entre l'exposition au benzène et la leucémie",T,"Vrai : l'IC contient 1, résultat compatible avec une absence d'association."),
("Présence d'un facteur de confusion",T,"Vrai : OR brut, non ajusté ; une confusion négative peut masquer une vraie association."),
("Présence d'un biais de sélection",T,"Vrai : un mauvais choix des témoins peut biaiser l'OR vers 1."),
("Manque de puissance statistique",T,"Vrai : effectif peut-être insuffisant pour mettre en évidence un OR de 1,4."),
("Présence d'un biais de classement",T,"Vrai : une erreur de mesure non différentielle de l'exposition rapproche l'OR de 1."),
],"Résultat non significatif : absence réelle d'effet, manque de puissance, biais (sélection, classement) ou confusion. Tout est vrai.")

def lit(s): return "'" + s.replace("'", "''") + "'"
out = ["begin;"]
tag_ue = "(select id from tags where name='Épidémio' and category='UE')"
tag_an = "(select id from tags where name='Épidémio 2023-2024' and category='Annales')"
out.append("insert into tags(name,category,level) select 'Épidémio','UE','D1' where not exists (select 1 from tags where name='Épidémio' and category='UE');")
out.append("insert into tags(name,category) select 'Épidémio 2023-2024','Annales' where not exists (select 1 from tags where name='Épidémio 2023-2024' and category='Annales');")
cid = {}
for k,(title,intro) in cases.items():
    cid[k] = str(uuid.uuid4())
    out.append(f"insert into case_files(id,bank_id,title,intro,source,created_by) values ('{cid[k]}','{BANK}',{lit(title)},{lit(intro)},{lit(SRC)},null);")
step = {}
for num,case,stem,opts,g in Q:
    assert len(opts)==5
    qid = str(uuid.uuid4())
    o = [{"key":"ABCDE"[i],"text":t,"correct":c,"explanation":e} for i,(t,c,e) in enumerate(opts)]
    corr = "".join(x["key"] for x in o if x["correct"])
    expl = f"Réponse : {corr}. {g}"
    if case: step[case]=step.get(case,0)+1
    cs = step[case] if case else None
    out.append("insert into questions(id,bank_id,type,stem,options,explanation,source,position,case_id,case_step,created_by) values ("
      f"'{qid}','{BANK}','multiple',{lit(stem)},{lit(json.dumps(o,ensure_ascii=False))}::jsonb,{lit(expl)},{lit(SRC)},{num},"
      f"{('%s' % lit(cid[case])) if case else 'null'},{cs if cs else 'null'},null);")
    for tg in [tag_ue, tag_an, "(select id from tags where name='Épidémiologie' and category='Matière')", "(select id from tags where name='Faculté' and category='Source')", "(select id from tags where name='Moyen' and category='Difficulté')"]:
        out.append(f"insert into question_tags(question_id,tag_id) values ('{qid}',{tg});")
    print(num, corr)
out.append(f"update case_files set image_url='/annales-epidemio/cs2-tableau.png' where id='{cid['ex2']}';")  # tableau des HR (capture de l'énoncé)
out.append("commit;")
open("/tmp/claude-0/s/657085302862/scratchpad/gen/insert.sql","w").write("\n".join(out))
