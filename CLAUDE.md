# Ancrage QCM — notes pour Claude

Site de QCM de médecine (React + TypeScript + Vite, Supabase, hébergement Vercel). Voir README.md pour les fonctionnalités, l'organisation du code et la mise en ligne.

- Propriétaire : Lounis, étudiant en 3e année de médecine. Interface et textes en français.
- Vérifications avant de pousser : `npm run typecheck`, `npm test`, puis `npm run build:test && npm run test:e2e` (parcours Playwright contre le faux Supabase de `tests/fake-supabase.cjs`).
- Toute nouvelle requête Supabase utilisée par le site doit aussi être gérée par `tests/fake-supabase.cjs`.

## Mise en ligne — état au 25/10/2026

Fait : code sur GitHub (branche `main`).

À faire, dans cet ordre (le jeton est lu dans la variable d'environnement `SUPABASE_ACCESS_TOKEN`) :

1. Appliquer `supabase/migrations/20261025000000_init.sql` sur le projet, via l'API Management (`POST /v1/projects/{ref}/database/query`).
2. Désactiver l'inscription libre (`PATCH /v1/projects/{ref}/config/auth`, `disable_signup: true`).
3. Déployer la fonction `supabase/functions/admin-users` (`npx supabase functions deploy admin-users --project-ref {ref}`).
4. Créer le compte admin `lounis` (email `lounis@ancrage.local`) avec un mot de passe temporaire, le passer admin, et donner le mot de passe à Lounis pour qu'il le change.
5. Importer l'annale : `npm run import -- seed/sqi-2024.json --images seed/images` (avec `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`, récupérée via `GET /v1/projects/{ref}/api-keys`, jamais écrite dans Git).
6. Donner à Lounis l'URL et la clé anon à mettre dans Vercel (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), puis vérifier le site en ligne.
