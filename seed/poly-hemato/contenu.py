# Contenu du poly « SEPI 1 d'Hémato-Cancéro » (01/12, demande de Lounis), sur le modèle du poly de pneumologie :
# diapos des profs du SEPI 1 (Drive de Lounis « COURS DES PROFS HEMATO / SEPI 1 » : Pr Callanan, biologie du cancer et thérapies
# ciblées ; Dr Roustit, pharmacologie parties 1, 2, 4 et 5), complétées par le poly du SEPI 1 de la corpo (dont le chapitre
# « Thérapies ciblées », absent des diapos du Drive) et enrichies des notions du poly « Les essentiels d'hémato-cancérologie »
# (SEPI 1, annales 2021 à 2025). Images : les 8 schémas les plus utiles du poly de la corpo (img/).
# Notions tombées : en gras et suivies d'étoiles noires (3 = 3 annales ou plus, 2 = 2 annales, 1 = déjà tombé une fois).

def s(n, txt):
    return f'<b class="t">{txt}</b> <span class="st">{"✪" * n}</span>'

def s1(t): return s(1, t)
def s2(t): return s(2, t)
def s3(t): return s(3, t)
def st(n): return f' <span class="st">{"✪" * n}</span>'

W = '<span class="warn">/!\\</span>'

DOC = [
('raw', '<div class="cover"><span class="pill">Hémato-Cancéro · D1</span><h1>SEPI 1 · Poly de révision</h1>'
        '<p>Mécanismes et pharmacologie en cancérologie : la biologie du cancer et les thérapies ciblées (Pr Callanan), puis la '
        'pharmacologie des anticancéreux (Dr Roustit : principes généraux, cytotoxiques, thérapies ciblées, hormonothérapie, immunothérapie), '
        'dans l\'ordre du cours, enrichis des notions du poly « Les essentiels » et des annales 2021 à 2025.</p>'
        '<p>Les notions déjà tombées au partiel sont <b>en gras</b> et suivies d\'étoiles.</p>'
        '<div class="legend"><span><b>✪✪✪</b> tombe presque chaque année</span><span><b>✪✪</b> tombe souvent</span><span><b>✪</b> déjà tombé</span></div></div>'),

('h2', 'Les notions qui tombent le plus'),
('tab', '', ['Notion', 'À retenir'], [
 ['Mécanismes d\'action' + st(3), 'Alkylants : liaison covalente à l\'ADN. Cytotoxiques : synthèse ou réplication de l\'ADN. ITK (« -inib ») : petites molécules per os, voies de signalisation. Ac monoclonaux (« -mab ») : IV/SC. ICI : activent les LT.'],
 ['« Mutation unique »' + st(3), '« Les thérapies ciblées visent une mutation unique responsable de la carcinogenèse » : <b>toujours faux</b>.'],
 ['Courbe de survie' + st(3), 'Médiane = 50 %. HR &lt; 1 avec IC 95 % excluant 1 = bénéfice. Nombre à risque ≠ nombre de décès. Rien sur la tolérance.'],
 ['Anastrozole' + st(2), 'Anti-aromatase : femme ménopausée, tumeur RH+. Perte osseuse, fractures. La thrombose, c\'est le tamoxifène.'],
 ['Bévacizumab' + st(2), 'Anti-VEGF (pas VEGFR, pas EGFR) : HTA, hémorragies, thromboses, réaction à la perfusion.'],
 ['Sels de platine' + st(2), 'Oxaliplatine : neuropathie aggravée par le froid. Cisplatine : néphrotoxicité → hydratation. La cardiomyopathie, ce sont les anthracyclines.'],
 ['Immunothérapie' + st(2), 'Anti-PD-1 : nivolumab, pembrolizumab. Anti-PD-L1 : atézolizumab, durvalumab. Anti-CTLA-4 : ipilimumab (IV). CAR T-cells : transduits <b>ex vivo</b>.'],
 ['Hormonothérapie' + st(2), 'Cancers hormonodépendants : <b>sein et prostate</b> (pas le foie, pas le poumon).'],
], 'c1'),

# =====================================================================
('part', 'Partie 1 — Biologie du cancer et thérapies ciblées (Pr Callanan)'),
('h2', '1. Le cancer, une maladie génétique'),
('p', 'Le cancer naît d\'anomalies <b>génétiques et épigénétiques</b> qui touchent des oncogènes et des gènes suppresseurs de tumeur : '
      'des cellules normales subissent une <b>transformation maligne</b>, puis la <b>progression tumorale</b> mène à un cancer de plus haut grade '
      '(modèle de <b>Hanahan et Weinberg</b> : lésion pré-maligne → tumeur maligne → tumeur de haut grade). '
      'Deux types : <b>cancers familiaux ou héréditaires (≈ 15 %)</b> et <b>cancers sporadiques</b>. Le cancer est une maladie des cellules cancéreuses <b>et de leur microenvironnement</b>.'),
('tab', 'Les 6 fonctions acquises par la cellule cancéreuse (Hanahan et Weinberg)', ['', ''], [
 ['1. Échappement à l\'apoptose', '4. Invasion tissulaire et métastases'],
 ['2. Autonomie vis-à-vis des signaux de croissance', '5. Potentiel de réplication illimité'],
 ['3. Insensibilité aux signaux anti-croissance', '6. Angiogenèse soutenue'],
], 'nolab'),
('p', 'Ces dysfonctions découlent du dérèglement des gènes ; <b>leur séquence d\'apparition est propre à chaque type de cancer</b> et ne suit pas toujours le même ordre.'),
('tab', 'Deux types d\'anomalies', ['', 'Génétiques', 'Épigénétiques'], [
 ['Ce qui est touché', 'La <b>séquence de l\'ADN</b>', 'L\'information chimique déposée sur l\'ADN ou la chromatine (pas la séquence)'],
 ['Nature', '<b>Irréversibles</b>', '<b>Réversibles</b> → <b>cibles médicamenteuses</b>'],
 ['Exemples', 'Mutations ponctuelles (p53, RAS) ; anomalies de nombre des chromosomes (aneuploïdie, défauts de mitose) ; anomalies de structure : <b>amplifications</b>, <b>translocations</b>',
  '<b>Méthylation de l\'ADN</b> (extinction de gènes suppresseurs), <b>modifications post-traductionnelles des histones</b> (dérèglement de la chromatine)'],
]),
('tab', 'Oncogène ou gène suppresseur de tumeur ?', ['', 'Oncogène', 'Gène suppresseur de tumeur'], [
 ['Mutation', '<b>Gain de fonction</b> d\'un proto-oncogène (mutation dominante)', '<b>Perte de fonction</b>'],
 ['Rôle', 'Pousse la croissance et la réplication de façon incontrôlée', 'Contrôle la croissance cellulaire'],
 ['Exemples du cours', 'RAS ; BCR-ABL (translocation) ; HER2 (amplification)', 'p53'],
]),
('h3', 'Microenvironnement et cellules souches cancéreuses'),
('ul', ['Voir le cancer comme un <b>« tissu cancéreux »</b> : des cellules cancéreuses (parfois très hétérogènes), des <b>cellules souches cancéreuses</b>, des <b>fibroblastes associés au cancer (CAF)</b>, des cellules endothéliales (vaisseaux, nutriments) et des cellules immunitaires et inflammatoires, qui peuvent cesser de combattre le cancer et produire des cytokines qui le font proliférer.',
        'La <b>plasticité</b> : une même cellule, avec le même génome, peut changer d\'état. Exemple : la <b>transition épithélio-mésenchymateuse (EMT / MET)</b>, influencée par le microenvironnement, permet à la cellule de quitter la tumeur et de migrer → <b>métastases</b> et <b>résistance</b>.',
        'Le <b>microenvironnement tumoral est une cible thérapeutique</b>. Pancréas : 3 mécanismes de chimiorésistance (immunité pauvre, stroma et CAF, mauvaise vascularisation).',
        '<b>Hallmarks</b> : 2011 (dérégulations, inflammation et échappement immunitaire, résistance à la mort cellulaire, angiogenèse) ; 2021 : un modèle pour personnaliser la thérapie.']),
('box', 'retenir', 'Le message du cours', 'Mutations et épimutations → dérèglement de gènes → initiation et progression du cancer. Ces dysfonctions sont <b>propres à la cellule cancéreuse</b> (absentes des cellules normales) et peuvent être <b>bloquées par des agents « ciblés »</b> : c\'est la <b>thérapie ciblée</b>. Deux classes : les <b>anticorps monoclonaux</b> humanisés, dirigés contre des facteurs oncogéniques (ex. Herceptin), et les <b>petites molécules inhibitrices</b> (ex. imatinib).'),
('box', 'piege', 'Piège' + st(3), 'La thérapie ciblée ne vise pas « une mutation unique responsable de la carcinogenèse » : l\'item est compté <b>faux chaque année</b>.'),

('h2', '2. Exemple en onco-hématologie : la LMC et BCR-ABL'),
('ul', ['<b>LMC</b> : maladie de l\'adulte (50–55 ans), incidence ≈ 2 / 100 000.',
        '<b>t(9;22)</b> = <b>chromosome de Philadelphie</b> (petit chromosome 22 anormal) : fusion des gènes <b>BCR</b> (chromosome 22) et <b>ABL</b> (chromosome 9) → protéine de fusion = <b>kinase oncogénique à activité constitutive</b>. Présente chez <b>90 à 95 % des LMC</b> (et 25 % des LAL) ; c\'est l\'<b>événement initiateur</b>, survenu dans une <b>cellule souche ou un progéniteur hématopoïétique</b> très précoce.',
        'BCR-ABL dérègle l\'adhésion, active la prolifération et fait <b>résister à l\'apoptose</b> → phénotype malin. La kinase est donc une <b>cible rationnelle</b>.',
        '<b>Imatinib</b> (Glivec) = <b>compétiteur de l\'ATP</b> : il se fixe sur le site actif de BCR-ABL et bloque la phosphorylation des substrats, donc la signalisation leucémique. Première thérapie ciblée (autorisée en 2001) : après 12 mois de traitement, les cellules BCR-ABL+ disparaissent et les rémissions sont durables (NEJM 2003). Très bien toléré : il se prend chaque jour au long cours.',
        'Pour le prescrire il faut <b>un diagnostic précis et la présence de la cible</b> : t(9;22) recherchée au <b>caryotype</b> 46,XY,t(9;22)(q34;q11) et en <b>FISH</b> ; suivi des transcrits BCR-ABL par <b>qRT-PCR</b>.']),
('img', 'imatinib', 'L\'imatinib prend la place de l\'ATP sur la kinase BCR-ABL : le substrat n\'est plus phosphorylé'),
('tab', 'Résistances aux ITK dans la LMC', ['', 'Mécanisme', 'Réponse'], [
 ['<i>De novo</i> (primaire)', 'Mal connue ; compartiment de <b>cellules souches leucémiques</b> moins sensibles', 'Associer ou passer à un ITK de 2e génération'],
 ['Acquise', '<b>Mutations du domaine kinase</b> qui diminuent la fixation du médicament (ex. T315I)', 'ITK de 2e et 3e génération (<b>nilotinib</b> / Tasigna, <b>dasatinib</b>), conçus grâce à la biologie structurale'],
]),

('h2', '3. Exemples en oncologie : HER2 et EGFR'),
('p', 'La famille des récepteurs de l\'EGF compte 4 membres : <b>EGFR</b> (anomalies dans le cancer du poumon), <b>ERBB2 / HER2</b> (cancer du sein), ERBB3 et ERBB4. « <b>Théranostique</b> » : identifier les patients porteurs de la cible, traiter, surveiller.'),
('h3', 'HER2 (ERBB2) dans le cancer du sein'),
('ul', ['Gène <b>amplifié dans 20 à 30 % des cancers du sein</b> précoces → récepteur <b>surexprimé et activé en permanence</b> : croissance, survie, adhésion, migration anormale, blocage de la différenciation. <b>Mauvais pronostic</b>, mais <b>cible thérapeutique</b>. HER2 n\'a pas de ligand connu : il est toujours ouvert et se dimérise avec les autres récepteurs ErbB.',
        'Détection : <b>surexpression de la protéine en immunohistochimie</b> (biopsie + anticorps) ; <b>amplification du gène en FISH</b> (sonde rouge = HER2, sonde verte = centromère du 17 : autant de vert que de rouge = normal ; rouge très supérieur au vert = amplification).',
        f'<b>Trastuzumab</b> (Herceptin) {st(1)} : anticorps monoclonal <b>humanisé anti-HER2</b>, qui se fixe sur la partie extracellulaire. Double action : <b>bloque la signalisation</b> (internalisation et dégradation de HER2) et <b>recrute les cellules immunitaires</b> qui tuent les cellules tumorales. Surveillance <b>cardiaque</b> ; dépend de HER2 (pas de l\'EGFR) ; pas per os.',
        '<b>Lapatinib</b> : petite molécule qui entre dans la cellule et inhibe le domaine tyrosine kinase de HER2 et HER1.']),
('img', 'her2-ihc-fish', 'HER2 : surexpression de la protéine en IHC (à gauche) et amplification du gène en FISH, sonde rouge HER2 et sonde verte CEP17 (à droite)'),
('h3', 'EGFR dans le cancer du poumon'),
('ul', ['Premier cancer tueur dans le monde. <b>Non à petites cellules</b> (85 %) : carcinome épidermoïde, adénocarcinome, carcinome à grandes cellules. <b>À petites cellules</b> : 15 %.',
        'Des <b>mutations activatrices de l\'EGFR</b> (activation constitutive) font proliférer le CBNPC et le rendent sensible au <b>géfitinib</b> (petite molécule qui entre par diffusion et se fixe au domaine kinase ; Lynch, NEJM 2004).',
        'Résistance : nouvelles mutations, ou <b>activation d\'autres récepteurs</b> qui prennent le relais de l\'EGFR.']),

('h2', '4. Thérapie épigénétique'),
('ul', ['L\'épigénétique = l\'information qui n\'est pas codée par la séquence de l\'ADN : modifications chimiques de l\'ADN et des <b>histones</b>. La chromatine passe d\'un état <b>ouvert</b> (transcription possible) à un état <b>fermé</b> (transcription empêchée).',
        'Les cellules cancéreuses détournent ces mécanismes pour <b>éteindre des gènes clés</b> (ceux qui freinent la prolifération). Ces modifications sont <b>réversibles</b> avec des inhibiteurs des enzymes qui les posent.',
        '<b>ADN méthyltransférases</b> : DNMT1 (maintenance), DNMT3A, DNMT3B. <b>Hypométhylants</b> : <b>azacitidine</b> (Vidaza, LAM, syndromes myélodysplasiques), <b>décitabine</b> (Dacogen). Azacitidine dans les <b>myélodysplasies de haut risque</b> : bénéfice de survie globale (essai de phase III).',
        'Mutations de <b>DNMT3A</b> : 29 % des LAM à caryotype normal, <b>pronostic défavorable</b>. Méthylation de p16 et de la T-cadhérine (CDH13) : mauvais pronostic dans le cancer du poumon.',
        '<b>Inhibiteurs des histones désacétylases</b> : <b>romidepsine</b>, seule, peut mettre en rémission des lymphomes T cutanés très résistants.']),
('box', 'retenir', 'À savoir à la fin du cours', 'Le modèle de Hanahan et Weinberg ; les définitions d\'un <b>oncogène</b> et d\'un <b>gène suppresseur de tumeur</b> ; l\'épigénétique (méthylation de l\'ADN, modifications des histones, thérapie épigénétique) ; la définition d\'une <b>thérapie ciblée</b> et <b>au moins un exemple en onco-hématologie</b> (BCR-ABL / ITK) et <b>un en oncologie</b> (HER2 / trastuzumab), avec leur mécanisme. Nouvelles pistes : épigénétique, microenvironnement, immunomodulateurs, inhibiteurs métaboliques.'),

# =====================================================================
('part', 'Partie 2 — Pharmacologie : principes généraux (Dr Roustit)'),
('h2', '1. Les traitements du cancer'),
('ul', ['<b>Chirurgie</b>, <b>radiothérapie</b> et <b>médicaments anticancéreux</b>, seuls ou associés. 4 groupes : <b>cytotoxiques</b> (« chimiothérapie »), <b>thérapies ciblées</b> (anticorps monoclonaux « -mab » et petites molécules), <b>hormones</b> (sein, prostate), <b>immunothérapie</b>.',
        'Histoire : premiers cytotoxiques dans les années 1940 ; <b>1959</b>, la FDA autorise le <b>cyclophosphamide et le méthotrexate</b> (toujours utilisés) ; années 1960, associations → meilleure survie ; <b>2001, imatinib</b>, première thérapie ciblée.',
        'Développement : 1950-1990, criblage à grande échelle sur des tumeurs animales à croissance rapide ; depuis 2000, <b>cibles moléculaires</b> propres au cancer ; depuis 2010, <b>activation ou réactivation du système immunitaire</b>.',
        'Coût mondial en forte hausse (&gt; 150 milliards de dollars prévus en 2020) ; thérapies ciblées et immunothérapie représentent plus de la moitié du marché.']),
('tab', 'Place des médicaments', ['', 'Adjuvant', 'Néoadjuvant'], [
 ['Quand', '<b>Après</b> le traitement principal', '<b>Avant</b> le traitement principal'],
 ['But', 'Diminuer le risque de <b>rechute</b>', '<b>Réduire la tumeur</b>, éradiquer les micrométastases'],
]),
('p', 'La chimiothérapie est le <b>premier choix en cas de rechute ou de métastases</b>.'),

('h2', '2. Cycle cellulaire et transformation maligne'),
('ul', ['<b>G1</b> (croissance), <b>S</b> (synthèse de l\'ADN), <b>G2</b> (2e croissance), <b>M</b> (mitose) ; à tout moment, la cellule peut entrer en quiescence (<b>G0</b>).',
        '<b>Points de contrôle</b> en fin de G1, en G2 et pendant la mitose : <b>p53</b> déclenche la réparation de l\'ADN, l\'arrêt du cycle ou l\'apoptose (gène suppresseur de tumeur).',
        'Transformation maligne : <b>perte de fonction</b> d\'un gène suppresseur ou <b>gain de fonction</b> d\'un proto-oncogène (→ oncogène).']),
('tab', 'Médicaments spécifiques ou non d\'une phase', ['', 'Exemples', 'À retenir'], [
 ['Spécifiques de la phase S', 'Antimétabolites (cytarabine, méthotrexate, 6-mercaptopurine, hydroxyurée)', 'Inhibent la synthèse de l\'ADN'],
 ['Spécifiques de la phase M', 'Poisons du fuseau (vincristine, vinblastine, paclitaxel)', 'Bloquent la polymérisation de la tubuline'],
 ['Non spécifiques', 'Alkylants, nitrosourées, antibiotiques antitumoraux, cisplatine, dacarbazine', 'Abîment l\'ADN à tout moment du cycle'],
]),
('p', 'Les médicaments <b>spécifiques d\'une phase</b> sont plus efficaces sur les tumeurs qui prolifèrent vite (leucémies) mais touchent aussi les tissus sains à renouvellement rapide (follicules pileux, moelle osseuse) : d\'où une partie des effets indésirables.'),
('img', 'cycle', 'Cycle cellulaire et phase d\'action des cytotoxiques'),

('h2', '3. Mécanismes d\'action' + st(3)),
('tab', 'Le QCM qui tombe chaque année', ['Classe', 'Mécanisme à retenir'], [
 ['Cytotoxiques' + st(1), 'Interagissent avec la <b>synthèse ou la réplication de l\'ADN</b> → tuent les cellules qui se divisent vite. Ne ciblent pas une mutation.'],
 ['Agents alkylants' + st(3), 'Se <b>lient (liaison covalente) à l\'ADN</b> et gênent sa transcription et sa réplication.'],
 ['Antimétabolites', 'Inhibent la synthèse des précurseurs de l\'ADN (MTX) ou s\'incorporent dans l\'ADN (gemcitabine) → inhibition de l\'ADN polymérase.'],
 ['Inhibiteurs des topo-isomérases', 'Anthracyclines : intercalants, inhibiteurs de topo-isomérase II ; toxicité cardiaque dose-dépendante.'],
 ['Poisons du fuseau', 'Vinca-alcaloïdes, taxanes : ciblent la β-tubuline ; bloquent les cellules en mitose ; neurotoxicité.'],
 ['ITK (« -inib »)' + st(2), '<b>Petites molécules, biodisponibles per os</b> ; agissent sur des <b>voies de signalisation</b> (pas directement sur l\'ADN).'],
 ['Anticorps (« -mab »)' + st(1), 'IV ou SC. Trastuzumab = Ac humanisé anti-HER2 ; bévacizumab = anti-VEGF.'],
 ['Inhibiteurs de points de contrôle' + st(2), '<b>Activent / potentialisent la réponse lymphocytaire T</b> contre la tumeur.'],
 ['Hormonothérapie' + st(2), 'Cancers hormonodépendants : <b>sein, prostate</b>.'],
], 'c1'),
('box', 'piege', 'Pièges' + st(3), '« Mutation unique responsable de la carcinogenèse » → <b>faux</b>. « Les inhibiteurs de l\'angiogenèse se lient à l\'EGFR » → <b>faux</b> (VEGF/VEGFR)' + st(2) + '. ITK = « anticorps monoclonaux » ou « agissent directement sur l\'ADN » → <b>faux</b>' + st(2) + '. Hormonothérapie dans le cancer du foie ou du poumon → <b>faux</b>. « Les antimétabolites agissent sur des voies spécifiques du métabolisme cellulaire » a été corrigé <b>faux</b>' + st(1) + '.'),
('tab', 'Associations ou monothérapie', ['', 'Exemples'], [
 ['Associations (fréquentes)', 'Entre cytotoxiques (protocoles de 4 ou 5 molécules) ; cytotoxiques + thérapies ciblées (bévacizumab + chimiothérapie)'],
 ['Monothérapie', 'Cytotoxiques, thérapies ciblées ou hormonothérapie, mais <b>plus de résistances</b> au fil du temps'],
]),

('h2', '4. Résistance, pharmacocinétique et doses'),
('tab', 'Mécanismes de résistance (baisse d\'activité au cours du temps)', ['', 'Cytotoxiques', 'Thérapies ciblées'], [
 ['Mécanismes', '<b>Activité accrue des voies de réparation de l\'ADN</b> (alkylants ++) ; mutation de la cible (DHFR → MTX)', '<b>Mutation de la cible</b> ; mutations <b>en aval</b> (ex. kinase BCR-ABL)'],
]),
('ul', ['<b>Variabilité pharmacocinétique</b> entre patients : l\'entrée du cisplatine passe par <b>CTR1</b>, sa sortie par <b>ATP7A et ATP7B</b> ; une surexpression des transporteurs de sortie est associée à une moindre efficacité.',
        '<b>Adaptation des doses</b> : <b>marge thérapeutique étroite</b> ; dose selon la <b>surface corporelle</b> (très utilisée, preuves limitées) ; ciblage pharmacocinétique par la concentration plasmatique (5-FU, MTX) ou la clairance rénale (cisplatine), peu prouvé et difficile pour les cytotoxiques à pharmacocinétique complexe ; en étude pour les ITK et les mabs.',
        'Traitements <b>oraux</b> : en général à <b>dose uniforme</b>.']),

# =====================================================================
('part', 'Partie 3 — Les cytotoxiques (Dr Roustit)'),
('p', 'Quatre familles : <b>alkylants et apparentés</b> (sels de platine), <b>antimétabolites</b>, <b>poisons du fuseau</b> (vinca-alcaloïdes, taxanes), <b>inhibiteurs des topo-isomérases</b> (analogues de la camptothécine, anthracyclines, étoposide).'),
('h2', '1. Agents alkylants et sels de platine'),
('ul', [s3('Liaison covalente à l\'ADN') + ' en 2 étapes : <b>activation</b> en intermédiaire très réactif puis <b>attaque nucléophile</b> (alkylation), surtout sur l\'<b>azote N7 de la guanine</b> → inhibition de la réplication et de la transcription.',
        '<b>Monofonctionnels</b> (1 groupe réactif) ou <b>bifonctionnels</b> (2 groupes : alkylation de 2 guanines, pont <b>inter- ou intra-brin</b>). Les ponts entre brins sont <b>plus efficaces</b> et la toxicité leur est liée.',
        'Moutardes azotées (premières molécules, dérivées des gaz de la 1re guerre mondiale) : <b>cyclophosphamide</b> (Endoxan), <b>ifosfamide</b>, melphalan, chlorambucil, bendamustine. Autres : carmustine (dont des <b>implants</b> dans la cavité opératoire des gliomes), dacarbazine, témozolomide, busulfan, mitomycine C. Surtout par voie IV.']),
('tab', 'Toxicité des alkylants', ['Aiguë', 'À long terme', 'Vésicale (cyclophosphamide, ifosfamide)'], [
 ['<b>Myélosuppression</b> (nadir des granulocytes et des plaquettes vers J6–J10, récupération en 3–4 semaines ; retardée et prolongée avec carmustine et busulfan), ulcérations des muqueuses, alopécie, nausées et vomissements',
  '<b>Leucémies secondaires</b> (jusqu\'à 5 % des patients sous melphalan)',
  'Ce sont des <b>prodrogues</b> activées par le CYP450 ; un métabolite inactif mais toxique, l\'<b>acroléine</b>, s\'accumule dans la vessie → <b>cystite hémorragique</b>. Prévention : <b>mesna</b> (fixe et inactive l\'acroléine)'],
], 'nolab'),
('tab', 'Sels de platine' + st(2) + ' : liaison covalente à l\'ADN, mais pas une alkylation', ['', 'Toxicité limitante', 'À retenir'], [
 ['Cisplatine', '<b>Néphrotoxicité</b>, ototoxicité (uni- ou bilatérale)', 'Accumulation dans le tubule proximal (<b>OCT2</b>), activation métabolique, apoptose ; <b>dose-dépendante</b>, réversible (2 à 4 semaines) ou définitive → <b>hydratation avant le traitement</b> ± amifostine. Carboplatine moins néphrotoxique.'],
 ['Oxaliplatine', '<b>Neuropathie périphérique</b> sensitive (paresthésies, dysesthésies)', 'Seul sel de platine indiqué dans le <b>cancer colorectal</b> ; neuropathie chez 95 % des patients, <b>aggravée par le froid</b> (se protéger du froid), régresse entre les cures.'],
]),
('box', 'piege', 'Piège' + st(2), 'Amifostine contre les nausées, créatininémie hebdomadaire, UGT1A1*28 (= irinotécan) → <b>faux</b>. La cardiomyopathie dose-dépendante, ce sont les <b>anthracyclines</b>, pas le cisplatine. « Les sels de platine ciblent une voie de signalisation » → <b>faux</b>.'),

('h2', '2. Antimétabolites'),
('p', 'Deux mécanismes : <b>inhibition de la synthèse des précurseurs de l\'ADN</b>, ou <b>incorporation directe dans l\'ADN</b> (inhibition de l\'ADN polymérase, donc de la réplication).'),
('tab', 'Cible et effet de chaque classe', ['Classe', 'Molécules', 'Cible', 'Effet'], [
 ['Antifolates', 'Méthotrexate, pémétrexed', '<b>Dihydrofolate réductase (DHFR)</b>', 'Inhibent la synthèse des purines et du thymidylate'],
 ['Analogues des pyrimidines', '<b>5-FU</b>, capécitabine', '<b>Thymidylate synthase</b>', 'Inhibent la synthèse du thymidylate'],
 ['Analogues de la cytidine', 'Cytarabine, azacitidine, gemcitabine', 'Incorporation directe dans l\'ADN', 'Inhibent la réplication'],
 ['Analogues des purines', '6-mercaptopurine', 'Synthèse du noyau purine', 'Inhibe la synthèse des purines'],
 ['', 'Fludarabine, cladribine, clofarabine', 'Incorporation directe dans l\'ADN', 'Inhibent la réplication'],
 ['Inhibiteur de la ribonucléotide réductase', 'Hydroxyurée (pas un analogue de base)', 'Ribonucléotide réductase', 'Inhibe la synthèse du thymidylate'],
]),
('ul', ['<b>Méthotrexate</b> (structure proche de l\'acide folique) : il bloque la DHFR, donc le passage du DHF au THF → moins de THF (plus de purines) et accumulation de DHF, qui freine la thymidylate synthase (plus de pyrimidines).',
        'L\'<b>acide folinique</b> (précurseur du 10-formyl-THF) <b>corrige la toxicité</b> du méthotrexate.']),
('img', 'antimetabolites', 'Où agissent les antimétabolites : 6-MP, fludarabine, hydroxyurée, 5-FU, cytarabine, gemcitabine, MTX'),
('box', 'retenir', 'Sous 5-FU + oxaliplatine' + st(2), 'Fièvre sous chimiothérapie → <b>contacter son médecin</b> (neutropénie fébrile). Nausées et vomissements fréquents. Se protéger du froid (oxaliplatine).'),

('h2', '3. Poisons du fuseau'),
('tab', 'Tous se fixent sur la β-tubuline et bloquent la cellule en mitose', ['', 'Vinca-alcaloïdes', 'Taxanes'], [
 ['Molécules', 'Vincristine, vinblastine, vindésine, vinorelbine (pervenche de Madagascar)', 'Paclitaxel (écorce d\'if de l\'Ouest), docétaxel (hémisynthèse)'],
 ['Action sur les microtubules', '<b>Inhibent leur polymérisation</b> ; spécifiques de la <b>phase M</b>', '<b>Favorisent leur formation et empêchent leur dépolymérisation</b> (site de fixation différent)'],
 ['Toxicité', '<b>Neurotoxicité</b> (vincristine ++)', 'Hypersensibilité, toxicité médullaire, neurotoxicité'],
]),

('h2', '4. Inhibiteurs des topo-isomérases'),
('p', 'Les topo-isomérases forment avec l\'ADN un complexe de clivage qui relâche les surenroulements : <b>topo-isomérase I = coupure simple brin</b>, <b>topo-isomérase II = coupure double brin</b>.'),
('tab', 'Topo-isomérase I ou II', ['', 'Topo-isomérase I', 'Topo-isomérase II'], [
 ['Molécules', 'Analogues de la camptothécine (« happy tree » chinois) : <b>irinotécan</b>, topotécan', '<b>Anthracyclines</b> (« -rubicine »), <b>étoposide</b>'],
 ['Toxicité', 'Neutropénie, diarrhée ; l\'irinotécan est métabolisé dans le foie en <b>SN38</b>, toxique, éliminé par <b>UGT1A1</b> : le polymorphisme <b>UGT1A1*28</b> expose à une neutropénie sévère', 'Anthracyclines : <b>cardiotoxicité</b>, myélosuppression, troubles digestifs, alopécie'],
]),
('ul', ['<b>Anthracyclines</b> (Streptomyces peucetius) : naturelles, <b>doxorubicine, daunorubicine</b> ; hémisynthétiques, épirubicine, idarubicine (mitoxantrone apparentée). Trois mécanismes : inhibition de la topo-isomérase II, <b>intercalation</b> dans l\'ADN, <b>radicaux libres</b> (catalysés par le fer).',
        '<b>Cardiotoxicité aiguë</b> : troubles du rythme (courants ioniques), <b>réversible, non dose-dépendante</b>. <b>Chronique</b> : radicaux libres sur des cardiomyocytes pauvres en défenses antioxydantes, <b>cumulative, dose-dépendante</b> → <b>insuffisance cardiaque</b>. Protection : <b>dexrazoxane</b> (chélateur du fer).',
        'Autres cytotoxiques : mitomycine C (intercalant), bléomycine (radicaux libres qui coupent l\'ADN), L-asparaginase (enzyme d\'E. coli qui hydrolyse l\'asparagine).']),

('h2', '5. Effets indésirables'),
('tab', 'Toxicités spécifiques', ['Classe', 'Toxicité'], [
 ['Anthracyclines', 'Cardiotoxicité aiguë et chronique'],
 ['Cisplatine', 'Toxicité rénale'],
 ['Oxaliplatine, poisons du fuseau', 'Neurotoxicité'],
 ['Alkylants', 'Toxicité vésicale ; cancers secondaires'],
]),
('tab', 'Toxicités communes : les tissus qui prolifèrent vite', ['Tissu', 'Effets indésirables'], [
 ['Moelle osseuse', 'Neutropénie, thrombopénie, anémie'],
 ['Tube digestif', 'Mucite, stomatite, diarrhée'],
 ['Gonades', 'Infertilité temporaire ou définitive'],
 ['Follicules pileux', 'Alopécie'],
]),
('tab', 'Nausées et vomissements (dopamine, sérotonine, substance P)', ['Vomissements', 'Délai', 'Traitement'], [
 ['Aigus', '&lt; 24 h (souvent 1 à 5 h)', '<b>Antagonistes 5-HT3</b> (« -sétrons »), antagonistes dopaminergiques (halopéridol, métoclopramide)'],
 ['Retardés', '1 à plusieurs jours (sels de platine, cyclophosphamide)', '<b>Corticoïdes</b>, <b>antagonistes NK1</b> (aprépitant)'],
 ['Anticipatoires', 'Avant l\'administration', 'Benzodiazépines, thérapie comportementale'],
]),
('p', 'Très émétisants (&gt; 90 %) : cisplatine, cyclophosphamide à forte dose, dacarbazine, carmustine…'),
('ul', ['<b>Myélosuppression</b> : touche toutes les lignées et dépend du médicament (le cyclophosphamide, très myélosuppresseur, sert au conditionnement avant greffe de cellules souches) → report ou baisse de dose de la cure suivante, même si l\'efficacité peut en pâtir ; facteurs de croissance : <b>G-CSF</b> (« -grastim » : filgrastim, lénograstim, pegfilgrastim) pour raccourcir la neutropénie et <b>érythropoïétine</b> (époétine, darbépoétine) pour l\'anémie.',
        '<b>Cytoprotection</b> : <b>amifostine</b>, activée par une phosphatase absente des cellules malignes (neutropénie du cyclophosphamide, néphrotoxicité du cisplatine, xérostomie de la radiothérapie ORL).',
        '<b>Extravasation</b> (chimiothérapie IV) : de l\'irritation à la nécrose ; médicaments vésicants, irritants ou non vésicants → arrêt immédiat de la perfusion, refroidir ou réchauffer selon le produit, antidotes (DMSO).']),
('h2', '6. Utilisation en pratique'),
('ul', ['<b>Polychimiothérapie</b> : 2 à 5 médicaments aux mécanismes différents, effets additifs ou synergiques… et toxicités additives.',
        'Traitements <b>discontinus</b> (cures) : les cellules saines récupèrent entre les cures, mais la tumeur peut devenir résistante. Protocoles <b>standardisés</b> ; dose selon la <b>surface corporelle</b>.',
        'Voie <b>IV</b> (la plus fréquente) : adaptation de dose plus simple, préparation pour chaque patient en milieu protégé, hospitalisation. Voie <b>orale</b> (de plus en plus courante) : ambulatoire, adaptation de dose moins simple (MTX, capécitabine, ITK).',
        'Résistance par <b>réparation de l\'ADN</b> : <b>MGMT</b> (et les homologues AlkBH) retire le groupe méthyle posé par un alkylant (inhibiteurs de MGMT sans efficacité démontrée) ; réparation par <b>excision de base</b> (BER) → <b>inhibiteurs de PARP</b> : <b>olaparib</b>, premier autorisé en Europe (cancer du sein…), niraparib, rucaparib, talazoparib.']),
('tab', 'Protocoles standardisés', ['Cancer', 'Protocole'], [
 ['Sein', 'Docétaxel + capécitabine ; <b>FAC</b> (5-FU, doxorubicine, cyclophosphamide), toutes les 3 semaines'],
 ['Colorectal', '<b>FOLFIRI</b> (acide folinique, 5-FU, irinotécan) ; <b>FOLFOX</b> (acide folinique, 5-FU, oxaliplatine)'],
 ['Lymphome non hodgkinien', '<b>CHOP</b> (cyclophosphamide, doxorubicine, vincristine, prednisone)'],
]),
('box', 'retenir', 'Le cas de Mme D (poly)', 'Alkylants : nausées, cystite hémorragique, myélotoxicité. Anthracyclines : cardiotoxicité. Antiémétiques : anti-NK1, anti-D2, sétrons, corticoïdes. Trastuzumab : surveillance cardiaque.'),

# =====================================================================
('part', 'Partie 4 — Thérapies ciblées (Dr Roustit)'),
('p', 'Les thérapies ciblées bloquent des anomalies précises qui font proliférer le cancer (prolifération, défaut de réparation de l\'ADN, angiogenèse), pour <b>concentrer la toxicité sur les cellules cancéreuses</b> et épargner les tissus sains.'),
('tab', 'Deux classes', ['', 'Anticorps monoclonaux (« -mab »)', 'Inhibiteurs de protéines kinases (« -inib »)' + st(2)], [
 ['Action', 'Bloquent un <b>récepteur de surface</b> et <b>recrutent les cellules immunitaires</b>', 'Traversent facilement la membrane : <b>kinases</b> (récepteurs ou cytoplasmiques)'],
 ['Sélectivité', 'Une cible', 'Très hétérogènes : souvent <b>plusieurs kinases</b> inhibées'],
 ['Nomenclature', 'Suffixe « -mab » (le cœur du nom dit la cible et l\'origine : -zu- humanisé, -xi- chimérique…)', '<b>-tinib</b> (ITK : imatinib, nilotinib, dasatinib), <b>-rafénib</b> (anti-RAF : dabrafénib, sorafénib), <b>-rolimus</b> (anti-mTOR : évérolimus, temsirolimus)'],
]),
('p', 'Quand un anticorps et un ITK visent le même récepteur, leurs indications peuvent différer : anti-EGFR en anticorps (cétuximab) dans les cancers <b>colorectal et ORL</b>, en ITK (géfitinib, erlotinib) dans le <b>CBNPC</b>.'),
('h2', '1. Cibles et indications'),
('tab', 'Les principales cibles', ['Domaine', 'Cibles', 'Exemples'], [
 ['Hématologie', '<b>CD20, CD38, CD52, CD30</b> (anticorps) ; <b>BCR-ABL</b> (ITK)', 'Rituximab (CD20 : LLC, LNH) ; imatinib, dasatinib, nilotinib (LMC Ph+, LAL Ph+ ; imatinib aussi dans les GIST via KIT)'],
 ['Tumeurs solides : voie ErbB', '<b>EGFR, HER2</b> et voies d\'aval', 'Trastuzumab, lapatinib (HER2, amplifié dans 30 % des cancers du sein) ; cétuximab, géfitinib, erlotinib (EGFR)'],
 ['Angiogenèse', '<b>VEGF</b> ou <b>VEGFR</b>', 'Bévacizumab (anti-VEGF) ; aflibercept (récepteur soluble qui piège le VEGF avec plus d\'affinité) ; sunitinib, sorafénib (ITK du VEGFR et de la signalisation d\'aval)'],
 ['Mélanome', 'BRAF, MEK', 'Vémurafénib, dabrafénib (BRAF), tramétinib (MEK)'],
]),
('img', 'trastuzumab-lapatinib', 'Voie HER2 : le trastuzumab bloque le récepteur de l\'extérieur, le lapatinib le domaine kinase à l\'intérieur'),
('img', 'angiogenese', 'Trois façons de bloquer l\'angiogenèse : bévacizumab et aflibercept piègent le VEGF, les ITK bloquent le récepteur ou l\'aval'),
('p', 'Les <b>tests compagnons</b>, faits en routine, guident le choix : amplification de HER2 (sein, estomac), mutations de KRAS (colorectal), de KIT (GIST), de l\'EGFR et réarrangements d\'ALK (poumon), mutation BRAF (mélanome), translocation BCR-ABL (LMC, LAL).'),
('h2', '2. Pharmacologie : anticorps ou ITK'),
('tab', 'Pharmacocinétique', ['', 'Anticorps monoclonaux', 'Inhibiteurs de kinases'], [
 ['Absorption', 'Protéines, <b>pas absorbées per os</b> → <b>IV</b>', 'Bien absorbées <b>per os</b> (souvent mieux avec la nourriture)'],
 ['Métabolisme', '—', 'Par le <b>CYP3A4</b> → <b>interactions médicamenteuses ++</b>'],
 ['Élimination', 'Lente : plusieurs jours', 'Rapide : quelques heures à 50 h'],
 ['Administration', '<b>Intermittente</b> : toutes les 1 à 3 semaines', '<b>Continue</b> : tous les jours'],
]),
('ul', ['Interactions des ITK : <b>inducteur</b> (rifampicine) → sous-dosage ; <b>inhibiteurs</b> (voriconazole, pamplemousse) → surdosage.']),
('h2', '3. Effets indésirables'),
('tab', 'Ce qu\'il faut connaître', ['', 'Effets'], [
 ['Anticorps : réaction à la perfusion', '20 à 50 % des patients, quelques minutes à quelques heures : fièvre, frissons, nausées, céphalées ; formes graves avec bronchospasme et signes cardiovasculaires. Plus fréquente aux 2-3 premières perfusions → ralentir la perfusion, antihistaminiques.'],
 ['ITK', 'Digestifs (diarrhée) ; hépatotoxicité de certains (surveillance hépatique) ; cibles multiples → insuffisance cardiaque, hypothyroïdie, syndrome main-pied.'],
 ['Anti-EGFR (anticorps et ITK)', '<b>Réactions cutanées (50 %)</b> : peau sèche, <b>rash acnéiforme</b> (papulo-pustuleux).'],
 ['Anti-angiogéniques' + st(2), '<b>HTA</b>, <b>saignements</b>, retard de cicatrisation (gênant avant une chirurgie), <b>thromboses</b> artérielles et veineuses (AVC, embolie pulmonaire), perforations digestives, protéinurie.'],
], 'c1'),
('h3', 'Bévacizumab (anti-VEGF)' + st(2)),
('ul', ['L\'<b>HTA</b> est l\'effet le plus classique (d\'où l\'intérêt de prendre la PA en cancérologie), avec les hémorragies, les événements thromboemboliques et la réaction à la perfusion si l\'injection est trop rapide.',
        f'{W} Il bloque le <b>VEGF</b> (pas le VEGFR), sans action intracellulaire. Faux : toxicité vésicale, toxicité médullaire, hyperthyroïdie, hypokaliémie.',
        'Essais : IMbrave150 (atézolizumab + bévacizumab supérieurs au sorafénib dans le CHC).']),
('h2', '4. Résistances aux inhibiteurs de kinases'),
('tab', 'Acquises ou intrinsèques', ['', 'Mécanismes'], [
 ['Acquises', 'Mutation qui empêche la fixation du médicament (BCR-ABL T315I) ; surexpression d\'une 2e kinase (MET à côté de l\'EGFR) ; baisse d\'une phosphatase'],
 ['Intrinsèques', 'Kinases redondantes dès le départ (EGFR, IGF1R, INSR…) : en bloquer une seule ne suffit pas ; mutation <b>en aval</b> de la kinase : <b>KRAS muté</b> = résistance aux anti-EGFR (poumon, côlon)'],
]),
('h2', '5. Autres thérapies ciblées'),
('tab', '', ['Famille', 'Principe', 'Exemple'], [
 ['Anticorps conjugués (ADC)', 'Anticorps + cytotoxique : fixation, internalisation, libération du cytotoxique dans la cellule par les enzymes lysosomales', '<b>Brentuximab védotine</b> (anti-CD30, lymphomes ; védotine = poison du fuseau)'],
 ['Radio-immunoconjugués', 'Même principe avec un radionucléide', 'Ibritumomab tiuxétan (Zevalin)'],
 ['Inhibiteurs du protéasome', 'Empêchent la dégradation des protéines, dont p53 (pro-apoptotique)', '<b>Bortézomib</b>, carfilzomib, ixazomib : <b>myélome</b>'],
 ['Inhibiteurs de la voie Hedgehog', 'Inhibent SMO, qui active les facteurs de transcription GLI', '<b>Vismodégib</b> (per os) : <b>carcinome basocellulaire</b> ; crampes, alopécie, dysgueusie, amaigrissement'],
], 'c1'),

# =====================================================================
('part', 'Partie 5 — Hormonothérapie (Dr Roustit)'),
('p', 'Une <b>tumeur hormonodépendante</b> a une croissance qui dépend ou est régulée par des hormones : <b>sein</b> et <b>prostate</b>' + st(2) + '. On utilise des analogues d\'hormones, des antagonistes et des modulateurs des récepteurs.'),
('h2', '1. Cancer du sein'),
('p', 'Les œstrogènes se fixent sur leur récepteur (RE), qui agit dans le noyau comme <b>facteur de transcription</b> (éléments de réponse aux œstrogènes : gènes des facteurs de croissance, des récepteurs à activité tyrosine kinase…) et dans le cytoplasme sur des kinases. But du traitement : <b>diminuer l\'activité des œstrogènes</b>.'),
('tab', 'Modulateurs du récepteur des œstrogènes ou anti-aromatases', ['', 'Modulateurs du RE (« -ifène »)', 'Anti-aromatases' + st(2)], [
 ['Molécules', '<b>Tamoxifène</b>, torémifène (per os, tous les jours ; même famille que le raloxifène de l\'ostéoporose). Anti-œstrogène pur : <b>fulvestrant</b> (2e ligne, IM tous les mois)', 'Type 1, <b>stéroïdien, irréversible</b> : exémestane. Type 2, <b>non stéroïdiens, réversibles</b> : <b>anastrozole</b>, létrozole'],
 ['Mécanisme', '<b>Antagonistes</b> dans la tumeur RE+, <b>agonistes</b> sur les autres tissus (os, endomètre)', 'Bloquent l\'<b>aromatase</b> qui transforme les androgènes (testostérone) en œstrogènes en périphérie (follicules ovariens, graisse, foie, muscles)'],
 ['Indication', 'Cancer du sein RE+', '<b>Femme ménopausée</b> (l\'aromatase est alors la source principale des œstrogènes), tumeur RH+'],
 ['Effets indésirables', 'Endomètre : hypertrophie, saignements, <b>cancer de l\'endomètre</b> ; ↑ risque de <b>thrombose</b>', '<b>Perte osseuse, fractures</b> ; au-delà de 7 ans, risque fracturaire sans bénéfice de survie'],
]),
('box', 'piege', 'Pièges' + st(2), 'Anastrozole « indiqué dans l\'ostéoporose » ou « agoniste œstrogénique sur l\'os » → <b>faux</b> (perte osseuse). « Risque accru de thrombose » → <b>faux</b> : c\'est le <b>tamoxifène</b>. Toxicité vésicale, analogue stéroïdien avec insuffisance surrénalienne à l\'arrêt → <b>faux</b>.'),
('h2', '2. Cancer de la prostate'),
('p', 'Les androgènes sont indispensables à la croissance des cellules prostatiques (testostérone → DHT, qui se fixe sur son récepteur, se dimérise et stimule la transcription). La <b>privation androgénique</b> est le <b>1er traitement des cancers avancés de la prostate</b>.'),
('tab', 'Trois façons de priver la tumeur d\'androgènes', ['Classe', 'Molécules', 'À retenir'], [
 ['Inhibiteur de la stéroïdogenèse', 'Abiratérone', 'Inhibe de façon irréversible le CYP17 (17α-hydroxylase / 17,20-lyase) ; 2e ligne du cancer avancé'],
 ['Antagonistes du récepteur aux androgènes', 'Non stéroïdiens : enzalutamide, bicalutamide, flutamide, nilutamide ; stéroïdien : cyprotérone', 'Bloquent les effets nucléaires ; associés à la castration'],
 ['Castration pharmacologique', 'Agonistes de la GnRH (« -réline ») : leuproréline, triptoréline, buséréline, goséréline ; antagoniste : dégarélix',
  'Agoniste : <b>hausse initiale de FSH/LH et de testostérone</b> (d\'où un anti-androgène les premières semaines), puis après 1 semaine rétrocontrôle négatif (↓ LH), testostérone basse en 2 à 4 semaines. <b>Antagoniste</b> : même effet <b>sans la hausse initiale</b>.'],
]),

# =====================================================================
('part', 'Partie 6 — Immunothérapie (Dr Roustit)'),
('p', 'Principe : <b>activer ou réactiver le système immunitaire</b> pour tuer ou contrôler les cellules malignes. Les LT reconnaissent des antigènes tumoraux présentés par le CMH, mais ont besoin d\'une <b>costimulation</b> pour s\'activer.'),
('h2', '1. Inhibiteurs de points de contrôle immunitaire (ICI)' + st(2)),
('p', 'Les points de contrôle sont des <b>freins du système immunitaire</b> qui maintiennent la tolérance au soi et préviennent l\'auto-immunité. Les ICI <b>lèvent ces freins</b> pour activer les LT contre la tumeur.'),
('ul', ['Dans le <b>ganglion</b> : la cellule présentatrice capte les antigènes tumoraux et active le LT naïf (TCR + costimulation <b>CD28 / CD80-CD86</b>) ; l\'activation fait monter <b>CTLA-4</b> à la surface du LT, qui freine l\'activation.',
        'Dans la <b>tumeur</b> : le LT activé est réactivé, puis inhibé par l\'interaction de <b>PD-1</b> (LT) avec <b>PD-L1 / PD-L2</b> (cellules tumorales).',
        'CTLA-4 et PD-1 / PD-L1 sont donc les <b>principales cibles</b> ; la plupart des médicaments visent PD-1. On recherche l\'expression de <b>PD-L1</b> par la tumeur : les patients qui la surexpriment répondent mieux.']),
('img', 'checkpoints', 'CTLA-4 freine l\'activation des LT dans le ganglion, PD-1 / PD-L1 les freine dans la tumeur (encadrés rouges : cibles des ICI)'),
('tab', 'Cibles et indications', ['Molécule', 'Cible', 'Indications'], [
 ['Ipilimumab', '<b>CTLA-4</b>', 'Mélanome, cancer du rein'],
 ['Nivolumab', '<b>PD-1</b>', 'Mélanome, CBNPC, cancer du rein, lymphome de Hodgkin…'],
 ['Pembrolizumab', '<b>PD-1</b>', 'Mélanome, CBNPC, lymphome de Hodgkin…'],
 ['Atézolizumab, durvalumab', '<b>PD-L1</b>', 'CBNPC'],
 ['Avélumab', '<b>PD-L1</b>', 'Carcinome de Merkel métastatique'],
 ['Bévacizumab', 'VEGF', '<b>Anti-angiogénique : pas une immunothérapie</b>'],
]),
('ul', ['Effets indésirables : <b>réactions à la perfusion</b> (anticorps) et <b>effets immuns</b> : cutanés (éruption maculo-papuleuse ; &gt; 20 % sous ipilimumab, &gt; 10 % sous anti-PD-1), pneumopathie, <b>myocardite</b>, hépatite et colite immunes (rares mais parfois mortelles). Beaucoup régressent à l\'arrêt du traitement avec des <b>corticoïdes à forte dose</b>.',
        'L\'<b>association anti-CTLA-4 + anti-PD-1</b> allonge un peu la survie mais <b>augmente les effets indésirables</b> (myocardite, encéphalite… grade CTCAE 5 = décès).',
        'Résultats : nivolumab dans le mélanome (plateau de la courbe de survie), pembrolizumab dans le CBNPC ; HIMALAYA (trémélimumab + durvalumab, suivi long).',
        'En recherche : molécules de point de contrôle <b>stimulatrices</b> (anticorps agonistes de CD27, OX40).']),
('box', 'piege', 'Pièges' + st(2), '« Inhiber le système immunitaire pour limiter l\'auto-immunité » → <b>faux</b>. Ipilimumab per os → <b>faux</b> (IV). « HER2 et EGFR sont les cibles des immunothérapies » → <b>faux</b> (thérapies ciblées).'),
('h2', '2. Anticorps bispécifiques'),
('ul', ['Les anticorps qui engagent les LT (<b>BiTE</b>) reconnaissent 2 antigènes à la fois : ils rapprochent le LT de la cellule maligne et l\'activent <b>sans signal de costimulation</b>.',
        'Un seul disponible : <b>blinatumomab</b> (CD19 / CD3), dans la <b>LAL</b>.']),
('h2', '3. CAR T-cells' + st(1)),
('ul', ['On prélève les <b>lymphocytes T du patient</b> (autologues), on les modifie génétiquement <b>ex vivo</b> pour qu\'ils expriment un <b>récepteur chimérique (CAR)</b> qui reconnaît la cellule cancéreuse indépendamment du CMH, on les multiplie, puis on les réinjecte.',
        'Structure du CAR : un domaine extracellulaire <b>scFv</b> (régions variables des chaînes lourde et légère d\'un anticorps, reliées par un court peptide) qui reconnaît l\'antigène, et un domaine d\'activation du LT. Les CAR de 1re génération avaient besoin d\'un co-signal ; les suivants intègrent la costimulation (CD28, 4-1BB) → <b>activation sans signal de costimulation</b>.',
        'Deux autorisés : <b>axicabtagène ciloleucel</b> et <b>tisagenlecleucel</b>, tous deux <b>anti-CD19</b>, dans les lymphomes (et la LAL).',
        '<b>Syndrome de relargage des cytokines</b> : <b>très fréquent</b> (fièvre, nausées, myalgies, hypotension, tachycardie ; formes graves avec insuffisance hépatique ou rénale, voire décès) → <b>tocilizumab</b> (anti-récepteur de l\'IL-6). <b>Neurotoxicité</b> : œdème cérébral. Effets à long terme encore mal connus.']),
('img', 'car-t', 'Fabrication des CAR T-cells : prélèvement, modification et multiplication au laboratoire, réinjection'),
('box', 'piege', 'Piège' + st(1), 'Cellules « transduites in vivo » → <b>faux</b> : la modification se fait <b>ex vivo</b>.'),

# =====================================================================
('part', 'Partie 7 — Lire une courbe de survie (Kaplan-Meier)' + st(3)),
('tab', 'Ce qu\'il faut savoir lire', ['Élément', 'Lecture'], [
 ['Médiane', 'Temps où la courbe croise <b>50 %</b>. « Médiane non atteinte » = la courbe ne descend pas sous 50 %.'],
 ['HR', 'HR &lt; 1 avec un IC 95 % qui exclut 1 (ou p &lt; 0,05) → <b>bénéfice significatif</b> du bras expérimental.'],
 ['Nombre à risque', 'Patients <b>encore suivis et sans événement</b> à ce temps : ce n\'est <b>ni le nombre de décès ni le nombre d\'événements</b>.'],
 ['Plateau', 'Patients probablement <b>guéris</b> (nivolumab dans le mélanome).'],
 ['Courbes qui se séparent tard', '<b>Bénéfice retardé</b>.'],
 ['Tolérance', 'Une courbe de survie <b>ne dit rien</b> des effets indésirables.'],
], 'c1'),
('box', 'retenir', 'Ce qui est tombé', 'Nivolumab contre dacarbazine (mélanome) : médiane &gt; 12 mois sous nivolumab, HR significatif, bénéfice clinique → vrais ; « tous décédés à 18 mois », « plus d\'effets indésirables » → faux. Pembrolizumab contre chimiothérapie (CBNPC) : environ 50 % de décès ou progression à 12 mois, HR significatif → vrais ; « 70 patients ont progressé à 6 mois » (lecture du nombre à risque) → faux. Pembrolizumab + chimiothérapie contre placebo (CBNPC précoce) : médiane non atteinte à 60 mois, bénéfice retardé après 18 mois → vrais ; « 4 patients décédés à 18 mois » (c\'est le nombre de censurés) → faux.'),
]
