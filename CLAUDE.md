# La Médecine du Peuple (ex-« Ancrage QCM ») — notes pour Claude

Site de QCM de médecine (React + TypeScript + Vite, Supabase, hébergement Vercel). Voir README.md pour les fonctionnalités, l'organisation du code et la mise en ligne.

- Propriétaire : Lounis, étudiant en 3e année de médecine. Interface et textes en français.
- Vérifications avant de pousser : `npm run typecheck`, `npm test`, puis `npm run build:test && npm run test:e2e` (parcours Playwright contre le faux Supabase de `tests/fake-supabase.cjs`).
- Toute nouvelle requête Supabase utilisée par le site doit aussi être gérée par `tests/fake-supabase.cjs`.

## Communication

- Règle de Lounis (29/10) : chaque nouveauté créée avec l'IA (fonctionnalité, matière, annales converties…) doit être présentée dans un post Instagram, par exemple en « avant / après » (original flouté, en citant la source, puis le rendu sur le site). Idées et suivi sur la page Notion « Idées de contenus Instagram ».

## Mise en ligne — état au 25/10/2026

Projet Supabase : `hzkvshojykyidplzemsq` (URL `https://hzkvshojykyidplzemsq.supabase.co`). Le jeton d'accès est injecté par le proxy de l'environnement cloud sur `api.supabase.com` (pas de variable d'environnement à lire).

Fait :
- Schéma `supabase/migrations/20261025000000_init.sql` appliqué (via `POST /v1/projects/{ref}/database/query`).
- Fonction `admin-users` déployée (via `POST /v1/projects/{ref}/functions/deploy?slug=admin-users`, en multipart, sans la CLI).
- Compte admin `lounis` (`lounis@ancrage.local`) créé avec un mot de passe temporaire, transmis à Lounis.
- Annale SQI 2024 importée (23 QCM).
- Fiches de cours (migration `20261025020000_course_sheets.sql`) : table `course_sheets` + espace privé `fiches` (PDF, liens signés). Les PDF de cardiologie sont sur le Drive partagé par Amine Abdallahoui (`MÉDECINE/CARDIOLOGIE/D1/COURS`, sous-dossiers SEPI 1, SEPI 5, SEPI 6, ANGOR, CLAUDICO) ; le réseau de la session bloque le téléchargement depuis Drive, donc l'envoi se fait par Admin → Fiches.
- Changement de mot de passe (migration `20261025030000_password_change.sql`) : `profiles.must_change_password` (vrai à la création et après une réinitialisation par un admin) force le choix du mot de passe à la connexion ; page « Mon compte » (`/mot-de-passe`) via le nom en haut à droite.
- Rôle « rédacteur » (`editor`, migration `20261025010000_editor_role.sql`) appliqué : gère le contenu, pas les comptes. Lounis reste le seul admin.
- Accueil ludique (niveau, XP, grades de « Tahane » à « PU-PH », série) ; statistiques détaillées sur `/progression`.
- Quêtes du jour (migration `20261025040000_daily_quests.sql`, appliquée) : tables `quests`, `quest_claims`, `sheet_reads`, fonctions `daily_quests()` et `claim_quest()`.
- Boutique (migration `20261025050000_shop.sql`, appliquée) : `shop_items`, `purchases`, `equipment`, fonctions `coin_balance()`, `buy_item()`, `equip_item()`. Thèmes et images définitives à venir.
- Classement (migration `20261025060000_leaderboard.sql`, appliquée) : table `promos` (gérée dans Admin → Promos), `profiles.promo_id` et `profiles.leaderboard_visible`, fonctions `set_my_promo()`, `set_leaderboard_visible()`, `leaderboard(scope, period)`.
- Classement mensuel avec lots (migration `20261025070000_monthly_leaderboard.sql`, appliquée) : remise à zéro le 1er du mois (heure de Paris), table `leaderboard_prizes` (Admin → Promos et lots), gagnants du mois précédent affichés. Anti-triche : un QCM ne compte qu'une fois par jour (meilleure note).
- Dossiers progressifs (migration `20261026000000_case_files.sql`, appliquée) : table `case_files` (énoncé clinique), `questions.case_id` et `questions.case_step`, vue `questions_with_tags` recréée. Import via le bloc « dossiers » du JSON ; onglet S'entraîner → Dossiers (questions débloquées une à une) ; Admin → Dossiers. Ces questions sont exclues du mode libre et de la colle.
- Inscription par lien d'invitation (migration `20261026010000_invite_links.sql`, appliquée ; fonction `signup` déployée, `admin-users` redéployée) : page publique `/rejoindre/<code>`, table `invite_links` (Admin → Invitations), `profiles.first_name/last_name/contact_email/invite_code`. Lien « instagram » créé (promo au choix, illimité).
- Saisons du classement (`seasonOf` dans `src/lib/game.ts`) : octobre 2026 = échauffement sans lots, saison 1 = novembre 2026, puis une saison par mois. Côté affichage uniquement (la base garde le classement mensuel).
- Annales des profs (26/10) : banque « Annales des profs » = SQI cardio 2022 et 2023 (débriefs étudiants du Drive « DEBRIEF CARDIO », réponses du corrigé), 59 questions dont 4 dossiers progressifs (24 questions), images dans `qcm-images/annales/`. Tags Source « Annales des profs » et Annale « SQI Cardio 2022 » / « SQI Cardio 2023 ». Chaque question a un commentaire général et une explication par proposition (3 points du corrigé signalés « Point discuté »). SQI Cardio 2024 réimportée le 26/10 depuis `seed/sqi-2024.json` (23 questions, tag « SQI Cardio 2024 », images dans `qcm-images/annales/2024-*`), soit 82 questions au total. Pas de SQI 2021 disponible (dossier vide).
- Avatar Kylian (migration `20261027000000_avatar_kylian.sql`, appliquée) : premier cadre « avatar » (`style.emblemPos = 'avatar'`), l'emblème remplit le badge et le niveau passe dans une pastille ; dessin dans `src/components/Emblems.tsx`.
- Welcome pack (migration `20261027010000_welcome_pack.sql`, appliquée) : table `bonuses` (pièces offertes, comptées dans `coin_balance()`), cadre exclusif « Pionnier » (`cadre-pionnier`, hors vente, `style.exclusive`). Les 22 inscrits du 27/10 l'ont reçu ; le déclencheur `welcome_pack` sur `profiles` l'offre aux nouveaux jusqu'au 1er novembre 2026 (heure de Paris). Bannière sur l'accueil.
- Onglet « Communauté » (`src/components/StandingsHeader.tsx`) : sous-onglets Classement (`/classement`), Mon rang (`/rangs`) et Statistiques (`/progression`).
- Classement pour tous (migration `20261027020000_leaderboard_everyone.sql`, appliquée) : tous les joueurs visibles de la promo apparaissent, même à 0 XP ; les comptes sans promo ont été rangés dans « D1 2026-2027 » (seule promo).
- Plus d'option « se masquer » (migration `20261027030000_leaderboard_no_hiding.sql`, appliquée) : tous les inscrits apparaissent au classement de leur promo ; `set_leaderboard_visible` n'est plus appelable.
- Compte de démo « Dr Tachycarde » (`demo`) retiré du classement (migration `20261028000000_leaderboard_hide_demo.sql`, appliquée) : `profiles.leaderboard_visible = false` n'est plus réglable par les joueurs, seulement en base.
- Réponses conservées quand un QCM est supprimé (migration `20261028010000_attempts_keep_on_delete.sql`, appliquée le 27/10) : plus de clé étrangère `attempts.question_id` → `questions`, donc plus de suppression en cascade. L'XP des joueurs ne baisse plus quand une banque ou un QCM est supprimé. Contexte : le 27/10, la suppression de la banque « Annales des profs » (82 QCM) avait effacé les réponses correspondantes et fait baisser l'XP (non récupérable). Les annales sont à réimporter (SQI 2024 dans `seed/sqi-2024.json` ; SQI 2022 et 2023 depuis le Drive « DEBRIEF CARDIO », images toujours dans `qcm-images/annales/`).
- Annales cardio réimportées le 29/10 (banque « Annales des profs ») : SQI 2022 (36 questions, dont 2 dossiers progressifs de 7) et 2023 (23 questions, dont 2 dossiers de 6 et 4), refaites depuis le Drive public « DEBRIEF CARDIO » (`1bjlgwd7K0GfUHPU0imPjoWwtsOqzMr1h`), réponses des corrigés, explication par proposition (points discutés signalés) ; données dans `seed/sqi-cardio-2022-2023.json`. SQI 2024 réimportée depuis `seed/sqi-2024.json`. Tags UE « Appareil cardiovasculaire », Source « Faculté », Annales « SQI Cardio 2022/2023/2024 ». Sources « Annales des profs · SQI Cardiologie <année> ». Le même Drive contient aussi des photos d'une SQI 2021 (non importée). Données de la SQI infectio 2024 dans `seed/sqi-infectio-2024/`.
- Infectiologie (29/10) : 484 QCM d'entraînement générés par Claude (PDF d'Amine, 11 chapitres), sans banque, source « Infectiologie · <chapitre> », tags UE « Infectiologie », Matière (Bactériologie, Parasitologie-Mycologie, Virologie), SEPI « Infectio · SEPI 3/4/7 », Chapitre, Source « Claude ». SQI infectio 2024 (dossier Drive public de la corpo « infectio ») : 44 questions dans la banque « Annales des profs » (4 dossiers progressifs + 8 questions de viro isolées), tags Source « Faculté » et Annales « SQI Infectio 2024 » ; commentaire général tiré du débrief étudiant et explication par proposition (ajoutée le 29/10, 2 « Point discuté » : VRS vaccin, parvovirus item A). Fiches d'infectio (29/10) : 33 PDF du Drive d'Amine (`MÉDECINE/DERMATOLOGIE-INFECTIOLOGIE/D1/COURS`, SEPI 1, 3, 4, 6, 7, 12 ; SEPI 2 = dermato non importé), matière « Infectiologie ». Ce dossier et le dossier « infectio » de la corpo sont partagés par lien : téléchargement direct possible via `drive.usercontent.google.com/download?id=<id>&export=download&confirm=t`.
- Site en ligne sur Vercel : https://la-m-decine-du-peuple-kjcr.vercel.app (connexion de Lounis vérifiée côté Supabase). Le réseau de l'environnement cloud bloque ce domaine tant qu'il n'est pas ajouté aux domaines autorisés.

Reste à faire :
1. Désactiver l'inscription libre de Supabase (toujours ouverte au 26/10) : le jeton n'a pas le droit `project_admin_write`, Lounis doit le faire dans le tableau de bord (Authentication → Sign In / Providers → « Allow new users to sign up »). Sans effet sur les liens d'invitation, qui passent par la fonction `signup`.
2. Lounis change son mot de passe temporaire (le site le lui demandera à sa prochaine connexion).
3. Supprimer le jeton Supabase une fois le site en ligne.
4. Prochaine étape demandée par Lounis (27/10) : importer les annales UNESS (plateforme de la fac) dans le site, sur le modèle des annales des profs (banque, tags Source/Annale, explications par proposition). UNESS demande une connexion : Lounis doit fournir les annales (export, captures ou PDF).

La clé `service_role` (récupérée via `GET /v1/projects/{ref}/api-keys?reveal=true`) ne doit jamais être écrite dans Git.
