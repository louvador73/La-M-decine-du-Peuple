# SQI infectio 2026 (session de novembre 2025, promo 2025-2026)

Sources (copies du dossier Drive « infectio » de la corpo, dans le Drive de Lounis) :
- « 2026.pdf » : sujet retapé de mémoire par des étudiants, avec leur correction ;
- « debrief infectio 25-26.pdf » : photos de la correction officielle projetée en débrief (19/11/2025), qui ont servi
  à rétablir les énoncés et les propositions exacts des 4 dossiers et les réponses (DP parasitologie complet).

Contenu : 47 questions, banque « Annales des profs », tag Annales « SQI Infectio 2026 », Source « Faculté », UE « Infectiologie ».
- `dps.txt` : 4 dossiers progressifs (paludisme, oxyurose/dermatophytes/toxocarose, grossesse, endocardite à S. aureus), 29 questions, corrigé officiel des photos.
- `isolees.txt` : 5 questions d'histologie dermato (corrigé officiel des photos) et 13 de virologie (corrigé étudiant ; 2 « Point discuté » : VIH faux positifs, protéase du SARS-CoV-2).
- Non importées : SQI 6-10, 20, 23, 26-27 (absentes du sujet retapé) et 28-30 (dermato sur photo, pas d'image exploitable).

Import : `python3 seed/import_annale.py <fichier> "Annales des profs · SQI Infectiologie 2026" "Infectiologie" "D1" "SQI Infectio 2026" "Infectio 2026" "<corrigé>"`
(corrigés dans le message de commit), puis tags Matière et SEPI ajoutés en SQL.
