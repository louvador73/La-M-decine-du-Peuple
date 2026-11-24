NUM = 12
TITLE = "Antibiotiques : aminosides, glycopeptides et antibiogramme"
SUB = "Retrans 12/sp-2 (photos des questions Wooclap avec les réponses notées à la main). Pas de retrans de la 1re partie."
SECTIONS = [
 dict(title="Aminosides", items=[
  ("Mécanisme", "inhibent la **synthèse protéique** ; pénétration dans la bactérie **dépendante de l'énergie et de l'oxygène**"),
  ("Spectre", "actifs sur les **staphylocoques** ; **inactifs sur les anaérobies stricts** ; bas niveau de résistance naturelle des **streptocoques** (seuls, inactifs)"),
  ("Usage", "toujours **en association** : **synergie** (les bêtalactamines et glycopeptides, en altérant la paroi, facilitent leur pénétration) et prévention des résistances ; efficacité **concentration-dépendante**"),
 ]),
 dict(title="Glycopeptides (vancomycine, teicoplanine)", kind="tt", items=[
  ("Mécanisme", "agissent sur la **paroi** ; efficacité **temps-dépendante** → **dose de charge** puis perfusion continue"),
  ("Vancomycine", "dose de charge perfusée **lentement** ; surveillance par la concentration **résiduelle / au plateau** (pas le pic) ; **pas d'absorption orale** (voie orale seulement pour une infection digestive)"),
  ("Points communs avec les aminosides", "**suivi thérapeutique pharmacologique** (dosages), **élimination rénale sans biotransformation** → surveiller la fonction rénale"),
  ("Staphylocoque méti-S", "remplacer la vancomycine par une **pénicilline M** (oxacilline, cloxacilline) : bactéricidie plus rapide"),
 ]),
 dict(title="Tester la sensibilité aux antibiotiques", kind="dx", items=[
  ("Techniques", "microdilution en milieu liquide, dilution en agar, **diffusion en milieu gélosé** (disques), **bandelettes à gradient** (E-test®)"),
  ("CMI", "**concentration minimale inhibitrice** : plus faible concentration qui inhibe toute croissance visible ; déterminée par **microdilution** ou **E-test** ; la diffusion donne un diamètre"),
  ("Catégorisation", "**S** (CMI ≤ c, diamètre ≥ D), **I** = sensible à forte posologie, **R** (CMI > C, diamètre < d) ; référentiels CA-SFM, EUCAST"),
  ("CMB", "**concentration minimale bactéricide** : plus petite concentration qui réduit de **99,9 %** la population bactérienne"),
  ("Antibiogramme clinique", "évalue l'activité **bactériostatique** et recherche les **résistances acquises** (les résistances naturelles sont connues d'avance)"),
  ("Conditions standardisées", "inoculum, durée, température et atmosphère d'incubation modifient le résultat"),
 ]),
]
RETENIR = [
 "Aminosides : synergie avec les bêtalactamines, inactifs sur les anaérobies, concentration-dépendants.",
 "Vancomycine : temps-dépendante, dose de charge lente, dosage résiduel, surveillance rénale ; méti-S → oxacilline.",
 "CMI = inhibition de la croissance visible ; CMB = 99,9 % de bactéries tuées ; antibiogramme = résistances acquises.",
]
