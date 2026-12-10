# SEPI présentiels d'épidémio (UE MAWA0040, M1) — demande de Lounis du 10/12

Source : Drive « Méthodologie en recherche épidémiologique » (tutorat AEBG, `16oCX-hGqnTJnaf6lB3H6xWWfcMpVyJ_e`) → SEPI.
- SEPI 4 (Seigneurin, 09/11/2023 : tendance de l'incidence, Poisson, survie) : diapos avec QCM et réponses du prof
  → `s04.txt` (12 questions : 6 isolées + DP « Possession d'un animal et survie » 4 + DP « Survie nette » 2).
  Exercice 1 (question ouverte « êtes-vous d'accord ? ») et exercice 6 (Kaplan-Meier) transformés en QCM d'après la correction.
  Import : `python3 seed/qcm-ia/import_qcm_ia.py s04.txt "Épidémio" "Épidémiologie" "Épidémio · SEPI 4" "SEPI présentiel 4" --source "SEPI présentiel" --annale --json`
  → `compact_sql.py` → `execute_sql`, puis `images.sql` (photos des diapos dans `public/annales-epidemio/sepi4-*`).
- SEPI 1 à 3 (Seigneurin, 2023) : dossier Drive « Sujets » (`1wpsNkg8jfQQhm1nviLqd_bL1JSetVZ8p`, sujets) et « Corrections » (diapos de correction du prof), même méthode que le SEPI 4 :
  - `s01.txt` (28/09/2023, incidence, standardisation, mesures d'association, types d'études) : 23 questions (20 isolées + DP « Mortalité dans deux régions » 3) ;
  - `s02.txt` (12/10/2023, 4 parties : échantillonnage, confusion / interaction / biais de classement, causalité, biais de sélection) : 21 questions (10 isolées + DP « Complications des pneumonies de l'enfant » 5, « Contraceptifs oraux et cancer du col » 4, « Cohorte des travailleurs exposés au bitume » 2). Causalité QCM 3 : l'énoncé projeté donnait OR univarié 2,07 pour l'ibuprofène, remplacé par 3,35 d'après le tableau de l'article ;
  - `s03.txt` (26/10/2023, régression logistique, puissance) : 13 questions (7 isolées + 3 DP : poids de naissance, INTERPHONE, statut social). Exercice 3 : la diapo écrit « − 0,175 » mais calcule avec + 0,175.
  Questions ouvertes transformées en QCM d'après la correction (mention dans le commentaire). Images : `images.sql` (`public/annales-epidemio/sepi1-*`, `sepi2-*`, `sepi3-*`, recadrées à 200 dpi dans les PDF de correction).
- SEPI de J. Labarère (16 et 23/11/2023) : questions ouvertes sur article, pas importées pour l'instant :
  modèles de prédiction (Renaud, Crit Care 2009, 6 questions), revue systématique et méta-analyse (Willi, JAMA 2007, 13 questions),
  score de propension (Labarère, Arch Intern Med 2007, 8 questions, réponses d'étudiant sur le PDF, article dans le dossier).

Tag SEPI (10/12, demande de Lounis) : toutes ces questions sont sous le seul SEPI « Épidémio · SEPI présentiel » (affiché « SEPI présentiel ») ; le numéro du SEPI est dans le Chapitre « SEPI présentiel n ». Pour un prochain import : 3e argument `"Épidémio · SEPI présentiel"` au lieu de `"Épidémio · SEPI n"`.
