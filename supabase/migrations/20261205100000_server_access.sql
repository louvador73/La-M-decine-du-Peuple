-- Accès vérifié côté serveur (05/12, demande de Lounis : sécurité avant la refonte).
-- 1) Les QCM et les dossiers étaient lisibles SANS connexion (politiques « to public » : la clé anon du site suffisait).
-- 2) Le Mode Hess n'était contrôlé que dans le navigateur : on applique les mêmes règles en base.
--    Accès complet = my_access().exempt non nul (équipe, donateur, P2, adhérent) ou avant le début du Mode Hess.
--    Sinon : QCM isolés d'annales seulement, PDF de la 1re fiche de chaque matière (même règle que hessSheetIds)
--    et des articles de dossiers (lien du partiel de LCA), pas de cartes des paquets officiels de flashcards.

create or replace function public.has_full_access()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    now() < coalesce((public.my_access()->>'hess_from')::timestamptz, timestamptz '2026-11-30 00:00 Europe/Paris')
    or (public.my_access()->>'exempt') is not null);
$$;

-- QCM ouverts en Mode Hess : QCM isolés portant un tag de catégorie « Annales ».
create or replace function public.free_question_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select distinct qt.question_id from question_tags qt
  join tags t on t.id = qt.tag_id and t.category = 'Annales'
  join questions q on q.id = qt.question_id and q.case_id is null;
$$;

-- PDF ouverts en Mode Hess : 1re fiche (SEPI le plus petit, puis chapitre, puis titre) de chaque matière, et articles de dossiers.
create or replace function public.free_file_paths()
returns setof text language sql stable security definer set search_path = public as $$
  (select distinct on (subject) file_path from course_sheets
  order by subject,
    coalesce((regexp_match(coalesce(chapter, ''), '^SEPI (\d+)$'))[1]::int, 2147483647),
    chapter collate "C", title collate "C")
  union
  select article_path from case_files where article_path is not null;
$$;

revoke execute on function public.has_full_access(), public.free_question_ids(), public.free_file_paths() from anon, public;
grant execute on function public.has_full_access(), public.free_question_ids(), public.free_file_paths() to authenticated;

-- QCM
drop policy if exists "qcm lisibles" on public.questions;
create policy "qcm lisibles" on public.questions for select to authenticated using (
  (select public.can_edit())
  or (
    (case_id is null or not (case_id in (select public.closed_case_ids())))
    and ((select public.has_full_access()) or id in (select public.free_question_ids()))
  )
);

-- Dossiers : plus de lecture sans connexion (conditions inchangées).
drop policy if exists "dossiers lisibles" on public.case_files;
create policy "dossiers lisibles" on public.case_files for select to authenticated using (
  (select public.can_edit())
  or (((beta_testers is null) or (cardinality(beta_testers) = 0) or ((select auth.uid()) = any (beta_testers)))
      and ((available_from is null) or (available_from <= now())))
);

-- PDF des fiches et des articles
drop policy if exists "fiches pdf lisibles" on storage.objects;
create policy "fiches pdf lisibles" on storage.objects for select to authenticated using (
  bucket_id = 'fiches' and (
    (select public.has_full_access()) or (select public.can_edit())
    or name in (select public.free_file_paths())
  )
);

-- Flashcards : cartes des paquets officiels réservées à l'accès complet ; ses propres paquets toujours.
drop policy if exists "cartes visibles" on public.flash_cards;
create policy "cartes visibles" on public.flash_cards for select to authenticated using (
  exists (select 1 from public.flash_decks d where d.id = flash_cards.deck_id
          and (d.owner = (select auth.uid()) or (d.owner is null and (select public.has_full_access()))))
);

create or replace function public.flash_session(p_deck uuid)
 returns table(id uuid, pos integer, front text, back text, stability double precision, difficulty double precision, due timestamp with time zone, last_review timestamp with time zone, ivl integer, reps integer, lapses integer, suspended boolean, subdeck text)
 language sql stable security definer set search_path to 'public'
as $function$
  select c.id, c.position, c.front, c.back, r.stability, r.difficulty, r.due, r.last_review, r.interval, r.reps, r.lapses,
         exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid()), c.subdeck
  from flash_cards c
  join flash_decks d on d.id = c.deck_id and (d.owner = auth.uid() or (d.owner is null and public.has_full_access()))
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where c.deck_id = p_deck and auth.uid() is not null
  order by c.position, c.created_at;
$function$;
