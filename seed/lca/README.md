# TD de LCA (D1, DFGSM3)

Quatre dossiers prêts à importer (corrigés établis à partir des articles, en attente du corrigé officiel du TD) :

| Fichier | Article | Corrigé (dans l'ordre des questions) |
|---|---|---|
| `td-article-1.txt` | Quigley, J Pediatr 2012 (cohorte, allaitement) | `B C D E AC A R ACD E E E E ABCD B B B C ABCD E` |
| `td-article-2.txt` | Vons, Lancet 2011 (essai randomisé, appendicite) | `A BC B BC ABC B AC D D R B BCD BCD AC BC` |
| `td-article-3.txt` | Ekström, BMJ Open 2014 (cas-témoins, fibrose) | `ABCD C AB E A BD CD R ABCD E C AB B ACD BD` |
| `td-article-4.txt` | Reichlin, JACC 2009 (étude diagnostique, copeptine) | `C E B B BD D AC ABC ABC R E R CD BD AB ABCD ABD AD BCD CD` |

Import (après accord de Lounis), un dossier à la fois :

    python3 seed/import_annale.py seed/lca/td-article-1.txt "TD LCA · Article 1 (Quigley, J Pediatr 2012)" "LCA" "D1" "TD LCA" "TD 1 LCA" "<corrigé>" --go

Le script vérifie le corrigé avant tout envoi. Avec le connecteur Supabase, exécuter le SQL généré via `execute_sql`.

État au 03/11 : TD 4 importé sur le site (questions 2 à 4 confirmées par les photos du corrigé du TD). TD 1, 2 et 3 en attente des corrigés.
Pour importer avec le connecteur Supabase : `SQL_OUT=fichier.sql python3 seed/import_annale.py … --go` écrit le SQL au lieu de l'envoyer, puis l'exécuter avec `execute_sql`.
État au 03/11 (2) : TD 3 et TD 4 importés et alignés sur le corrigé du TD (photos du Drive « Images TD 3 et 4 », 64 photos) ; seule la Q5 du TD 3 n'a pas été projetée. TD 1 et 2 en attente.
Titres des dossiers : « TD n LCA · <sujet> » (6e argument de import_annale.py = « TD n LCA »). Les dossiers d'une matière sont triés par titre (ordre numérique).

Correction du 05/11 (plainte d'un étudiant) : les propositions avaient été importées dans l'ordre du quiz Moodle, qui les mélange (« toutes les propositions précédentes sont fausses » se retrouvait en A, B ou C, et les lettres ne correspondaient pas au corrigé projeté). TD 3 et TD 4 remis dans l'ordre des diapos de correction du prof (photos du Drive « Images TD 3 et 4 »), en base et ici ; les réponses déjà données par les étudiants ont été converties. Les 31 réponses attendues ont été revérifiées une à une : identiques au corrigé. La Q5 du TD 3 (non projetée) et la Q11 du TD 4 (options non projetées) gardent l'ordre Moodle avec « toutes… fausses » en E.
⚠️ TD 1 et TD 2 : mêmes fichiers issus de Moodle, donc ordre à refaire d'après le corrigé du prof avant tout import (« toutes les propositions précédentes » toujours en E).

Import des TD 1 et 2 (05/11) : corrigé vérifié sur les captures de la correction UNESS envoyées par Lounis (ordre des propositions de ces captures, « toutes les propositions précédentes » en E). TD 1 : questions 2 à 19 confirmées sauf 3 et 15 (coches illisibles) ; une correction : Q17 « preuves expérimentales » est fausse (seule la cohérence avec les études antérieures est retenue). TD 2 : questions 1 à 7 et 14 confirmées, 8 à 13 et 15 établies d'après l'article (pas de capture). PDF reliés (lca/td-article-1.pdf et -2.pdf).
Suite (05/11, nouvelles captures du TD 2) : questions 8 à 12 et 14 confirmées ; correction de la Q12, « une différence dans les visites de suivi planifiées » est vraie (visite systématique à J8 dans le seul groupe antibiothérapie). Q13 et Q15 : coches illisibles, réponses établies d'après l'article.
