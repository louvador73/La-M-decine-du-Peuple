NUM = 6
TITLE = "Infections respiratoires et urinaires bactériennes"
SUB = "Retrans 2026-2027 (6/sp-1, 6/sp-2, 6/sp-3). Cas cliniques : pneumonie à pneumocoque, pneumonie interstitielle, légionellose, pneumonie sous ventilation, tuberculose, coqueluche, puis pyélonéphrite et infection urinaire sur sonde."
SECTIONS = [
 dict(title="Pneumonies communautaires", items=[
  ("Définitions", "infection respiratoire basse : bronchite, pneumonie (l'angine et l'épiglottite sont hautes) ; pneumonie aiguë = brutale ; communautaire = acquise hors soins"),
  ("Examens", "**sans signe de gravité : aucun examen microbiologique** ; formes hospitalisées : ECBC (Gram en 2 h, culture, MALDI-TOF), hémocultures, antigènes urinaires, PCR multiplex"),
  ("Gravité", "troubles de la vigilance, FR > 30/min, PAS < 90 mmHg, FC > 120/min…"),
  ("PFLA", "opacité **systématisée** ; //S. pneumoniae// (diplocoques Gram + lancéolés, **alpha-hémolytique**, sensible à l'**optochine**), //H. influenzae// ; terrain : diabète, alcool, **asplénie**, déficit du complément ; **amoxicilline** si sensible"),
  ("Pneumonie interstitielle", "opacités diffuses ; //Mycoplasma//, //Chlamydia pneumoniae//, //C. psittaci//, //Coxiella// ; bactéries intracellulaires → **PCR spécifique** (sérologie trop tardive)"),
  ("ECBC de qualité", "peu de **cellules épithéliales** (sinon salive : refaire), polynucléaires = inflammation"),
 ]),
 dict(title="Légionellose et pneumonie sous ventilation", items=[
  ("//Legionella pneumophila//", "eaux à 25-45 °C (réseaux d'eau chaude, climatisation) ; **antigène urinaire** (test immunochromatographique, sérogroupe 1 seulement), PCR et culture sur **milieu au charbon** (3 à 10 jours) ; **déclaration obligatoire** à l'ARS et enquête environnementale ; pas de transmission interhumaine"),
  ("PAVM", "pneumonie nosocomiale acquise sous ventilation ; LBA significatif à ≥ 10⁴ UFC/mL ; //P. aeruginosa// = BGN de l'environnement, non entérobactérie"),
 ]),
 dict(title="Tuberculose", kind="dx", items=[
  ("Contexte", "fièvre prolongée résistante aux antibiotiques usuels, amaigrissement, **caverne**, pays de forte incidence"),
  ("Agent", "complexe //M. tuberculosis// (//M. bovis//, //M. africanum//) ; transmission **interhumaine aérienne** par un patient **bacillifère**"),
  ("Diagnostic", "**BAAR** (Ziehl-Neelsen, auramine ; pas de Gram) ; examen direct positif dans 10-60 % des cultures positives, il mesure la contagiosité ; culture lente (Löwenstein-Jensen, Coletsos, MGIT ; jusqu'à 56 jours) ; **PCR MTB/RIF** (résistance à la rifampicine)"),
  ("Infection récente (soignant exposé)", "**IGRA** (QuantiFERON, non influencé par le BCG, positif 8 à 12 semaines après le contact) ou **IDR** (lecture à 72 h, > 10 mm sans BCG, 5 mm chez l'immunodéprimé) ; positif ≠ contagieux"),
  ("Traitement", "**RHZE 2 mois** puis **RH 4 mois** ; isolement au moins 2 à 3 semaines (jusqu'à 3 examens directs négatifs) ; **déclaration obligatoire**, enquête autour du cas (CLAT)"),
 ]),
 dict(title="Coqueluche", items=[
  "Toux quinteuse prolongée sans fièvre ; transmission **strictement humaine**, aérienne (15 à 17 personnes par malade) ; pas de transmission materno-fœtale.",
  ("Diagnostic", "**PCR** (culture trop longue, sérologie peu fiable)"),
  ("Traitement", "**azithromycine** ; contagieux **3 semaines** après les premiers symptômes"),
  ("Contacts", "antibioprophylaxie (nourrissons même vaccinés, personnes fragiles, adultes en contact avec eux) avant le 14e jour (21e pour un nourrisson non vacciné) ; rappel vaccinal **à chaque grossesse**"),
 ]),
 dict(title="Infections urinaires", items=[
  ("Pyélonéphrite", "fièvre + signes de cystite + douleur lombaire ; **//E. coli//** (adhésines) ; urgence thérapeutique ; ECBU à interpréter avec les antibiotiques déjà pris (fosfomycine → bactériurie basse) ; leucocyturie significative ≥ 10⁴/mL"),
  ("Sur sonde (paraplégique)", "pas de brûlures (lésion médullaire) : fièvre, urines troubles, **spasticité accrue** ; entérobactéries (//E. coli//, //Klebsiella//, //Proteus//) et //P. aeruginosa//, souvent **polymicrobiennes** ; ne jamais prélever dans le sac collecteur"),
 ]),
]
RETENIR = [
 "PAC sans gravité : pas d'examen microbiologique ; pneumocoque alpha-hémolytique, optochine, amoxicilline.",
 "Légionelle : antigène urinaire, déclaration obligatoire, pas de transmission interhumaine.",
 "Tuberculose : BAAR, PCR MTB/RIF, RHZE 2 mois + RH 4 mois, isolement, déclaration ; IGRA pour le soignant exposé.",
 "Coqueluche : PCR, azithromycine, protéger les nourrissons ; pyélonéphrite = //E. coli//.",
]
