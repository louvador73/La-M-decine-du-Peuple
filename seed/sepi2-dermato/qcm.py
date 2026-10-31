# QCM de dermatologie SEPI 2 (Infectiologie-Dermatologie D1), générés à partir du deck de Lounis
# (cours SEPI 2) et des retranscriptions du SEPI présentiel. (chapitre, image, énoncé, [(texte, vrai, explication)])
L = "Lésions élémentaires"
H = "Histologie de la peau"
T = "Tumeurs cutanées"
A = "Antihistaminiques"

QCM = [
    # --- Photos (format du partiel : décrire la lésion)
    (L, "sp2_003.jpg", "Photo du SEPI présentiel. Concernant cette lésion :", [
        ("Il s'agit d'une plaque érythémato-squameuse.", True, "Vrai. Plaque rouge en relief couverte de squames : c'est l'aspect typique du psoriasis."),
        ("Elle est bien délimitée.", True, "Vrai. Les plaques de psoriasis sont bien limitées, avec des intervalles de peau saine."),
        ("Les squames sont des lamelles de couche cornée qui se détachent.", True, "Vrai. Elles traduisent un renouvellement trop rapide de l'épiderme : la couche cornée se forme mal."),
        ("Il s'agit d'une macule.", False, "Faux. La lésion est en relief et palpable : ce n'est pas une macule (lésion plane, non palpable)."),
        ("La topographie typique de cette maladie inclut les coudes, les genoux, la région lombaire et le cuir chevelu.", True, "Vrai. Topographie classique du psoriasis selon le cours."),
    ]),
    (L, "sp2_000.jpg", "Photo du SEPI présentiel. Concernant ces lésions :", [
        ("Ce sont des macules achromiques.", True, "Vrai. Zones planes, non palpables, dépigmentées : macules achromiques."),
        ("L'aspect évoque un vitiligo.", True, "Vrai. Alternance de peau normalement pigmentée et de zones blanches à bord net."),
        ("Le mécanisme est une destruction des mélanocytes.", True, "Vrai. Le vitiligo est un trouble dysimmunitaire avec destruction des mélanocytes."),
        ("Ce sont des papules.", False, "Faux. Les papules sont palpables et en relief ; ici les lésions sont planes."),
        ("Ces lésions disparaissent à la vitropression.", False, "Faux. La vitropression sert à distinguer érythème et purpura ; une dépigmentation ne change pas à la pression."),
    ]),
    (L, "sp2_010.jpg", "Photo du SEPI présentiel (jambes). Concernant ces lésions :", [
        ("Il s'agit d'une dermite ocre.", True, "Vrai. Macules brunes des jambes avec varicosités."),
        ("Elle est secondaire à une insuffisance veineuse chronique.", True, "Vrai. C'est la cause donnée en présentiel."),
        ("La couleur brune est liée à des dépôts d'hémosidérine dans la peau.", True, "Vrai. Les dépôts d'hémosidérine persistent de façon chronique."),
        ("La couleur brune est liée à une prolifération de mélanocytes.", False, "Faux. Il ne s'agit pas d'un pigment mélanique mais d'hémosidérine."),
        ("Ces lésions sont des bulles.", False, "Faux. Les lésions sont planes, sans contenu liquide."),
    ]),
    (L, "sp2_018.jpg", "Photo du SEPI présentiel. Concernant ces lésions :", [
        ("Elles évoquent une urticaire.", True, "Vrai. Plaques érythémateuses en relief, à contours géographiques."),
        ("Elles sont typiquement fugaces et migratrices.", True, "Vrai. Les lésions d'urticaire ne sont pas stables dans le temps."),
        ("Elles sont prurigineuses.", True, "Vrai. Le prurit est le signe fonctionnel de l'urticaire."),
        ("Elles ont des contours arciformes, « géographiques ».", True, "Vrai. C'est l'aspect décrit en présentiel."),
        ("Ce sont des lésions secondaires.", False, "Faux. Ce sont des lésions primaires (papules et plaques érythémateuses)."),
    ]),
    (L, "sp2_009.jpg", "Photo du SEPI présentiel (cuir chevelu). Concernant cette atteinte :", [
        ("Elle évoque un psoriasis du cuir chevelu.", True, "Vrai. Le cuir chevelu fait partie de la topographie typique du psoriasis."),
        ("Les squames peuvent former un « casque kératosique ».", True, "Vrai. Expression du présentiel : le cuir chevelu est pris dans la kératine."),
        ("Les lésions visibles sont surtout des croûtes.", False, "Faux. Ce sont des squames (lamelles de couche cornée), pas des croûtes (exsudat séché)."),
        ("C'est une atteinte sans retentissement pour le patient.", False, "Faux. Elle est très gênante pour les patients."),
        ("Le renouvellement de l'épiderme est accéléré dans cette maladie.", True, "Vrai. Normalement environ 20 jours de la couche basale à la couche cornée ; accéléré dans le psoriasis."),
    ]),
    (L, "sp2_008.jpg", "Photo du SEPI présentiel. Concernant ces lésions :", [
        ("Ce sont des bulles.", True, "Vrai. Cavités à contenu liquide de plus de 0,5 cm."),
        ("Une vésicule mesure plus de 0,5 cm.", False, "Faux. La vésicule mesure moins de 0,5 cm ; au-delà, c'est une bulle."),
        ("À l'hôpital, on peut percer les bulles pour évacuer le liquide.", True, "Vrai. Conduite décrite en présentiel."),
        ("On compte les bulles chaque jour pour suivre l'évolution.", True, "Vrai. C'est le suivi décrit en présentiel."),
        ("Une bulle percée laisse une érosion, qui guérit sans cicatrice.", True, "Vrai. L'érosion ne touche que l'épiderme : elle guérit sans cicatrice."),
    ]),
    (L, "sp2_016.jpg", "Photo du SEPI présentiel. Concernant cette lésion :", [
        ("Il s'agit d'une ecchymose.", True, "Vrai. Nappe violacée, couleur de la dégradation de l'hémoglobine."),
        ("Elle disparaît à la vitropression.", False, "Faux. Comme le purpura, l'ecchymose ne s'efface pas à la pression, contrairement à l'érythème."),
        ("Elle traduit une sortie de globules rouges hors des vaisseaux.", True, "Vrai. Les hématies sont dans le derme : d'où l'absence d'effacement à la pression."),
        ("Sa couleur évolue avec la dégradation de l'hémoglobine.", True, "Vrai. C'est ce qui donne ses teintes successives."),
        ("C'est une macule hyperchromique d'origine mélanique.", False, "Faux. La couleur vient de l'hémoglobine, pas de la mélanine."),
    ]),
    (L, "sp2_004.jpg", "Photo du SEPI présentiel : patiente atteinte de vitiligo et de psoriasis. Des lésions de psoriasis apparaissent sur une zone traumatisée.", [
        ("Il s'agit du phénomène de Koebner.", True, "Vrai. Les lésions se développent préférentiellement sur les zones de choc, de traumatisme ou de cicatrice."),
        ("Le psoriasis et le vitiligo peuvent s'associer chez un même patient.", True, "Vrai. Deux maladies auto-immunes / auto-inflammatoires."),
        ("Le phénomène de Koebner est spécifique du vitiligo.", False, "Faux. Il concerne plusieurs dermatoses (ici psoriasis et vitiligo)."),
        ("Les lésions rouges sont des papules érythémateuses.", True, "Vrai. Petites lésions rouges en relief."),
        ("Ce phénomène est lié à une infection bactérienne de la cicatrice.", False, "Faux. C'est une localisation préférentielle des lésions sur une zone traumatisée, pas une infection."),
    ]),

    # --- Sémiologie
    (L, None, "Concernant la diascopie (vitropression) :", [
        ("On appuie une lame de verre sur la lésion.", True, "Vrai. C'est le principe de la diascopie."),
        ("Un érythème disparaît à la diascopie.", True, "Vrai. L'érythème est dû à une vasodilatation : la pression chasse le sang."),
        ("Un purpura disparaît à la diascopie.", False, "Faux. Les globules rouges sont sortis des vaisseaux dans le derme : la rougeur persiste."),
        ("Le purpura est dû à un trouble de la coagulation.", False, "Faux. Le purpura est dû à une anomalie de la paroi vasculaire ou des plaquettes (nombre ou fonction), pas à la coagulation en général."),
        ("On peut tracer au stylo le contour d'un purpura extensif pour suivre son évolution.", True, "Vrai. Pratique montrée en présentiel (patient de réanimation)."),
    ]),
    (L, None, "Concernant les différents types de purpura :", [
        ("Les pétéchies sont de petites taches de 1 à 2 mm.", True, "Vrai. Définition du cours."),
        ("Les vibices sont des lésions purpuriques linéaires.", True, "Vrai. Définition du cours."),
        ("Le purpura ecchymotique forme de larges placards.", True, "Vrai. Définition du cours."),
        ("Le purpura nécrotique forme des placards violacés à noirâtres.", True, "Vrai. Définition du cours."),
        ("Le purpura de Bateman touche surtout l'enfant.", False, "Faux. Il touche le sujet âgé, à la peau fine et fragile, souvent sous antiagrégants."),
    ]),
    (L, None, "Parmi les lésions élémentaires suivantes, lesquelles sont des lésions primaires ?", [
        ("La macule", True, "Vrai. Seule lésion primaire visible mais non palpable."),
        ("La bulle", True, "Vrai. Lésion primaire palpable à contenu liquide."),
        ("La squame", False, "Faux. C'est une lésion secondaire (évolution de la lésion initiale)."),
        ("La papule", True, "Vrai. Lésion primaire palpable solide."),
        ("L'ulcération", False, "Faux. C'est une lésion secondaire."),
    ]),
    (L, None, "Concernant les lésions élémentaires à contenu liquide :", [
        ("La vésicule mesure moins de 0,5 cm.", True, "Vrai. Au-delà, on parle de bulle."),
        ("Le contenu d'une vésicule peut être séreux ou sanguin.", True, "Vrai. Parois fines et transparentes."),
        ("Une bulle peut naître d'un clivage intra-épidermique ou sous-épidermique.", True, "Vrai. Deux niveaux de clivage possibles."),
        ("Une pustule contient toujours des bactéries.", False, "Faux. Les pustules du psoriasis pustuleux sont aseptiques (dégradation de polynucléaires)."),
        ("Les vésicules de l'herpès et du zona peuvent devenir pustuleuses.", True, "Vrai. Exemple donné dans le cours."),
    ]),
    (L, None, "Concernant les lésions solides :", [
        ("La papule est généralement de moins de 1 cm.", True, "Vrai. Lésion solide superficielle, palpable, le plus souvent surélevée."),
        ("Le nodule peut atteindre l'hypoderme.", True, "Vrai. Il peut toucher épiderme, derme ou hypoderme."),
        ("La plaque correspond à une confluence de papules.", True, "Vrai. Aspect « en plateau »."),
        ("Les végétations sont des papules qui confluent en une seule plaque.", False, "Faux. Les végétations sont des papules serrées mais restant distinctes ; la confluence définit la plaque."),
        ("Le cours cite le kératoacanthome parmi les exemples de nodules.", True, "Vrai. Avec la métastase de mélanome et le carcinome épidermoïde."),
    ]),
    (L, None, "Concernant les lésions élémentaires secondaires :", [
        ("La croûte correspond à un exsudat (sérum, sang ou pus) séché.", True, "Vrai. Exemple typique : l'impétigo."),
        ("L'érosion guérit sans cicatrice.", True, "Vrai. Elle ne touche que l'épiderme."),
        ("L'ulcération guérit toujours avec une cicatrice.", True, "Vrai. Elle touche l'épiderme et le derme papillaire."),
        ("Le chancre de la syphilis primaire est un exemple d'ulcération.", True, "Vrai. Exemple du cours."),
        ("L'atrophie correspond à une peau épaissie et indurée.", False, "Faux. C'est la définition de la sclérose ; l'atrophie est une peau amincie, translucide et fragile."),
    ]),
    (L, None, "Concernant la distribution et l'aspect des lésions :", [
        ("Le zona a une distribution métamérique.", True, "Vrai. Vésicules sur un seul territoire, unilatéral, douloureuses."),
        ("Les lignes de Blaschko sont liées à la migration des cellules cutanées embryonnaires.", True, "Vrai. À ne pas confondre avec la distribution métamérique."),
        ("L'intertrigo touche les plis cutanés.", True, "Vrai. Exemple : intertrigo des orteils d'origine fongique."),
        ("Les lésions en cocarde sont typiques du psoriasis.", False, "Faux. Elles sont spécifiques de l'érythème polymorphe (le cours les relie aussi au Stevens-Johnson et au Lyell)."),
        ("Le signe fonctionnel typique du zona est la douleur.", True, "Vrai. Celui de la gale est le prurit."),
    ]),
    (L, None, "Concernant les exanthèmes :", [
        ("Un exanthème est une éruption généralisée d'apparition aiguë.", True, "Vrai. Définition du cours."),
        ("L'exanthème scarlatiniforme est rouge, confluent, sans intervalle de peau saine.", True, "Vrai. C'est le plus confluent."),
        ("L'exanthème morbilliforme comporte des intervalles de peau saine.", True, "Vrai. Macules et papules disséminées."),
        ("L'exanthème rubéoliforme est le plus confluent des trois.", False, "Faux. C'est le moins confluent : macules roses discrètes, larges zones de peau saine."),
        ("La mononucléose infectieuse (EBV) peut donner un exanthème maculo-papuleux.", True, "Vrai. Exemple montré en présentiel."),
    ]),
    (L, None, "Concernant les toxidermies et les urgences dermatologiques :", [
        ("Le syndrome de Lyell est le plus souvent d'origine médicamenteuse.", True, "Vrai. Toxicité médicamenteuse (allergie +++)."),
        ("Dans le syndrome de Lyell, la peau se décolle « en linge mouillé ».", True, "Vrai. Le simple frottement des draps peut la décoller."),
        ("Le signe de Nikolsky traduit une peau anormalement solide.", False, "Faux. C'est un décollement de l'épiderme quand on frotte la peau saine à côté des lésions : peau très fragile."),
        ("Une toxidermie bulleuse étendue peut justifier un transfert en centre de grands brûlés.", True, "Vrai. Derme à nu : douleur et risque de surinfection."),
        ("Dans la pustulose médicamenteuse, la lésion élémentaire est la pustule.", True, "Vrai. Pustules qui se propagent et fusionnent, avec un œdème important."),
    ]),
    (L, None, "Concernant les macules pigmentées :", [
        ("Le naevus et les éphélides sont des pigmentations mélaniques.", True, "Vrai. Exemples du cours, avec le mélanome."),
        ("Un tatouage est une cause de pigmentation non mélanique.", True, "Vrai. Comme les médicaments, le carotène ou la bilirubine."),
        ("Le pityriasis versicolor peut donner des macules hypochromiques.", True, "Vrai. Exemple du cours, avec le vitiligo."),
        ("Un pigment mélanique situé profondément dans le derme paraît bleuté.", True, "Vrai. Exemple : la tache mongolique du nourrisson."),
        ("Les macules hyperchromiques sont palpables.", False, "Faux. Une macule n'est jamais palpable."),
    ]),
    (L, None, "Concernant l'examen dermatologique :", [
        ("Il faut interroger sur les antécédents familiaux, car beaucoup de dermatoses sont d'origine génétique.", True, "Vrai. Exemples : ichtyose, psoriasis, dermatite atopique, mélanome."),
        ("On recherche des antécédents atopiques.", True, "Vrai. L'atopie est une prédisposition à certaines allergies."),
        ("L'examen se limite à la peau.", False, "Faux. On examine aussi cheveux et poils, ongles, muqueuses, et on fait un examen général."),
        ("La dermatoscopie est utile pour analyser les lésions pigmentées.", True, "Vrai. Examen propre à la dermatologie."),
        ("Les patch-tests explorent les maladies allergiques.", True, "Vrai. Allergies de contact."),
    ]),

    # --- Histologie
    (H, None, "Concernant l'épiderme :", [
        ("C'est un épithélium pavimenteux stratifié kératinisé.", True, "Vrai. Il repose sur une lame basale."),
        ("Il est richement vascularisé.", False, "Faux. Il n'a ni vaisseaux sanguins ni lymphatiques : il est nourri par diffusion depuis le derme."),
        ("Le kératinocyte représente environ 80 % de ses cellules.", True, "Vrai. Cellule prédominante."),
        ("La peau épaisse comporte 5 couches, avec la couche claire en plus.", True, "Vrai. Présente aux paumes et aux plantes ; la peau fine en a 4."),
        ("La couche basale assure le renouvellement de l'épiderme.", True, "Vrai. Siège des mitoses."),
    ]),
    (H, None, "Concernant les couches de l'épiderme :", [
        ("De la profondeur vers la surface : basale, épineuse, granuleuse, claire, cornée.", True, "Vrai. La couche claire n'existe que dans la peau épaisse."),
        ("L'aspect « épineux » est lié aux desmosomes, visibles quand les cytoplasmes se rétractent.", True, "Vrai. Aspect en barreaux d'échelle."),
        ("La couche granuleuse contient les grains de kératohyaline.", True, "Vrai. Avec les corps d'Odland (lamellaires)."),
        ("Les cornéocytes ont un gros noyau bien visible.", False, "Faux. Ce sont des cellules mortes sans noyau ni organite, remplies de kératine."),
        ("Dans la couche granuleuse, les noyaux deviennent pycnotiques.", True, "Vrai. Ils disparaissent ensuite dans la couche cornée."),
    ]),
    (H, None, "Concernant les cellules non kératinocytaires de l'épiderme :", [
        ("Le mélanocyte dérive des crêtes neurales.", True, "Vrai. Il est situé dans la couche basale."),
        ("En coloration HES, le mélanocyte apparaît rond et clair : il faut l'immunohistochimie pour l'affirmer.", True, "Vrai. C'est le « faux ami » signalé en présentiel."),
        ("La cellule de Langerhans est une cellule présentatrice d'antigène.", True, "Vrai. Elle dérive des monocytes."),
        ("Les granules de Birbeck caractérisent la cellule de Merkel.", False, "Faux. Ils caractérisent la cellule de Langerhans (aspect en raquette de tennis en ME)."),
        ("La cellule de Merkel est un mécanorécepteur de la couche basale.", True, "Vrai. Liée aux kératinocytes par des desmosomes."),
    ]),
    (H, None, "Concernant la mélanogenèse et la couleur de la peau :", [
        ("Un mélanocyte est associé à environ 36 kératinocytes.", True, "Vrai. C'est l'unité de mélanisation."),
        ("La couleur de la peau dépend surtout du nombre de mélanocytes.", False, "Faux. Le nombre est identique ; elle dépend de la quantité de mélanine, de la taille des mélanosomes et de leur agrégation."),
        ("La tyrosinase transforme la tyrosine en DOPA.", True, "Vrai. Étape de la mélanogenèse dans les mélanosomes."),
        ("L'eumélanine est brun-noir, la phéomélanine jaunâtre.", True, "Vrai. Deux types de mélanine."),
        ("Les mélanosomes s'agrègent au-dessus du noyau du kératinocyte pour protéger l'ADN des UV.", True, "Vrai. Rôle photoprotecteur."),
    ]),
    (H, None, "Concernant le derme, l'hypoderme et l'innervation :", [
        ("Le derme papillaire est un tissu conjonctif lâche.", True, "Vrai. Le derme réticulaire est un tissu conjonctif dense."),
        ("L'orcéine permet de distinguer le derme papillaire du derme réticulaire.", True, "Vrai. Coloration citée en cours et en présentiel."),
        ("Le corpuscule de Meissner, en « pile d'assiettes », est situé dans l'hypoderme.", False, "Faux. Il est dans les papilles dermiques (derme papillaire), très nombreux aux mains."),
        ("Le corpuscule de Pacini est situé dans l'hypoderme et détecte pression et vibrations.", True, "Vrai. Nombreux aux paumes et aux plantes."),
        ("Le glomus est un shunt artério-veineux impliqué dans la thermorégulation.", True, "Vrai. Très nombreux aux doigts et aux orteils."),
    ]),
    (H, None, "Concernant les annexes cutanées :", [
        ("L'épiderme et les annexes sont d'origine ectodermique.", True, "Vrai. Le derme est d'origine mésodermique."),
        ("La glande sébacée a une sécrétion holocrine.", True, "Vrai. Elle s'ouvre dans le canal du poil."),
        ("La glande sudoripare apocrine a une lumière plus large que l'eccrine.", True, "Vrai. Critère de distinction à la lame (présentiel)."),
        ("Les glandes sudoripares eccrines débouchent dans le follicule pileux.", False, "Faux. Elles débouchent directement à la surface ; ce sont les apocrines qui débouchent dans le follicule."),
        ("Le muscle arrecteur du poil est un muscle lisse à innervation sympathique.", True, "Vrai. Sa contraction donne la chair de poule."),
    ]),

    # --- Tumeurs
    (T, None, "Concernant le carcinome basocellulaire :", [
        ("C'est la tumeur maligne cutanée la plus fréquente.", True, "Vrai. Visage et cou, après 50 ans, UV."),
        ("Il donne fréquemment des métastases ganglionnaires.", False, "Faux. Il ne métastase quasiment jamais : malignité locale."),
        ("Les cellules basaloïdes sont agencées en palissade périphérique.", True, "Vrai. Signe histologique caractéristique."),
        ("Les fentes de rétraction autour des lobules sont un artéfact utile au diagnostic.", True, "Vrai. Artéfact spécifique, souligné en présentiel."),
        ("La forme sclérodermiforme est la plus invasive localement.", True, "Vrai. Mauvais pronostic local ; la forme superficielle a le meilleur pronostic."),
    ]),
    (T, "a2_017_crop.jpg", "Lésion épithéliale asymétrique, mal limitée, avec production anarchique de kératine (photo du présentiel). Concernant ce diagnostic :", [
        ("Il s'agit d'un carcinome épidermoïde (malpighien).", True, "Vrai. Kératine anarchique, origine épidermique."),
        ("Les globes cornés traduisent la synthèse de kératine.", True, "Vrai. Un des deux critères de différenciation malpighienne."),
        ("Les ponts d'union intercellulaires (desmosomes) affirment la différenciation malpighienne.", True, "Vrai. Second critère."),
        ("En immunohistochimie, on retrouve les cytokératines (CK5/6) et la p40.", True, "Vrai. Au partiel, retenir la cytokératine pour caractériser l'épidermoïde."),
        ("Ce carcinome ne donne jamais de métastase.", False, "Faux. Contrairement au basocellulaire, il peut métastaser (ganglions, viscères)."),
    ]),
    (T, None, "Concernant le carcinome épidermoïde cutané :", [
        ("Sa lésion précancéreuse principale est la kératose actinique.", True, "Vrai. Dysplasie intra-épidermique due aux UV."),
        ("L'engainement péri-nerveux est un facteur de bon pronostic.", False, "Faux. C'est un facteur de mauvais pronostic : le cancer glisse le long du nerf."),
        ("Un engainement péri-nerveux peut faire proposer une radiothérapie.", True, "Vrai. Conduite décrite en présentiel."),
        ("Il peut se présenter comme une tumeur ulcéro-bourgeonnante en zone photo-exposée.", True, "Vrai. Parfois avec une corne cutanée."),
        ("Le kératoacanthome, lésion cratériforme qui régresse spontanément, entre dans son diagnostic différentiel.", True, "Vrai. Aspect en cratère avec kératine centrale (pas de question au partiel dessus selon le présentiel)."),
    ]),
    (T, None, "Concernant le mélanome :", [
        ("La règle ABCDE comprend asymétrie, bords, couleur, diamètre et évolution.", True, "Vrai. Le cours retient un diamètre de plus de 7 mm."),
        ("Une lésion pigmentée suspecte doit bénéficier d'une exérèse complète envoyée en anatomopathologie.", True, "Vrai. Idéalement en entier, pour avoir tous les éléments."),
        ("Un mélanome invasif est typiquement petit, symétrique et bien limité.", False, "Faux. C'est l'aspect du naevus ; le mélanome est étendu, asymétrique, mal limité."),
        ("La migration pagétoïde est un critère fort de malignité.", True, "Vrai. Mélanocytes malins qui montent dans l'épiderme jusqu'à la granuleuse."),
        ("L'absence de maturation en profondeur est un signe inquiétant.", True, "Vrai. Dans un naevus bénin, les cellules maturent en profondeur."),
    ]),
    (T, None, "Concernant les facteurs histopronostiques du mélanome :", [
        ("L'indice de Breslow est le facteur pronostique le plus important.", True, "Vrai. Épaisseur tumorale maximale."),
        ("Le Breslow se mesure depuis la couche granuleuse jusqu'à la cellule tumorale la plus profonde.", True, "Vrai. Définition du cours."),
        ("L'ulcération peut faire sous-estimer le Breslow.", True, "Vrai. L'épiderme est creusé."),
        ("La régression (zone blanc nacré, fibrose) peut faire sous-estimer le Breslow.", True, "Vrai. Les cellules tumorales détruites sont remplacées par de la fibrose."),
        ("Le niveau de Clark V correspond à une tumeur intra-épidermique.", False, "Faux. Le niveau I est intra-épidermique ; le niveau V correspond à l'hypoderme."),
    ]),

    # --- Antihistaminiques
    (A, None, "Concernant l'histamine et ses récepteurs :", [
        ("L'histamine est synthétisée par décarboxylation de l'histidine.", True, "Vrai. Elle est stockée dans les granules des mastocytes."),
        ("Le récepteur H1 est couplé à une protéine Gq.", True, "Vrai. Voie de la PKC."),
        ("Le récepteur H2 est couplé à une protéine Gs.", True, "Vrai. Activation de l'adénylate cyclase."),
        ("Les récepteurs H3 et H4 sont couplés à une protéine Gs.", False, "Faux. Ils sont couplés à une protéine Gi (inhibitrice)."),
        ("H1 augmente la perméabilité capillaire, d'où l'œdème.", True, "Vrai. Avec la vasodilatation, cela explique l'hypotension du choc histaminique."),
    ]),
    (A, None, "Concernant les antihistaminiques :", [
        ("Les anti-H1 de 1re génération passent la barrière hémato-encéphalique.", True, "Vrai. D'où la sédation et les effets anticholinergiques."),
        ("Les anti-H1 de 2e génération sont plus sédatifs que ceux de 1re génération.", False, "Faux. Ils ne passent pas la BHE : peu sédatifs."),
        ("Les anti-H1 sont en fait des agonistes inverses.", True, "Vrai. Ils diminuent l'activité constitutive du récepteur."),
        ("Les anti-H1 sont efficaces dans l'asthme.", False, "Faux. Pas d'effet dans l'asthme ni dans les rhumes."),
        ("La cimétidine (anti-H2) inhibe de nombreux cytochromes.", True, "Vrai. D'où des interactions médicamenteuses."),
    ]),
]
