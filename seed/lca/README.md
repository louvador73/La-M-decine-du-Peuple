# TD de LCA (D1, DFGSM3)

Quatre dossiers prêts à importer (corrigés établis à partir des articles, en attente du corrigé officiel du TD) :

| Fichier | Article | Corrigé (dans l'ordre des questions) |
|---|---|---|
| `td-article-1.txt` | Quigley, J Pediatr 2012 (cohorte, allaitement) | `C E E B BE D R ACE B E A A ABDE E C C CE ABCE A` |
| `td-article-2.txt` | Vons, Lancet 2011 (essai randomisé, appendicite) | `C DE D BD BDE C AB E E R C BD BCE AC AE` |
| `td-article-3.txt` | Ekström, BMJ Open 2014 (cas-témoins, fibrose) | `BCDE D CD D A AC BC R ABDE D A AE A ADE AB` |
| `td-article-4.txt` | Reichlin, JACC 2009 (étude diagnostique, copeptine) | `E B D D AD D AB BCD ABD R E R CD CE AC ABCD ABC DE CDE CD` |

Import (après accord de Lounis), un dossier à la fois :

    python3 seed/import_annale.py seed/lca/td-article-1.txt "TD LCA · Article 1 (Quigley, J Pediatr 2012)" "LCA" "D1" "TD LCA" "TD 1 LCA" "<corrigé>" --go

Le script vérifie le corrigé avant tout envoi. Avec le connecteur Supabase, exécuter le SQL généré via `execute_sql`.

État au 03/11 : TD 4 importé sur le site (questions 2 à 4 confirmées par les photos du corrigé du TD). TD 1, 2 et 3 en attente des corrigés.
Pour importer avec le connecteur Supabase : `SQL_OUT=fichier.sql python3 seed/import_annale.py … --go` écrit le SQL au lieu de l'envoyer, puis l'exécuter avec `execute_sql`.
État au 03/11 (2) : TD 3 et TD 4 importés et alignés sur le corrigé du TD (photos du Drive « Images TD 3 et 4 », 64 photos) ; seule la Q5 du TD 3 n'a pas été projetée. TD 1 et 2 en attente.
Titres des dossiers : « TD n LCA · <sujet> » (6e argument de import_annale.py = « TD n LCA »). Les dossiers d'une matière sont triés par titre (ordre numérique).
