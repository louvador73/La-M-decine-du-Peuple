# La Médecine du Peuple

Banque de QCM de médecine, réservée aux personnes qui ont un identifiant :

- **Mode libre** : on fait défiler les QCM (filtrés par banque, tags, type…), avec la correction après chaque question.
- **Colle** : 10, 20 ou 40 QCM chronométrés, corrigés à la fin.
- **Ancrage** : les QCM ratés reviennent au bon moment grâce à la répétition espacée (FSRS, l'algorithme d'Anki). Raté → le lendemain ; 1 discordance → intervalle un peu plus long ; sans faute → intervalle nettement allongé. Un QCM est **ancré** après 3 réussites d'affilée avec un intervalle d'au moins 21 jours.
- **Types de questions** : réponse unique, réponses multiples (barème en discordances 1 / 0,5 / 0,2 / 0), QROC (réponse en un mot, sans tenir compte des accents ni des majuscules).
- **Administration** : QCM (création, modification, images), import depuis Claude, tags (Item 232, UE, matières…), banques, comptes.
- **Tags en lot** : Admin → QCM, coche plusieurs QCM (ou tous ceux filtrés) → *Modifier les tags*.
- **Fiches de cours** : PDF rangés par matière et chapitre, lisibles sur le site (Admin → Fiches pour en ajouter).
- **Mot de passe** : à la première connexion, chacun choisit le sien ; ensuite, clic sur son nom en haut à droite → *Mon compte*.
- **Rôles** : étudiant (s'entraîne), rédacteur (gère aussi le contenu : QCM, import, tags, banques), admin (gère en plus les comptes et les rôles).

## Mise en ligne (une seule fois, environ 15 minutes)

### 1. Supabase (base de données et comptes)

1. Crée un compte sur [supabase.com](https://supabase.com), puis **New project** (région : Paris ou Francfort). Note le mot de passe de la base.
2. **SQL Editor** → **New query** → colle le fichier `supabase/migrations/20261025000000_init.sql` → **Run**, puis fais de même avec `20261025010000_editor_role.sql` `20261025020000_course_sheets.sql` et `20261025030000_password_change.sql`.
3. **Authentication → Sign In / Providers → Email** : désactive **Allow new users to sign up**. Ainsi, personne ne peut créer de compte à part les admins.
4. Crée ton compte admin : **Authentication → Users → Add user → Create new user**.
   - Email : `lounis@ancrage.local` (ton identifiant suivi de `@ancrage.local`) ;
   - mot de passe de ton choix ;
   - coche **Auto Confirm User**.
5. Donne-toi le rôle admin : **SQL Editor** →
   ```sql
   update public.profiles set role = 'admin' where username = 'lounis';
   ```
6. Déploie la fonction de gestion des comptes :
   ```bash
   npx supabase login
   npx supabase functions deploy admin-users --project-ref <ID_DU_PROJET>
   ```
   L'ID du projet se trouve dans **Project Settings → General**.
7. Récupère l'**URL** et la clé **anon public** dans **Project Settings → API**.

### 2. Vercel (le site)

1. Crée un compte sur [vercel.com](https://vercel.com) avec ton compte GitHub.
2. **Add New → Project** → choisis ce dépôt.
3. Dans **Environment Variables**, ajoute :
   - `VITE_SUPABASE_URL` = l'URL Supabase ;
   - `VITE_SUPABASE_ANON_KEY` = la clé anon public.
4. **Deploy**. Le site est en ligne à l'adresse donnée par Vercel. Chaque modification poussée sur GitHub le met à jour automatiquement.

### 3. Ajouter les premiers QCM

Connecte-toi au site → **Admin → Importer** → choisis `seed/sqi-2024.json` et joins les images du dossier `seed/images` → **Importer**.

## Ajouter des QCM

- **Depuis le site** : Admin → QCM → *Nouveau QCM*. Le bouton *Enregistrer et nouveau* garde la banque, la source et les tags pour enchaîner une annale.
- **Avec Claude** : Admin → Importer → *Copier la consigne*, à coller dans Claude avec le PDF. Colle ensuite la réponse de Claude dans la page d'import, joins les images, vérifie l'aperçu et importe.
- **Depuis le terminal (Claude Code)** :
  ```bash
  SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npx vite-node scripts/import.ts fichier.json --images dossier-images
  ```
  La clé `service_role` (Project Settings → API) donne tous les droits : ne la mets jamais dans le site ni dans Git.

Le format d'import est décrit dans `src/lib/importFormat.ts`, et `seed/sqi-2024.json` en est un exemple complet.

## Développement

```bash
npm install
cp .env.example .env    # puis remplir avec les valeurs Supabase
npm run dev             # site en local
npm test                # tests unitaires (ancrage, notation, import)
npm run build:test && npm run test:e2e   # parcours complet dans un navigateur, contre un faux Supabase
```

### Organisation du code

| Dossier | Contenu |
| --- | --- |
| `src/lib/` | Logique pure, testée : `srs.ts` (ancrage FSRS), `scoring.ts` (notation), `importFormat.ts` (format d'import et consigne Claude) |
| `src/api/` | Accès aux données Supabase : `content.ts` (QCM, tags, banques, images), `progress.ts` (ancrage, historique), `users.ts` (comptes) |
| `src/study/StudySession.tsx` | Moteur de session commun aux trois modes |
| `src/components/` | Éléments d'interface réutilisables (`QuestionView`, `TagFilter`…) |
| `src/pages/` | Pages étudiant : accueil, mode libre et colle (`StudyPage`), ancrage |
| `src/admin/` | Pages d'administration |
| `src/styles/global.css` | Thème (couleurs en variables, mode sombre automatique) et styles |
| `supabase/` | Schéma SQL avec les droits d'accès, et fonction `admin-users` |
| `tests/` | Faux Supabase en mémoire et parcours de test Playwright |

Pour modifier un réglage de l'ancrage (seuil « ancré », rétention visée), tout est en haut de `src/lib/srs.ts`. Le barème des QCM est dans `src/lib/scoring.ts`.

### Sécurité

- Les droits sont appliqués par la base elle-même (Row Level Security) : un étudiant ne peut ni modifier le contenu ni voir la progression des autres, même en contournant le site.
- Les images des QCM sont dans un espace de stockage public en lecture (adresses aléatoires impossibles à deviner).
- Les comptes sont créés uniquement par la fonction `admin-users`, qui vérifie que l'appelant est admin.
