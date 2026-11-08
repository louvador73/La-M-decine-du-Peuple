---
name: epreuve-lca
description: Créer un sujet d'entraînement de LCA (épreuve blanche ou TD d'entraînement) à partir d'un article scientifique, et le mettre en ligne comme dossier sur le site. À utiliser dès que Lounis demande une épreuve blanche, un sujet ou un article d'entraînement de LCA.
---

# Créer un sujet d'entraînement de LCA

Modèle : les 4 TD de LCA (`seed/lca/td-article-*.txt`) et l'épreuve blanche n° 1 (`seed/lca/epreuve-blanche-1.txt`).

## Choix de l'article
- Article PubMed pas trop difficile, en accès libre (licence CC BY de préférence), d'un type d'étude vu en cours (essai randomisé, cohorte, cas-témoins, étude diagnostique).
- Toujours mettre en ligne le PDF ORIGINAL de l'éditeur (tableaux et figures compris), jamais une version recomposée. Les sites des éditeurs bloquent les robots : demander le PDF à Lounis, ne pas contourner leurs protections.
- Vérifier les chiffres cités dans les questions contre le PDF, et l'existence d'un erratum.

## Rédaction des questions
- **Les questions suivent l'ordre du texte de l'article** (règle de Lounis, 08/11) : titre et résumé, puis introduction, méthodes, résultats (tableaux et figures dans leur ordre d'apparition), discussion, conclusion. Un étudiant doit pouvoir lire l'article et répondre au fil de sa lecture, sans revenir en arrière.
- Les questions de cours (sans lien direct avec un passage) se placent à la fin, après celles sur l'article.
- 5 propositions A à E, réponses multiples comme sur UNESS ; « toutes les propositions précédentes sont fausses » toujours en E quand elle est utilisée.
- Vocabulaire du cours : « simple aveugle / double aveugle » (pas « insu »), etc.
- Explication pour chaque proposition, en citant le passage, le tableau ou la figure de l'article ; signaler « Point discuté » si la réponse se discute.
- L'introduction du dossier donne seulement la référence et les consignes : elle ne doit pas souffler de réponse.

## Import et mise en ligne
- Fichier source dans `seed/lca/`, import par `SQL_OUT=fichier.sql python3 seed/import_annale.py …` (le script vérifie le corrigé), puis `execute_sql` du connecteur Supabase.
- Tags : UE « LCA », Source « Claude », Annales « Épreuve blanche LCA » (ou « TD LCA ») ; pas de banque pour un sujet rédigé par Claude.
- PDF envoyé dans le bucket `fiches` (`lca/<nom>.pdf`, fonction `social-upload`, `target: "fiches"`), relié par `case_files.article_path`.
- Épreuve chronométrée : `case_files.available_from`, `available_until` (24 h d'ouverture), `time_limit_min` (90), réglés en SQL ; mode examen seul pendant la fenêtre ; classement par `case_ranking`.
- Ajouter l'annonce dans `src/lib/news.ts` et noter l'épreuve dans `CLAUDE.md`.
