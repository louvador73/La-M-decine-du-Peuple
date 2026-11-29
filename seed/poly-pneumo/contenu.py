# Contenu du poly de pneumologie : cours des profs (SEPI 1) et poly d'Amine (SEPI présentiels, annales) fondus ensemble.
# Notions tombées au partiel : en gras et suivies d'étoiles noires (s3 = presque chaque année, s2 = souvent, s1 = déjà tombé).

def s(n, txt):
    return f'<b class="t">{txt}</b> <span class="st">{"✪" * n}</span>'

def s1(t): return s(1, t)
def s2(t): return s(2, t)
def s3(t): return s(3, t)
def st(n): return f' <span class="st">{"✪" * n}</span>'

W = '<span class="warn">/!\\</span>'

DOC = [
('raw', '<div class="cover"><span class="pill">Pneumologie · D1</span><h1>Poly de révision</h1>'
        '<p>Le cours des profs (SEPI 1 : physiologie respiratoire, Drs Tamisier, Bayat, Launois-Rollinat, Wuyam), enrichi au fil du texte '
        'des notions du poly d\'Amine et des SEPI présentiels, puis la sémiologie et la pathologie respiratoire.</p>'
        '<p>Les notions déjà tombées au partiel sont <b>en gras</b> et suivies d\'étoiles.</p>'
        '<div class="legend"><span><b>✪✪✪</b> tombe presque chaque année</span><span><b>✪✪</b> tombe souvent</span><span><b>✪</b> déjà tombé</span></div></div>'),

('h2', 'Les notions qui tombent le plus'),
('tab', '', ['Notion', 'À retenir'], [
 ['Gaz du sang' + st(3), 'pH → PaCO2 → HCO3− (aigu ou chronique) → PaO2. HbCO élevée = tabagisme actif. PaO2 + PaCO2 &gt; 120–140 mmHg en air ambiant = patient sous O2.'],
 ['Méthodes d\'EFR' + st(3), 'Spirométrie (VEMS, CVF, VEMS/CVF), pléthysmographie (VR, CPT, distension), DLCO, pressions maximales. La pléthysmographie n\'est pas nécessaire pour affirmer un TVO.'],
 ['TVO' + st(3), 'VEMS/CVF &lt; 0,7. Réversible (+12 % et +200 mL) → asthme ; non réversible → BPCO.'],
 ['BPCO' + st(3), 'TVO non réversible post-BD. Sevrage, bronchodilatateurs de longue durée, réhabilitation. Jamais de corticoïde inhalé seul.'],
 ['Épanchement pleural' + st(3), 'Matité, ↓ murmure vésiculaire, ↓ vibrations vocales, asymétrie de l\'ampliation. Les VV ne sont jamais augmentées.'],
 ['D-dimères' + st(3), 'Excellente VPN, mauvaise spécificité. Pas si probabilité forte, post-opératoire, anticoagulant. Pas de valeur pronostique.'],
 ['Bilan d\'extension d\'un adénocarcinome' + st(3), 'TDM abdomino-pelvien injecté + TEP-FDG + imagerie cérébrale injectée. Pas de scintigraphie osseuse.'],
 ['Champignons' + st(3), 'Grocott (+ PAS diastase). Ni Ziehl, ni Gram, ni Perls, ni Papanicolaou.'],
 ['Restrictif' + st(2), 'Résection pulmonaire, neuromusculaire, cyphoscoliose (asthme et BPCO sont obstructifs).'],
 ['Petites cellules' + st(2), 'Chromogranine A + synaptophysine (+ CD56).'],
 ['Mésothéliome' + st(2), 'Diagnostic histologique (invasion), jamais cytologique. Calrétinine, WT1, CK5/6 +, TTF1 −. Experts + déclaration.'],
 ['Embolie pulmonaire' + st(2), 'Aucun signe clinique spécifique. Probabilité forte → angioscanner d\'emblée.'],
 ['Exsudat + masse' + st(2), 'Cause la plus probable : cancer bronchique.'],
 ['Atélectasie' + st(2), 'Opacité rétractile, médiastin attiré, obstruction bronchique.'],
 ['Tuberculose au scanner' + st(2), 'Micronodules bronchiolaires + excavation = forme contagieuse.'],
], 'c1'),

# =====================================================================
('part', 'Partie 1 — Physiologie respiratoire (SEPI 1)', True),
('h2', '1. Bases de mécanique ventilatoire'),
('p', 'L\'appareil respiratoire comprend la trachée et les grosses bronches, les bronches et bronchioles, les espaces alvéolaires, la cage thoracique, '
      'la plèvre et le médiastin, et les muscles qui mobilisent l\'ensemble. La cage thoracique a des limites de volume (ni volume zéro, ni volume infini) : '
      'compliance thoracique et compliance abdominale (le diaphragme, principal muscle inspiratoire, dépend du contenu abdominal : obésité).'),
('tab', 'Trois grandeurs physiques, trois fonctions', ['', 'Résistance', 'Compliance', 'Puissance mécanique'], [
 ['Se mesure par', 'les débits', 'les volumes', 'les pressions'],
 ['Explore', 'la fonction bronchique', 'les espaces alvéolaires', 'les muscles et les côtes'],
 ['Méthode', 'spirométrie', 'spirométrie + pléthysmographie', 'PImax, PEmax, SNIP'],
]),
('h3', 'Pressions et CRF'),
('ul', ['Il faut un <b>gradient de pression entre l\'atmosphère et les alvéoles</b> pour déplacer l\'air. <b>Inspiration active</b> (pression intrathoracique ↓), <b>expiration calme passive</b> (rétraction élastique).',
        '<b>CRF</b> = volume en fin d\'expiration calme, muscles relâchés : équilibre entre la <b>rétraction élastique du poumon</b> (vers l\'intérieur) et l\'<b>expansion de la paroi</b> (vers l\'extérieur).',
        'À la CRF, <b>pression pleurale négative (≈ −5 cmH2O)</b> ; les pressions s\'expriment par rapport à la Patm (= 0).',
        'Brèche dans la plèvre pariétale → l\'air est aspiré, le poumon se rétracte : <b>pneumothorax</b>.',
        '<b>Travail respiratoire</b> = pression élastique (≈ 2/3) + pression résistive (≈ 1/3 ; voies aériennes 80 %, tissus 20 %). Expiration forcée : pression pleurale positive → <b>compression dynamique</b> des petites voies aériennes.']),
('img', 'pressions', 'Pressions respiratoires (Pr Bayat)'),
('h3', 'Résistances des voies aériennes'),
('ul', ['Loi de Poiseuille <b>R = 8ηl / πr⁴</b> : le rayon agit à la <b>puissance 4</b>.',
        'De la trachée vers la périphérie, le diamètre ↓ mais la <b>surface de section totale ↑ exponentiellement</b> (trachée ≈ 2,5–3 cm², bronchioles terminales ≈ 70 cm², alvéoles &gt; 80 m²) → la résistance chute.',
        f'Répartition : <b>nez et voies extrathoraciques 50 %</b>, <b>trachée et grosses bronches 40 %</b>, <b>générations 7 à 23 : 10 %</b>. Siège principal intrathoracique : les <b>bronches de moyen calibre</b>. {W} Raisonner sur la section de toute une génération.',
        'Bronchioles &lt; 2 mm = <b>« zone silencieuse »</b> : une atteinte débutante n\'y modifie pas la résistance globale.',
        'La résistance <b>↑ quand le volume pulmonaire ↓</b> (↓ pression transmurale, ↓ traction des septa sur les bronchioles).',
        '<b>Mécanismes d\'obstruction</b> : lumière (sécrétions, corps étranger, œdème) ; paroi (bronchoconstriction, remodelage, glandes, inflammation) ; péribronchique (perte des forces de traction : emphysème).']),
('tab', 'Écoulement de l\'air', ['', 'Laminaire', 'Transitionnel', 'Turbulent'], [
 ['Où', 'périphérie (bronchioles terminales)', 'la plus grande partie de l\'arbre', 'trachée, grosses bronches, effort ++'],
 ['Résistance', 'faible', 'intermédiaire', 'élevée'],
]),
('h3', 'Compliance et surfactant'),
('ul', ['<b>Compliance = ΔV / ΔP</b>, normale ≈ <b>200 mL/cmH2O</b> : facilité à faire varier le volume. Les muscles luttent contre les résistances, l\'élasticité, la tension de surface et la rigidité thoraco-abdominale.',
        'Alvéoles plus compliantes à bas volume. <b>Surfactant</b> : ↓ tension de surface → ↑ compliance, <b>prévient l\'atélectasie</b> ; détruit par une agression toxique ou virale.']),
('tab', 'Emphysème et fibrose : deux poumons opposés', ['', 'Emphysème', 'Fibrose (FPI)'], [
 ['Lésion', 'destruction des parois alvéolaires et des vaisseaux', 'fibroblastes, collagène, épaississement de l\'interstitium'],
 ['Compliance', '<b>↑</b> (perte de rétraction élastique)', '<b>↓</b> (poumon rigide)'],
 ['Bronches', 'collapsus à l\'expiration', 'calibre relativement ↑ (bronchectasies par traction)'],
 ['EFR', 'TVO, trappage, distension, <b>DLCO ↓</b>', 'TVR (CPT ↓), DLCO ↓'],
 ['Imagerie', 'distension, hyperclarté, ↓ vaisseaux, bulles', '<b>rayon de miel</b>'],
 ['Diagnostic', s3('clinique + TDM, jamais la spirométrie'), 'TDM ± histologie'],
]),
('img', 'compliance', 'Courbes pression-volume : emphysème, normal, fibrose (Pr Bayat)'),

('h2', '2. Explorations fonctionnelles respiratoires'),
('tab', 'Les méthodes d\'EFR' + st(3), ['Méthode', 'Ce qu\'elle mesure', 'Pour explorer', 'À savoir'], [
 ['Spirométrie', 'volumes mobilisables (VT, VRE, VRI, CV), débits (VEMS, DEP, DEM)', s3('l\'obstruction (diagnostic et sévérité)'), 'pneumotachographe, pince-nez ; pas de mesure directe des résistances'],
 ['Pléthysmographie', s3('VR, CRF, CPT (volumes non mobilisables)'), s3('la restriction, le trappage, la distension'), 'cabine hermétique (ou dilution à l\'hélium) ; ne mesure ni la ventilation alvéolaire, ni la force diaphragmatique, ni la commande'],
 ['DLCO', 'transfert du CO', 'la membrane alvéolo-capillaire', 'apnée de 6–10 s ; hélium → VA ; KCO = DLCO/VA'],
 ['Pressions maximales', 'PImax, PEmax, SNIP', 'la force des muscles respiratoires', 'SNIP plus spécifique du diaphragme'],
 ['Chémosensibilité', 'réponse ventilatoire au CO2 ou à l\'hypoxie, P0,1', 'la commande centrale', 'centres de référence'],
 ['Effort', 'test de marche 6 min, épreuve d\'effort', s1('la tolérance à l\'effort'), 'désaturation, VO2max'],
]),
('ul', [s1('Pour <b>quantifier la fonction pulmonaire</b> : test de marche de 6 min, spirométrie, pléthysmographie, épreuve d\'effort, DLCO. Le périmètre thoracique n\'en fait pas partie.'),
        'Mesures qui demandent une <b>participation active</b> ; reproductibilité ≈ 10 % au mieux ; artefacts : toux, effort insuffisant. Faire la spirométrie <b>≥ 4 semaines après une infection respiratoire</b>.',
        '<b>Limite inférieure de la normale = 5e percentile</b> (moyenne − 1,64 DS). La règle « ± 20 % » est fausse : la dispersion varie avec l\'âge et VEMS/CVF ↓ avec l\'âge après 20 ans.']),
('h3', 'Volumes pulmonaires'),
('tab', '', ['Volume', 'Définition', 'Mesuré en spirométrie ?'], [
 ['VT (volume courant)', 'volume d\'un cycle calme (≈ 500 mL)', 'oui'],
 ['VRI / VRE', 'inspiration / expiration forcée au-delà du VT', 'oui'],
 ['CV = VRI + VT + VRE', 'volume maximal mobilisable', 'oui'],
 ['VR', 'volume restant après expiration maximale', s3('non → pléthysmographie')],
 ['CRF = VRE + VR', 'volume de fin d\'expiration calme', s3('non')],
 ['CPT = CV + VR', 'volume en fin d\'inspiration maximale', s3('non')],
]),
('img', 'spirogramme', 'Spirogramme (Dr Tamisier)'),
('h3', 'Débits : VEMS et courbe débit-volume'),
('ul', ['Manœuvre : respiration calme, vider les poumons, inspiration maximale, courte pause, <b>expiration explosive</b> jusqu\'au bout. Pic = <b>DEP</b>.',
        '<b>VEMS</b> = volume expiré pendant la 1re seconde ; estime le calibre bronchique (↓ par inflammation et bronchoconstriction).',
        '<b>DEM 25-75</b> : plus sensibles, ↓ précocement → partie descendante <b>concave</b> (mais large fourchette de normalité).',
        '<b>CVF &lt; CVL</b> = compression dynamique (BPCO emphysémateuse) ; Tiffeneau VEMS/CVL plus sensible que VEMS/CVF.',
        s1('DEP en L/min = DEP en L/s × 60 (4 L/s → 240 L/min) ; utile en urgence.')]),
('img', 'debit-volume', 'Courbe débit-volume normale (1) et obstructive (2) (Dr Tamisier)'),

('h2', '3. Troubles ventilatoires'),
('tab', 'TVO, TVR, trouble mixte', ['', 'Obstructif (TVO)', 'Restrictif (TVR)', 'Mixte'], [
 ['Définition', s3('VEMS/CVF &lt; 0,7 (ou &lt; LIN)'), s2('CPT &lt; 80 % (ou &lt; 5e percentile)'), 'VEMS/CVF &lt; 0,7 + CPT ↓'],
 ['Examen clé', s3('spirométrie (pléthysmographie inutile pour l\'affirmer)'), s2('pléthysmographie'), 'les deux'],
 ['VEMS, CV', 'VEMS ↓, CV normale ou ↓', 'VEMS et CV ↓', 'VEMS et CV ↓'],
 ['VEMS/CV', '↓', '<b>normal ou ↑</b>', '↓'],
 ['Courbe débit-volume', 'partie descendante concave', s1('petite, forme conservée'), '—'],
 ['Causes', s2('asthme, BPCO') + ', DDB, bronchiolite oblitérante, IVG, mucoviscidose', s2('résection pulmonaire, neuromusculaire, cyphoscoliose') + ', PID, plèvre, obésité, ascite, grossesse', 'IVG, sarcoïdose…'],
]),
('ul', [s2('Sévérité du TVO = VEMS en % de la théorique (post-BD) : ≥ 80 % léger, 50–80 % modéré, 30–50 % sévère, &lt; 30 % très sévère.'),
        s3('La spirométrie ne fait jamais le diagnostic d\'emphysème (clinique + TDM ± DLCO), ni d\'insuffisance respiratoire (gaz du sang).')]),
('h3', 'Test de réversibilité' + st(3)),
('tab', '', ['', 'Adulte', '&lt; 18 ans'], [
 ['Protocole', s3('400 µg de salbutamol (ou terbutaline), courbe refaite à 10–15 min, bronchodilatateurs suspendus'), 'idem'],
 ['Réversibilité significative', s3('ΔVEMS ou ΔCVF &gt; 12 % et &gt; 200 mL'), 'ΔVEMS ou ΔCVF &gt; 12 %'],
 ['Réversibilité complète', s3('normalisation de VEMS/CVF → asthme'), 'idem'],
 ['Pas ou peu réversible', s3('TVO fixe → BPCO (ou autre cause)'), 'idem'],
]),
('ul', [s1('Exemples : VEMS/CVF 0,58, VEMS +20 % (+460 mL) chez une jeune femme sifflante → asthme ; VEMS/CVF 0,34, +100 mL (+7 %) → TVO non réversible.'),
        s1('VEMS/CVF normal + clinique d\'asthme → test de provocation à la métacholine (PC20 = dose qui fait chuter le VEMS de 20 %).'),
        'TVO + CV ↓ → pléthysmographie : CPT ↓ = trouble mixte (chercher la restriction) ; CPT normale ou ↑ = TVO ± trappage ± distension.',
        'TVO qui persiste après BD chez un asthmatique : corticoïdes inhalés 6–8 semaines puis réévaluer ; chercher BPCO associée, DDB, bronchiolite oblitérante, obstruction centrale, obésité, insuffisance cardiaque, RGO.']),
('img', 'algorithme', 'Algorithme d\'interprétation des EFR (Pellegrino 2005, cours du Pr Bayat)'),
('h3', 'Trappage et distension'),
('tab', '', ['', 'Trappage', 'Distension (hyperinflation)'], [
 ['Définition', s1('VR/CPT (ou CRF/CPT) &gt; 120 % (ou &gt; 95e percentile)'), s1('CPT &gt; 120 %')],
 ['Volumes', 'VR ↑, CV ↓, VRE ↓', 'CPT ↑, VR ↑'],
 ['Contexte', 'peut exister sans TVO franc (petites voies aériennes)', 'BPCO, emphysème'],
]),
('ul', [s1('Hyperinflation de la BPCO : statique et dynamique, définie par l\'↑ de la CRF, ↓ la capacité inspiratoire : principale cause de la dyspnée, pas de l\'hypoxémie.')]),
('h3', 'Asthme et BPCO'),
('tab', '', ['', 'Asthme', 'BPCO'], [
 ['Mécanisme', 'hyperréactivité bronchique + inflammation chronique ; remodelage à long terme', 'inflammation chronique, destruction (emphysème), distorsion des voies aériennes'],
 ['Terrain', 'atopie, souvent jeune', s2('tabac (&gt; 15 PA), expositions professionnelles (20 % des BPCO n\'ont jamais fumé), combustion intérieure')],
 ['Clinique', 'toux, sifflements, oppression ; déclenchants (effort, rire, allergènes, irritants) ; toux de fin de nuit', s2('dyspnée d\'effort progressive, toux et expectoration chroniques (bronchite chronique)')],
 ['TVO', 'souvent absent entre les crises ; <b>réversible</b> ; variabilité sur 24 h', s3('non complètement réversible après β2-agoniste')],
 ['DLCO', 'normale', 'DLCO ↓ si emphysème'],
 ['Explorations', 'NO expiré &gt; 30 ppb (éosinophiles), expectoration induite, IgE, tests cutanés', 'pléthysmographie, DLCO, gaz du sang, effort, <b>TDM</b>, <b>alpha-1 antitrypsine</b>, Hb, NT-proBNP'],
 ['Traitement de fond', 'corticoïde inhalé (antileucotriènes possibles)', s2('sevrage tabagique, bronchodilatateurs de longue durée, réhabilitation ; corticoïde inhalé jamais seul')],
]),
('ul', ['Phénotypes de BPCO : emphysème, bronchite chronique, mixte ; sarcopénique, métabolique, exacerbateur fréquent, anxio-dépressif, cardiovasculaire.',
        'Autres causes de TVO : post-bronchite aiguë, bronchectasies, mucoviscidose, IVG (TVO ± HRB, ↓ DLCO, trouble mixte), tuberculose, <b>bronchiolite oblitérante</b> (TVO non réversible + trappage), sarcoïdose, sclérodermie (↓ DEM), dysfonction des cordes vocales.']),
('img', 'bpco-courbe', 'BPCO : ↓ calibre des bronches et bronchioles (Dr Tamisier)'),
('h3', 'Restriction et paralysie diaphragmatique'),
('ul', ['Restrictions parenchymateuses : PID primitives (FPI) ; secondaires : toxiques, radiques, néoplasiques, granulomateuses, auto-immunes, pneumoconioses. « Space occupying » : cardiomégalie, ascite, grossesse.',
        'Bilan d\'un TVR : DLCO (↓ avec ↓ VA ; <b>KCO</b>), gaz du sang longtemps normaux au repos, <b>test de marche de 6 min</b> (désaturation), épreuve d\'effort, PImax/PEmax/SNIP.',
        s1('Paralysie diaphragmatique bilatérale : orthopnée, respiration abdominale paradoxale en décubitus, hypoventilation → hypercapnie ; CV très basse avec chute supplémentaire en décubitus (&gt; 25 %) (ex. 30 % assis → 21 % couché).'),
        s1('L\'explorer par spirométrie + gaz du sang en air ambiant (pas TDM, DLCO ni alpha-1 antitrypsine).')]),
('box', 'piege', 'Piège', 'CV effondrée sans TVO : ce n\'est pas une « distension » ; « insuffisance respiratoire restrictive » ne se dit que sur les gaz du sang.'),
('h3', 'Capacité de transfert du CO (DLCO)'),
('p', 'Le CO est limité par la diffusion : inspiration unique, apnée de 6 à 10 s, <b>DLCO = VCO / PACO</b>. Deux résistances en série : <b>1/DL = 1/DM + 1/θVc</b> (membrane + réaction avec l\'Hb). DLCO &lt; 5e percentile = pathologique.'),
('tab', 'Faire varier la DLCO' + st(2), ['', 'DLCO ↓', 'DLCO ↑'], [
 ['Membrane', s2('épaississement : œdème, fibrose, sarcoïdose, sclérodermie'), '—'],
 ['Surface', s2('↓ surface : emphysème, tumeur'), '—'],
 ['Sang', s2('anémie ; ↓ volume capillaire : HTAP, séquelles d\'EP, bas débit'), s2('hémorragie alvéolaire (Goodpasture), obésité (↑ volume sanguin)')],
 ['Autre', 'inégalités V/Q', '—'],
]),

# =====================================================================
('h2', '4. Gaz du sang' + st(3)),
('p', 'Prélèvement à l\'<b>artère radiale</b> (cathéter en réanimation, sang capillaire artérialisé possible). Toujours au moins <b>pH, PaCO2, PaO2, HCO3−, SaO2</b> ; selon l\'appareil Hb, <b>HbCO</b>, méthémoglobine, CaO2, excès de base, lactates. '
      'Indications : échanges gazeux, contrôle ventilatoire, acide-base, Hb anormales. <b>Aucune contre-indication absolue</b> (changer de site si infection, plaie, collatérales insuffisantes) ; relatives : coagulopathie, anticoagulants, thrombolytiques.'),
('tab', 'Valeurs normales', ['pH', 'PaCO2', 'PaO2', 'HCO3−', 'SaO2'], [
 ['7,40 ± 0,02 (7,35–7,45 ; 7,38–7,42 dans le poly)', '40 ± 2 mmHg (5,3 kPa)', '95 ± 5 mmHg (12,6 kPa), ↓ avec l\'âge', '24 ± 2 mmol/L', '97 ± 3 %'],
], 'nolab'),
('ul', ['<b>1 kPa = 7,5 mmHg</b>. Normal = moyenne ± 2 DS. <b>Hypoxémie ≠ hypoxie</b> (défaut d\'O2 aux tissus, possible avec PaO2 normale).']),
('h3', 'Lire un gaz du sang en 5 étapes' + st(3)),
('tab', '', ['Étape', 'Question', 'Interprétation'], [
 ['1. pH', 'acidose ou alcalose ?', '&lt; 7,35 acidose, &gt; 7,45 alcalose ; un pH à 7,32 doit alerter'],
 ['2. PaCO2', 'ventilation alvéolaire ?', '&gt; 45 = <b>hypoventilation</b> (hypercapnie) ; &lt; 35 = <b>hyperventilation</b>'],
 ['3. HCO3−', 'aigu ou chronique ?', 'HCO3− ↑ avec hypercapnie = <b>compensation rénale = chronique</b> ; HCO3− peu modifiés avec pH effondré = <b>aigu</b>'],
 ['4. PaO2', 'hypoxémie ?', '&lt; 80 mmHg ; <b>PaO2 60 ≈ SpO2 90 %</b> ; IRC si &lt; 70 ; O2 de longue durée si ≤ 55'],
 ['5. Le reste', 'Hb, HbCO', s2('HbCO élevée = tabagisme actif (non-fumeur &lt; 1–2 %) ; Hb ↑ = polyglobulie secondaire')],
]),
('box', 'retenir', 'Sous O2 ?' + st(2), 'En air ambiant, <b>PaO2 + PaCO2 ≤ ~120–140 mmHg</b>. Une somme nettement supérieure (ex. 74 + 85 = 159) signe un patient <b>sous oxygène</b> : on ne parle plus d\'hypoxémie.'),
('tab', 'Résultats faussés', ['Situation', 'Effet'], [
 ['Douleur, anxiété du prélèvement', 'hyperventilation (ou apnée)'],
 ['Analyse différée sans glace', 'PaCO2 ↑ de 3 à 10 mmHg/h, pH ↓ (sur glace : stable 1–2 h)'],
 ['Bulles d\'air non chassées', 'PaO2 ↑ (0–30 mmHg), PaCO2 ↓'],
 ['Fièvre, hypothermie', 'décalage de la courbe de dissociation de l\'Hb'],
], 'c1'),
('h3', 'Gradient alvéolo-artériel'),
('ul', ['<b>PAO2 = PIO2 − PACO2 / R</b> (PIO2 = FiO2 × (Patm − PH2O) ; R = VCO2/VO2 ≈ 0,8) : toute ↑ de PaCO2 fait baisser la PAO2.',
        '<b>P(A-a)O2 normal = 10–15 mmHg</b> ; ↑ avec l\'âge, la FiO2 et les troubles des échanges. Normal = poumon sain (hypoventilation, altitude) ; ↑ = atteinte des échanges.']),
('h3', 'Mécanismes de l\'hypoxémie' + st(2)),
('tab', '', ['Mécanisme', 'PaCO2', 'P(A-a)O2', 'Sous O2', 'Exemples'], [
 [s1('Hypoventilation alvéolaire'), '<b>↑</b> (HCO3− ↑ si chronique)', 'normal', 'PaO2 corrigée, <b>pas la PaCO2</b>', s1('paralysie diaphragmatique, BPCO évoluée, sédatifs') + ', opiacés, AVC du tronc, trauma cervical, poliomyélite, Guillain-Barré, myasthénie, myopathie, pneumothorax'],
 ['Inégalités V/Q (la plus fréquente)', 'normale ou ↓', '↑', 'corrigée', 'BPCO, asthme…'],
 [s2('Effet shunt / shunt'), '<b>normale ou ↓</b> (hyperventilation)', '↑', '<b>non corrigée</b> (shunt vrai)', s2('EP, pneumonie, OAP') + ' ; shunt anatomique : cardiopathie, malformation vasculaire pulmonaire'],
 ['Espace mort (V/Q = ∞)', 'variable', '↑', '—', 'embolie pulmonaire, emphysème'],
 [s1('Trouble de diffusion'), 'normale ou ↓', '↑ surtout <b>à l\'effort</b>', 'corrigée', 'PID (rare au repos, s\'aggrave à l\'effort)'],
 ['PIO2 basse', '↓', 'normal', 'corrigée', 'altitude'],
 ['Intoxication au CO', '—', '—', '—', '<b>PaO2 normale</b>, <b>SpO2 faussement normale</b>'],
]),
('ul', ['<b>Démarche</b> : PaO2 ↓ → gradient. Normal : PaCO2 ↑ = hypoventilation ; normale = PIO2 basse. ↑ : O2 → PaO2 inchangée = <b>shunt</b> ; améliorée → DLCO normale = <b>V/Q</b>, ↓ = <b>diffusion</b>.',
        'L\'hypoxémie stimule les chémorécepteurs → PaCO2 normale ou ↓, <b>sauf hypoventilation</b>. Un hypoxémique qui devient <b>hypercapnique</b> = compensation dépassée.',
        s1('Exemple : BPCO avec pH 7,39, PaO2 51, PaCO2 33, HbCO 7,9 % → hypoxémie avec hyperventilation chronique, effet shunt, tabagisme actif ; pas d\'hypercapnie.')]),
('img', 'arbre-hypoxemie', 'Arbre diagnostique d\'une hypoxémie (Dr Launois-Rollinat)'),
('tab', 'Signes d\'hypoxémie', ['', 'Modérée (60–80 mmHg)', 'Sévère (&lt; 60 mmHg)'], [
 ['Neurologiques', 'agitation, désorientation, fatigue, céphalées', 'somnolence, confusion, troubles du jugement'],
 ['Cardiovasculaires', 'tachycardie, HTA modérée', 'bradycardie, troubles du rythme, hypotension'],
 ['Respiratoires', 'dyspnée, tachypnée', 'dyspnée croissante, bradypnée possible'],
 ['Peau', 'pâle, froide, moite', '<b>cyanose</b> (lèvres, ongles)'],
]),
('h3', 'PaCO2 anormale'),
('tab', '', ['', 'Hypercapnie', 'Hypocapnie'], [
 ['Traduit', 'hypoventilation alvéolaire', 'hyperventilation'],
 ['Formes', 'isolée, légère, le matin = <b>hypoventilation nocturne</b> (apnées)', '<b>aiguë</b> (douleur, anxiété) : HCO3− normaux ; <b>chronique</b> (<b>insuffisance cardiaque</b>) : HCO3− ↓'],
 ['Signes', 'peu si chronique ; aiguë : dyspnée, céphalées, sueurs, tachycardie, confusion, somnolence → coma (narcose)', 'vertiges, paresthésies'],
 ['Gravité', s1('acidose respiratoire aiguë chez l\'asthmatique (pH 7,20, PaCO2 53) = épuisement'), '—'],
]),
('h3', 'Troubles acido-basiques' + st(2)),
('p', 'CO2 + H2O ⇄ H2CO3 ⇄ H<sup>+</sup> + HCO3−. Un trouble <b>respiratoire</b> est compensé par le rein ; un trouble <b>métabolique</b> par la ventilation (puis le rein).'),
('tab', '', ['', 'Acidose respiratoire', 'Alcalose respiratoire', 'Acidose métabolique', 'Alcalose métabolique'], [
 ['Primitif', 'PaCO2 ↑', 'PaCO2 ↓', 'HCO3− ↓', 'HCO3− ↑'],
 ['Compensation', s2('HCO3− normaux si aiguë, ↑ si chronique'), 'HCO3− ↓', 'PaCO2 ↓ (hyperventilation)', 'PaCO2 ↑ modérée'],
 ['Causes', 'hypoventilation centrale, BPCO, restriction, neuromusculaire', 'anxiété, encéphalite, <b>toute dyspnée aiguë sur poumon sain</b>, salicylés, progestérone, fièvre, altitude, insuffisance cardiaque', 'toxiques, diarrhée, acidose lactique (choc, CO), cétoacidose, insuffisance rénale', 'vomissements, diurétiques, antiacides'],
 ['Exemple d\'annale', s1('pH 7,45, PaCO2 47, HCO3− 31 : hypercapnie chronique compensée (paralysie diaphragmatique)'), s1('pH 7,51, PaCO2 26,4 : alcalose respiratoire, SpO2 ≈ 90 %, pas sous O2'), '—', '—'],
]),
('box', 'piege', 'Piège' + st(1), 'HCO3− élevés avec une hypercapnie = <b>compensation</b> d\'une acidose respiratoire chronique, pas une alcalose métabolique. HbCO modérément ↑ (2–8 %) = tabagisme non sevré, pas une intoxication au CO.'),
('img', 'acide-base', 'Arbre des troubles acido-basiques (Dr Launois-Rollinat)'),

# =====================================================================
('h2', '5. Épreuve d\'effort cardio-respiratoire' + st(2)),
('p', 'L\'effort engage le <b>cerveau</b> (il commence et s\'arrête par la commande centrale, qui coordonne locomotion et ventilation), les <b>muscles</b>, le <b>cœur</b> (↑ transport d\'O2) et le <b>système respiratoire</b> (hyperventilation, V/Q, diffusion). '
      'Réflexes : chémorécepteurs, récepteurs des voies aériennes, ergo- et métaborécepteurs. Un essoufflement n\'est pas toujours respiratoire (muscles faibles → ↑ commande).'),
('ul', [s1('L\'effort est possible grâce à ↑ ventilation, ↑ débit cardiaque (FC, VES), ↑ extraction musculaire d\'O2, ↑ PA systolique (pas de ↓ de la PA ou de la FC).'),
        'Dyspnée = perception anormale d\'un inconfort ; l\'<b>hyperpnée d\'effort est normale</b>. Fatigue : périphérique (muscle), centrale.',
        'Cascade de l\'O2 : air inspiré 160 → trachée 149 → <b>alvéoles 100</b> → sang veineux 40 mmHg ; gradient alvéolo-artériel quasi nul au repos. CO2 : PaCO2 40, PvCO2 45–50 mmHg.',
        '<b>VO2max</b> = débit maximal d\'O2 consommé : repos ≈ <b>3,5 mL/min/kg</b>, <b>&lt; 15 = essoufflé dans la vie quotidienne</b>, sujet moyen 40–50, athlète &gt; 70–80. Déterminants : Hb, <b>débit cardiaque</b> (limitant habituel), masse musculaire, mitochondries. <b>Le poumon n\'est pas limitant chez le sujet sain.</b>']),
('img', 'cascade-o2', 'Cascade de l\'oxygène (Dr Wuyam)'),
('tab', 'Organiser une épreuve d\'effort', ['', 'Contenu'], [
 ['Risque', s1('examen à risque mesuré : décès &lt; 0,01 %, intervention &lt; 0,2 % (troubles du rythme, malaise vagal, bronchospasme, chute) ; jamais en cabinet')],
 ['Indications', s1('dyspnée ou malaise d\'effort (grande indication)') + ', douleur d\'effort, pronostic et suivi d\'une maladie chronique, efficacité d\'un traitement, risque chirurgical, aptitude, sport, HTA ; pas un trouble de la marche'],
 ['CI absolues', 'anomalies de l\'ECG de repos (WPW…), pathologie instable, obstacle à l\'éjection du VG symptomatique, infection, TVP ou dissection aiguë'],
 ['CI relatives', 'RA serré (&lt; 1 cm²), IDM &lt; 1 mois, HTA mal contrôlée, coopération insuffisante, risque de chute'],
 ['Arrêter si', 'pâleur, dyspnée ou douleur brutale ; <b>chute de PA &gt; 20 mmHg</b> ; ESV nombreuses ou croissantes ; <b>sous-décalage du ST</b> ; PA &gt; 250–300 mmHg'],
 ['Matériel', 'pneumotachographe, analyseur O2/CO2, vélo (plus sûr que le tapis), tensiomètre, ECG 12 dérivations, gaz du sang (repos, pic), lactates, SpO2'],
 ['Calcul', '<b>VO2 = VE × (FIO2 − FEO2)</b>, FIO2 = 20,93 %'],
], 'c1'),
('tab', 'Effort maximal si…', ['Critère', 'Seuil'], [
 ['Plateau de VO2', 'malgré l\'↑ de puissance'], ['Fréquence cardiaque', '≥ 90 % de la FC max théorique'], ['Quotient respiratoire VCO2/VO2', '&gt; 1,1'],
 ['pH', '&lt; 7,35'], ['Lactates', '&gt; 8 mmol/L'],
], 'c1'),
('tab', 'Ce qui limite l\'effort', ['Limitation', 'Signes'], [
 ['Ventilatoire', 'VE proche de la ventilation maximale, <b>limitation du débit expiratoire</b>, hyperinflation dynamique (« blockpnée » de la BPCO) ; ' + s1('chez un BPCO : muscles, cœur, ventilation, ↓ PaO2, ↑ PaCO2')],
 ['Cardiovasculaire', 'FC proche de la FC max théorique, pouls d\'O2 limité, anomalies de l\'ECG, profil tensionnel'],
 ['Échanges gazeux', '↑ gradient alvéolo-artériel (diffusion, PID, HTAP), espace mort'],
 ['Musculaire', 'lactates absents (McArdle), disproportionnés (cytopathies mitochondriales), précoces (déconditionnement)'],
], 'c1'),
('img', 'limitation-effort', 'Limitation du débit expiratoire à l\'effort (Dr Wuyam)'),

# =====================================================================
('part', 'Partie 2 — Sémiologie et pathologie respiratoire', True),
('h2', '6. Dyspnée, gravité, toux'),
('ul', [s1('Quantifier une dyspnée : circonstances (parole, gestes quotidiens, efforts), position (orthopnée), ancienneté, intensité (mMRC, NYHA, étages, distance). Ni les gaz du sang, ni le VEMS.')]),
('tab', 'Échelle mMRC', ['Stade', 'Dyspnée'], [
 ['0', 'effort intense uniquement'], ['1', 'marche rapide ou pente légère'], ['2', 'marche plus lentement que les gens de son âge, ou s\'arrête à son rythme à plat'],
 [s1('3'), s1('s\'arrête après ~100 m ou quelques minutes à plat')], ['4', 'ne quitte plus la maison, essoufflé à l\'habillage'],
], 'c1'),
('tab', 'Signes de gravité d\'une détresse respiratoire' + st(1), ['Respiratoires', 'Hémodynamiques', 'Neurologiques'], [
 ['cyanose, sueurs, FR &gt; 30 ou &lt; 10, tirage, muscles accessoires, <b>respiration abdominale paradoxale</b>, <b>difficulté à parler</b>', 'FC &gt; 120, marbrures, hypotension, <b>turgescence jugulaire</b>', '<b>agitation</b>, confusion, somnolence, astérixis'],
], 'nolab'),
('ul', [s1('Dyspnée aiguë sans anomalie auscultatoire chez un fumeur âgé : pneumopathie, embolie pulmonaire, OAP.'),
        'Toux chronique &gt; 8 semaines. <b>Bronchite chronique = toux + expectoration ≥ 3 mois/an, 2 ans de suite.</b> Toux en décubitus → rhino-sinusienne ; primo-décubitus + pyrosis → RGO ; fin de nuit → asthme.']),

('h2', '7. Plèvre'),
('tab', 'Les trois grands syndromes' + st(3), ['', 'Pleural aérique (pneumothorax)', 'Pleural liquidien (pleurésie)', 'Condensation'], [
 ['Inspection', 'hémithorax distendu, moins mobile', s3('moins mobile (asymétrie d\'ampliation)'), 'normal ou rétracté'],
 ['Vibrations vocales', '↓ ou abolies', s3('↓ ou abolies'), '<b>augmentées</b>'],
 ['Percussion', '<b>tympanisme</b>', s3('matité'), 'matité'],
 ['Auscultation', '↓ / abolition du MV', s3('↓ / abolition du MV'), '↓ MV, <b>crépitants</b>, souffle tubaire'],
]),
('box', 'piege', 'Piège' + st(3), '« Vibrations vocales augmentées » = <b>condensation uniquement</b> ; dans un épanchement (liquide ou air) elles sont toujours ↓ ou abolies, <b>du côté de l\'épanchement</b>.'),
('h3', 'Pneumothorax' + st(2)),
('tab', '', ['', 'Spontané primitif', 'Spontané secondaire', 'Traumatique / iatrogène'], [
 ['Terrain', 'jeune, grand, mince, fumeur, blebs', '<b>BPCO / emphysème</b>, asthme, PID, tuberculose', 'traumatisme, geste'],
 ['Gravité', 'rare', 'mal toléré (poumon déjà malade)', 'hémopneumothorax'],
]),
('ul', [s1('Douleur latéro-thoracique brutale rythmée par l\'inspiration + abolition des VV + tympanisme = pneumothorax.'),
        s2('Radio : ligne pleurale + hyperclarté sans trame, préciser le côté ; au scanner, reconnaître pneumothorax et emphysème sous-cutané ; niveau liquide = hydropneumothorax.'),
        'Compressif (médiastin refoulé) → exsufflation au 2e EIC puis drain. Petit (&lt; 3 cm à l\'apex) : surveillance ± O2 ; sinon exsufflation puis drain. Pas d\'avion 1 mois, plongée contre-indiquée, arrêt du tabac. Des bulles géantes ne sont pas un pneumothorax.']),
('h3', 'Pleurésie' + st(3)),
('tab', '', ['', 'Transsudat', 'Exsudat'], [
 ['Protides', '&lt; 20 g/L', '&gt; 30 g/L'],
 ['Causes', 'insuffisance cardiaque (bilatéral), cirrhose, insuffisance rénale', 'infection, <b>cancer</b> (métastase, mésothéliome), EP, réactionnel'],
]),
('ul', ['Radio : opacité déclive, <b>ligne de Damoiseau</b> ; échographie : liquide anéchogène, guide la ponction (bord supérieur de la côte inférieure, pas plus de 1 L, radio de contrôle).',
        s2('Poumon blanc : médiastin refoulé = épanchement compressif, attiré = atélectasie.'),
        s2('Exsudat abondant + masse pulmonaire → cancer bronchique (plutôt que mésothéliome, décompensation cardiaque ou pleurésie purulente).'),
        s1('Liquide hémorragique → penser cancer ; demander biochimie, cytologie, bactériologie.')]),

('h2', '8. BPCO : exacerbation et insuffisance respiratoire chronique'),
('ul', [s2('Imagerie : TDM en fenêtre parenchymateuse → emphysème ; radio → distension, bulles.') + ' VD dilaté : c\'est le septum qui bombe dans le VG.',
        s1('Exacerbation : ↑ dyspnée, ↑ volume et purulence de l\'expectoration ; gravité : hypoxémie sévère, somnolence, sueurs, astérixis, acidose.'),
        s1('Diagnostics différentiels : pneumonie (condensation systématisée), pneumothorax et EP (début brutal), OAP.')]),
('tab', 'Insuffisance respiratoire chronique' + st(2), ['', 'À retenir'], [
 ['Définition', '<b>gazométrique</b> : PaO2 &lt; 70 mmHg ; <b>pas par l\'intensité de la dyspnée</b>'],
 ['Polyglobulie', 'hypoxie → <b>HIF</b> → EPO → <b>polyglobulie secondaire</b>'],
 ['O2 de longue durée', '<b>≥ 15 h/j</b>, améliore la survie dans la BPCO : PaO2 ≤ 55 mmHg, ou 56–59 avec polyglobulie, HTP ou désaturation nocturne'],
 ['Si hypercapnie', '<b>l\'O2 seul ne suffit pas</b> → ventilation non invasive'],
], 'c1'),

('h2', '9. Maladie thromboembolique'),
('ul', [s2('FR de MTEV : âge, ATCD de MTEV, immobilisation') + ', chirurgie récente, cancer, plâtre, grossesse et post-partum, œstroprogestatifs, thrombophilie. ' + s2('Dyslipidémie et diabète ne sont pas des FR de MTEV.'),
        s2('Aucun signe clinique n\'est spécifique d\'EP (ni S1Q3, ni atélectasie en bande, ni hypoxie).') + ' Gravité : choc, VD/VG &gt; 1, troponine, BNP.']),
('tab', 'Scores de probabilité' + st(1), ['Wells (TVP)', 'Genève (EP)'], [
 ['cancer actif, paralysie / plâtre, alitement &gt; 3 j ou <b>chirurgie récente</b>, douleur veineuse, œdème du membre, mollet &gt; 3 cm, <b>œdème prenant le godet</b>, collatérales, ATCD de TVP ; −2 si autre diagnostic aussi probable. <i>Ni tabac, ni sédentarité, ni toux.</i>',
  'âge &gt; 65 ans, ATCD de TVP/EP, chirurgie ou fracture &lt; 1 mois, cancer, douleur unilatérale de jambe, hémoptysie, FC 75–94 ou ≥ 95, douleur veineuse + œdème unilatéral'],
], 'nolab'),
('tab', 'D-dimères' + st(3), ['', 'Oui', 'Non'], [
 ['Propriétés', '<b>excellente VPN</b>, produits de dégradation de la <b>fibrine</b>', 'bonne spécificité, valeur pronostique, VPP'],
 ['Indiqués', 'probabilité <b>faible ou intermédiaire</b>', 'probabilité <b>forte</b> (→ angioscanner d\'emblée), <b>post-opératoire</b>, EP grave, <b>sous anticoagulant</b>'],
 ['Seuil', '500 µg/L ; après 50 ans <b>âge × 10</b> (validé pour l\'EP)', '—'],
 ['Moins spécifiques', 'grossesse, sujet âgé, cancer', '—'],
], 'c1'),
('ul', [s1('Angioscanner : lacune endoluminale ; infarctus pulmonaire = opacité triangulaire à base pleurale.') + ' Anticoagulant ≥ 3 mois.']),

('h2', '10. Cancer bronchique'),
('tab', 'Les trois types histologiques' + st(1), ['', 'Adénocarcinome', 'Carcinome épidermoïde', 'Carcinome à petites cellules'], [
 ['Siège', 'périphérique', 'proximal', 'central'],
 ['Terrain', '<b>le plus fréquent</b>, possible chez le <b>non-fumeur</b>', 'gros fumeur', 'fumeur, très agressif, métastatique d\'emblée'],
 ['IHC', 'TTF1 (≈ 75 %), mucines ; p40 −', 'p40, CK5/6, kératine ; TTF1 −', s2('chromogranine A, synaptophysine') + ', CD56 ; p40, CK5/6, calrétinine, CD45 −'],
 ['Histologie', 'glandes, mucus', 'globes cornés, ponts d\'union', 'haut grade, nécrose, mitoses, cellules &lt; 3 lymphocytes, aspect écrasé'],
]),
('ul', [s1('Signes fréquents : hémoptysie, hippocratisme digital, syndrome cave supérieur, douleurs osseuses') + ', toux, AEG. ' + s1('La cyanose n\'est pas fréquente.'),
        s1('Voix bitonale = corde vocale gauche : nerf récurrent gauche (sous la crosse aortique), surtout par atteinte ganglionnaire sous-aortique.')]),
('tab', 'Obtenir la preuve histologique' + st(1), ['Cible', 'Geste'], [
 ['Tumeur proximale', '<b>fibroscopie bronchique</b> (biopsies, brossage, aspiration)'], ['Tumeur périphérique', '<b>ponction transthoracique scanno-guidée</b>'],
 ['Ganglions médiastinaux', 'EBUS, médiastinoscopie'], ['Épanchement', 'cytologie, puis biopsie pleurale'],
], 'c1'),
('ul', [s3('Bilan d\'extension d\'un CBNPC : TDM thoraco-abdomino-pelvien injecté, TEP-FDG (si traitement local envisageable ; pas si déjà métastatique), imagerie cérébrale injectée. Pas de scintigraphie osseuse.') + ' Adénocarcinome métastatique : <b>addictions oncogéniques</b> (EGFR, ALK).',
        s1('pTNM : T = taille et extension (dont plèvre médiastinale) ; N1 = péribronchiques / hilaires homolatéraux ; M = métastases. Emboles lymphatiques et nécrose n\'y entrent pas.') + ' Ex. 4,7 cm + hilaires homolatéraux → pT2a N1.']),
('tab', 'Performance status (OMS)' + st(1), ['PS', 'État'], [
 ['0', 'activité normale'], ['1', 'efforts intenses limités, travail léger possible'], [s1('2'), s1('autonome, ne travaille pas, alité &lt; 50 % de la journée')],
 ['3', 'alité &gt; 50 %'], ['4', 'grabataire'],
], 'c1'),
('box', 'retenir', 'À retenir', 'Le PS a une <b>valeur pronostique</b>, pas diagnostique (« guide le traitement » a été compté faux une année).'),

('h2', '11. Mésothéliome et immunohistochimie'),
('tab', 'Marqueurs à connaître', ['Marqueur', 'Ce qu\'il marque'], [
 ['TTF1', 'adénocarcinome pulmonaire, thyroïde (thyroglobuline pour trancher)'], ['p40, CK5/6', 'carcinome malpighien'],
 ['Chromogranine A, synaptophysine, CD56', 'tumeurs neuroendocrines (petites cellules)'], ['Calrétinine, WT1, CK5/6, D2-40', 'mésothéliome'],
 ['CD45 / CD20', 'leucocytes / lymphocytes B (lymphome)'], ['GATA3, CDX2, PSA', 'sein et urologie, côlon, prostate'],
], 'c1'),
('tab', 'Mésothéliome malin' + st(2), ['', 'À retenir'], [
 ['Nature', 'tumeur <b>maligne</b> primitive de la plèvre, liée à l\'<b>amiante</b>'], ['Formes', 'épithélioïde, sarcomatoïde, <b>biphasique</b>'],
 ['Diagnostic', '<b>histologique</b> sur biopsie, <b>jamais cytologique</b> : il faut une <b>invasion</b>'], ['IHC', 'calrétinine, WT1, CK5/6 + ; <b>TTF1 −</b>'],
 ['Ensuite', '<b>relecture par des experts</b> (MESOPATH) + <b>déclaration obligatoire</b> (maladie professionnelle)'],
], 'c1'),

('h2', '12. Histologie et colorations'),
('tab', 'Bronche et bronchiole' + st(2), ['', 'Bronche', 'Bronchiole'], [
 ['Épithélium', 'pseudostratifié cilié, <b>cellules caliciformes</b>', 'plus mince (cubique), <b>cellules de Club</b>'],
 ['Glandes séro-muqueuses', 'oui, avec <b>canaux excréteurs</b>', '<b>non</b>'], ['Cartilage', 'oui (plaques)', '<b>non</b>'], ['Muscle lisse', 'oui', 'oui (proportionnellement important)'],
]),
('ul', [s1('Cellules de Club : progénitrices, sécrétion proche du surfactant, métabolisme des xénobiotiques, rôle anti-inflammatoire.'),
        s2('Acinus : bronchiole respiratoire (pas terminale ; contient du muscle lisse) → canal alvéolaire → sac alvéolaire → alvéoles (pneumocytes I et II).') + ' L\'épithélium <b>s\'amincit</b> vers la périphérie.']),
('tab', 'Colorations' + st(3), ['Coloration', 'Montre'], [
 [s3('Grocott'), s3('champignons (Aspergillus, Mucor, Pneumocystis), en cytologie et en histologie')], ['PAS diastase', 'champignons, mucines'],
 ['Ziehl-Neelsen', 'BAAR (mycobactéries)'], ['Gram', 'bactéries'], ['Perls', 'fer'], ['MGG', 'cytologie, LBA'], ['Papanicolaou', 'cytologie (malpighien)'], ['Bleu alcian', 'mucines acides'], ['HES', 'coloration standard'],
], 'c1'),

('h2', '13. Imagerie thoracique'),
('ul', ['Lecture : comparer à une radio de référence ; trachée, médiastin, coupoles, culs-de-sac, champs pulmonaires, matériel, os. Arcs du cœur ; bande paratrachéale droite ≤ 4 mm.',
        '<b>Signe de la silhouette</b> ; <b>bronchogramme aérique</b> = condensation alvéolaire. Hounsfield : air −1000, poumon ≈ −750, graisse ≈ −80, eau 0, calcium &gt; +200. Lobe moyen = poumon droit.']),
('tab', 'Les opacités' + st(2), ['', 'Atélectasie', 'Épanchement compressif', 'Condensation'], [
 ['Volume', 'rétraction', 'augmenté', 'conservé'], ['Médiastin', '<b>attiré</b>', '<b>refoulé</b>', 'en place'],
 ['Signes', 'coupole ascensionnée, scissures attirées', 'ligne de Damoiseau, poumon blanc', 'bronchogramme aérique'],
 ['Cause', '<b>obstruction bronchique</b> (tumeur ++)', 'pleurésie abondante', 'pneumonie'],
]),
('tab', 'Excavations et micronodules' + st(2), ['Image', 'Évoque'], [
 ['Lésion excavée', s1('tuberculose, abcès à pyogènes, tumeur nécrosée') + ' (le rayon de miel n\'est pas une excavation)'],
 ['Micronodules bronchiolaires (arbre en bourgeons) + excavation', s2('tuberculose contagieuse (isolement)')],
 ['Micronodules miliaires', 'dissémination hématogène'], ['Micronodules périlymphatiques', 'sarcoïdose, lymphangite'],
 ['Masse du médiastin antérieur', 'les 4 T : thymome, thyroïde, tératome, « terrible » lymphome'],
], 'c1'),

('h2', '14. Pneumonies et pathologie non tumorale'),
('tab', 'Pneumonies', ['', 'Pneumocoque', 'Mycoplasme', 'Légionelle'], [
 ['Début', 'brutal, bruyant', 'progressif, sujet jeune', 'grave'],
 ['Signes', 'condensation systématisée', 'interstitiel', 'signes extra-respiratoires, hyponatrémie, CPK ↑'],
 ['Diagnostic', 'radio de face (seul examen systématique)', '—', 'antigénurie, déclaration obligatoire'],
]),
('tab', 'Anatomie pathologique non tumorale', ['Lésion', 'Évoque'], [
 ['Granulome sans nécrose caséeuse', 'sarcoïdose'], ['Granulome avec nécrose caséeuse', 'tuberculose'], ['Exsudat alvéolaire spumeux (Grocott +)', 'pneumocystose (VIH)'],
 ['Membranes hyalines', 'dommage alvéolaire diffus (SDRA)'], ['Cellules « en œil de hibou »', 'CMV'],
], 'c1'),
('box', 'piege', 'Pièges des corrections', 'D-dimères ajustés à l\'âge : validés pour l\'EP, à éviter en contexte de TVP isolée. C\'est la <b>résection</b> pulmonaire (pas une infection) qui donne un TVR.'),
]
