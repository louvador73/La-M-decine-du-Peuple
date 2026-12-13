# Each question: (stem, type, [(text, correct, explanation)], image_key or None)
V, F = True, False

LOCO_DP1_INTRO = ("Une jeune femme de 22 ans se présente aux urgences en sautillant à cloche-pied sur le pied droit. "
                  "Elle est soutenue sous les aisselles par 2 amis. Elle est étudiante en master 2 de commerce.")
LOCO_DP1 = [
("Quel syndrome vous évoque sa présentation à l'accueil ? (une seule réponse)", "single", [
 ("un syndrome grippal", F, "Faux. Rien n'évoque un tableau infectieux."),
 ("une fracture de la colonne vertébrale", F, "Faux. Elle se déplace en sautillant, sans signe rachidien décrit."),
 ("une intoxication alimentaire", F, "Faux. Hors sujet."),
 ("une impotence fonctionnelle du membre inférieur gauche", V, "Vrai. Elle ne prend plus appui sur le membre inférieur gauche et marche à cloche-pied sur le droit."),
 ("une luxation d'épaule", F, "Faux. C'est le membre inférieur qui est atteint.")], None),
("Vous apprenez qu'elle a glissé depuis le haut d'une armoire lors d'une soirée festive. Comment orientez-vous le diagnostic ?", "multiple", [
 ("vous demandez immédiatement un scanner du corps entier", F, "Faux. L'interrogatoire et l'examen clinique orientent d'abord l'imagerie ; pas de critère de traumatisme grave ici."),
 ("vous lui demandez où se trouve sa douleur", V, "Vrai. La localisation de la douleur oriente l'examen."),
 ("vous lui demandez si vous pouvez inspecter et examiner ses 2 membres inférieurs", V, "Vrai. Examen comparatif des deux côtés, avec son accord."),
 ("vous lui demandez si elle a ressenti un craquement", V, "Vrai. Un craquement oriente vers une fracture ou une rupture ligamentaire."),
 ("vous attendez que ses parents soient présents pour l'examiner", F, "Faux. Elle est majeure : son consentement suffit.")], None),
("L'inspection montre une impossibilité d'étendre le genou gauche. Quels sont les organes locomoteurs qui ont pu être touchés ?", "multiple", [
 ("l'os coxal pourrait être impliqué", F, "Faux. Une atteinte du bassin ne bloque pas l'extension du genou."),
 ("le fémur distal pourrait être fracturé", V, "Vrai. Fracture du fémur distal → impotence et flessum antalgique du genou."),
 ("des ligaments du genou pourraient être rompus", V, "Vrai. Une entorse grave du genou peut donner ce tableau."),
 ("le tibia proximal pourrait être fracturé", V, "Vrai. Fracture du plateau tibial possible."),
 ("la rotule pourrait être impliquée", V, "Vrai. Fracture de rotule ou lésion de l'appareil extenseur.")], None),
("Vous n'arrivez pas à faire étendre le genou. Il vous semble qu'il y a du liquide à l'intérieur de l'articulation (choc rotulien). Quelle est l'hypothèse la plus probable concernant la nature de ce liquide ? (une seule réponse)", "single", [
 ("un épanchement de synovie sur une crise arthrosique aiguë", F, "Faux. Patiente de 22 ans, contexte traumatique."),
 ("du pus associé à une arthrite septique", F, "Faux. Pas de contexte infectieux."),
 ("une réaction immuno-allergique inaugurale d'une arthrite inflammatoire diffuse", F, "Faux. Contexte traumatique aigu."),
 ("un épanchement sanguin post-traumatique", V, "Vrai. Hémarthrose post-traumatique (fracture articulaire ou lésion ligamentaire)."),
 ("un phénomène normal à cet âge", F, "Faux. Un choc rotulien est toujours pathologique.")], None),
("Vous arrivez à mobiliser passivement le genou. Quelle(s) est (sont) la (les) réponse(s) exacte(s) ?", "multiple", [
 ("l'extension du genou est normale si vous obtenez 0° en extension", V, "Vrai. L'extension normale est à 0° (± léger recurvatum)."),
 ("la flexion du genou est anormalement limitée si vous obtenez 140° en flexion", F, "Faux. 140° est une flexion normale."),
 ("l'abduction du genou est normale si vous obtenez 20° en valgus", F, "Faux. Il n'y a normalement pas de laxité frontale en extension : 20° de valgus traduit une laxité."),
 ("l'adduction du genou est normale si vous obtenez 20° en varus", F, "Faux. Même raisonnement : laxité pathologique."),
 ("la translation du genou est normale si vous obtenez un tiroir antérieur genou fléchi à 30° (manœuvre de Lachman)", F, "Faux. Un tiroir antérieur à 30° (Lachman positif) signe une rupture du LCA.")], None),
("À ce stade, vous souhaitez proposer un bilan complémentaire. Quel est l'examen complémentaire à faire en urgence, c'est-à-dire immédiatement ? (une seule réponse)", "single", [
 ("ponction échoguidée du genou", F, "Faux. Pas besoin d'échographie pour ponctionner un genou, et ce n'est pas l'examen de première intention."),
 ("une scintigraphie osseuse aux polynucléaires marqués", F, "Faux. Examen de recherche d'infection, hors sujet."),
 ("un écho-Doppler des 2 membres inférieurs", F, "Faux. Pas de suspicion de thrombose."),
 ("une densitométrie osseuse", F, "Faux. Pas en urgence."),
 ("une radiographie du genou", V, "Vrai. Radiographies standard face + profil en première intention devant un traumatisme.")], None),
("Si vous suspectez une fracture pathologique, quelles sont les propositions ci-dessous qui peuvent vous faire déclencher un bilan étiologique ?", "multiple", [
 ("fracture survenue lors d'un traumatisme à haute énergie", F, "Faux. Un traumatisme violent explique à lui seul la fracture."),
 ("fracture chez un adulte jeune", F, "Faux. L'âge seul n'est pas un argument."),
 ("fracture survenue lors d'un traumatisme à faible énergie chez un adulte jeune", V, "Vrai. Traumatisme disproportionné → chercher un os fragilisé (tumeur, ostéopathie…)."),
 ("fracture sans chute", V, "Vrai. Fracture spontanée = fracture pathologique jusqu'à preuve du contraire."),
 ("fracture survenue lors d'un traumatisme à haute énergie chez un adulte âgé de plus de 75 ans", F, "Faux. Le mécanisme à haute énergie explique la fracture.")], None),
("La radiographie du genou est réalisée. Quelle est votre interprétation ?", "multiple", [
 ("la radiographie n'est pas interprétable", F, "Faux. Les clichés de face et de profil sont lisibles."),
 ("vous concluez à une lésion du ligament croisé antérieur", F, "Faux. La radiographie ne montre pas les ligaments."),
 ("vous visualisez une tumeur ostéolytique de la rotule", F, "Faux. Pas d'ostéolyse rotulienne."),
 ("vous avez un doute sur un trait de fracture de l'épiphyse tibiale proximale, oblique, non déplacée", V, "Vrai. Trait suspect au niveau du plateau tibial."),
 ("vous ne concluez pas fermement et vous souhaitez un examen complémentaire", V, "Vrai. Devant un doute, un scanner permet de confirmer et de caractériser la fracture.")], "loco8"),
("Quel est l'examen paraclinique qui décrit le mieux les fractures osseuses ? (une seule réponse)", "single", [
 ("la densitométrie osseuse", F, "Faux. Elle mesure la masse osseuse."),
 ("l'échographie", F, "Faux. Elle ne traverse pas l'os."),
 ("l'IRM", F, "Faux. Excellente pour les parties molles et l'œdème osseux, moins précise pour le trait cortical."),
 ("la tomodensitométrie", V, "Vrai. Le scanner est l'examen de référence pour l'analyse fine des fractures (os cortical)."),
 ("la scintigraphie osseuse précoce", F, "Faux. Sensible mais non spécifique, sans description anatomique.")], None),
("Quel est l'examen paraclinique qui décrit le mieux les lésions ligamentaires ?", "multiple", [
 ("la densitométrie osseuse", F, "Faux."),
 ("l'échographie", F, "Faux. Utile pour certains ligaments superficiels, mais pas la meilleure pour les ligaments du genou (croisés)."),
 ("l'IRM", V, "Vrai. Examen de référence des ligaments et ménisques."),
 ("la tomodensitométrie", F, "Faux. Peu performante pour les parties molles."),
 ("la scintigraphie osseuse précoce", F, "Faux.")], None),
("Quelles propositions exactes correspondent à cette image ?", "multiple", [
 ("Il s'agit d'une densitométrie osseuse", F, "Faux."),
 ("il s'agit d'une coupe tomodensitométrique", V, "Vrai. Os cortical blanc, aspect typique du scanner en fenêtre osseuse."),
 ("Il s'agit d'une coupe IRM en séquence T1", F, "Faux."),
 ("Il s'agit d'une coupe en reconstruction sagittale", F, "Faux. On voit les deux condyles côte à côte."),
 ("Il s'agit d'une coupe en reconstruction frontale (ou coronale)", V, "Vrai. Plan frontal : condyles médial et latéral visibles en même temps.")], "loco11"),
("Quelles propositions exactes correspondent à cette image ?", "multiple", [
 ("Il s'agit d'une densitométrie osseuse", F, "Faux."),
 ("il s'agit d'une coupe de scanner X (tomodensitométrie)", V, "Vrai."),
 ("Il s'agit d'une coupe IRM en séquence T2", F, "Faux."),
 ("Il s'agit d'une coupe en reconstruction sagittale", V, "Vrai. Plan sagittal : rotule en avant, fémur et tibia de profil."),
 ("Il s'agit d'une coupe en reconstruction frontale (ou coronale)", F, "Faux.")], "loco12"),
("Le radiologue a réalisé une reconstruction 3D surfacique du genou gauche de la patiente. Quelles sont vos constatations ?", "multiple", [
 ("le genou est vu par en arrière.", V, "Vrai. Vue postérieure (pas de rotule visible en avant)."),
 ("il y a une fracture peu déplacée de l'extrémité proximale du tibia", V, "Vrai."),
 ("le genou est luxé", F, "Faux. Les rapports articulaires sont conservés."),
 ("le genou est en extension", V, "Vrai."),
 ("la tête de la fibula présente aussi une fracture non déplacée de la pointe", V, "Vrai.")], "loco13"),
("La patiente est très inquiète après son passage au scanner. Quels éléments de prise en charge pouvez-vous donner ?", "multiple", [
 ("une immobilisation à but antalgique est nécessaire", V, "Vrai."),
 ("elle peut rentrer chez elle et consulter son médecin traitant", F, "Faux. Une fracture articulaire du plateau tibial relève d'un avis chirurgical."),
 ("d'autres examens d'imagerie sont nécessaires", F, "Faux. Le scanner suffit pour le bilan de la fracture."),
 ("elle va devoir rencontrer un chirurgien pour discuter du traitement", V, "Vrai."),
 ("elle ne pourra plus jamais marcher normalement", F, "Faux. Pronostic favorable si prise en charge adaptée.")], None),
("Quelles peuvent être les différentes évolutions d'une fracture du tibia non traitée ?", "multiple", [
 ("consolidation avec une angulation en varus", V, "Vrai. Cal vicieux."),
 ("cal vicieux en valgus", V, "Vrai."),
 ("non consolidation avec pseudarthrose", V, "Vrai."),
 ("embolie pulmonaire", V, "Vrai. Complication thrombo-embolique de l'immobilisation."),
 ("douleur chronique", V, "Vrai.")], None),
]

DIG_SQI1 = [
("Le point de Mac Burney se situe :", "multiple", [
 ("En péri-ombilical", F, "Faux."),
 ("Dans la fosse iliaque droite", V, "Vrai."),
 ("À mi-distance de la ligne entre l'ombilic et l'EIAS", F, "Faux. Il est plus proche de l'EIAS."),
 ("À la jonction du tiers externe et des deux tiers internes de la ligne entre l'EIAS et l'ombilic", V, "Vrai. Définition du point de Mac Burney."),
 ("À la jonction des deux tiers externes et du tiers interne de la ligne entre l'EIAS et l'ombilic", F, "Faux. C'est l'inverse.")]),
("Quelles sont les pathologies digestives pouvant entraîner une péritonite ?", "multiple", [
 ("Appendicite", V, "Vrai. Perforation appendiculaire."),
 ("Tumeur de l'iléon", V, "Vrai. Par perforation."),
 ("Diverticule de Meckel", V, "Vrai. Diverticulite de Meckel perforée."),
 ("Cystite aiguë", F, "Faux. Ce n'est pas une pathologie digestive et elle ne donne pas de péritonite."),
 ("Plaie de l'abdomen", V, "Vrai. Plaie pénétrante avec perforation d'organe creux.")]),
("Un patient de 17 ans est admis pour des douleurs importantes de la fosse iliaque droite. Quels sont les signes en faveur d'une appendicite ?", "multiple", [
 ("Ictère conjonctival", F, "Faux."),
 ("Céphalées unilatérales", F, "Faux."),
 ("Fièvre à 38 °C", V, "Vrai. Fébricule typique."),
 ("Nausées", V, "Vrai."),
 ("Défense au point de Mac Burney", V, "Vrai.")]),
("Un patient de 67 ans est admis aux urgences pour altération de l'état général et vomissements. Quels sont les éléments en faveur d'une occlusion sur un probable cancer colique gauche ?", "multiple", [
 ("Vomissements fécaloïdes", V, "Vrai. Tardifs dans les occlusions basses."),
 ("Constipation depuis un mois", V, "Vrai. Trouble récent du transit."),
 ("Signe de Murphy", F, "Faux. Signe de cholécystite."),
 ("Perte de 6 kg en un mois", V, "Vrai. Argument pour une néoplasie."),
 ("Ballonnement abdominal important", V, "Vrai. Météorisme important des occlusions coliques.")]),
("Une patiente de 87 ans, ininterrogeable du fait d'une maladie d'Alzheimer, est admise aux urgences pour d'importants vomissements. Quels sont les éléments qui vous feront évoquer une occlusion aiguë du grêle ?", "multiple", [
 ("Cicatrice chirurgicale sur l'abdomen", V, "Vrai. Bride post-opératoire."),
 ("Tuméfaction crurale douloureuse", V, "Vrai. Hernie crurale étranglée."),
 ("Poussée de spasmes abdominaux douloureux", V, "Vrai. Douleurs à type de crises (lutte de l'intestin)."),
 ("Fièvre à 40 °C", F, "Faux. Non spécifique, pas en faveur d'une occlusion."),
 ("Absence de bruits hydroaériques à l'auscultation abdominale", F, "Faux. Au début, les bruits sont au contraire augmentés (bruits de lutte) ; le silence évoque plutôt un iléus réflexe.")]),
("Les facteurs qui favorisent une lithiase biliaire cholestérolique sont :", "multiple", [
 ("l'anémie hémolytique primitive", F, "Faux. Elle favorise la lithiase pigmentaire."),
 ("l'anémie hémolytique secondaire", F, "Faux. Lithiase pigmentaire."),
 ("l'obésité", V, "Vrai."),
 ("la maladie de Crohn iléale", V, "Vrai. Malabsorption des sels biliaires → bile lithogène."),
 ("l'hyperlipidémie de type IV", V, "Vrai.")]),
("Une douleur de colique biliaire sans fièvre ni ictère, avec cytolyse rapidement régressive, évoque en 1re intention (une réponse) :", "single", [
 ("un syndrome de migration lithiasique", V, "Vrai. Cytolyse transitoire liée au passage d'un calcul."),
 ("une cholécystite aiguë", F, "Faux. Fièvre attendue."),
 ("une angiocholite aiguë", F, "Faux. Fièvre + ictère attendus."),
 ("une pancréatite aiguë lithiasique", F, "Faux."),
 ("une péritonite biliaire", F, "Faux.")]),
("Une douleur de colique biliaire fébrile sans ictère et sans cytolyse évoque en 1re intention (une réponse) :", "single", [
 ("un syndrome de migration lithiasique", F, "Faux."),
 ("une cholécystite aiguë", V, "Vrai. Douleur + fièvre, sans ictère."),
 ("une angiocholite aiguë", F, "Faux. Ictère attendu."),
 ("une pancréatite aiguë lithiasique", F, "Faux."),
 ("une péritonite biliaire", F, "Faux.")]),
("Une douleur de colique biliaire fébrile ictérique avec cytolyse évoque en 1re intention (une réponse) :", "single", [
 ("un syndrome de migration lithiasique", F, "Faux."),
 ("une cholécystite aiguë", F, "Faux."),
 ("une angiocholite aiguë", V, "Vrai. Triade de Charcot : douleur, fièvre, ictère."),
 ("une pancréatite aiguë lithiasique", F, "Faux."),
 ("une péritonite biliaire", F, "Faux.")]),
("La cellule à l'origine de la production de phosphatase alcaline est (une réponse) :", "single", [
 ("la cellule de Ito", F, "Faux."),
 ("l'hépatocyte", F, "Faux selon le corrigé officiel UNESS. NB : dans les cours de biochimie, les PAL hépatiques sont décrites au pôle biliaire des hépatocytes et des cholangiocytes."),
 ("la cellule de Kupffer", V, "Réponse retenue par le corrigé officiel UNESS."),
 ("la cellule endothéliale", F, "Faux."),
 ("l'espace de Disse", F, "Faux. Ce n'est pas une cellule.")]),
("La phosphatase alcaline peut être retrouvée dans (plusieurs réponses) :", "multiple", [
 ("l'os", V, "Vrai. Utile au diagnostic différentiel d'une élévation des PAL."),
 ("le foie", V, "Vrai."),
 ("le rein", V, "Vrai."),
 ("le placenta", V, "Vrai. Élévation physiologique en fin de grossesse."),
 ("la peau", F, "Faux.")]),
("Le syndrome de Gilbert (plusieurs réponses) :", "multiple", [
 ("atteint moins de 1 % de la population générale", F, "Faux. 5 à 8 %."),
 ("est caractérisé par une hyperbilirubinémie conjuguée modérée et fluctuante", F, "Faux. Hyperbilirubinémie LIBRE (non conjuguée)."),
 ("les facteurs favorisant l'élévation de la bilirubine sont notamment : la fatigue, le jeûne, l'infection", V, "Vrai."),
 ("il ne s'agit pas d'une maladie", V, "Vrai. Anomalie bénigne de la glucuronoconjugaison."),
 ("les tests hépatiques sont normaux et il existe une hémolyse", F, "Faux. Il n'y a pas d'hémolyse (diagnostic différentiel).")]),
("Un ictère à bilirubine conjuguée est caractérisé par (plusieurs réponses) :", "multiple", [
 ("des urines claires", F, "Faux. Urines foncées."),
 ("des selles décolorées", V, "Vrai."),
 ("un prurit", V, "Vrai. Rétention des sels biliaires."),
 ("une grosse vésicule", V, "Vrai. En cas d'obstacle sous-cystique (loi de Courvoisier-Terrier)."),
 ("une augmentation des phosphatases alcalines et de la GGT", V, "Vrai. Cholestase.")]),
("Les principales et plus fréquentes causes d'obstruction de la voie biliaire principale sont (plusieurs réponses) :", "multiple", [
 ("la maladie de Crohn duodénale", F, "Faux."),
 ("le cancer du pancréas par compression intrinsèque", F, "Faux. La compression est EXTRINSÈQUE."),
 ("le cancer primitif des voies biliaires (ou cholangiocarcinome)", V, "Vrai."),
 ("la lithiase", V, "Vrai. Cause la plus fréquente."),
 ("l'adénopathie tuberculeuse", F, "Faux. Exceptionnelle.")]),
("On retrouve les ASAT (aspartate aminotransférases) dans :", "multiple", [
 ("le muscle cardiaque", V, "Vrai. Très important pour interpréter une élévation isolée des ASAT."),
 ("le foie", V, "Vrai."),
 ("le rein", V, "Vrai."),
 ("l'intestin grêle", F, "Faux."),
 ("le côlon", F, "Faux.")]),
("Parmi ces différentes altérations/lésions histologiques, lesquelles représentent des lésions pré-néoplasiques ?", "multiple", [
 ("métaplasie malpighienne", F, "Faux. Lésion d'adaptation, non pré-néoplasique en soi."),
 ("polype adénomateux colo-rectal", V, "Vrai. Séquence adénome → adénocarcinome."),
 ("dysplasie de haut grade", V, "Vrai."),
 ("colite chronique", F, "Faux."),
 ("métaplasie intestinale", F, "Faux selon le corrigé (c'est un terrain à risque, mais pas une lésion pré-néoplasique au sens strict).")]),
("Un polype gastrique peut correspondre histologiquement à :", "multiple", [
 ("une inflammation chronique pseudo-tumorale", V, "Vrai. Polype inflammatoire."),
 ("un adénome tubuleux en dysplasie de bas grade", V, "Vrai."),
 ("un hamartome juvénile", V, "Vrai."),
 ("une ectopie de tissu pancréatique", V, "Vrai. Pancréas aberrant."),
 ("un adénome tubulo-villeux avec foyer d'adénocarcinome", V, "Vrai. « Polype » est un terme macroscopique : toutes ces lésions sont possibles.")]),
("Quels sont les facteurs histologiques pris en compte dans la classification histologique des tumeurs neuro-endocrines du tube digestif ?", "multiple", [
 ("la taille de la tumeur", F, "Faux. Utile au staging, pas au grade histologique."),
 ("l'index mitotique", V, "Vrai."),
 ("la présence d'emboles vasculaires lymphatiques", F, "Faux."),
 ("l'index de prolifération", V, "Vrai. Ki-67."),
 ("la présence d'emboles périnerveux", F, "Faux.")]),
("Questions about gastro-intestinal stromal tumors (GIST):", "multiple", [
 ("GIST can recur and metastasize", V, "Vrai. Ce sont des tumeurs à potentiel malin."),
 ("GIST are benign epithelial tumors", F, "Faux. Tumeurs conjonctives (mésenchymateuses), au potentiel évolutif variable."),
 ("Prognostic assessment of GIST is based on differentiation, mitotic count and proliferative index", F, "Faux. Ce sont les critères des tumeurs neuro-endocrines."),
 ("GIST are derived from Cajal cells located in the wall of digestive tract", V, "Vrai. Cellules interstitielles de Cajal."),
 ("Prognostic assessment of GIST is based on size, mitotic count and localization along the digestive tract", V, "Vrai. Classification de Miettinen.")]),
("What are the positive immunostainings in gastro-intestinal stromal tumors?", "multiple", [
 ("Cytokeratin", F, "Faux. Marqueur épithélial."),
 ("CD 34", V, "Vrai."),
 ("CD 45", F, "Faux. Marqueur leucocytaire."),
 ("Chromogranin A", F, "Faux. Marqueur neuro-endocrine."),
 ("CD 117", V, "Vrai. c-KIT, marqueur clé des GIST.")]),
("Acinus hépatique :", "multiple", [
 ("est centré sur une veine centro-lobulaire", F, "Faux. C'est le lobule classique."),
 ("est centré sur un espace porte", F, "Faux. C'est le lobule portal."),
 ("est délimité par deux espaces portes et deux veines centro-lobulaires", V, "Vrai. Losange centré sur les vaisseaux qui relient deux espaces portes."),
 ("la zone la plus proche de la veine centro-lobulaire est la zone où prédomine la synthèse de protéines plasmatiques", F, "Faux. C'est la zone 1 (péri-portale)."),
 ("la zone la plus proche de la veine centro-lobulaire est le site de détoxification médicamenteuse et alcoolique", V, "Vrai. Zone 3 (centro-lobulaire), riche en cytochromes P450.")]),
("Dans le parenchyme hépatique, les cellules de Ito (cellules stellaires) :", "multiple", [
 ("sont des cellules dérivées des macrophages sanguins", F, "Faux. Ce sont les cellules de Kupffer."),
 ("sont situées dans l'espace de Disse", V, "Vrai."),
 ("sont visibles en microscopie optique avec les colorations standards", F, "Faux. Difficiles à voir sans colorations spéciales."),
 ("contiennent de larges vacuoles lipidiques", V, "Vrai. Stockage de la vitamine A."),
 ("régulent le flux sanguin dans les capillaires sinusoïdes", V, "Vrai. Rôle contractile.")]),
("À propos du parenchyme des glandes salivaires :", "multiple", [
 ("il comporte des cellules myoépithéliales", V, "Vrai. Autour des acini."),
 ("il comporte des cellules centro-acineuses", F, "Faux. Spécifiques du pancréas exocrine."),
 ("il comporte des striations verticales au pôle basal des cellules des canaux intra-lobulaires", V, "Vrai. Canaux striés."),
 ("il est toujours entouré d'une capsule", F, "Faux."),
 ("il contient toujours du tissu adipeux", F, "Faux.")]),
("À propos du jéjunum :", "multiple", [
 ("il comporte dans la sous-muqueuse des glandes de Brunner", F, "Faux. Spécifiques du duodénum."),
 ("son épithélium comporte plus de cellules caliciformes que d'entérocytes", F, "Faux. Les entérocytes sont majoritaires."),
 ("il possède des cryptes de Lieberkühn plus profondes qu'au niveau colique", F, "Faux. Les cryptes coliques sont plus profondes."),
 ("sa muqueuse présente des nodules lymphoïdes", V, "Vrai."),
 ("les cellules épithéliales migrent de la profondeur des glandes vers le sommet des villosités", V, "Vrai. Renouvellement depuis les cryptes.")]),
("La constipation chronique :", "multiple", [
 ("est plus fréquente chez l'homme que chez la femme", F, "Faux. Plus fréquente chez la femme."),
 ("peut être de type terminal", V, "Vrai. Troubles de l'évacuation (dyschésie)."),
 ("est aggravée par les opiacés", V, "Vrai."),
 ("est aggravée par un régime riche en fibres", F, "Faux. Les fibres l'améliorent en général."),
 ("peut être explorée par manométrie du grêle", F, "Faux. On utilise la manométrie anorectale et le temps de transit colique.")]),
("La diarrhée chronique :", "multiple", [
 ("est caractérisée par la présence de moins de 3 selles liquides par jour", F, "Faux. Plus de 3 selles par jour."),
 ("est caractérisée par un poids de selles supérieur à 300 g par jour", V, "Vrai. Définition pondérale."),
 ("est améliorée par le jeûne en cas de diarrhée sécrétoire", F, "Faux. Le jeûne améliore la diarrhée osmotique, pas la sécrétoire."),
 ("est caractérisée par un test au rouge carmin inférieur à 6 heures en cas de diarrhée motrice", V, "Vrai. Transit accéléré."),
 ("est caractérisée par des selles graisseuses en cas d'insuffisance pancréatique exocrine", V, "Vrai. Stéatorrhée.")]),
("La scintigraphie gastrique :", "multiple", [
 ("est la technique de référence de l'étude de la vidange gastrique", V, "Vrai."),
 ("utilise un marqueur radiologique d'un repas test", F, "Faux. Marqueur radioactif (isotopique), pas radiologique."),
 ("permet l'étude de la vidange gastrique des solides et des liquides", V, "Vrai."),
 ("ne permet que l'étude de la vidange gastrique des solides", F, "Faux."),
 ("ne permet que l'étude de la vidange gastrique des liquides", F, "Faux.")]),
("Le côlon :", "multiple", [
 ("a une activité enzymatique bactérienne", V, "Vrai. Fermentation par le microbiote."),
 ("intervient dans l'équilibre hydro-électrolytique de l'organisme", V, "Vrai. Absorption d'eau et de sodium."),
 ("n'intervient pas dans les besoins métaboliques des cellules épithéliales coliques", F, "Faux. Les acides gras à chaîne courte (butyrate) nourrissent les colonocytes."),
 ("réabsorbe l'ammoniac par diffusion ionique", F, "Faux. L'ammoniac est réabsorbé par diffusion non ionique (NH3)."),
 ("contient des bactéries anaérobies", V, "Vrai. Majoritaires.")]),
("Salivary secretion:", "multiple", [
 ("is 90% provided by the parotid, submaxillary, and sublingual glands", V, "Vrai. Les glandes principales assurent l'essentiel du débit."),
 ("has a major role in the digestion of food", F, "Faux. Son rôle digestif est mineur."),
 ("contains an amylase whose action is stimulated by gastric acidity", F, "Faux. L'amylase salivaire est inactivée par l'acidité gastrique."),
 ("contains a lipase acting at a pH close to the conditions of the stomach", V, "Vrai. Lipase linguale, active en milieu acide."),
 ("is essentially controlled by parasympathetic nerves", V, "Vrai.")]),
("Gastric acid secretion:", "multiple", [
 ("is dependent on the vagus nerve", V, "Vrai. Acétylcholine."),
 ("is stimulated by vagotomy", F, "Faux. La vagotomie la diminue."),
 ("is inhibited by gastrin", F, "Faux. La gastrine la stimule."),
 ("is stimulated by somatostatin", F, "Faux. La somatostatine l'inhibe."),
 ("is stimulated by food", V, "Vrai. Phases céphalique et gastrique.")]),
("The small intestine:", "multiple", [
 ("contains few enterocytes", F, "Faux. Les entérocytes sont les cellules majoritaires."),
 ("absorbs food mainly at its distal level", F, "Faux. Absorption surtout proximale (duodénum, jéjunum)."),
 ("absorbs calcium at its proximal level", V, "Vrai. Duodénum."),
 ("absorbs iron at its distal level", F, "Faux. Le fer est absorbé dans le duodénum."),
 ("increases its secretion of water and sodium under the action of prostaglandins", V, "Vrai.")]),
]

DIG_MDP1_INTRO = ("Une skieuse de 26 ans sans antécédents est admise aux urgences suite à une collision avec un autre skieur "
                  "survenue 3 heures auparavant. Elle se plaint uniquement de douleurs abdominales.")
DIG_MDP1 = [
("Quels sont les éléments cliniques qui doivent vous faire évoquer une hémorragie ?", "multiple", [
 ("Pouls 68 bpm", F, "Faux. Fréquence normale."),
 ("Pouls 110 bpm", V, "Vrai. Tachycardie : signe précoce de choc hémorragique."),
 ("TA 120/80 mmHg", F, "Faux. Normale."),
 ("TA 90/60 mmHg", V, "Vrai. Hypotension."),
 ("Agitation", V, "Vrai. Signe d'hypoperfusion cérébrale.")], None),
("Quels sont les éléments qui doivent vous faire évoquer une lésion ou une perforation d'organe creux ?", "multiple", [
 ("Ecchymose de la paroi", V, "Vrai. Témoigne d'un choc direct (signe de la ceinture)."),
 ("Douleur abdominale intense", V, "Vrai."),
 ("Défense abdominale", V, "Vrai. Irritation péritonéale."),
 ("Sonorité pré-hépatique à la percussion", V, "Vrai. Disparition de la matité hépatique = pneumopéritoine."),
 ("Pneumopéritoine sur le scanner", V, "Vrai. Signe direct de perforation.")], None),
("La patiente est stable sur le plan hémodynamique, avec une saturation à 98 %, TA à 130/80 et un pouls à 70 bpm. Les douleurs sont localisées dans l'hypochondre gauche, EVA à 4. L'échographie FAST montre l'absence d'épanchement intrapéritonéal. Quelles sont les propositions justes ?", "multiple", [
 ("Elle peut rentrer à son domicile avec convocation dans 8 jours", F, "Faux. Traumatisme à cinétique élevée avec douleur de l'hypochondre gauche : bilan lésionnel obligatoire."),
 ("Il faut lui prescrire un scanner abdominal", F, "Faux. Chez un traumatisé à haute cinétique, on fait un scanner corps entier."),
 ("Il faut lui prescrire un scanner corps entier", V, "Vrai. Body-scanner injecté."),
 ("S'il y a une atteinte de la rate, il faut programmer une splénectomie en urgence", F, "Faux. Patiente stable : traitement conservateur privilégié."),
 ("S'il y a une atteinte de la rate, il faut envisager une embolisation", V, "Vrai. Embolisation splénique chez la patiente stable selon les lésions.")], None),
]

DIG_MDP2_INTRO = ("Mme J.A., 87 ans, est reçue aux urgences dans un contexte de douleurs de l'hypochondre droit, associées à un ictère.")
DIG_MDP2 = [
("Pour commencer les explorations en imagerie chez cette patiente, quel examen simple et peu invasif pourra être utile ? (une seule réponse)", "single", [
 ("Radiographie", F, "Faux. Peu contributive pour les voies biliaires."),
 ("Échographie", V, "Vrai. Examen de première intention devant un ictère : dilatation des voies biliaires, lithiase."),
 ("Scanner", F, "Faux. Utile ensuite, mais irradiant et injecté."),
 ("IRM", F, "Faux. Deuxième intention (bili-IRM)."),
 ("Scintigraphie", F, "Faux.")], None),
("Un autre examen d'imagerie a été réalisé, dont voici une coupe ci-dessous :", "multiple", [
 ("Il s'agit d'un scanner", V, "Vrai."),
 ("Il s'agit d'une IRM", F, "Faux."),
 ("L'acquisition a été faite sans injection de produit de contraste", F, "Faux. Les vaisseaux sont opacifiés."),
 ("L'acquisition a été faite initialement en coupes axiales", V, "Vrai. Le scanner acquiert en axial puis reconstruit dans les autres plans."),
 ("La coupe présentée est une reconstruction frontale", V, "Vrai.")], "dig2"),
("Sur la coupe ci-dessous, des croix ont été placées au sein de 2 structures anatomiques :", "multiple", [
 ("La structure anatomique hyperdense est le tronc porte", V, "Vrai. Veine opacifiée."),
 ("La structure anatomique hyperdense est le tronc cœliaque", F, "Faux."),
 ("La structure anatomique hypodense est une voie biliaire normale", F, "Faux. Son calibre est augmenté."),
 ("La structure anatomique hypodense est une voie biliaire dilatée", V, "Vrai. Cohérent avec l'ictère obstructif."),
 ("La rate fait partie des autres structures anatomiques qui sont aussi visibles sur la coupe présentée", V, "Vrai.")], "dig3"),
("Sur la coupe ci-dessous, le radiologue a entouré une anomalie qui peut expliquer les douleurs et l'ictère présentés par la patiente :", "multiple", [
 ("La coupe présentée a été acquise sans injection de produit de contraste", V, "Vrai. Pas d'opacification vasculaire sur cette coupe."),
 ("L'anomalie entourée est spontanément hyperdense", V, "Vrai."),
 ("L'anomalie entourée est un peu rehaussée par le produit de contraste", F, "Faux. Coupe sans injection : on ne peut pas parler de rehaussement."),
 ("L'anomalie entourée pourrait correspondre à un gros calcul du bas cholédoque", V, "Vrai."),
 ("L'anomalie entourée n'est probablement pas un calcul : en scanner, les calculs sont bien mieux visibles que sur cette coupe", F, "Faux. Beaucoup de calculs biliaires sont peu visibles au scanner ; celui-ci est spontanément hyperdense.")], "dig4"),
("Sur la coupe ci-dessous, des croix ont été placées au sein de 2 structures anatomiques :", "multiple", [
 ("La structure anatomique hypodense est le canal pancréatique principal, très dilaté", V, "Vrai. Obstacle sur la papille."),
 ("La structure anatomique hypodense est un segment digestif", F, "Faux."),
 ("La structure anatomique hyperdense est la veine splénique", V, "Vrai. Elle longe la face postérieure du pancréas."),
 ("La structure anatomique hyperdense est la veine cave inférieure", F, "Faux."),
 ("Cette coupe montre une variante anatomique : les structures désignées par les croix sont en position inversée par rapport à leur place habituelle", F, "Faux. Anatomie normale.")], "dig5"),
("Dans son compte-rendu, le radiologue signale :\n• un retard de la circulation sanguine chez la patiente, responsable d'une mauvaise opacification de certains vaisseaux ;\n• la présence de quelques calcifications hépatiques séquellaires.\nÀ propos de la coupe présentée ci-dessous :", "multiple", [
 ("Les flèches désignent des vaisseaux non opacifiés qui sont des veines sus-hépatiques", V, "Vrai."),
 ("Les flèches désignent 2 branches, gauche et moyenne", F, "Faux."),
 ("Les flèches désignent 2 branches, moyenne et droite", V, "Vrai."),
 ("Cette coupe montre la présence de calcifications dans le segment VII hépatique", V, "Vrai. Segment postérieur droit, haut situé."),
 ("Cette coupe montre la présence de calcifications dans le segment V hépatique", F, "Faux. Le segment V est antéro-inférieur.")], "dig6"),
]
