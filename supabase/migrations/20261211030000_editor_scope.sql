-- Rédacteurs limités à l'année de leur promo (11/12, demande de Lounis : « un rédacteur P2 n'a accès qu'au contenu P2,
-- les QCM des P2… et pareil pour les rédacteurs des autres promos »).
-- Année d'un rédacteur = celle de sa promo, plus ses UE archivées (« P2 » → « P2 », « P2-archive »). Les années en plus
-- (`profiles.extra_levels`) ouvrent la lecture, pas la rédaction. Rédacteur sans promo : rien. L'admin garde tout.
-- Un contenu appartient à l'année de ses tags UE (`tags.level`, « D1,P2 » = les deux) : un QCM est modifiable si tous
-- ses tags UE sont de l'année du rédacteur (même règle que `scopeLibrary` côté site). La lecture ne change pas.

create or replace function public.editor_levels() returns text[]
language sql stable security definer set search_path = public as $$
  select case when p.role = 'editor' and pr.level is not null then array[pr.level, pr.level || '-archive']
              else '{}'::text[] end
  from profiles p left join promos pr on pr.id = p.promo_id where p.id = auth.uid();
$$;

-- Vrai si le compte peut rédiger le contenu d'une UE de cette année.
create or replace function public.level_editable(p_level text) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or (can_edit() and p_level is not null
    and string_to_array(replace(p_level, ' ', ''), ',') && coalesce(editor_levels(), '{}'));
$$;

create or replace function public.question_editable(p_question uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or (can_edit() and not exists (
    select 1 from question_tags qt join tags t on t.id = qt.tag_id
    where qt.question_id = p_question and t.category = 'UE' and not level_editable(t.level)));
$$;

-- Tag que le rédacteur peut poser sur un QCM : tout tag qui n'est pas une UE, ou une UE de son année.
create or replace function public.tag_assignable(p_tag uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select can_edit() and exists (select 1 from tags t where t.id = p_tag and (t.category <> 'UE' or level_editable(t.level)));
$$;

-- Tag modifiable ou supprimable : une UE de son année, ou un autre tag dont tous les QCM sont de son année.
create or replace function public.tag_editable(p_tag uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or (can_edit() and exists (select 1 from tags t where t.id = p_tag and
    case when t.category = 'UE' then level_editable(t.level)
         else not exists (select 1 from question_tags qt where qt.tag_id = p_tag and not question_editable(qt.question_id)) end));
$$;

create or replace function public.case_editable(p_case uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or (can_edit() and not exists (
    select 1 from questions q where q.case_id = p_case and not question_editable(q.id)));
$$;

-- Banque partagée entre plusieurs années (« Annales des profs ») : seul l'admin la renomme ou la supprime.
create or replace function public.bank_editable(p_bank uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or (can_edit()
    and not exists (select 1 from questions q where q.bank_id = p_bank and not question_editable(q.id))
    and not exists (select 1 from case_files c where c.bank_id = p_bank and not case_editable(c.id)));
$$;

-- Fiches (matière = nom de l'UE) et paquets officiels de flashcards (UE du paquet).
create or replace function public.subject_editable(p_subject text) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or exists (select 1 from tags t where t.category = 'UE' and t.name = p_subject and level_editable(t.level));
$$;

create or replace function public.ue_tag_editable(p_tag uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or exists (select 1 from tags t where t.id = p_tag and t.category = 'UE' and level_editable(t.level));
$$;

-- Inscrit dont le rédacteur traite les retours : de son année (sans promo = D1).
create or replace function public.user_in_editor_scope(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or (can_edit() and exists (
    select 1 from profiles p left join promos pr on pr.id = p.promo_id
    where p.id = p_user and level_editable(coalesce(pr.level, 'D1'))));
$$;

revoke execute on function public.editor_levels(), public.level_editable(text), public.question_editable(uuid),
  public.tag_assignable(uuid), public.tag_editable(uuid), public.case_editable(uuid), public.bank_editable(uuid),
  public.subject_editable(text), public.ue_tag_editable(uuid), public.user_in_editor_scope(uuid) from public, anon;

-- QCM
drop policy if exists "qcm admin" on public.questions;
create policy "qcm ajout" on public.questions for insert to authenticated
  with check (can_edit() and (case_id is null or case_editable(case_id)));
create policy "qcm modif" on public.questions for update to authenticated
  using (question_editable(id)) with check (question_editable(id) and (case_id is null or case_editable(case_id)));
create policy "qcm suppression" on public.questions for delete to authenticated using (question_editable(id));

-- Tags des QCM
drop policy if exists "tags de qcm admin" on public.question_tags;
create policy "tags de qcm ajout" on public.question_tags for insert to authenticated
  with check (question_editable(question_id) and tag_assignable(tag_id));
create policy "tags de qcm modif" on public.question_tags for update to authenticated
  using (question_editable(question_id)) with check (question_editable(question_id) and tag_assignable(tag_id));
create policy "tags de qcm suppression" on public.question_tags for delete to authenticated using (question_editable(question_id));

-- Tags
drop policy if exists "tags admin" on public.tags;
create policy "tags ajout" on public.tags for insert to authenticated
  with check (can_edit() and (category <> 'UE' or level_editable(level)));
create policy "tags modif" on public.tags for update to authenticated
  using (tag_editable(id)) with check (can_edit() and (category <> 'UE' or level_editable(level)));
create policy "tags suppression" on public.tags for delete to authenticated using (tag_editable(id));

-- Banques
drop policy if exists "banques admin" on public.banks;
create policy "banques ajout" on public.banks for insert to authenticated with check (can_edit());
create policy "banques modif" on public.banks for update to authenticated using (bank_editable(id)) with check (can_edit());
create policy "banques suppression" on public.banks for delete to authenticated using (bank_editable(id));

-- Dossiers progressifs
drop policy if exists "dossiers rédaction" on public.case_files;
create policy "dossiers ajout" on public.case_files for insert to authenticated with check (can_edit());
create policy "dossiers modif" on public.case_files for update to authenticated using (case_editable(id)) with check (can_edit());
create policy "dossiers suppression" on public.case_files for delete to authenticated using (case_editable(id));

-- Fiches de cours
drop policy if exists "fiches rédaction" on public.course_sheets;
create policy "fiches rédaction" on public.course_sheets for all to authenticated
  using (subject_editable(subject)) with check (subject_editable(subject));

drop policy if exists "fiches pdf suppression" on storage.objects;
drop policy if exists "fiches pdf modif" on storage.objects;
create policy "fiches pdf suppression" on storage.objects for delete to authenticated
  using (bucket_id = 'fiches' and can_edit()
    and not exists (select 1 from public.course_sheets cs where cs.file_path = objects.name and not public.subject_editable(cs.subject))
    and not exists (select 1 from public.case_files c where c.article_path = objects.name and not public.case_editable(c.id)));
create policy "fiches pdf modif" on storage.objects for update to authenticated
  using (bucket_id = 'fiches' and can_edit()
    and not exists (select 1 from public.course_sheets cs where cs.file_path = objects.name and not public.subject_editable(cs.subject))
    and not exists (select 1 from public.case_files c where c.article_path = objects.name and not public.case_editable(c.id)));

-- Atlas ECG (cardiologie, D1)
drop policy if exists "ecg rédaction" on public.ecg_cards;
create policy "ecg rédaction" on public.ecg_cards for all to authenticated
  using (level_editable('D1')) with check (level_editable('D1'));

-- Paquets officiels de flashcards : ceux de l'UE de son année
create or replace function public.flash_deck_writable(p_deck uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from flash_decks d where d.id = p_deck
    and (d.owner = auth.uid() or (d.owner is null and ue_tag_editable(d.ue_tag_id))));
$$;
drop policy if exists "créer un paquet" on public.flash_decks;
drop policy if exists "modifier un paquet" on public.flash_decks;
drop policy if exists "supprimer un paquet" on public.flash_decks;
create policy "créer un paquet" on public.flash_decks for insert to authenticated
  with check (owner = (select auth.uid()) or (owner is null and ue_tag_editable(ue_tag_id)));
create policy "modifier un paquet" on public.flash_decks for update to authenticated
  using (owner = (select auth.uid()) or (owner is null and ue_tag_editable(ue_tag_id)))
  with check (owner = (select auth.uid()) or (owner is null and ue_tag_editable(ue_tag_id)));
create policy "supprimer un paquet" on public.flash_decks for delete to authenticated
  using (owner = (select auth.uid()) or (owner is null and ue_tag_editable(ue_tag_id)));

-- Signalements : ceux des QCM de son année
drop policy if exists "signalement : lecture" on public.question_reports;
drop policy if exists "signalement : traitement" on public.question_reports;
create policy "signalement : lecture" on public.question_reports for select to authenticated
  using (user_id = (select auth.uid()) or ((select can_edit()) and question_editable(question_id)));
create policy "signalement : traitement" on public.question_reports for update to authenticated
  using (question_editable(question_id)) with check (question_editable(question_id));

-- Retours et questionnaire : ceux des inscrits de son année
drop policy if exists "retour : lecture" on public.feedback;
drop policy if exists "retour : traitement" on public.feedback;
create policy "retour : lecture" on public.feedback for select to authenticated
  using (user_id = (select auth.uid()) or ((select can_edit()) and user_in_editor_scope(user_id)));
create policy "retour : traitement" on public.feedback for update to authenticated
  using (user_in_editor_scope(user_id)) with check (user_in_editor_scope(user_id));

drop policy if exists "survey_read" on public.survey_responses;
create policy "survey_read" on public.survey_responses for select to authenticated
  using (user_id = (select auth.uid()) or ((select can_edit()) and user_in_editor_scope(user_id)));

-- Fins de saison : celles des promos de son année
drop policy if exists "season_ends_read" on public.season_ends;
drop policy if exists "season_results_read" on public.season_results;
create policy "season_ends_read" on public.season_ends for select to authenticated
  using (promo_id = (select p.promo_id from profiles p where p.id = (select auth.uid()))
    or promo_id in (select pr.id from promos pr where level_editable(pr.level)));
create policy "season_results_read" on public.season_results for select to authenticated
  using (promo_id = (select p.promo_id from profiles p where p.id = (select auth.uid()))
    or promo_id in (select pr.id from promos pr where level_editable(pr.level)));

-- Pass de combat : un rédacteur suit l'année de sa promo (un rédacteur P2 a le Parcours) ; seul l'admin voit tout.
create or replace function public.pass_allowed(p_user uuid, s pass_seasons) returns boolean
language sql stable security definer set search_path = public as $$
  select s.levels is null
    or exists (select 1 from profiles p left join promos pr on pr.id = p.promo_id
               where p.id = p_user and (p.role = 'admin' or coalesce(pr.level, 'D1') = any (s.levels)));
$$;
