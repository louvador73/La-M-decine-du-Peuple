# Contenu du poly de pneumologie. Les notions tombées au partiel sont en gras avec des étoiles :
# s3 = tombe presque chaque année, s2 = souvent, s1 = déjà tombé.

def s(n, txt):
    return f'<b class="t">{txt}</b> <span class="st">{"✪" * n}</span>'

def s1(t): return s(1, t)
def s2(t): return s(2, t)
def s3(t): return s(3, t)

def ul(*items):
    return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'

W = '<span class="warn">/!\\</span>'

DOC = [
('raw', '<div class="cover"><span class="pill">Pneumologie · D1</span><h1>Poly de révision</h1>'
        '<p>Toutes les notions des cours. SEPI 1 dans l\'ordre des cours des profs (physiologie respiratoire : Drs Tamisier, Bayat, '
        'Launois-Rollinat, Wuyam), puis les autres chapitres d\'après le poly d\'Amine.</p>'
        '<p>Les notions déjà tombées au partiel sont <b>en gras, surlignées et suivies d\'étoiles</b>.</p>'
        '<div class="legend"><span><span class="st">✪✪✪</span> tombe presque chaque année</span>'
        '<span><span class="st">✪✪</span> tombe souvent</span><span><span class="st">✪</span> déjà tombé</span></div></div>'),

# =====================================================================
('ch', '<u>Sépi 1</u> : physiologie respiratoire — <u>Chapitre 1</u> : volume, flow and diffusion'),
('sec', 'Introduction'),
('row', 'Méthodes et mesures de la fonction respiratoire', ul(
    s3('<u>Spirométrie</u> : la plus simple et la plus utilisée, mesure les <i>volumes mobilisables</i> et les <i>débits</i> (pneumotachographe).'),
    s3('<u>Pléthysmographie</u> : plus complète, en <b>cabine hermétique</b> → mesure des <i>volumes non mobilisables</i> (VR, CRF, CPT).'),
    s3('<u>Diffusion des gaz</u> (DLCO) : teste la <i>barrière alvéolo-capillaire</i>.'),
    s3('<u>Mesure des pressions</u> (PImax, PEmax, SNIP) : pressions générées à la bouche ou trans-diaphragmatiques → <i>force musculaire</i> (maladies neuromusculaires ++).'),
    '<u>Chémosensibilité</u> : réponse à l\'hypoxie ou au CO2 → teste la <i>commande ventilatoire</i>.',
    s1('Quantifier la fonction pulmonaire : test de marche de 6 min, spirométrie, pléthysmographie, épreuve d\'effort, DLCO. Le périmètre thoracique n\'est pas une méthode d\'EFR.'))),
('row', 'Quelle mesure pour quel problème ?',
    '<table class="t2"><tr><th>Ce qu\'on évalue</th><th>Pour comprendre</th></tr>'
    '<tr><td>Volumes, débits, échanges gazeux</td><td>dyspnée, hypercapnie, hypoxie</td></tr>'
    '<tr><td>Calibre des bronches</td><td>obstruction</td></tr>'
    '<tr><td>Force musculaire</td><td>capacité à mobiliser les volumes et à produire des débits</td></tr>'
    '<tr><td>Commande centrale</td><td>adapter la ventilation aux besoins</td></tr></table>'
    '<table class="t2"><tr><th>Résistance</th><th>Compliance</th><th>Puissance mécanique</th></tr>'
    '<tr><td>= mesure des <u>débits</u> → fonction <b>bronchique</b></td><td>= mesure des <u>volumes</u> → fonction des <b>espaces alvéolaires</b></td><td>= mesure des <u>pressions</u> → <b>muscles</b> et <b>côtes</b></td></tr></table>'),

('sec', 'I- Anatomie respiratoire'),
('row', 'Organes', ul('Trachée et grosses bronches, bronches et bronchioles, espaces alvéolaires.',
    'Cage thoracique, espace pleural, médiastin.', 'Muscles respiratoires pour mobiliser l\'ensemble.')),
('row', 'Cage thoracique', ul('Limites en volume : volume zéro impossible, volume ne peut pas être infini.',
    'Structure rigide, osseuse, musculaire et tendineuse :<ul><li><b>compliance thoracique</b> : limites de volume et de pression ;</li>'
    '<li><b>compliance abdominale</b> : agit sur le <b>diaphragme</b> (principal muscle inspiratoire), très sensible au volume abdominal (ex. <u>obésité</u>).</li></ul>')),
('row', 'Mécanismes inspiratoires et expiratoires', ul(
    'Il faut un <b>gradient de pression entre l\'atmosphère et les alvéoles</b> pour faire entrer ou sortir l\'air.',
    '<b>Inspiration active</b> (muscles) : la pression intrathoracique baisse. <b>Expiration calme passive</b> : rétraction élastique des alvéoles.',
    'État d\'équilibre après l\'expiration : on n\'est pas à un volume 0 mais à la <b>CRF</b>.'), 'pressions'),
('row', 'CRF = capacité résiduelle fonctionnelle', ul(
    'Volume en fin d\'expiration calme, muscles relâchés : <b>équilibre entre la rétraction élastique du poumon (vers l\'intérieur) et l\'expansion de la paroi thoracique (vers l\'extérieur)</b>.',
    'À la CRF, la <b>pression pleurale est négative (≈ −5 cmH2O)</b> : le liquide pleural est pris entre ces deux forces opposées.',
    f'{W} Les pressions s\'expriment par rapport à la pression atmosphérique (Patm = 0).',
    'Brèche dans la plèvre pariétale → l\'air est aspiré, le poumon se rétracte = <b>pneumothorax</b>.')),
('row', 'Voies aériennes inférieures', ul(
    'De haut en bas : <b>diamètre des bronches ↓</b> mais <b>surface de section totale ↑ exponentiellement</b> → la résistance chute de la trachée vers la périphérie.',
    'Surface de section : trachée ≈ 2,5–3 cm² ; bronchioles terminales ≈ 70 cm² ; surface alvéolaire &gt; 80 m².',
    'Zones : <b>conduction</b> (générations 0 à 16), <b>transition</b> (bronchioles respiratoires), <b>échanges</b> (canaux et sacs alvéolaires, alvéoles).'), 'resistances'),

('sec', 'II- Paramètres physiques'),
('row', 'Résistances à l\'écoulement', ul(
    '<b>Résistance</b> = gêne à l\'écoulement des gaz dans les bronches, inversement proportionnelle à la surface de section.',
    'Loi de Poiseuille : <b>R = 8ηl / πr⁴</b> → le rayon agit à la <b>puissance 4</b>.',
    'Répartition : <b>nez et voies extrathoraciques 50 %</b>, <b>trachée et grosses bronches 40 %</b>, <b>générations 7 à 23 : 10 %</b>. Siège principal des résistances intrathoraciques : les <b>bronches de moyen calibre</b>.',
    f'{W} Raisonner sur la surface de section de <u>l\'ensemble</u> des bronches d\'une même génération, pas d\'une seule bronche.',
    'Petites bronchioles (&lt; 2 mm) = <b>« zone silencieuse »</b> : une atteinte débutante (asthme, BPCO) n\'y modifie pas la résistance globale.',
    'La résistance <b>augmente quand le volume pulmonaire diminue</b> (↓ pression transmurale, ↓ traction élastique des septa sur les petites bronchioles).')
    + '<table class="t2"><tr><th>Écoulement</th><th>Où</th></tr><tr><td>Laminaire</td><td>périphérie (bronchioles terminales), faible résistance</td></tr>'
      '<tr><td>Transitionnel</td><td>la plus grande partie de l\'arbre bronchique</td></tr><tr><td>Turbulent</td><td>trachée, grosses bronches, à l\'exercice ++</td></tr></table>'),
('row', 'Compliance pulmonaire', ul(
    '<b>Compliance = ΔV / ΔP</b> = facilité à faire varier le volume pulmonaire ; normale ≈ <b>200 mL/cmH2O</b>.',
    'À l\'inspiration, les muscles luttent contre : les <b>résistances</b>, l\'<b>élasticité pulmonaire</b>, la <b>tension de surface</b> (interface air/eau), la <b>rigidité thoracique et abdominale</b>.',
    'Bonne compliance = respirer à faible coût énergétique. Les alvéoles sont plus compliantes à bas volume.',
    '<b>Emphysème : compliance ↑</b> (destruction pulmonaire, perte de la rétraction élastique).',
    '<b>Fibrose : compliance ↓</b> (collagène, poumon rigide) : pour un même ΔP, volume plus petit → effort respiratoire ↑ → <b>dyspnée</b>.'), 'compliance'),
('row', 'Tensions de surface : surfactant', ul(
    'Dans l\'alvéole, le <b>surfactant</b> (agent tensioactif) ↓ les forces de tension de surface → <b>↑ compliance</b>, <b>prévient l\'atélectasie</b>.',
    'Poumon rempli d\'eau = plus de tension de surface : il faut beaucoup moins de pression pour le même volume.',
    'Sans surfactant (agression toxique, virale) : beaucoup plus de pression pour le même volume.')),
('row', 'Paroi thoracique et abdomen', ul(
    'Au repos : équilibre entre rétraction pulmonaire et extension thoracique → on respire dans la zone linéaire, peu coûteuse.',
    'Atteinte rhumatismale des articulations thoraciques, <b>obésité</b> : modifient la compliance.')),
('row', 'Travail respiratoire', ul('Vaincre la <b>pression élastique</b> (volume / compliance, ≈ 2/3) + la <b>pression résistive</b> (résistance × débit, ≈ 1/3 ; voies aériennes 80 %, tissus 20 %).',
    'Expiration forcée : pression pleurale positive → <b>compression dynamique</b> des petites voies aériennes, qui peuvent se collaber.')),

('sec', 'III- Comment mesurer les différentes grandeurs physiques'),
('sub', 'A) Spirométrie : volumes et débits'),
('row', 'Principe', ul('Patient assis, <b>embout buccal relié au pneumotachographe</b>, <b>pince-nez</b>. Mesure les volumes et la résistance <u>à travers les débits</u> (<span class="warn">pas de mesure directe des résistances</span>).',
    'Faire la spirométrie <b>au moins 4 semaines après une infection respiratoire</b>.')),
('row', 'Volumes mesurés', ul(
    '<b>Volume courant (VT)</b> : à chaque cycle (≈ 500 mL).',
    '<b>Volume de réserve expiratoire (VRE)</b> et <b>inspiratoire (VRI)</b> : expiration et inspiration forcées.',
    '<b>Capacité vitale CV = VRI + VT + VRE</b>, limitée par l\'expansion de la cage thoracique.',
    s3(f'{W} <b>CRF et VR ne sont pas mesurables en spirométrie</b> (VR non mobilisable) → pléthysmographie.')), 'spirogramme'),
('row', 'Débits et courbe débit-volume', ul(
    'Renseignent sur le <b>calibre des bronches</b> → résistances, maladies obstructives (BPCO, asthme).',
    'Manœuvre : respiration calme, vider les poumons, inspiration maximale, courte pause, <b>expiration explosive</b> jusqu\'au bout.',
    'Bonne courbe : montée brutale du débit (pic = <b>DEP</b>) puis descente régulière, sans artefact ; vérifier la <b>reproductibilité</b> (variation significative à partir de 10 %).',
    '<b>DEM 50, DEM 25, DEM 25-75</b> : plus sensibles, ↓ plus précocement → <b>aspect concave</b> de la partie descendante en cas d\'obstruction (mais large fourchette de normalité).',
    s1('DEP en L/min = DEP en L/s × 60 (4 L/s → 240 L/min). Utile en urgence (obstruction ? traitement efficace ?).'),
    s1('TVR : courbe <b>petite mais de forme conservée</b> (≠ TVO : partie descendante concave).')), 'debit-volume'),
('row', 'VEMS et rapport de Tiffeneau', ul(
    '<b>VEMS</b> = volume expiré pendant la 1re seconde d\'une expiration forcée ; dépend du volume pulmonaire disponible.',
    s3('<b>TVO = VEMS/CV (ou CVF) &lt; 0,7</b> (GOLD) ou &lt; LIN (ERS/ATS). <u>Le VEMS seul ne suffit pas</u>, et la pléthysmographie n\'est pas indispensable.'),
    'Le Tiffeneau VEMS/CVL est plus sensible que VEMS/CVF. <b>CVF &lt; CVL</b> = compression dynamique (BPCO emphysémateuse, trachéobronchomalacie) ; chez le sujet sain, CVL ≈ CVF.',
    'Le VEMS estime le calibre bronchique : meilleur indicateur des troubles obstructifs. Calibre ↓ par <b>inflammation</b> (paroi épaissie, mucus) et <b>bronchoconstriction</b> (muscle lisse).',
    'Normes selon âge, sexe, taille, origine ethnique.')),
('row', 'Sévérité du TVO', s2('Sévérité = VEMS mesuré / théorique (VEMS post-BD, GOLD) : ≥ 80 % léger ; 50–80 % modéré ; 30–50 % sévère ; &lt; 30 % très sévère.')),
('row', 'Test de réversibilité', ul(
    s3('<b>400 µg de salbutamol</b> (β2-mimétique de courte durée, ou terbutaline ; parfois anticholinergique), courbe refaite <b>10–15 min</b> après, en ayant suspendu tout bronchodilatateur.'),
    s3('Significative si <b>ΔVEMS ou ΔCVF &gt; 12 % ET &gt; 200 mL</b> (&lt; 18 ans : &gt; 12 % seul). Toujours regarder <u>les deux</u> (volume et %).'),
    s3('<b>Réversibilité complète = normalisation de VEMS/CVF</b> → <b>asthme</b>. TVO <b>non (complètement) réversible → BPCO</b>.'),
    s1('Exemple : VEMS/CVF 0,58, VEMS +20 % (+460 mL) après BD chez une jeune femme sifflante → asthme. VEMS/CVF 0,34 avec +100 mL (+7 %) → TVO non réversible.'))),
('row', 'Profil BPCO', ul('↓ diamètre → ↑↑ résistance → ↓ débit expiratoire → ↓ VEMS/CV + incurvation de la courbe.',
    '<b>Distorsion des voies aériennes</b> (détruites par le tabac, plus flexibles) : fermeture à l\'expiration → CVF sous-estimée.'), 'bpco-courbe'),
('row', 'Profil restrictif', ul('Baisse globale des volumes, <b>VEMS/CV normal (voire ↑)</b>.',
    s2('Causes : obésité (+++), maladies neuromusculaires, <b>résection pulmonaire</b> (chirurgie carcinologique), fibrose, <b>déformation thoracique (cyphoscoliose)</b>. Asthme et BPCO ne sont pas restrictifs.'),
    'Pour affirmer la restriction, il faut mesurer la <b>CPT</b> (pléthysmographie).')),
('row', 'Artefacts', ul('Participation insuffisante du patient (refus, incompréhension).', 'Toux incoercible.')),
('sub', 'B) Pléthysmographie : volumes non mobilisables'),
('row', 'Principe', ul(
    s3('Cabine hermétique (2 pneumotachographes) ou dilution à l\'hélium (moins utilisée) → <b>VR, CRF, CPT</b> (CPT = CV + VR) et la <b>distension</b>. Elle ne mesure ni la ventilation alvéolaire, ni la force diaphragmatique, ni la commande ventilatoire.'),
    s2('<b>TVR = CPT &lt; 80 %</b> (ou &lt; 5e percentile), norme large car mesure difficile. VEMS et CV ↓, VEMS/CV normal ou ↑.'))),
('row', 'Trappage et distension', ul(
    s1('<b>Trappage : VR/CPT (ou CRF/CPT) &gt; 120 %</b> de la théorique (ou &gt; 95e percentile) : ↑ VR, ↓ CV, ↓ VRE.'),
    s1('<b>Distension (hyperinflation) : CPT &gt; 120 %</b>.'),
    'Peut exister sans TVO franc (maladie des petites voies aériennes).'), 'trappage'),
('sub', 'C) Diffusion des gaz : DLCO'),
('row', 'Principe', ul(
    'On teste la captation du <b>CO</b> (gaz limité par la diffusion) : inspiration unique d\'un mélange contenant du CO, <b>apnée de 6 à 10 s</b>, expiration. <b>DLCO = VCO / PACO</b> (PcCO ≈ 0).',
    'L\'<b>hélium</b> ajouté mesure le <b>volume alvéolaire (VA)</b> → <b>KCO = DLCO / VA</b>. DLCO corrigée sur l\'Hb.',
    'Reflète la ventilation alvéolaire, le passage de la barrière alvéolo-capillaire, la circulation pulmonaire et la captation par l\'Hb : <b>1/DL = 1/DM + 1/θVc</b> (membrane + réaction avec l\'Hb).',
    'DLCO &lt; 5e percentile = pathologique ; corrélée à l\'emphysème au scanner, mais sensibilité et spécificité limitées.')),
('row', 'Causes de DLCO ↓', s2('<ul><li><b>Épaississement de la membrane</b> : œdème interstitiel ou alvéolaire, <b>fibrose</b>, sarcoïdose, sclérodermie.</li>'
    '<li><b>↓ surface d\'échange</b> : <b>emphysème</b> (DLCO normale = pas ou peu d\'emphysème), tumeur.</li>'
    '<li><b>↓ volume sanguin capillaire</b> : <b>HTAP</b>, séquelles d\'EP, bas débit cardiaque.</li>'
    '<li><b>↓ érythrocytes</b> : <b>anémie</b>. Inégalités ventilation/perfusion.</li></ul>')),
('row', 'Causes de DLCO ↑', s2('<b>Hémorragie alvéolaire</b> (Goodpasture), ↑ volume sanguin pulmonaire (<b>obésité</b>).')),
('sub', 'D) Pressions'),
('row', 'PImax et PEmax', ul('Pompe ventilatoire : <b>diaphragme</b> = principal muscle inspiratoire ; muscles intercostaux et abdominaux pour l\'expiration forcée.',
    'On bloque l\'inspiration (puis l\'expiration) par un clapet et le patient maintient son effort ≈ 3 s → plateau. Normalement largement &gt; 100 cmH2O ; très basses = déficit musculaire.')),
('row', 'SNIP test', 'Sniff nasal inspiratory pressure : PImax par reniflement dans une narine, <b>plus spécifique du diaphragme</b> (avec la PImax seule, le recrutement des muscles accessoires peut masquer une atteinte diaphragmatique).'),
('sub', 'E) Chémosensibilité'),
('row', 'Principe', 'Centres de référence : relation entre l\'↑ de la ventilation et l\'↑ du CO2 (ΔVE/ΔPetCO2) ou l\'hypoxie ; avec la <b>pression d\'occlusion P0,1</b>, estime la réponse de la commande centrale. Mesure physique, pas physiologique.'),
('sub', 'F) Valeurs normales et conclusion'),
('row', 'Limite inférieure de la normale', ul('<b>LIN = 5e percentile</b> = moyenne − 1,64 écart-type.',
    'La règle « ± 20 % de la théorique » est <b>fausse</b> : la dispersion varie avec l\'âge, et VEMS/CVF ↓ avec l\'âge après 20 ans.')),
('row', 'À retenir', ul('Mesures physiques qui demandent une <b>participation active</b> ; reproductibilité ≈ 10 % au mieux.',
    'Servent au diagnostic du déficit (parenchyme : volume, calibre, diffusion ; paroi : volume, force musculaire), au <b>test thérapeutique</b> et au <b>suivi</b>.')),

# =====================================================================
('ch', '<u>Chapitre 2</u> : physiologie respiratoire et troubles ventilatoires (Pr Bayat)', True),
('sec', 'I- Mécanique ventilatoire'),
('row', 'Obstruction', ul('Obstruction = ↑ de la résistance des voies aériennes.',
    'Trois mécanismes : <b>lumière</b> (sécrétions, corps étranger, œdème) ; <b>paroi</b> (contraction du muscle lisse, remodelage, hypertrophie des glandes, inflammation, œdème) ; <b>péribronchique</b> (destruction du parenchyme → perte des forces de traction élastique : emphysème).')),
('row', 'Emphysème', ul('Destruction du parenchyme : parois alvéolaires et vaisseaux.',
    s3('Diagnostic <b>clinique + radiologique (TDM)</b> : la spirométrie ne fait <u>jamais</u> le diagnostic d\'emphysème (ni celui d\'insuffisance respiratoire, qui se fait sur les gaz du sang).'),
    'Radio : <b>distension</b> ; TDM : hyperclarté diffuse ou bulleuse, ↓ des vaisseaux, silhouette cardiaque allongée.',
    'Perte de rétraction élastique → <b>collapsus des bronches en expiration</b>.')),
('row', 'Fibrose pulmonaire idiopathique', ul('Infiltrat inflammatoire puis fibroblastes et dépôt de collagène → épaississement de l\'interstitium et de la membrane d\'échange.',
    'Cicatrices en <b>rayon de miel</b>, <b>bronchectasies par traction</b>.', '↑ rétraction élastique → calibre bronchique relativement augmenté (≠ emphysème).')),

('sec', 'II- Trouble ventilatoire obstructif (TVO)'),
('row', 'Définition', ul(
    s3('<b>VEMS/CVF &lt; 0,7</b> (ou &lt; 5e percentile). Une obstruction peut ↓ le VEMS et la CVF.'),
    s2('Maladies avec TVO : <b>asthme, BPCO</b> ; pas la cyphoscoliose, ni la tuberculose ou le cancer.'))),
('row', 'Conduite à tenir', ul(
    s2('<b>TVO + réversibilité complète → asthme</b> ; <b>TVO fixe ou non complètement réversible → BPCO</b> (ou autre cause).'),
    s1('<b>VEMS/CVF normal + clinique évocatrice → test de provocation bronchique</b> (métacholine ; PC20 = dose qui fait chuter le VEMS de 20 %).'),
    '<b>TVO + CV ↓</b> → pléthysmographie : <b>CPT ↓ = trouble mixte</b> obstructif/restrictif (chercher la cause de la restriction) ; CPT normale ou ↑ = TVO ± trappage ± distension.',
    '<b>TVO persistant après BD chez un asthmatique</b> : inflammation, remodelage → corticoïdes inhalés 6–8 semaines puis réévaluer ; chercher une condition associée : BPCO (chevauchement), bronchectasies, bronchiolite oblitérante, obstruction des voies aériennes centrales, obésité, insuffisance cardiaque, RGO.'), 'algorithme'),
('row', 'Autres causes de TVO', ul('Post-bronchite aiguë ; <b>bronchectasies (DDB)</b> ± HRB ; mucoviscidose.',
    'Insuffisance cardiaque gauche : TVO ± HRB, ↓ DLCO, trouble mixte.', 'Tuberculose (aussi facteur de risque et comorbidité de BPCO).',
    '<b>Bronchiolite oblitérante</b> (fumées, toxiques, greffe, polyarthrite) : TVO non réversible + trappage.',
    'Sarcoïdose (bronches moyennes et petites dès le stade I) ; sclérodermie (↓ DEM sans vrai TVO, HRB) ; dysfonction des cordes vocales, obstruction des voies aériennes centrales.')),

('sec', 'III- Asthme'),
('row', 'Définition', ul('<b>Hyperréactivité bronchique</b> aux stimuli de l\'environnement (allergène, irritant) + <b>inflammation chronique</b>.',
    'À long terme : obstruction irréversible par <b>remodelage</b> de la paroi (certaines formes rejoignent la BPCO).')),
('row', 'EFR', ul('TVO souvent <b>absent</b> entre les crises ; s\'il est présent, il est <b>réversible</b>.',
    '<b>Variabilité</b> de la fonction ventilatoire : plusieurs mesures sur 24 h, ou avant / après une exposition professionnelle.')),
('row', 'Clinique', ul('Toux, sifflements, dyspnée, oppression thoracique.',
    'Déclenchants : exercice et hyperventilation (toux au rire), médicaments et irritants (pollution), pneumallergènes (acariens, pollens, animaux, parfois aliments).',
    'Toux de fin de nuit évocatrice.')),
('row', 'Bilan', ul('<b>NO expiré &gt; 30 ppb</b> = inflammation à éosinophiles ; expectoration induite (éosinophiles &gt; 3 %, pas en routine).',
    'Allergie : interrogatoire, IgE spécifiques, tests cutanés ; éosinophilie (éliminer parasitose, toxique).',
    'Imagerie (radio, souvent TDM) : souvent normale ou hyperinflation, utile au diagnostic différentiel.')),

('sec', 'IV- BPCO'),
('row', 'Terrain et clinique', ul(
    s2('Tabac (paquets-années), <b>expositions professionnelles (20 % des BPCO n\'ont jamais fumé)</b>, combustion intérieure.'),
    s2('<b>Dyspnée d\'effort</b> d\'aggravation progressive, <b>toux et expectoration chroniques</b> (bronchite chronique) ; signes physiques souvent absents au début (râles bronchiques, ↓ murmure vésiculaire, distension).'))),
('row', 'Diagnostic', s3('<b>Spirométrie : VEMS/CVF &lt; 0,7 (ou &lt; 5e percentile) après β2-agoniste</b> = TVO non complètement réversible. Pas une insuffisance respiratoire (gaz du sang), ni un TVR, ni une sténose trachéale.')),
('row', 'Phénotypes', 'Emphysème, bronchite chronique, mixte ; sarcopénique, métabolique, <b>exacerbateur fréquent</b>, anxio-dépressif, comorbidité cardiovasculaire.'),
('row', 'Exploration', ul('Pléthysmographie : trappage, distension.',
    '<b>DLCO ↓ (emphysème)</b> ; gaz du sang : hypoxémie, hypercapnie, ↑ bicarbonates (acidose respiratoire chronique compensée).',
    'Épreuve d\'effort : bilan de dyspnée, réhabilitation, comorbidité cardiovasculaire.',
    '<b>TDM</b> (très sensible pour l\'emphysème, trappage) ; <b>alpha-1 antitrypsine</b> (emphysème panlobulaire) ; Hb, NT-proBNP, urée, créatinine, TSH.',
    s1('Hyperinflation de la BPCO : statique et dynamique, définie par l\'↑ de la CRF, ↓ la capacité inspiratoire : <b>principale cause de la dyspnée</b> (elle n\'explique pas l\'hypoxémie).'))),

('sec', 'V- Trouble ventilatoire restrictif (TVR)'),
('row', 'Définition', ul(s2('<b>CPT &lt; 80 %</b> (ou &lt; 5e percentile) en pléthysmographie. VEMS et CV ↓, <b>VEMS/CV normal ou légèrement ↑</b>.'),
    'Résistances normales (ou ↓). Atteintes mixtes possibles.')),
('row', 'Causes', s2('<ul><li><b>Parenchyme</b> : PID primitives (FPI) ; secondaires : toxiques, radiques, néoplasiques, granulomateuses (sarcoïdose), auto-immunes, pneumoconioses.</li>'
    '<li><b>Résection pulmonaire</b>. <b>Paroi thoracique</b> (cyphoscoliose). <b>Plèvre</b>. <b>Neuromusculaire</b> (dont paralysie diaphragmatique).</li>'
    '<li>« Space occupying » : cardiomégalie, ascite, grossesse, obésité.</li></ul>')),
('row', 'Atteinte diaphragmatique bilatérale', ul('Orthopnée, respiration abdominale paradoxale en décubitus ; hypoventilation alvéolaire → hypercapnie.',
    s1('CV très basse avec <b>chute supplémentaire en décubitus (&gt; 25 %)</b> (ex. 30 % assis → 21 % couché) : pas de TVO, pas de « distension ».'),
    s1('Explorer par <b>spirométrie + gaz du sang en air ambiant</b> (pas TDM, DLCO ni alpha-1 antitrypsine).'))),
('row', 'Bilan d\'un TVR', ul('DLCO (↓ avec ↓ VA ; intérêt du <b>KCO</b>) ; gaz du sang <b>longtemps normaux au repos</b>.',
    '<b>Test de marche de 6 min</b> (désaturation à l\'effort) ; épreuve d\'effort (VO2max, réserve ventilatoire) ; muscles : PImax, PEmax, SNIP.',
    f'{W} « Insuffisance respiratoire restrictive » ne se dit que sur les gaz du sang.')),

# =====================================================================
('ch', '<u>Chapitre 3</u> : arterial blood gases (ABG) analysis (Dr Launois-Rollinat)', True),
('sec', 'I- Paramètres mesurés et calculés'),
('row', 'Prélèvement', '<b>Artère radiale</b> en routine ; cathéter artériel en réanimation ; sang capillaire artérialisé (lobe de l\'oreille, moins invasif).'),
('row', 'Résultats', ul('Toujours au moins 5 : <b>pH, PaCO2, PaO2, HCO3−, SaO2</b>.',
    'Selon l\'appareil : Hb, <b>HbCO</b>, méthémoglobine, contenu artériel en O2 (CaO2), excès de base, lactates.',
    'À calculer : trou anionique, excès de base, <b>gradient alvéolo-artériel P(A-a)O2</b>.')),
('row', 'Gradient A-a', ul('Gradient physiologique (shunt anatomique, inégalités V/Q, diffusion), élevé dans de nombreuses maladies hypoxémiantes.',
    '<b>PAO2 = PIO2 − PACO2 / R</b> avec PIO2 = FiO2 × (Patm − PH2O) ; R = quotient respiratoire VCO2/VO2 ≈ 0,8.',
    '<b>P(A-a)O2 = PAO2 − PaO2 ; normale 10–15 mmHg (1,33–2 kPa)</b> en air ambiant ; ↑ avec l\'âge, la FiO2 et les anomalies des échanges.')),
('row', 'Unités', '<b>1 kPa = 7,5 mmHg</b> ; 1 mmHg = 1 Torr = 0,133 kPa.'),
('sec', 'II- Indications et contre-indications'),
('row', 'Indications', ul('Diagnostic et suivi : troubles des échanges gazeux, troubles du contrôle ventilatoire, troubles acido-basiques, hémoglobines anormales (HbCO, MetHb).',
    'Crise d\'asthme : on attend une hyperventilation (hypocapnie, rassurant). <b>Normo- ou hypercapnie = urgence</b> (épuisement).',
    'Obèse dyspnéique : chercher une hypercapnie.')),
('row', 'Contre-indications', ul('<b>Aucune absolue</b> : infection locale, plaie, circulation collatérale insuffisante → autre site.',
    'Relatives : coagulopathie sévère, anticoagulants, thrombolytiques (risque d\'hématome).')),
('sec', 'III- Interprétation'),
('row', 'Résultats faussés', ul('Hyperventilation ou apnée (douleur, anxiété du prélèvement).',
    'Analyse différée : sur glace, valeurs stables 1–2 h ; sinon <b>PaCO2 ↑ (3–10 mmHg/h) et pH ↓</b>.',
    'Bulles d\'air non chassées : <b>PaO2 ↑</b> (0–30 mmHg), PaCO2 ↓.', 'Fièvre ou hypothermie (courbe de dissociation de l\'Hb).')),
('row', 'Démarche', ul('Les résultats sont-ils anormaux (sang artériel ? cohérents ?) ; y a-t-il une compensation ? quel mécanisme ?',
    'Le premier paramètre à regarder dépend de l\'indication (échanges gazeux, contrôle ventilatoire, acide-base, Hb anormale).')),
('row', 'Grille de lecture', s3('<ol style="margin:2px 0;padding-left:16px"><li><b>pH</b> : acidose ou alcalose (7,35–7,45 ; 7,38–7,42 dans le poly). Un pH à 7,32 doit alerter.</li>'
    '<li><b>PaCO2</b> (35–45) : &gt; 45 = hypoventilation alvéolaire ; &lt; 35 = hyperventilation.</li>'
    '<li><b>HCO3−</b> (22–26) : ↑ avec hypercapnie = compensation rénale → <b>chronique</b> (pH proche de la normale) ; peu modifiés avec pH effondré = <b>aigu</b>.</li>'
    '<li><b>PaO2</b> : hypoxémie si &lt; 80 mmHg ; <b>PaO2 60 ≈ SpO2 90 %</b> ; IRC si &lt; 70 ; O2 de longue durée si ≤ 55.</li>'
    '<li><b>HbCO élevée = tabagisme actif</b> (non-fumeur &lt; 1–2 %) ; Hb ↑ = polyglobulie secondaire.</li></ol>')),
('row', 'Normes',
    '<table class="t2"><tr><th>pH</th><th>PaCO2</th><th>PaO2</th><th>HCO3−</th><th>SaO2</th></tr>'
    '<tr><td>7,40 ± 0,02</td><td>40 ± 2 mmHg (5,3 kPa)</td><td>95 ± 5 mmHg (12,6 kPa), ↓ avec l\'âge</td><td>24 ± 2 mmol/L</td><td>97 ± 3 %</td></tr>'
    '<tr><td>↓ acidose / ↑ alcalose</td><td>↑ hypercapnie / ↓ hypocapnie</td><td>↓ hypoxémie / ↑ hyperoxémie</td><td></td><td></td></tr></table>'
    f'{W} <b>Hypoxémie ≠ hypoxie</b> (défaut d\'apport d\'O2 aux tissus : possible avec une PaO2 normale).'),
('row', 'Le patient est-il sous O2 ?', s2('En air ambiant, <b>PaO2 + PaCO2 ≤ ~120–140 mmHg</b>. Somme nettement supérieure → le patient <b>reçoit de l\'O2</b> (ex. 74 + 85 = 159) : on ne parle plus d\'hypoxémie.')),

('sec', 'IV- Interprétation de la PaO2 : pourquoi le patient est hypoxémique'),
('row', '5 mécanismes', ul('Hypoventilation alvéolaire ; inégalités V/Q et shunts ; trouble de diffusion ; intoxication au CO ; PIO2 basse.',
    'Souvent une cause principale, mais plusieurs peuvent coexister.',
    s2('Retenir : <b>hypoventilation = hypoxémie + hypercapnie</b> ; <b>effet shunt / shunt = hypoxémie + hypocapnie</b> (hyperventilation réflexe : BPCO, EP, pneumonie, OAP) ; <b>diffusion = surtout à l\'effort</b>.'))),
('row', '1. Hypoventilation alvéolaire', ul(
    'La ventilation alvéolaire est réglée pour garder la PaCO2 constante ; si elle n\'égale pas la production de CO2 → <b>PaCO2 ↑</b> → (équation des gaz alvéolaires) <b>PAO2 ↓</b>.',
    'Hypoxémie <b>modérée</b> ; pH bas ou proche de la normale (compensé), <b>HCO3− ↑</b>.',
    '<b>Échanges gazeux normaux : P(A-a)O2 normal</b>.',
    'L\'O2 corrige la PaO2 <b>mais pas la PaCO2</b> (peut aggraver).',
    s1('Causes : <b>centre</b> (tronc cérébral : opiacés, AVC), <b>voies spinales</b> (trauma cervical), <b>corne antérieure</b> (poliomyélite), <b>nerfs</b> (Guillain-Barré), <b>jonction</b> (myasthénie), <b>muscles</b> (myopathies), <b>cage thoracique</b> (pneumothorax) ; aussi <b>paralysie diaphragmatique</b>, BPCO évoluée, sédatifs.'))),
('row', '2. Inégalités V/Q et shunts', ul(
    'PO2 et PCO2 alvéolaires dépendent du rapport ventilation / perfusion (normal ≈ 1) ; variations régionales physiologiques (partie du gradient normal).',
    '<b>Inégalités V/Q = cause la plus fréquente d\'hypoxémie</b> (seule ou associée).',
    '<b>V/Q = 0 : shunt</b> (perfusé, non ventilé) → PaO2 ↓, PaCO2 normale, gradient ↑, <b>O2 inefficace</b>.',
    '<b>V/Q = ∞ : espace mort alvéolaire</b> (ventilé, non perfusé) → PaO2 ↓, PaCO2 variable, gradient ↑.')
    + '<table class="t2"><tr><th>Shunt anatomique anormal</th><th>Shunt physiologique anormal</th><th>Espace mort</th></tr>'
      '<tr><td>sang veineux qui court-circuite le poumon : communication intracardiaque, malformations vasculaires pulmonaires</td>'
      '<td>alvéoles perfusées mais sans air : <b>œdème pulmonaire, pneumonie</b></td>'
      '<td>ventilées sans perfusion : <b>embolie pulmonaire</b> ; perfusion ↓ : <b>emphysème</b></td></tr>'
      '<tr><td colspan="2">PaO2 ↓, PaCO2 normale, gradient ↑, <b>l\'O2 ne corrige pas</b></td><td>PaO2 ↓, PaCO2 variable, gradient ↑</td></tr></table>', 'vq'),
('row', '3. Trouble de diffusion', ul('Membrane alvéolo-capillaire épaissie (<b>pneumopathies interstitielles</b>) ; cause rare d\'hypoxémie au repos.',
    'Le temps de transit du globule rouge suffit au repos mais plus à l\'effort (FC ↑) → <b>PaO2 normale ou ↓ au repos, ↓↓ à l\'effort</b> ; gradient normal ou ↑ au repos, ↑ à l\'effort ; PaCO2 normale ou ↓.',
    'L\'O2 ↑ la PAO2 et <b>corrige l\'hypoxémie</b>.')),
('row', '4. Intoxication au CO', ul('Affinité de l\'Hb pour le CO ≫ O2.',
    '<b>PaO2 normale</b> (O2 dissous) mais contenu artériel en O2 effondré ; <b>SpO2 faussement normale</b> (l\'oxymètre lit l\'HbCO comme de l\'HbO2 : oxymètre spécifique).',
    'Céphalées, nausées, vertiges, essoufflement, malaise → perte de connaissance et décès.',
    s1('HbCO modérément élevée (2–8 %) chez un fumeur = <b>tabagisme non sevré</b>, pas une intoxication au CO.'))),
('row', '5. PIO2 basse', 'Altitude : <b>PIO2 = FiO2 × Patm</b> ; la FiO2 ne change pas mais la Patm ↓ → PAO2 ↓ ; hyperventilation compensatrice → <b>hypocapnie</b> ; gradient normal.'),
('row', 'Symptômes et démarche', ul('Signe le plus parlant d\'hypoxémie sévère : <b>cyanose</b> (lit unguéal, lèvres).')
    + '<table class="t2"><tr><th></th><th>Modérée (60–80 mmHg)</th><th>Sévère (&lt; 60 mmHg)</th></tr>'
      '<tr><td>Neuro</td><td>agitation, désorientation, fatigue, céphalées</td><td>somnolence, confusion, troubles du jugement et de la coordination</td></tr>'
      '<tr><td>Cardio</td><td>tachycardie, HTA modérée</td><td>bradycardie, troubles du rythme, hypotension</td></tr>'
      '<tr><td>Respi</td><td>dyspnée, tachypnée</td><td>dyspnée croissante, tachypnée, bradypnée possible</td></tr>'
      '<tr><td>Peau</td><td>pâle, froide, moite</td><td>cyanose</td></tr></table>'
    + ul('<b>Démarche</b> : PaO2 ↓ → gradient. Normal : PaCO2 ↑ = hypoventilation ; normale = PIO2 basse. Augmenté : donner de l\'O2 → PaO2 inchangée = <b>shunt</b> ; améliorée → DLCO normale = <b>V/Q</b>, DLCO ↓ = <b>diffusion</b>.',
         'L\'hypoxémie stimule les chémorécepteurs → hyperventilation → PaCO2 normale ou ↓, <b>sauf en cas d\'hypoventilation</b>. Un hypoxémique chronique qui devient <b>hypercapnique</b> = progression de la maladie.',
         'Bilan du contexte : antécédents, examen, biologie, ECG, radio, scanner, angioscanner, échographie cardiaque, EFR, étude du sommeil.'), 'arbre-hypoxemie'),

('sec', 'V- Interprétation de la PaCO2'),
('row', 'Hypercapnie', ul('Avec hypoxémie → <b>hypoventilation alvéolaire</b>.',
    'Isolée, légère, sur un prélèvement du matin et qui disparaît dans la journée → <b>hypoventilation nocturne</b> (apnées du sommeil, sommeil paradoxal).',
    'Symptômes : peu si chronique ; aiguë : dyspnée, tachypnée, vertiges, céphalées, tachycardie, palpitations, anxiété ; très sévère : confusion, somnolence, coma (« narcose au CO2 »), décès sans ventilation.',
    s1('Hypercapnie aiguë chez l\'asthmatique (pH 7,20, PaCO2 53) = acidose respiratoire non compensée = <b>épuisement, gravité extrême</b>.'))),
('row', 'Hypocapnie', ul('Reflète une hyperventilation.', '<b>Aiguë</b> (douleur, anxiété du prélèvement) → HCO3− normaux.', '<b>Chronique</b> (cause la plus fréquente : <b>insuffisance cardiaque chronique</b>) → HCO3− ↓.')),

('sec', 'VI- Interprétation du pH : troubles acido-basiques'),
('row', 'Principe', ul('<b>pH normal 7,35–7,45</b> ; acidose &lt; 7,35 ; alcalose &gt; 7,45.', 'CO2 + H2O ⇄ H2CO3 ⇄ H<sup>+</sup> + HCO3−.',
    'Trouble <b>primitif respiratoire</b> (variation de la ventilation alvéolaire) → compensation <b>rénale</b> ; <b>métabolique</b> (excès d\'acide ou de base) → compensation <b>ventilatoire</b> et rénale.'), 'acide-base'),
('row', 'Acidose respiratoire', ul('Hypoventilation alvéolaire → PaCO2 ↑ → pH ↓. Causes : hypoventilation centrale, BPCO, troubles restrictifs, maladies neuromusculaires.',
    s2('<b>HCO3− normaux si aiguë, ↑ si chronique</b> (rein : excrétion de H<sup>+</sup>, réabsorption de HCO3−). Ex. pH 7,45, PaCO2 47, HCO3− 31 = hypercapnie chronique compensée (paralysie diaphragmatique).'))),
('row', 'Acidose métabolique', ul('Accumulation de H<sup>+</sup> ou perte de HCO3− : toxiques (éthanol, salicylés, éthylène glycol), diarrhée, <b>acidose lactique</b> (choc, CO, hypoxémie), cétoacidose (diabète), insuffisance rénale.',
    'HCO3− ↓ ; <b>PaCO2 ↓</b> par hyperventilation (chémorécepteurs).')),
('row', 'Alcalose respiratoire', ul('Hyperventilation → PaCO2 ↓ → pH ↑ : hyperventilation centrale (anxiété, encéphalite, méningite, tumeur), <b>toute dyspnée aiguë sur poumon sain</b>, salicylés, progestérone, fièvre, <b>altitude</b>, <b>insuffisance cardiaque chronique</b>.',
    'HCO3− ↓ par compensation rénale.',
    s1('Ex. PaO2 60,7, PaCO2 26,4, pH 7,51 : alcalose respiratoire, SpO2 ≈ 90 %, pas d\'hypoventilation, pas sous O2.'))),
('row', 'Alcalose métabolique', ul('Perte de H<sup>+</sup> (vomissements, diurétiques) ou apport de bases (antiacides) → HCO3− ↑.',
    'Compensation ventilatoire limitée (hypoventilation → PaCO2 ↑ modérée).',
    s1(f'{W} HCO3− élevés avec hypercapnie = <b>compensation</b> d\'une acidose respiratoire chronique, pas une alcalose métabolique.'))),
('row', 'Symptômes',
    '<table class="t2"><tr><th></th><th>Acidose</th><th>Alcalose</th></tr>'
    '<tr><td>Neuro</td><td>céphalées, somnolence, confusion, coma</td><td>confusion, étourdissement, stupeur, coma, tremblements, paresthésies</td></tr>'
    '<tr><td>Respi / cœur</td><td>essoufflement, toux ; troubles du rythme, tachycardie</td><td></td></tr>'
    '<tr><td>Muscles</td><td>faiblesse, convulsions</td><td>fasciculations, spasmes</td></tr>'
    '<tr><td>Digestif</td><td>nausées, vomissements, diarrhée</td><td>nausées, vomissements</td></tr></table>'),
('row', 'Take home message', ul('Les gaz du sang renseignent sur le mécanisme, la gravité et la décision de traitement ; des gaz répétés guident le traitement.',
    'Analyse étape par étape pour ne manquer aucun indice ; en vrai : troubles mixtes, compensations plus ou moins efficaces.')),

# =====================================================================
('ch', '<u>Chapitre 4</u> : tests d\'effort cardio-pulmonaire (Dr Wuyam)', True),
('sec', 'I- Organes impliqués dans l\'exercice'),
('row', '4 organes', ul('<b>Cerveau</b> : l\'effort commence et s\'arrête par la commande cérébrale.',
    '<b>Muscles</b> : recrutement croissant des fibres pour ↑ la force.', '<b>Cœur</b> : ↑ du transport d\'O2 par ↑ du débit sanguin.',
    '<b>Système respiratoire</b> : ↑ de l\'apport d\'O2 par hyperventilation, ajustement V/Q et diffusion.')),
('row', 'Commande centrale', 'Commande coordonnée de la locomotion et de la ventilation : si les muscles périphériques sont faibles, la commande centrale ↑ et active aussi la ventilation → <b>essoufflement pas toujours d\'origine respiratoire</b> (muscles, commande).'),
('row', 'Réflexes', ul('<b>Chémorécepteurs</b> : O2 ↓ ou CO2 ↑ → soif d\'air, ↑ commande des muscles respiratoires.',
    'Voies aériennes, paroi thoracique (asthme) ; <b>ergorécepteurs</b> (quantité de travail des membres) ; <b>métaborécepteurs</b> (métabolisme musculaire).',
    'Ces mécanismes réflexes sont à l\'origine de la sensation de dyspnée.')),
('row', 'Symptômes d\'effort', ul('<b>Dyspnée</b> = perception anormale d\'un inconfort respiratoire ; l\'<b>hyperpnée d\'exercice est normale</b>.',
    '<b>Fatigue</b> : sens normal de l\'effort ; fatigue neuromusculaire (perte des capacités contractiles), périphérique, centrale (échec de la tâche).')),
('sec', 'II- Utilisation de l\'O2'),
('row', 'Consommation d\'O2', ul(s1('L\'effort est possible grâce à <b>↑ ventilation, ↑ débit cardiaque (FC et VES), ↑ extraction musculaire d\'O2</b> et ↑ PA systolique (pas de ↓ de la PA ou de la FC).'),
    'Avant l\'état stable : <b>dette d\'O2</b> (plus grande chez le non-entraîné), stabilisation en quelques minutes, dette remboursée après l\'effort.')),
('row', 'Cascade de l\'O2', ul('Il faut un gradient de pression de l\'air vers les tissus : PO2 air inspiré 160 mmHg → trachée 149 → <b>alvéoles 100</b> → sang veineux 40 mmHg. FiO2 = 20,93 %.',
    'Gradient alvéolo-artériel quasi nul au repos, il doit rester faible même à l\'effort intense.',
    'CO2 : PaCO2 40, PvCO2 45–50 mmHg ; il diffuse très vite ; toute ↑ du CO2 sanguin entraîne une hyperventilation.'), 'cascade-o2'),
('row', 'VO2max', ul('<b>VO2max = débit maximal d\'O2 consommé par unité de temps</b> : reflète la condition physique ; intègre l\'apport, le transport et l\'utilisation de l\'O2.',
    'VO2 de repos ≈ <b>3,5 mL/min/kg</b> ; <b>&lt; 15 mL/min/kg = essoufflé dans la vie quotidienne</b> ; sujet moyen 40–50 ; athlète &gt; 70–80.',
    'Déterminants : <b>Hb</b> (anémie → VO2max ↓), <b>débit cardiaque</b> (facteur limitant habituel), <b>masse musculaire</b>, vasodilatation musculaire, <b>capacité aérobie</b> (mitochondries).',
    'Système respiratoire <b>normalement non limitant</b> chez le sujet sain (sauf athlète très entraîné).')),
('sec', 'III- Tests d\'exercice cardio-pulmonaire'),
('row', 'Capacité d\'effort', 'Varie selon la condition physique et l\'entraînement, le sexe et l\'<b>âge</b> : tout prendre en compte pour interpréter.'),
('row', 'Risques', s1('<b>Examen à risque (mesuré)</b> : décès &lt; 0,01 %, intervention &lt; 0,2 % (troubles du rythme, malaise vagal, bronchospasme, chute). <b>Jamais en cabinet</b> : là où on peut gérer une urgence.')),
('row', 'Indications', ul(s1('<b>Exploration d\'une dyspnée d\'effort</b> (grande indication) et d\'un malaise ou d\'une douleur d\'effort.'),
    'Pronostic et suivi d\'une maladie chronique, efficacité d\'un traitement, risque chirurgical, aptitude à un poste, médecine du sport, réhabilitation, HTA.',
    'Pas pour un trouble de la marche ou de l\'équilibre.')),
('row', 'Contre-indications', ul('<b>Absolues</b> : anomalies de l\'ECG de repos (Wolff-Parkinson-White…), pathologies instables, obstacle à l\'éjection du cœur gauche symptomatique (poly d\'Amine : aussi infection en cours, TVP ou dissection aiguë, troubles du rythme non connus).',
    '<b>Relatives</b> : rétrécissement aortique serré (&lt; 1 cm²), infarctus &lt; 1 mois, HTA mal contrôlée, manque de coopération ou de compréhension, risque de chute.')),
('row', 'Arrêt du test', ul('Pâleur soudaine, dyspnée brutale ou douleur.', '<b>Chute de PA &gt; 20 mmHg</b> par rapport au palier précédent (elle doit monter).',
    'ECG : extrasystoles ventriculaires nombreuses, polymorphes, en doublets ou triplets, croissantes ; <b>sous-décalage du ST</b> surtout avec douleur (ischémie).', 'PA &gt; 250–300 / 150 mmHg.')),
('row', 'Conditions', ul('Motif médical valable ; interrogatoire et examen (contre-indications) ; <b>ECG de repos</b> ; consentement éclairé ; capacité maximale attendue estimée ; <b>monitorage</b> précis.')),
('row', 'Matériel', ul('Pneumotachographe (ventilation), analyseur O2/CO2, <b>ergomètre</b> : vélo le plus souvent (plus sûr, plus facile à surveiller que le tapis) ; 10–15 min.',
    'Tensiomètre, <b>ECG 12 dérivations</b> (ischémie), gaz du sang à l\'échauffement et au pic, <b>lactates</b>, SpO2, symptômes.')),
('row', 'Paramètres mesurés', ul('<b>VO2 = VE × (FIO2 − FEO2)</b> ; VE en L/min (fréquence, volume courant, boucles débit-volume) ; FIO2 = 20,93 %.',
    'VCO2 ; FC (rythme, sous-décalage ST, cardio-accélération) ; SpO2 ; gaz du sang (gradient alvéolo-artériel, espace mort VD/VT).')),
('row', 'Effort maximal si…', ul('<b>Plateau de VO2</b> malgré l\'↑ de puissance.', '<b>FC maximale</b> (≥ 90 % de la FC max théorique pour l\'âge).',
    '<b>Quotient respiratoire VCO2/VO2 &gt; 1,1</b>.', 'Acidose extracellulaire <b>pH &lt; 7,35</b>.', '<b>Lactates &gt; 8 mmol/L</b>.', 'Plus il y a de critères, plus c\'est fiable.')),
('row', 'Interprétation', ul('Si le test est valide et maximal : handicap léger, modéré, sévère selon la <b>puissance max (W)</b> et la <b>VO2max</b>.',
    'Normes établies chez des sujets actifs et sains : comparer aussi aux activités physiques du sujet (chez un sportif, un handicap peut exister avec une VO2max à peine abaissée).')),
('row', 'Limitation ventilatoire', ul('<b>Limitation expiratoire des débits</b> : les boucles d\'effort touchent la courbe débit-volume enveloppe ; le sujet réinspire avant d\'avoir tout expiré → volume de fin d\'expiration ↑ = <b>hyperinflation dynamique</b>, source d\'essoufflement ; à très haut volume = sensation de blocage (<b>« blockpnée »</b>, BPCO).',
    'Réponse ventilatoire : linéaire avec le travail, puis accélère au-delà du <b>seuil ventilatoire</b>, très exagérée en fin d\'effort.',
    s1('Chez un <b>BPCO</b>, l\'effort peut être limité par les muscles, le cœur, la ventilation, avec <b>↓ PaO2 et ↑ PaCO2</b>.')), 'limitation-effort'),
('row', 'Autres limitations', ul('<b>Cardiovasculaire</b> : FC proche de la FC max théorique, pouls d\'O2 limité, anomalies de l\'ECG, profils tensionnels.',
    '<b>Échanges gazeux</b> : ↑ gradient alvéolo-artériel (troubles de diffusion, PID, HTAP) ; espace mort pour le CO2.',
    '<b>Musculaire</b> : cinétique des lactates (absents dans la maladie de McArdle, disproportionnés dans les cytopathies mitochondriales, précoces si déconditionnement).',
    'Hyperpnée disproportionnée sans cause respiratoire ni anomalie des échanges → plutôt cause musculaire.')),

# =====================================================================
('ch', 'Autres chapitres (d\'après le poly d\'Amine)', True),
('sec', 'Sémiologie : dyspnée, gravité, toux'),
('row', 'Quantifier une dyspnée', ul(s1('Caractériser : ancienneté, <b>circonstances</b> (parole, gestes quotidiens, efforts), <b>position</b> (orthopnée), intensité, signes associés. Ni les gaz du sang, ni le VEMS ne quantifient la dyspnée.'),
    'Échelle <b>mMRC</b> ou NYHA, nombre d\'étages, distance de marche.')
    + '<table class="t2"><tr><th>mMRC</th><th>Dyspnée</th></tr><tr><td>0</td><td>effort intense uniquement</td></tr><tr><td>1</td><td>marche rapide ou pente légère</td></tr>'
      '<tr><td>2</td><td>marche plus lentement que les gens de son âge, ou s\'arrête à son rythme sur terrain plat</td></tr>'
      '<tr><td>3</td><td><b>s\'arrête après ~100 m</b> ou quelques minutes à plat</td></tr><tr><td>4</td><td>ne peut pas quitter la maison, essoufflé à l\'habillage</td></tr></table>'),
('row', 'Signes de gravité', s1('<ul><li><b>Respiratoires</b> : cyanose, sueurs, FR &gt; 30 ou &lt; 10, tirage, muscles accessoires, <b>respiration abdominale paradoxale</b>, expiration abdominale active, <b>difficulté à parler</b>.</li>'
    '<li><b>Hémodynamiques</b> : FC &gt; 120, marbrures, hypotension, <b>turgescence jugulaire</b>.</li><li><b>Neurologiques</b> : <b>agitation</b>, confusion, somnolence, astérixis.</li></ul>')
    + ul('Examen : inspection, palpation (ampliation, VV), percussion, auscultation (symétrie, sibilants, crépitants).',
         s1('Dyspnée aiguë sans anomalie auscultatoire chez un fumeur âgé : pneumopathie, <b>embolie pulmonaire</b>, OAP.'))),
('row', 'Toux', ul('Toux chronique &gt; 8 semaines. <b>Bronchite chronique = toux + expectoration ≥ 3 mois/an, 2 années consécutives</b>.',
    'Décubitus dorsal → écoulement rhino-sinusien ; primo-décubitus + pyrosis → RGO ; fin de nuit → asthme.')),

('sec', 'Plèvre : pneumothorax et pleurésie'),
('row', 'Les 3 syndromes',
    '<table class="t2"><tr><th></th><th>Pneumothorax</th><th>Pleurésie</th><th>Condensation</th></tr>'
    '<tr><td>Inspection</td><td>hémithorax distendu</td><td>moins mobile</td><td>normal ou rétracté</td></tr>'
    '<tr><td>Vibrations vocales</td><td>↓ ou abolies</td><td>↓ ou abolies</td><td><b>augmentées</b></td></tr>'
    '<tr><td>Percussion</td><td><b>tympanisme</b></td><td><b>matité</b></td><td>matité</td></tr>'
    '<tr><td>Auscultation</td><td>↓ / abolition MV</td><td>↓ / abolition MV</td><td>crépitants, souffle tubaire</td></tr></table>'
    + ul(s3('<b>Épanchement pleural</b> : <b>matité, ↓ murmure vésiculaire, ↓ vibrations vocales, asymétrie de l\'ampliation, du côté de l\'épanchement</b>. Les VV ne sont <u>jamais</u> augmentées (= condensation).'),
         s1('Douleur brutale rythmée par l\'inspiration + abolition des VV + tympanisme = <b>pneumothorax</b>.'))),
('row', 'Pneumothorax', ul('Spontané primitif (jeune, grand, mince, fumeur, blebs) ; secondaire (<b>BPCO/emphysème</b>, asthme, PID, tuberculose) ; traumatique, iatrogène.',
    s2('Radio de face : ligne pleurale + hyperclarté sans trame ; <b>préciser le côté</b>. Au scanner, savoir reconnaître pneumothorax et emphysème sous-cutané ; niveau liquide = hydropneumothorax.'),
    'Compressif (refoulement du médiastin) → exsufflation au 2e EIC puis drain ; hémopneumothorax ; terrain respiratoire chronique.',
    'Petit (&lt; 3 cm à l\'apex) : surveillance ± O2 ; sinon exsufflation puis drain. Pas d\'avion 1 mois, plongée contre-indiquée, arrêt du tabac. Des bulles géantes ne sont pas un pneumothorax.')),
('row', 'Pleurésie et ponction', ul('Radio : opacité déclive, <b>ligne de Damoiseau</b> ; échographie : liquide anéchogène, guide la ponction.',
    s2('<b>Poumon blanc</b> : médiastin <b>refoulé = épanchement compressif</b> ; <b>attiré = atélectasie</b>.'),
    'Ponction au bord supérieur de la côte inférieure ; radio de contrôle ; pas plus de 1 L (œdème a vacuo).',
    '<b>Transsudat</b> (protéines &lt; 20 g/L) : cœur, foie, rein ; <b>exsudat</b> (&gt; 30 g/L) : infection, cancer, EP.',
    s2('<b>Exsudat abondant + masse pulmonaire → cancer bronchique</b> (plutôt que mésothéliome, décompensation cardiaque ou pleurésie purulente).'),
    s1('Liquide hémorragique → penser cancer ; demander <b>biochimie, cytologie, bactériologie</b>.'))),

('sec', 'BPCO : traitement et insuffisance respiratoire chronique'),
('row', 'Traitement de fond', s2('<ul><li><b>Sevrage tabagique</b> (seule mesure qui modifie l\'évolution), vaccinations.</li><li><b>Bronchodilatateurs de longue durée</b> (LAMA, LABA).</li>'
    '<li><b>Réhabilitation respiratoire</b>.</li><li><b>Corticoïde inhalé jamais en monothérapie</b> ; antileucotriènes = asthme.</li></ul>')),
('row', 'Exacerbation', ul(s1('↑ dyspnée, ↑ volume et <b>purulence de l\'expectoration</b> ; gravité : hypoxémie sévère, <b>somnolence, sueurs, astérixis</b>, acidose.'),
    s1('Diagnostics différentiels : <b>pneumonie</b> (condensation systématisée), <b>pneumothorax et EP</b> (début brutal), OAP.'))),
('row', 'Imagerie', ul(s2('TDM en fenêtre parenchymateuse : <b>emphysème</b> ; radio : <b>distension</b>, bulles.'), f'{W} VD dilaté : c\'est le septum qui bombe dans le VG.')),
('row', 'Insuffisance respiratoire chronique', s2('<ul><li>Définition <b>gazométrique</b> (PaO2 &lt; 70 mmHg), <b>pas par la dyspnée</b>.</li><li>Hypoxie → <b>HIF</b> → EPO → <b>polyglobulie secondaire</b>.</li>'
    '<li><b>O2 de longue durée ≥ 15 h/j</b> : améliore la survie dans la BPCO (PaO2 ≤ 55, ou 56–59 avec polyglobulie, HTP, désaturation nocturne).</li>'
    '<li>Si hypercapnie : <b>l\'O2 seul ne suffit pas</b> → VNI.</li></ul>')),

('sec', 'Maladie thromboembolique et embolie pulmonaire'),
('row', 'Facteurs de risque', ul(s2('<b>Âge, ATCD de MTEV, immobilisation</b>, chirurgie récente, cancer, plâtre, grossesse et post-partum, œstroprogestatifs, thrombophilie. <b>Dyslipidémie et diabète ne sont pas des FR de MTEV</b>.'),
    s1('<b>Wells (TVP)</b> : cancer, paralysie / plâtre, alitement &gt; 3 j ou <b>chirurgie récente</b>, douleur veineuse, œdème du membre, mollet &gt; 3 cm, <b>œdème prenant le godet</b>, collatérales, ATCD de TVP ; −2 si autre diagnostic aussi probable. Ni tabac, ni sédentarité, ni toux.'),
    '<b>Genève (EP)</b> : âge &gt; 65 ans, ATCD de TVP/EP, chirurgie ou fracture &lt; 1 mois, cancer, douleur unilatérale de jambe, hémoptysie, FC 75–94 ou ≥ 95, douleur veineuse + œdème unilatéral.')),
('row', 'Clinique', ul(s2('<b>Aucun signe n\'est spécifique</b> (ni S1Q3, ni atélectasie en bande, ni hypoxie).'), 'Gravité : choc, <b>VD/VG &gt; 1</b>, troponine, BNP.')),
('row', 'D-dimères', s3('<ul><li>Produits de dégradation de la <b>fibrine</b>.</li><li><b>Excellente VPN, faible spécificité</b> : exclure une MTEV si probabilité <b>faible ou intermédiaire</b>.</li>'
    '<li>Seuil 500 µg/L ; après 50 ans, <b>âge × 10</b> (validé pour l\'EP).</li>'
    '<li><b>Non indiqués</b> : probabilité forte, <b>post-opératoire</b>, EP grave, <b>sous anticoagulant</b>. Spécificité encore plus faible (grossesse, âge, cancer).</li>'
    '<li><b>Aucune valeur pronostique</b>.</li></ul>')),
('row', 'Stratégie', ul(s1('<b>Probabilité forte → angioscanner d\'emblée</b> ; faible / intermédiaire → D-dimères.'),
    s1('Angioscanner : <b>lacune endoluminale</b> ; infarctus pulmonaire = opacité triangulaire à base pleurale.'), 'Anticoagulant ≥ 3 mois.')),

('sec', 'Cancer bronchique'),
('row', 'Types et clinique', ul(s1('3 types : <b>adénocarcinome</b> (le plus fréquent, périphérique, <b>possible chez le non-fumeur</b>), <b>épidermoïde</b> (proximal), <b>petites cellules</b> (central, métastatique d\'emblée).'),
    s1('Signes fréquents : <b>hémoptysie, hippocratisme digital, syndrome cave supérieur, douleurs osseuses</b>, toux, AEG. La <b>cyanose n\'est pas fréquente</b>.'),
    s1('<b>Voix bitonale</b> : corde vocale <b>gauche</b>, <b>nerf récurrent gauche</b> (sous la crosse aortique), surtout par <b>atteinte ganglionnaire sous-aortique</b>.'))),
('row', 'Preuve histologique', ul(s1('Tumeur proximale → <b>fibroscopie</b> ; périphérique → <b>ponction transthoracique scanno-guidée</b> ; ganglions médiastinaux → EBUS, médiastinoscopie ; épanchement → cytologie puis biopsie pleurale.'))),
('row', 'Bilan d\'extension', s3('<ul><li><b>TDM thoraco-abdomino-pelvien injecté</b>, <b>TEP-FDG</b> (si traitement local envisageable ; pas si déjà métastatique), <b>imagerie cérébrale injectée</b>.</li>'
    '<li><b>Pas de scintigraphie osseuse</b> (remplacée par la TEP).</li><li>Adénocarcinome métastatique : <b>addictions oncogéniques</b> (EGFR, ALK…).</li></ul>')),
('row', 'pTNM et PS', ul(s1('<b>T</b> : taille, extension locale (dont <b>plèvre médiastinale</b>) ; <b>N1</b> = ganglions <b>péribronchiques</b> / hilaires homolatéraux ; M : métastases. Emboles lymphatiques et nécrose n\'y entrent pas. Ex. 4,7 cm + hilaires homolatéraux → pT2a N1.'),
    s1('<b>Performance status (OMS)</b> : 0 normal ; 1 efforts intenses limités ; <b>2 alité &lt; 50 %</b> ; 3 alité &gt; 50 % ; 4 grabataire. <b>Valeur pronostique</b>, pas diagnostique.'))),

('sec', 'Anatomie pathologique tumorale et mésothéliome'),
('row', 'Immunohistochimie',
    '<table class="t2"><tr><th>Tumeur</th><th>Positifs</th><th>Négatifs</th></tr><tr><td>Adénocarcinome</td><td>TTF1 (≈ 75 %), mucines</td><td>p40</td></tr>'
    '<tr><td>Malpighien</td><td>p40, CK5/6, kératine</td><td>TTF1</td></tr>'
    f'<tr><td>{s2("Petites cellules")}</td><td><b>chromogranine A, synaptophysine</b>, CD56</td><td>p40, CK5/6, calrétinine, CD45</td></tr>'
    '<tr><td>Mésothéliome</td><td>calrétinine, WT1, CK5/6</td><td>TTF1</td></tr></table>'
    + ul('TTF1 : poumon et thyroïde (thyroglobuline pour trancher). CD45 leucocytes, CD20 B, GATA3 sein/urologie, CDX2 côlon, PSA prostate.',
         'Petites cellules : haut grade, nécrose, nombreuses mitoses, cellules &lt; 3 lymphocytes, aspect écrasé.')),
('row', 'Mésothéliome', s2('<ul><li>Tumeur <b>maligne</b> primitive de la plèvre, liée à l\'<b>amiante</b> ; épithélioïde, sarcomatoïde, <b>biphasique</b>.</li>'
    '<li><b>Diagnostic histologique</b> (biopsie), <b>jamais cytologique</b> : il faut une <b>invasion</b>.</li><li>Calrétinine, WT1, CK5/6 + ; <b>TTF1 −</b>.</li>'
    '<li><b>Relecture par des experts</b> (MESOPATH) + <b>déclaration obligatoire</b>.</li></ul>')),

('sec', 'Histologie de l\'arbre respiratoire et colorations'),
('row', 'Bronche et bronchiole',
    '<table class="t2"><tr><th></th><th>Bronche</th><th>Bronchiole</th></tr><tr><td>Épithélium</td><td>pseudostratifié cilié, <b>cellules caliciformes</b></td><td>plus mince (cubique), cellules de Club</td></tr>'
    '<tr><td>Glandes</td><td>oui, avec <b>canaux excréteurs</b></td><td><b>non</b></td></tr><tr><td>Cartilage</td><td>oui</td><td><b>non</b></td></tr><tr><td>Muscle lisse</td><td>oui</td><td>oui</td></tr></table>'
    + ul(s2('Micrographie de bronche : repérer épithélium (caliciformes), canaux excréteurs, cartilage, muscle lisse. L\'épithélium <b>s\'amincit</b> vers la périphérie.'),
         s1('<b>Cellules de Club</b> : progénitrices, sécrétion proche du surfactant, métabolisme des xénobiotiques, anti-inflammatoires.'),
         s2('<b>Acinus</b> : <b>bronchiole respiratoire</b> (pas terminale ; contient du muscle lisse) → <b>canal alvéolaire</b> → <b>sac alvéolaire</b> → <b>alvéoles</b> (pneumocytes I et II).'))),
('row', 'Colorations', s3('<b>Champignons = Grocott</b> (+ PAS diastase), en cytologie et en histologie (Aspergillus, Mucor, Pneumocystis).')
    + ul('Ziehl : BAAR (mycobactéries) ; Gram : bactéries ; Perls : fer ; MGG : cytologie, LBA ; Papanicolaou : cytologie ; HES : standard ; bleu alcian : mucines.')),

('sec', 'Imagerie thoracique'),
('row', 'Lecture', ul('Comparer à une radio de référence ; trachée, médiastin, coupoles, culs-de-sac, champs pulmonaires, matériel, os.',
    '<b>Signe de la silhouette</b> ; <b>bronchogramme aérique</b> = condensation alvéolaire. Hounsfield : air −1000, poumon ≈ −750, graisse ≈ −80, eau 0, calcium &gt; +200.')),
('row', 'Opacités', s2('<b>Atélectasie</b> : rétraction, médiastin <b>attiré</b>, cause = <b>obstruction bronchique</b>. <b>Épanchement compressif</b> : médiastin <b>refoulé</b>. <b>Condensation</b> : volume conservé, bronchogramme.')),
('row', 'Excavations, micronodules', ul(s1('Lésion excavée : <b>tuberculose, abcès, tumeur nécrosée</b> (le rayon de miel n\'est pas une excavation).'),
    s2('<b>Micronodules bronchiolaires + excavation = tuberculose contagieuse</b> ; miliaire = hématogène ; périlymphatiques = sarcoïdose, lymphangite.'),
    'Médiastin antérieur : les 4 T (thymome, thyroïde, tératome, « terrible » lymphome).')),

('sec', 'Pneumonies et pathologie non tumorale'),
('row', 'Pneumonie', ul('Toux, fièvre, syndrome de condensation ; radio de face = seul examen systématique.',
    'Pneumocoque : brutal, systématisé ; mycoplasme : jeune, progressif ; légionelle : grave, signes extra-respiratoires, hyponatrémie, antigénurie.')),
('row', 'Anapath', ul('Sarcoïdose : granulome <b>sans nécrose caséeuse</b> ; tuberculose : <b>avec nécrose caséeuse</b>.',
    'Pneumocystose : LBA, MGG + Grocott ; DAD : membranes hyalines ; CMV : cellules en « œil de hibou ».')),
('row', 'Pièges des corrections', ul('D-dimères ajustés à l\'âge : validés pour l\'EP, à éviter en contexte de TVP isolée.',
    'Performance status : retenir sa <b>valeur pronostique</b> (« guide le traitement » a été compté faux).',
    'C\'est la <b>résection</b> pulmonaire (pas une infection) qui donne un TVR.')),
]
