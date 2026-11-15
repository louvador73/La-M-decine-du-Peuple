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

## 4. Correction
- Chaque proposition a son explication : « Vrai : … » ou « Faux : … », en une phrase, qui cite la notion du cours.
- Chaque question a un commentaire général court (la notion à retenir).
- Si un point du cours est ambigu, ne pas en faire une question.

## 5. Format technique et import
- Fichiers texte dans `seed/qcm-ia/<ue>-<sepi>/<chapitre>.txt`, au format de `seed/import_annale.py` (`# DP titre`, `@ énoncé`, `Q`/`Q*`/`R`, `+`/`-` proposition `| explication`, `= réponses QROC`, `! commentaire`).
- Import par `seed/qcm-ia/import_qcm_ia.py` : vérifie chaque question (explication présente, « Vrai » ⇔ bonne réponse, QRU à une seule réponse), puis écrit le SQL, ou le JSON (`--json`) à envoyer à la fonction `qcm-import` (même jeton que `social-upload`, gardé dans le scratchpad ; elle refuse un chapitre déjà importé) :
  `curl -X POST https://hzkvshojykyidplzemsq.supabase.co/functions/v1/qcm-import -H "x-upload-token: $(cat <scratchpad>/social_upload_token)" -H "Content-Type: application/json" --data-binary @chapitre.json`
- Copie de ce guide sur Notion : page « Guide : créer des QCM générés par l'IA » (sous « La Médecine du Peuple »).
- Tags : UE (ex. « Infectiologie »), Matière, SEPI (« <Matière> · SEPI n »), Chapitre, Source « Claude » ; source de la question « <UE> · <chapitre> » ; pas de banque.
- Pas de doublon : vérifier en base qu'un chapitre n'a pas déjà ses QCM avant d'en créer.

## 6. Niveaux de difficulté (ajouté le 15/11/2026)
Les QCM déjà sur le site sont assez difficiles. Pour chaque cours, créer des QCM par niveau, dans cet ordre : **facile, puis moyen, puis difficile**.
- **Facile** : notion de base du cours, une seule idée par proposition, énoncé direct ou vignette très simple, pas de piège. Plutôt des QRU et des QRM à 1 ou 2 bonnes réponses.
- **Moyen** : vignette clinique courte, une notion à appliquer (cycle, diagnostic, traitement de référence), pièges classiques limités à un point.
- **Difficile** : niveau des annales SQI : vignettes riches, dossiers progressifs, confusions entre agents proches, « toujours / jamais », valeurs seuils, plusieurs notions à combiner.
- Chaque question porte son niveau dans le fichier texte ; il est enregistré à l'import.
- Les règles des sections 1 à 5 restent les mêmes pour les trois niveaux.
- QCM déjà en ligne : classés « moyen » ou « difficile » (pas de « facile »).
- Site : l'étudiant choisit la difficulté des QCM quand il s'entraîne (facile, moyen, difficile ou tous).
