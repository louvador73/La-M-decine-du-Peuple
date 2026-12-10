# SEPI présentiels d'épidémio (UE MAWA0040, M1) — demande de Lounis du 10/12

Source : Drive « Méthodologie en recherche épidémiologique » (tutorat AEBG, `16oCX-hGqnTJnaf6lB3H6xWWfcMpVyJ_e`) → SEPI.
- SEPI 4 (Seigneurin, 09/11/2023 : tendance de l'incidence, Poisson, survie) : diapos avec QCM et réponses du prof
  → `s04.txt` (12 questions : 6 isolées + DP « Possession d'un animal et survie » 4 + DP « Survie nette » 2).
  Exercice 1 (question ouverte « êtes-vous d'accord ? ») et exercice 6 (Kaplan-Meier) transformés en QCM d'après la correction.
  Import : `python3 seed/qcm-ia/import_qcm_ia.py s04.txt "Épidémio" "Épidémiologie" "Épidémio · SEPI 4" "SEPI présentiel 4" --source "SEPI présentiel" --annale --json`
  → `compact_sql.py` → `execute_sql`, puis `images.sql` (photos des diapos dans `public/annales-epidemio/sepi4-*`).
- SEPI de J. Labarère (16 et 23/11/2023) : questions ouvertes sur article, pas importées pour l'instant :
  modèles de prédiction (Renaud, Crit Care 2009, 6 questions), revue systématique et méta-analyse (Willi, JAMA 2007, 13 questions),
  score de propension (Labarère, Arch Intern Med 2007, 8 questions, réponses d'étudiant sur le PDF, article dans le dossier).
