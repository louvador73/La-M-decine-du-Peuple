# Guide : créer des QCM générés par l'IA (Claude) pour La Médecine du Peuple

Règles validées par Lounis (03/11/2026). À suivre pour toute nouvelle série de QCM « Générés par IA (Claude) ».

## 1. Sources
- Uniquement le cours de la fac : fiches de cours du Drive d'Amine (`MÉDECINE/<UE>/D1/COURS/<SEPI>`), diaporamas ou retrans fournis par Lounis. Rien d'autre : pas de connaissance hors programme, pas de chiffre absent du cours.
- Lire tout le cours avant d'écrire (pdftotext), puis relever les notions « à retenir », les tableaux de synthèse et les définitions encadrées.
- Les images des cours de l'UGA ne sont jamais mises en ligne (mentions légales) : on écrit les énoncés en texte.

## 2. Ce qu'on interroge
- Les notions les plus importantes, celles qui tombent : agent et classification, cycle (forme infestante, hôte intermédiaire / définitif, impasse), mode de contamination, clinique typique et signes clés, diagnostic (prélèvement, examen de référence, pièges), traitement de référence, prévention.
- Les pièges classiques des annales : examen à ne pas prescrire (coproculture au lieu d'EPS, sérologie du paludisme), geste contre-indiqué (ponction d'un kyste hydatique), confusion entre deux agents proches (E. histolytica / E. dispar, larbish / larva currens, T. saginata / T. solium), « toujours / jamais », valeurs seuils du cours.
- Pas de questions de pur détail (dates historiques, noms de figures, chiffres d'épidémiologie secondaires).

## 3. Forme (s'inspirer des annales SQI de la fac)
- QRM à 5 propositions (A à E) le plus souvent ; QRU (une seule bonne réponse) quand la question s'y prête ; QROC courte (un mot, avec plusieurs réponses acceptées) avec parcimonie.
- Beaucoup de vignettes cliniques courtes (âge, contexte, voyage, terrain, signe) comme dans les SQI, plutôt que des questions de cours sèches.
- Quelques dossiers progressifs (4 à 6 questions qui se suivent sur un même patient), comme les DP des annales.
- Entre 1 et 4 bonnes réponses par QRM en général ; « toutes les propositions sont fausses » possible mais rare.
- Énoncés neutres et propres, sans blague ni familiarité ; français correct ; noms latins en entier à la première mention.

## 3 bis. Difficulté (règle de Lounis du 15/11/2026)
- Chaque chapitre propose trois niveaux, à peu près à parts égales : **Facile**, **Moyen**, **Difficile** (les anciens QCM étaient jugés trop difficiles).
  - Facile : une notion de cours directe (définition, famille, agent, traitement de référence), propositions franches, pas de piège ; beaucoup de QRU.
  - Moyen : vignette courte ou QRM mêlant 2-3 notions, distracteurs plausibles.
  - Difficile : niveau annales : pièges (toujours/jamais, agents proches, seuils du cours), interprétation de sérologies, vignettes à plusieurs étapes, et les dossiers progressifs.
- Dans le fichier texte, une ligne `% Facile`, `% Moyen` ou `% Difficile` s'applique aux questions qui suivent (tag de catégorie « Difficulté »). Si le fichier en contient une, toutes les questions doivent en avoir.
- Sur le site, S'entraîner → QCM propose l'étape « Difficulté » (Toutes / Facile / Moyen / Difficile). Les QCM déjà en ligne au 15/11 ont été classés par `seed/qcm-ia/difficulte-existants.sql` : annales des profs et dossiers progressifs → Difficile, le reste → Moyen.

## 3 quater. Pas de titre devant l'énoncé (règle de Lounis du 20/11/2026)

L'énoncé commence directement par la question : jamais « Érysipèle — Concernant l'érysipèle… » ni « Cycle du VIH — Concernant le cycle du VIH… ». Le thème est déjà donné par le chapitre et par la question elle-même.

Une proposition ne renvoie jamais aux autres (« ces quatre signes », « ces signes sont spécifiques… ») : les propositions sont mélangées sur le site, il faut nommer ce dont on parle (« les nodules d'Osler, les lésions de Janeway… sont systématiquement présents »). Seule exception : « Toutes les propositions précédentes sont fausses », gardée à la fin.

Un QCM isolé se suffit à lui-même : les QCM sont tirés au hasard, donc jamais « Devant cette urétrite… », « À propos de ces mêmes chiffres… » qui renvoient au QCM d'avant. On redonne la vignette ou le sujet dans l'énoncé (« Un homme jeune consulte pour un écoulement urétral purulent… Quels prélèvements… ? »). Une suite de questions sur le même cas se fait en dossier progressif.

## 3 ter. Nombre de bonnes réponses (règle de Lounis du 20/11/2026)
- Les QCM à réponses multiples avaient trop souvent 4 ou 5 bonnes réponses (moyenne 3,1) : trop faciles. Viser la répartition des annales des profs : **surtout 1 à 3 bonnes réponses (moyenne ~2,5)**, 4 bonnes réponses rare (≤ 15 % d'un chapitre), **5 bonnes réponses jamais** (préférer « toutes les propositions précédentes sont fausses » ou un vrai piège).
- Les fausses propositions sont des pièges plausibles tirés du cours (inversion, mauvais chiffre ou seuil, mauvais germe, mauvais traitement, « toujours / jamais »), jamais une absurdité.
- `import_qcm_ia.py` refuse un QRM à 5 bonnes réponses et un chapitre où plus de 15 % des QRM en ont 4.

## 4. Correction
- Chaque proposition a son explication : « Vrai : … » ou « Faux : … », en une phrase, qui cite la notion du cours.
- Les propositions des QCM isolés sont mélangées sur le site (18/11) : ne jamais citer la lettre d'un item dans un corrigé ou un commentaire (« l'item est faux », ou nommer la proposition par son contenu). Seuls les dossiers progressifs gardent leur ordre.
- Chaque question a un commentaire général court (la notion à retenir).
- Si un point du cours est ambigu, ne pas en faire une question.

## 5. Format technique et import
- Fichiers texte dans `seed/qcm-ia/<ue>-<sepi>/<chapitre>.txt`, au format de `seed/import_annale.py` (`# DP titre`, `@ énoncé`, `Q`/`Q*`/`R`, `+`/`-` proposition `| explication`, `= réponses QROC`, `! commentaire`).
- Import par `seed/qcm-ia/import_qcm_ia.py` : vérifie chaque question (explication présente, « Vrai » ⇔ bonne réponse, QRU à une seule réponse), puis écrit le SQL, ou le JSON (`--json`) à envoyer à la fonction `qcm-import` (même jeton que `social-upload`, gardé dans le scratchpad ; elle refuse un chapitre déjà importé) :
  `curl -X POST https://hzkvshojykyidplzemsq.supabase.co/functions/v1/qcm-import -H "x-upload-token: $(cat <scratchpad>/social_upload_token)" -H "Content-Type: application/json" --data-binary @chapitre.json`
- Sans le jeton (session sans scratchpad d'origine) : `python3 compact_sql.py chapitre.json > chapitre.sql`, puis passer le SQL à `execute_sql` du connecteur Supabase (vérifie les doublons, crée les tags, importe dossiers et questions en une transaction). Ne jamais ajouter de jeton temporaire à la fonction.
- Copie de ce guide sur Notion : page « Guide : créer des QCM générés par l'IA » (sous « La Médecine du Peuple »).
- Tags : UE (ex. « Infectiologie »), Matière, SEPI (« <Matière> · SEPI n »), Chapitre, Source « Claude », Difficulté ; source de la question « <UE> · <chapitre> » ; pas de banque.
- Pas de doublon : vérifier en base qu'un chapitre n'a pas déjà ses QCM avant d'en créer.
