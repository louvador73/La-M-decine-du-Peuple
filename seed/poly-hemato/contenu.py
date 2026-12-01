# Contenu du poly « SEPI 1 d'Hémato-Cancéro » (01/12, demande de Lounis), sur le modèle du poly de pneumologie :
# diapos des profs du SEPI 1 (Drive de Lounis « COURS DES PROFS HEMATO / SEPI 1 » : Pr Callanan, biologie du cancer et thérapies
# ciblées ; Dr Roustit, pharmacologie parties 1, 2, 4 et 5) dans l'ordre des cours, enrichies des notions du poly
# « Les essentiels d'hémato-cancérologie » (SEPI 1, annales 2021 à 2025).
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
        'pharmacologie des anticancéreux (Dr Roustit : principes généraux, cytotoxiques, hormonothérapie, immunothérapie), '
        'dans l\'ordre des diapos des profs, enrichis des notions du poly « Les essentiels » et des annales 2021 à 2025.</p>'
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
('p', 'Le cancer naît d\'anomalies <b>génétiques et épigénétiques</b> qui dérèglent des gènes (oncogènes, gènes suppresseurs de tumeur). '
      'Le modèle de <b>Hanahan et Weinberg</b> décrit la progression : lésion pré-maligne → tumeur maligne → tumeur de haut grade. '
      'Le fond peut être <b>héréditaire</b> (prédisposition constitutionnelle) ou <b>sporadique</b> (génétique somatique, environnement).'),
('tab', 'Deux types d\'anomalies', ['', 'Génétiques', 'Épigénétiques'], [
 ['Nature', '<b>Irréversibles</b>', '<b>Réversibles</b> → <b>cibles médicamenteuses</b>'],
 ['Exemples', 'Mutations ponctuelles (p53, RAS) ; anomalies de nombre des chromosomes (aneuploïdie), anomalies de structure, <b>amplifications</b> de gènes, <b>translocations</b>',
  '<b>Méthylation de l\'ADN</b> (extinction de gènes suppresseurs), <b>modifications post-traductionnelles des histones</b> (acétylation…)'],
]),
('tab', 'Oncogène ou gène suppresseur de tumeur ?', ['', 'Oncogène', 'Gène suppresseur de tumeur'], [
 ['Mutation', '<b>Gain de fonction</b> d\'un proto-oncogène', '<b>Perte de fonction</b>'],
 ['Exemples du cours', 'RAS ; BCR-ABL (translocation) ; HER2 (amplification)', 'p53'],
]),
('h3', 'Microenvironnement et cellules souches cancéreuses'),
('ul', ['Voir le cancer comme un <b>« tissu cancéreux »</b> : des cellules cancéreuses (parfois hétérogènes) et le tissu dans lequel elles poussent (immunité antitumorale, soutien stromal).',
        'La <b>plasticité</b> des cellules cancéreuses favorise les <b>métastases</b> et la <b>résistance</b> aux traitements, par exemple les transitions <b>épithélio-mésenchymateuses (EMT / MET)</b>, influencées par le microenvironnement.',
        'Le <b>microenvironnement tumoral est une cible thérapeutique</b> (fibroblastes associés au cancer ou CAF, endothélium, cellules immunitaires). Pancréas : 3 mécanismes de chimiorésistance (immunité pauvre, stroma et CAF, mauvaise vascularisation).',
        '<b>Hallmarks</b> de Hanahan et Weinberg : 2011 (dérégulations, inflammation et échappement immunitaire, résistance à la mort cellulaire, angiogenèse) ; 2021 : un modèle pour personnaliser la thérapie.']),
('box', 'retenir', 'Le message du cours', 'Mutations et épimutations → dérèglement de gènes → initiation et progression du cancer. Ces dysfonctions sont <b>propres à la cellule cancéreuse</b> (absentes des cellules normales) et peuvent être <b>bloquées par des agents « ciblés »</b> : c\'est la <b>thérapie ciblée</b>.'),
('box', 'piege', 'Piège' + st(3), 'La thérapie ciblée ne vise pas « une mutation unique responsable de la carcinogenèse » : l\'item est compté <b>faux chaque année</b>.'),

('h2', '2. Exemple en onco-hématologie : la LMC et BCR-ABL'),
('ul', ['<b>t(9;22)</b> → gène de fusion <b>BCR-ABL</b> → protéine de fusion = <b>kinase oncogénique</b>. Présente chez <b>95 % des LMC</b> ; c\'est l\'<b>événement initiateur</b> de la LMC, survenu dans la <b>cellule souche hématopoïétique</b>.',
        'Signalisation oncogénique démontrée in vitro et in vivo → <b>cible rationnelle</b> → première thérapie ciblée anticancéreuse : les <b>inhibiteurs de tyrosine kinase (ITK)</b>, qui bloquent l\'activité kinase de BCR-ABL.',
        'Pour traiter par un agent ciblé il faut <b>un diagnostic précis et la présence de la cible</b> : t(9;22) positive = le médicament est prescrit.',
        'Détection : <b>caryotype conventionnel</b> 46,XY,t(9;22)(q34;q11) et <b>FISH</b> interphasique ; suivi moléculaire des transcrits BCR-ABL par <b>qRT-PCR</b>.',
        '<b>Imatinib</b> (Glivec) : premier essai en 2003 ; à 12 mois, élimination des cellules BCR-ABL+ et rémissions durables.',
        '<b>Résistances</b> primaires ou acquises (mutations de la cible) → ITK de 2e et 3e génération (ex. nilotinib, Tasigna), conçus grâce à la biologie structurale (conformations active / inactive d\'ABL).']),

('h2', '3. Exemples en oncologie : HER2 et EGFR'),
('h3', 'HER2 (ERBB2) dans le cancer du sein'),
('ul', ['Gène <b>amplifié dans 20 à 30 % des cancers du sein</b> précoces → protéine <b>surexprimée</b> → croissance, survie, adhésion, migration, différenciation. <b>Mauvais pronostic</b>, mais <b>cible thérapeutique</b>.',
        'Détection : <b>surexpression de la protéine en immunohistochimie</b> ; <b>amplification du gène en FISH</b> (sonde rouge = HER2, sonde verte = CEP17).',
        f'<b>Trastuzumab</b> (Herceptin) {st(1)} : anticorps monoclonal <b>humanisé anti-HER2</b>. Il empêche l\'activation constitutive de HER2, entraîne son internalisation et sa dégradation, et stimule le système immunitaire contre les cellules qui surexpriment HER2. Surveillance <b>cardiaque</b> ; dépend de HER2 (pas de l\'EGFR) ; pas per os.',
        '<b>Lapatinib</b> : petite molécule qui se lie à HER2 et HER1 et inhibe leur signalisation.',
        '« Théranostique » : identifier les patientes répondeuses (tumeur porteuse de la cible), traiter, surveiller.']),
('h3', 'EGFR dans le cancer du poumon'),
('ul', ['<b>Cancer bronchique non à petites cellules</b> (85 %) : carcinome épidermoïde, adénocarcinome, carcinome à grandes cellules. <b>À petites cellules</b> : 15 %.',
        'Des <b>mutations activatrices de l\'EGFR</b> rendent le CBNPC sensible au <b>géfitinib</b> (Lynch, NEJM 2004). Les analyses mutationnelles identifient des voies oncogéniques et des cibles thérapeutiques.']),
('tab', 'Thérapies qui ciblent des protéines oncogéniques (diapo du cours)', ['Médicament', 'Cible', 'Maladie'], [
 ['<b>Anticorps monoclonaux</b>', '', ''],
 ['Trastuzumab', 'ERBB2 (HER2)', 'Cancer du sein'],
 ['Cétuximab', 'EGFR', 'Cancer colorectal'],
 ['Bévacizumab', 'VEGF', 'Cancer colorectal, CBNPC'],
 ['<b>Petites molécules</b>', '', ''],
 ['Imatinib', 'ABL, PDGFR, KIT', 'LMC, GIST, chordome'],
 ['Géfitinib, erlotinib', 'EGFR', 'CBNPC'],
 ['Sorafénib, sunitinib', 'VEGFR, PDGFR, FLT3', 'Cancer du rein (+ GIST pour le sunitinib)'],
], 'nolab'),

('h2', '4. Thérapie épigénétique'),
('ul', ['Altérations épigénétiques <b>réversibles</b> (méthylation de l\'ADN, acétylation des histones) = nouvelles <b>cibles</b> en cancérologie.',
        '<b>ADN méthyltransférases</b> : DNMT1 (maintenance), DNMT3A, DNMT3B. <b>Hypométhylants</b> : <b>azacitidine</b> (Vidaza, LAM, syndromes myélodysplasiques), <b>décitabine</b> (Dacogen, LAM, LMC).',
        'Azacitidine dans les <b>myélodysplasies de haut risque</b> : bénéfice de survie globale face aux traitements conventionnels (essai de phase III).',
        'Mutations de <b>DNMT3A</b> : 29 % des LAM à caryotype normal, <b>facteur pronostique défavorable</b> indépendant. La méthylation de p16 et de CDH13 a une valeur pronostique dans le cancer du poumon.',
        '<b>Inhibiteurs des histones désacétylases</b> : <b>romidepsine</b> (lymphome T cutané réfractaire).']),
('box', 'retenir', 'À savoir à la fin du cours', 'Le modèle de Hanahan et Weinberg ; les définitions d\'un <b>oncogène</b> et d\'un <b>gène suppresseur de tumeur</b> ; l\'épigénétique (méthylation de l\'ADN, modifications des histones, thérapie épigénétique) ; la définition d\'une <b>thérapie ciblée</b> et <b>au moins un exemple en onco-hématologie</b> (BCR-ABL / ITK) et <b>un en oncologie</b> (HER2 / trastuzumab), avec leur mécanisme.'),

# =====================================================================
('part', 'Partie 2 — Pharmacologie : principes généraux (Dr Roustit)'),
('h2', '1. Les traitements du cancer'),
('ul', ['<b>Chirurgie</b>, <b>radiothérapie</b> et <b>médicaments anticancéreux</b> : cytotoxiques (« chimiothérapie »), thérapies ciblées (<b>anticorps monoclonaux</b> « -mab » et <b>petites molécules</b>), <b>hormones</b>, <b>immunothérapie</b>.',
        'Développement : 1950-1990, criblage à grande échelle de composés testés sur des tumeurs à croissance rapide ; depuis 2000, cibles fondées sur les <b>mécanismes moléculaires</b> du cancer ; depuis 2010, <b>activation ou réactivation du système immunitaire</b>.']),
('tab', 'Place des médicaments', ['', 'Adjuvant', 'Néoadjuvant'], [
 ['Quand', '<b>Après</b> le traitement principal', '<b>Avant</b> le traitement principal'],
 ['But', 'Diminuer le risque de <b>rechute</b>', '<b>Réduire la tumeur</b>, éradiquer les micrométastases'],
]),
('p', 'Le traitement initial est souvent associé à la chirurgie ou à la radiothérapie ; la chimiothérapie est le <b>premier choix en cas de rechute ou de métastases</b>.'),

('h2', '2. Mécanismes d\'action' + st(3)),
('p', 'La transformation maligne associe des <b>mutations perte de fonction</b> des gènes suppresseurs et des <b>mutations gain de fonction</b> des proto-oncogènes (→ oncogènes). Chaque classe agit à un niveau du cycle cellulaire et de la synthèse de l\'ADN.'),
('tab', 'Le QCM qui tombe chaque année', ['Classe', 'Mécanisme à retenir'], [
 ['Cytotoxiques' + st(1), 'Interagissent avec la <b>synthèse ou la réplication de l\'ADN</b> → tuent les cellules qui se divisent vite. Ne ciblent pas une mutation.'],
 ['Agents alkylants' + st(3), 'Se <b>lient (liaison covalente) à l\'ADN</b> et gênent sa transcription et sa réplication.'],
 ['Antimétabolites', 'Inhibent la synthèse des bases ou de l\'ADN (5-FU → thymidylate synthase ; MTX → DHFR).'],
 ['Anthracyclines', 'Intercalants, inhibiteurs de topo-isomérase II ; toxicité cardiaque dose-dépendante.'],
 ['Poisons du fuseau', 'Vinca-alcaloïdes, taxanes : ciblent la β-tubuline ; neurotoxicité.'],
 ['ITK (« -inib »)' + st(2), '<b>Petites molécules, biodisponibles per os</b> ; agissent sur des <b>voies de signalisation</b> (pas directement sur l\'ADN).'],
 ['Anticorps (« -mab »)' + st(1), 'IV ou SC. Trastuzumab = Ac humanisé anti-HER2 ; bévacizumab = anti-VEGF.'],
 ['Inhibiteurs de points de contrôle' + st(2), '<b>Activent / potentialisent la réponse lymphocytaire T</b> contre la tumeur.'],
 ['Hormonothérapie' + st(2), 'Cancers hormonodépendants : <b>sein, prostate</b>.'],
], 'c1'),
('box', 'piege', 'Pièges' + st(3), '« Mutation unique responsable de la carcinogenèse » → <b>faux</b>. « Les inhibiteurs de l\'angiogenèse se lient à l\'EGFR » → <b>faux</b> (VEGF/VEGFR)' + st(2) + '. ITK = « anticorps monoclonaux » ou « agissent directement sur l\'ADN » → <b>faux</b>' + st(2) + '. Hormonothérapie dans le cancer du foie ou du poumon → <b>faux</b>. « Les antimétabolites agissent sur des voies spécifiques du métabolisme cellulaire » a été corrigé <b>faux</b>' + st(1) + '.'),
('h3', 'Angiogenèse'),
('ul', ['L\'angiogenèse est nécessaire à la croissance tumorale et favorise la dissémination métastatique ; acteur clé : le <b>VEGF</b>.',
        'Exemple d\'association : <b>bévacizumab</b> (anti-angiogénique) + chimiothérapie.']),
('tab', 'Associations ou monothérapie', ['', 'Exemples'], [
 ['Associations', 'Entre cytotoxiques ; cytotoxiques + thérapies ciblées (bévacizumab + chimiothérapie)'],
 ['Monothérapie', 'Cytotoxiques, thérapies ciblées, hormonothérapie'],
]),

('h2', '3. Résistance, pharmacocinétique et doses'),
('tab', 'Mécanismes de résistance (baisse d\'activité au cours du temps)', ['', 'Cytotoxiques', 'Thérapies ciblées'], [
 ['Mécanismes', '<b>Activité accrue des voies de réparation de l\'ADN</b> (alkylants ++) ; mutation de la cible (DHFR → MTX)', '<b>Mutation de la cible</b> ; mutations <b>en aval</b> (ex. kinase BCR-ABL)'],
]),
('ul', ['<b>Variabilité pharmacocinétique</b> : par exemple, l\'entrée du cisplatine dans la cellule passe par CTR1 et sa sortie par ATP7A et ATP7B.',
        '<b>Adaptation des doses</b> : <b>marge thérapeutique étroite</b> ; dose calculée sur la <b>surface corporelle</b> (preuves limitées) ; ciblage pharmacocinétique difficile pour les cytotoxiques (5-FU, MTX, cisplatine), possible pour les ITK et les mabs ; traitements oraux à <b>dose uniforme</b>.']),

# =====================================================================
('part', 'Partie 3 — Les cytotoxiques (Dr Roustit)'),
('p', 'Quatre familles : <b>alkylants et apparentés</b> (sels de platine), <b>antimétabolites</b>, <b>poisons du fuseau</b> (vinca-alcaloïdes, taxanes), <b>inhibiteurs des topo-isomérases</b> (analogues de la camptothécine, anthracyclines, étoposide).'),
('h2', '1. Agents alkylants et sels de platine'),
('ul', [s3('Liaison covalente à l\'ADN') + ' en 2 étapes : activation en intermédiaires très réactifs puis attaque nucléophile (alkylation) → <b>inhibition de la réplication et de la transcription</b>.',
        'Moutardes azotées : <b>cyclophosphamide</b> (Endoxan), <b>ifosfamide</b>, melphalan, chlorambucil, bendamustine. Autres : carmustine, dacarbazine, témozolomide, busulfan, mitomycine C…',
        'Toxicité <b>aiguë</b> : myélosuppression, toxicité muqueuse, alopécie, nausées et vomissements. Toxicité <b>à long terme</b> : <b>leucémies</b> (cancers secondaires).',
        '<b>Toxicité vésicale</b> (cyclophosphamide, ifosfamide) : l\'<b>acroléine</b> donne une <b>cystite hémorragique</b> → prévention par le <b>mesna</b> (Uromitexan).']),
('tab', 'Sels de platine' + st(2) + ' : liaison covalente à l\'ADN, mais pas une alkylation', ['', 'Toxicité limitante', 'À retenir'], [
 ['Cisplatine', '<b>Néphrotoxicité</b>, ototoxicité', 'Accumulation dans le tubule proximal (OCT2), dose-dépendante, réversible ou définitive → <b>hydratation avant le traitement</b> ± amifostine. Carboplatine moins néphrotoxique.'],
 ['Oxaliplatine', '<b>Neuropathie périphérique</b>', 'Cancer colorectal ; neuropathie <b>aggravée par le froid</b> → se protéger du froid.'],
]),
('box', 'piege', 'Piège' + st(2), 'Amifostine contre les nausées, créatininémie hebdomadaire, UGT1A1*28 (= irinotécan) → <b>faux</b>. La cardiomyopathie dose-dépendante, ce sont les <b>anthracyclines</b>, pas le cisplatine. « Les sels de platine ciblent une voie de signalisation » → <b>faux</b>.'),

('h2', '2. Antimétabolites'),
('tab', 'Cible et effet de chaque classe', ['Classe', 'Molécules', 'Cible', 'Effet'], [
 ['Antifolates', 'Méthotrexate, pémétrexed', '<b>Dihydrofolate réductase (DHFR)</b>', 'Inhibent la synthèse des purines et du thymidylate'],
 ['Analogues des pyrimidines', '<b>5-FU</b>, capécitabine', '<b>Thymidylate synthase</b>', 'Inhibent la synthèse du thymidylate'],
 ['Analogues de la cytidine', 'Cytarabine, azacitidine, gemcitabine', 'Incorporation directe dans l\'ADN', 'Inhibent la réplication'],
 ['Analogues des purines', '6-mercaptopurine', 'Synthèse du noyau purine', 'Inhibe la synthèse des purines'],
 ['', 'Fludarabine, cladribine, clofarabine', 'Incorporation directe dans l\'ADN', 'Inhibent la réplication'],
 ['Inhibiteur de la ribonucléotide réductase', 'Hydroxyurée', 'Ribonucléotide réductase', 'Inhibe la synthèse du thymidylate'],
]),
('box', 'retenir', 'Sous 5-FU + oxaliplatine' + st(2), 'Fièvre sous chimiothérapie → <b>contacter son médecin</b> (neutropénie fébrile). Nausées et vomissements fréquents. Se protéger du froid (oxaliplatine).'),

('h2', '3. Poisons du fuseau'),
('tab', 'Tous ciblent la β-tubuline', ['', 'Vinca-alcaloïdes', 'Taxanes'], [
 ['Molécules', 'Vincristine, vinblastine, vindésine, vinorelbine (pervenche)', 'Paclitaxel (if de l\'Ouest), docétaxel'],
 ['Action sur les microtubules', '<b>Inhibent</b> leur formation → cellules bloquées en <b>mitose</b> (phase M)', '<b>Favorisent</b> leur formation (stabilisent)'],
 ['Toxicité', '<b>Neurotoxicité</b> (vincristine ++)', 'Hypersensibilité, toxicité médullaire, neurotoxicité'],
]),

('h2', '4. Inhibiteurs des topo-isomérases'),
('tab', 'Topo-isomérase I ou II', ['', 'Topo-isomérase I', 'Topo-isomérase II'], [
 ['Coupure', 'Simple brin', 'Double brin'],
 ['Molécules', 'Analogues de la camptothécine : <b>irinotécan</b>, topotécan', '<b>Anthracyclines</b> (« -rubicine »), <b>étoposide</b>'],
 ['Toxicité', 'Neutropénie, effets digestifs ; irinotécan et <b>UGT1A1*28</b> (variabilité génétique)', 'Anthracyclines : <b>cardiotoxicité</b>'],
]),
('ul', ['<b>Anthracyclines</b> (doxorubicine, daunorubicine, épirubicine, idarubicine ; mitoxantrone apparentée) : inhibition de la topo-isomérase II, <b>intercalation</b> dans l\'ADN, <b>radicaux libres</b> (avec le fer).',
        '<b>Cardiotoxicité aiguë</b> : troubles du rythme, réversible, non dose-dépendante. <b>Chronique</b> : toxicité <b>cumulative, dose-dépendante</b>, radicaux libres → <b>insuffisance cardiaque</b>. Protection : dexrazoxane.',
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
 ['Aigus', '&lt; 24 h', '<b>Antagonistes 5-HT3</b> (« -sétrons »), antagonistes dopaminergiques (halopéridol, métoclopramide)'],
 ['Retardés', '1 à plusieurs jours', '<b>Corticoïdes</b>, <b>antagonistes NK1</b> (aprépitant)'],
 ['Anticipatoires', 'Avant l\'administration', 'Benzodiazépines, thérapie comportementale'],
]),
('p', 'Très émétisants (&gt; 90 %) : cisplatine, cyclophosphamide à forte dose, dacarbazine, carmustine…'),
('ul', ['<b>Toxicité médullaire</b> : touche toutes les lignées → report ou baisse de dose de la cure suivante ; facteurs de croissance : <b>G-CSF</b> (« -grastim » : filgrastim, lénograstim, pegfilgrastim) et <b>érythropoïétine</b> (époétine, darbépoétine).',
        '<b>Cytoprotection</b> : amifostine (neutropénie du cyclophosphamide, néphrotoxicité du cisplatine, xérostomie de la radiothérapie ORL).',
        '<b>Extravasation</b> : irritation, nécrose → arrêt immédiat de la perfusion, refroidir ou réchauffer, antidotes (DMSO).']),
('h2', '6. Utilisation en pratique'),
('ul', ['<b>Polychimiothérapie</b> : 2 à 5 médicaments, effets additifs ou synergiques… et toxicités additives.',
        'Traitements <b>discontinus</b> (cures) : les cellules saines récupèrent entre les cures ; protocoles <b>standardisés</b> ; dose selon la <b>surface corporelle</b>.',
        'Voie <b>IV</b> : adaptation de dose, préparation en milieu protégé, hospitalisation. Voie <b>orale</b> : traitement ambulatoire, adaptation de dose difficile (MTX, capécitabine, ITK).',
        'Résistance par <b>réparation de l\'ADN</b> (réparation directe MGMT ; réparation par excision de base) → <b>inhibiteurs de PARP</b> (olaparib…).']),
('tab', 'Protocoles standardisés', ['Cancer', 'Protocole'], [
 ['Sein', 'Docétaxel + capécitabine ; <b>FAC</b> (5-FU, doxorubicine, cyclophosphamide), toutes les 3 semaines'],
 ['Colorectal', '<b>FOLFIRI</b> (acide folinique, 5-FU, irinotécan) ; <b>FOLFOX</b> (acide folinique, 5-FU, oxaliplatine)'],
 ['Lymphome non hodgkinien', '<b>CHOP</b> (cyclophosphamide, doxorubicine, vincristine, prednisone)'],
]),
('box', 'retenir', 'Le cas de Mme D (poly)', 'Alkylants : nausées, cystite hémorragique, myélotoxicité. Anthracyclines : cardiotoxicité. Antiémétiques : anti-NK1, anti-D2, sétrons, corticoïdes. Trastuzumab : surveillance cardiaque.'),

# =====================================================================
('part', 'Partie 4 — Thérapies ciblées'),
('p', '<span class="note">La partie 3 du cours de pharmacologie (thérapies ciblées) n\'est pas dans les diapos du Drive : cette partie reprend le cours du Pr Callanan et le poly « Les essentiels ».</span>'),
('tab', 'Deux familles', ['', 'Petites molécules (ITK, « -inib »)' + st(2), 'Anticorps monoclonaux (« -mab »)'], [
 ['Voie', '<b>Per os</b> (biodisponibles)', '<b>IV ou SC</b>'],
 ['Action', 'Inhibent une kinase dans la cellule → <b>voies de signalisation</b>', 'Se lient à une cible <b>extracellulaire</b> (récepteur, ligand)'],
 ['Exemples', 'Imatinib (BCR-ABL), géfitinib, erlotinib (EGFR), lapatinib (HER2/HER1), sorafénib, sunitinib', 'Trastuzumab (HER2), cétuximab (EGFR), bévacizumab (VEGF)'],
]),
('h3', 'Bévacizumab (anti-VEGF)' + st(2)),
('ul', ['Effets indésirables : <b>HTA</b> (le plus classique, d\'où l\'intérêt de prendre la PA en cancérologie), <b>hémorragies</b>, <b>événements thromboemboliques</b>, réaction liée à la perfusion si injection trop rapide.',
        f'{W} Il bloque le <b>VEGF</b> (pas le VEGFR), sans action intracellulaire. Faux : toxicité vésicale, toxicité médullaire, hyperthyroïdie, hypokaliémie.',
        'Essais : IMbrave150 (atézolizumab + bévacizumab supérieurs au sorafénib dans le CHC).']),
('h3', 'Interactions des ITK'),
('ul', ['<b>Inducteur</b> (rifampicine) → sous-dosage ; <b>inhibiteurs</b> (voriconazole, pamplemousse) → surdosage.']),

# =====================================================================
('part', 'Partie 5 — Hormonothérapie (Dr Roustit)'),
('p', 'La croissance de certaines tumeurs dépend des hormones : <b>sein</b> et <b>prostate</b>' + st(2) + '. On utilise des analogues d\'hormones et des antagonistes ou modulateurs des récepteurs hormonaux.'),
('h2', '1. Cancer du sein'),
('tab', 'Modulateurs du récepteur des œstrogènes ou anti-aromatases', ['', 'Modulateurs du RE (« -ifène »)', 'Anti-aromatases' + st(2)], [
 ['Molécules', '<b>Tamoxifène</b>, torémifène ; anti-œstrogène pur : fulvestrant', 'Stéroïdien : exémestane ; non stéroïdiens : <b>anastrozole</b>, létrozole'],
 ['Mécanisme', '<b>Antagonistes</b> dans la tumeur RE+, <b>œstrogéniques</b> sur les autres tissus', 'Bloquent l\'<b>aromatase</b> qui transforme les androgènes (testostérone) en œstrogènes en périphérie (graisse, foie, muscles…)'],
 ['Indication', 'Tumeur RE+', '<b>Femme ménopausée</b> (l\'aromatase est alors la source principale des œstrogènes), tumeur RH+'],
 ['Effets indésirables', 'Endomètre : hypertrophie, saignements, <b>cancer de l\'endomètre</b> ; ↑ risque de <b>thrombose</b>', '<b>Perte osseuse, fractures</b> ; au-delà de 7 ans, risque fracturaire sans bénéfice de survie'],
]),
('box', 'piege', 'Pièges' + st(2), 'Anastrozole « indiqué dans l\'ostéoporose » ou « agoniste œstrogénique sur l\'os » → <b>faux</b> (perte osseuse). « Risque accru de thrombose » → <b>faux</b> : c\'est le <b>tamoxifène</b>. Toxicité vésicale, analogue stéroïdien avec insuffisance surrénalienne à l\'arrêt → <b>faux</b>.'),
('h2', '2. Cancer de la prostate'),
('tab', 'Trois façons de priver la tumeur d\'androgènes', ['Classe', 'Molécules', 'À retenir'], [
 ['Inhibiteur de la stéroïdogenèse', 'Abiratérone', ''],
 ['Antagonistes du récepteur aux androgènes', 'Non stéroïdiens : enzalutamide, bicalutamide, flutamide, nilutamide ; stéroïdien : cyprotérone', 'Associés à la castration'],
 ['Castration pharmacologique', 'Agonistes de la GnRH (« -réline ») : leuproréline, triptoréline, buséréline, goséréline ; antagoniste : dégarélix',
  'Agoniste : <b>hausse initiale de FSH/LH et de testostérone</b>, puis après 1 semaine rétrocontrôle négatif (↓ LH), testostérone basse en 2 à 4 semaines. Indication : cancer de la prostate avancé.'],
]),

# =====================================================================
('part', 'Partie 6 — Immunothérapie (Dr Roustit)'),
('h2', '1. Inhibiteurs de points de contrôle immunitaire (ICI)' + st(2)),
('p', 'Les points de contrôle sont des <b>freins du système immunitaire</b> : PD-1 / PD-L1 et CTLA-4. Les ICI lèvent ces freins pour <b>activer le système immunitaire contre la tumeur</b>.'),
('tab', 'Cibles et indications', ['Molécule', 'Cible', 'Indications'], [
 ['Ipilimumab', '<b>CTLA-4</b>', 'Mélanome, cancer du rein'],
 ['Nivolumab', '<b>PD-1</b>', 'Mélanome, CBNPC, cancer du rein, lymphome de Hodgkin…'],
 ['Pembrolizumab', '<b>PD-1</b>', 'Mélanome, CBNPC, lymphome de Hodgkin…'],
 ['Atézolizumab, durvalumab', '<b>PD-L1</b>', 'CBNPC'],
 ['Avélumab', '<b>PD-L1</b>', 'Carcinome de Merkel métastatique'],
 ['Bévacizumab', 'VEGF', '<b>Anti-angiogénique : pas une immunothérapie</b>'],
]),
('ul', ['Effets indésirables : <b>réactions à la perfusion</b> (anticorps) et <b>effets immuns</b> : cutanés (&gt; 20 % sous ipilimumab, &gt; 10 % sous anti-PD-1), pneumopathie, <b>myocardite</b>, hépatite et colite immunes.',
        'L\'<b>association anti-CTLA-4 + anti-PD-1</b> augmente le risque d\'effets indésirables (myocardite, encéphalite… grade CTCAE 5 = décès), mais donne des survies prolongées.',
        'Résultats : nivolumab dans le mélanome (plateau de la courbe de survie), pembrolizumab dans le CBNPC ; HIMALAYA (trémélimumab + durvalumab, suivi long).',
        'Autres pistes : molécules de point de contrôle <b>stimulatrices</b> ; anticorps <b>bispécifiques</b> qui engagent les LT : <b>blinatumomab</b> (CD19 / CD3) dans la LAL.']),
('box', 'piege', 'Pièges' + st(2), '« Inhiber le système immunitaire pour limiter l\'auto-immunité » → <b>faux</b>. Ipilimumab per os → <b>faux</b> (IV). « HER2 et EGFR sont les cibles des immunothérapies » → <b>faux</b> (thérapies ciblées).'),
('h2', '2. CAR T-cells' + st(1)),
('ul', ['<b>Lymphocytes T autologues</b> du patient, modifiés génétiquement <b>ex vivo</b> pour exprimer un récepteur chimérique (CAR) dirigé contre la tumeur, puis réinjectés.',
        'Axicabtagène ciloleucel et tisagenlecleucel : cible <b>CD19</b> ; lymphomes et LAL.',
        '<b>Syndrome de relargage des cytokines</b> : <b>très fréquent</b> (fièvre, nausées, myalgies, hypotension) → <b>tocilizumab</b> (anti-récepteur de l\'IL-6). <b>Neurotoxicité</b> : œdème cérébral.']),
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
