-- Contributions des étudiants (15/12, demande de Lounis : « que les étudiants sentent que c'est leur site ») :
-- 1. proposer une question, relue par un rédacteur de l'année, puis publiée avec « Proposée par <pseudo>, <année> » ;
-- 2. partager un paquet de flashcards avec la communauté (classement des plus suivis) ;
-- 3. relecteurs visibles : badge « Relecteur » sur la carte joueur et page « L'équipe ».
-- Lounis (admin) reste anonyme : il n'apparaît ni dans l'équipe ni comme relecteur.

-- 1. Propositions de questions ---------------------------------------------------------------

alter table public.questions add column if not exists proposed_by uuid references public.profiles(id) on delete set null;

create table if not exists public.question_proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  ue_tag_id uuid not null references public.tags(id) on delete cascade,
  sepi_tag_id uuid references public.tags(id) on delete set null,
  type text not null check (type in ('single', 'multiple')),
  stem text not null check (length(stem) between 10 and 3000),
  options jsonb not null,
  explanation text check (explanation is null or length(explanation) <= 4000),
  anonymous boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  review_note text,
  question_id uuid references public.questions(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists question_proposals_user on public.question_proposals(user_id, created_at desc);
create index if not exists question_proposals_status on public.question_proposals(status, created_at);
alter table public.question_proposals enable row level security;
-- Tout passe par les fonctions ci-dessous ; lecture directe : les siennes, ou celles de son année pour un rédacteur.
drop policy if exists "propositions visibles" on public.question_proposals;
create policy "propositions visibles" on public.question_proposals for select to authenticated
  using (user_id = (select auth.uid()) or exists (select 1 from public.tags t where t.id = ue_tag_id and public.level_editable(t.level)));

-- Propositions (5 à 6 propositions A…F) : [{key, text, correct, explanation}] → vérifiées ici.
create or replace function public.check_proposal_options(p_type text, p_options jsonb)
returns jsonb language plpgsql immutable set search_path = public as $$
declare
  n int := coalesce(jsonb_array_length(p_options), 0);
  good int := 0;
  o jsonb;
  out jsonb := '[]'::jsonb;
  i int := 0;
begin
  if jsonb_typeof(p_options) <> 'array' or n < 2 or n > 6 then raise exception 'Il faut entre 2 et 6 propositions.'; end if;
  for o in select * from jsonb_array_elements(p_options) loop
    if length(trim(coalesce(o->>'text', ''))) = 0 then raise exception 'Une proposition est vide.'; end if;
    if length(o->>'text') > 600 or length(coalesce(o->>'explanation', '')) > 1500 then raise exception 'Une proposition est trop longue.'; end if;
    if coalesce((o->>'correct')::boolean, false) then good := good + 1; end if;
    out := out || jsonb_build_object('key', chr(65 + i), 'text', trim(o->>'text'),
      'correct', coalesce((o->>'correct')::boolean, false), 'explanation', nullif(trim(coalesce(o->>'explanation', '')), ''));
    i := i + 1;
  end loop;
  if good = 0 then raise exception 'Coche au moins une bonne réponse.'; end if;
  if p_type = 'single' and good <> 1 then raise exception 'Une question à réponse unique a exactement une bonne réponse.'; end if;
  return out;
end $$;

-- Un étudiant propose une question d'une UE de son année (10 propositions en attente au plus).
create or replace function public.submit_proposal(p_ue uuid, p_sepi uuid, p_type text, p_stem text, p_options jsonb, p_explanation text, p_anonymous boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  lvl text := (select pr.level from profiles p join promos pr on pr.id = p.promo_id where p.id = me);
  extra text[] := coalesce((select extra_levels from profiles where id = me), '{}');
  ue_level text;
  new_id uuid;
begin
  if me is null then raise exception 'Connecte-toi pour proposer une question.'; end if;
  select level into ue_level from tags where id = p_ue and category = 'UE';
  if ue_level is null then raise exception 'Matière inconnue.'; end if;
  if not (is_admin() or string_to_array(replace(ue_level, ' ', ''), ',') && (array[coalesce(lvl, 'D1')] || extra)) then
    raise exception 'Tu ne peux proposer des questions que dans les matières de ton année.';
  end if;
  if p_sepi is not null and not exists (select 1 from tags where id = p_sepi and category = 'SEPI') then raise exception 'SEPI inconnu.'; end if;
  if (select count(*) from question_proposals where user_id = me and status = 'pending') >= 10 then
    raise exception 'Tu as déjà 10 questions en attente de relecture : attends qu''elles soient relues.';
  end if;
  insert into question_proposals (user_id, ue_tag_id, sepi_tag_id, type, stem, options, explanation, anonymous)
  values (me, p_ue, p_sepi, p_type, trim(p_stem), check_proposal_options(p_type, p_options), nullif(trim(coalesce(p_explanation, '')), ''), coalesce(p_anonymous, false))
  returning id into new_id;
  return new_id;
end $$;

-- Mes propositions (statut, mot du relecteur).
create or replace function public.my_proposals()
returns table (id uuid, ue text, sepi text, type text, stem text, options jsonb, explanation text, anonymous boolean,
               status text, review_note text, question_id uuid, created_at timestamptz, reviewed_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, u.name, s.name, p.type, p.stem, p.options, p.explanation, p.anonymous, p.status, p.review_note, p.question_id, p.created_at, p.reviewed_at
  from question_proposals p join tags u on u.id = p.ue_tag_id left join tags s on s.id = p.sepi_tag_id
  where p.user_id = auth.uid() order by p.created_at desc limit 50;
$$;

-- Propositions à relire : celles des UE que le rédacteur peut écrire (admin : toutes).
create or replace function public.list_proposals(p_status text)
returns table (id uuid, author text, author_level text, ue_tag_id uuid, ue text, sepi_tag_id uuid, sepi text, type text, stem text,
               options jsonb, explanation text, anonymous boolean, status text, review_note text, question_id uuid, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, coalesce(nullif(pf.display_name, ''), pf.username), pr.level, p.ue_tag_id, u.name, p.sepi_tag_id, s.name, p.type, p.stem,
         p.options, p.explanation, p.anonymous, p.status, p.review_note, p.question_id, p.created_at
  from question_proposals p
  join tags u on u.id = p.ue_tag_id
  left join tags s on s.id = p.sepi_tag_id
  join profiles pf on pf.id = p.user_id
  left join promos pr on pr.id = pf.promo_id
  where can_edit() and level_editable(u.level) and p.status = p_status
  order by p.created_at limit 200;
$$;

-- Tags créés une fois : origine « Proposé par les étudiants » (filtre de S'entraîner) et difficulté « Moyen ».
insert into public.tags (name, category, color)
select 'Proposé par les étudiants', 'Source', '#0f766e'
where not exists (select 1 from public.tags where name = 'Proposé par les étudiants' and category = 'Source');

-- Le rédacteur valide (avec ses retouches) ou refuse. Validée : la question est publiée avec ses tags et le crédit.
create or replace function public.review_proposal(p_id uuid, p_accept boolean, p_note text,
  p_stem text default null, p_type text default null, p_options jsonb default null, p_explanation text default null, p_sepi uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  pr question_proposals;
  ue_level text;
  q uuid;
  typ text;
  ue_name text;
begin
  select * into pr from question_proposals where id = p_id for update;
  if pr.id is null then raise exception 'Proposition introuvable.'; end if;
  select level, name into ue_level, ue_name from tags where id = pr.ue_tag_id;
  if not (can_edit() and level_editable(ue_level)) then raise exception 'Seuls les rédacteurs de cette année relisent ces questions.'; end if;
  if pr.status <> 'pending' then raise exception 'Cette proposition a déjà été relue.'; end if;
  if not p_accept then
    if length(trim(coalesce(p_note, ''))) < 3 then raise exception 'Explique en quelques mots pourquoi la question est refusée.'; end if;
    update question_proposals set status = 'rejected', review_note = trim(p_note), reviewed_by = auth.uid(), reviewed_at = now() where id = p_id;
    return null;
  end if;
  typ := coalesce(p_type, pr.type);
  if typ not in ('single', 'multiple') then raise exception 'Type de question inconnu.'; end if;
  insert into questions (bank_id, type, stem, image_url, options, accepted_answers, explanation, source, created_by, proposed_by)
  values (null, typ, trim(coalesce(p_stem, pr.stem)), null, check_proposal_options(typ, coalesce(p_options, pr.options)), '{}',
          nullif(trim(coalesce(p_explanation, pr.explanation, '')), ''), 'Proposition d''étudiant · ' || ue_name, auth.uid(),
          case when pr.anonymous then null else pr.user_id end)
  returning id into q;
  insert into question_tags (question_id, tag_id)
  select q, t from unnest(array[
      pr.ue_tag_id, coalesce(p_sepi, pr.sepi_tag_id),
      (select id from tags where name = 'Proposé par les étudiants' and category = 'Source' limit 1),
      (select id from tags where name = 'Moyen' and category = 'Difficulté' limit 1)]) t
  where t is not null on conflict do nothing;
  update question_proposals set status = 'accepted', review_note = nullif(trim(coalesce(p_note, '')), ''), question_id = q,
    sepi_tag_id = coalesce(p_sepi, sepi_tag_id), reviewed_by = auth.uid(), reviewed_at = now() where id = p_id;
  return q;
end $$;

-- « Proposée par <pseudo>, <année> » sous la correction (null : question pas proposée, ou auteur anonyme).
create or replace function public.question_credit(p_question uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', coalesce(nullif(pf.display_name, ''), pf.username), 'level', pr.level, 'id', pf.id)
  from questions q join profiles pf on pf.id = q.proposed_by left join promos pr on pr.id = pf.promo_id
  where q.id = p_question and auth.uid() is not null;
$$;

-- 2. Paquets de flashcards partagés ------------------------------------------------------------

alter table public.flash_decks add column if not exists shared boolean not null default false;
alter table public.flash_decks add column if not exists shared_at timestamptz;
create index if not exists flash_decks_shared on public.flash_decks(shared) where shared;

drop policy if exists "paquets visibles" on public.flash_decks;
create policy "paquets visibles" on public.flash_decks for select to authenticated
  using (owner is null or owner = (select auth.uid()) or shared);

drop policy if exists "cartes visibles" on public.flash_cards;
create policy "cartes visibles" on public.flash_cards for select to authenticated
  using (exists (select 1 from public.flash_decks d where d.id = flash_cards.deck_id
    and (d.owner is null or d.owner = (select auth.uid()) or d.shared)));

drop policy if exists "mes paquets ajoutés" on public.flash_follows;
create policy "mes paquets ajoutés" on public.flash_follows for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.flash_decks d where d.id = flash_follows.deck_id
    and (d.owner is null or (d.shared and d.owner <> (select auth.uid())))));

create or replace function public.flash_deck_stats()
returns table(deck_id uuid, cards integer, seen integer, due integer)
language sql stable security definer set search_path = public as $$
  with tomorrow as (select ((paris_today() + 1)::timestamp at time zone 'Europe/Paris') as t)
  select d.id, count(c.id)::integer, count(r.card_id)::integer,
         count(r.card_id) filter (where r.due < tomorrow.t)::integer
  from flash_decks d cross join tomorrow
  left join flash_cards c on c.deck_id = d.id
    and not exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid())
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where auth.uid() is not null and (d.owner is null or d.owner = auth.uid() or d.shared)
  group by d.id;
$$;

create or replace function public.flash_subdeck_stats()
returns table(deck_id uuid, subdeck text, cards integer, seen integer, due integer)
language sql stable security definer set search_path = public as $$
  with tomorrow as (select ((paris_today() + 1)::timestamp at time zone 'Europe/Paris') as t)
  select c.deck_id, c.subdeck, count(*)::integer, count(r.card_id)::integer,
         count(r.card_id) filter (where r.due < tomorrow.t)::integer
  from flash_cards c cross join tomorrow
  join flash_decks d on d.id = c.deck_id and (d.owner is null or d.owner = auth.uid() or d.shared)
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where auth.uid() is not null and c.subdeck is not null
    and not exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid())
  group by c.deck_id, c.subdeck;
$$;

create or replace function public.flash_session(p_deck uuid)
returns table(id uuid, pos integer, front text, back text, stability double precision, difficulty double precision, due timestamptz,
              last_review timestamptz, ivl integer, reps integer, lapses integer, suspended boolean, subdeck text)
language sql stable security definer set search_path = public as $$
  select c.id, c.position, c.front, c.back, r.stability, r.difficulty, r.due, r.last_review, r.interval, r.reps, r.lapses,
         exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid()), c.subdeck
  from flash_cards c
  join flash_decks d on d.id = c.deck_id and (d.owner = auth.uid() or d.owner is null or d.shared)
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where c.deck_id = p_deck and auth.uid() is not null
  order by c.position, c.created_at;
$$;

-- Partager (au moins 10 cartes, matière obligatoire) ou retirer son paquet ; un rédacteur de l'année peut le retirer (modération).
create or replace function public.set_deck_shared(p_deck uuid, p_shared boolean, p_ue uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare d flash_decks;
begin
  select * into d from flash_decks where id = p_deck;
  if d.id is null or d.owner is null then raise exception 'Paquet introuvable.'; end if;
  if d.owner <> auth.uid() then
    if p_shared or not (can_edit() and (d.ue_tag_id is null or ue_tag_editable(d.ue_tag_id))) then raise exception 'Ce n''est pas ton paquet.'; end if;
  end if;
  if p_shared then
    if (select count(*) from flash_cards where deck_id = p_deck) < 10 then raise exception 'Un paquet partagé doit avoir au moins 10 cartes.'; end if;
    if coalesce(p_ue, d.ue_tag_id) is null or not exists (select 1 from tags where id = coalesce(p_ue, d.ue_tag_id) and category = 'UE') then
      raise exception 'Choisis la matière du paquet.';
    end if;
    update flash_decks set shared = true, shared_at = coalesce(shared_at, now()), ue_tag_id = coalesce(p_ue, ue_tag_id) where id = p_deck;
  else
    update flash_decks set shared = false where id = p_deck;
    delete from flash_follows where deck_id = p_deck;
  end if;
end $$;

-- Paquets de la communauté : auteur, année, cartes et nombre d'inscrits qui l'ont ajouté.
create or replace function public.community_decks()
returns table (id uuid, title text, description text, ue_tag_id uuid, author text, author_id uuid, author_level text,
               cards integer, followers integer, shared_at timestamptz)
language sql stable security definer set search_path = public as $$
  select d.id, d.title, d.description, d.ue_tag_id, coalesce(nullif(pf.display_name, ''), pf.username), pf.id, pr.level,
         (select count(*)::int from flash_cards c where c.deck_id = d.id),
         (select count(*)::int from flash_follows f where f.deck_id = d.id),
         d.shared_at
  from flash_decks d join profiles pf on pf.id = d.owner left join promos pr on pr.id = pf.promo_id
  where d.shared and auth.uid() is not null;
$$;

-- 3. Relecteurs et équipe ----------------------------------------------------------------------

-- Page « L'équipe » : les relecteurs (rédacteurs) par promo, et les étudiants dont des questions ont été publiées.
create or replace function public.team_page()
returns jsonb language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null then null else jsonb_build_object(
    'reviewers', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', coalesce(nullif(p.display_name, ''), p.username),
        'promo', pr.name, 'level', pr.level, 'filiere', pr.filiere) order by pr.level nulls last, lower(coalesce(nullif(p.display_name, ''), p.username)))
      from profiles p left join promos pr on pr.id = p.promo_id where p.role = 'editor'), '[]'::jsonb),
    'contributors', coalesce((select jsonb_agg(x order by (x->>'questions')::int desc, x->>'name') from (
        select jsonb_build_object('id', p.id, 'name', coalesce(nullif(p.display_name, ''), p.username), 'level', pr.level,
          'questions', count(*)) x
        from questions q join profiles p on p.id = q.proposed_by left join promos pr on pr.id = p.promo_id
        where p.role <> 'admin' group by p.id, pr.level order by count(*) desc limit 30) s), '[]'::jsonb),
    'sharers', coalesce((select jsonb_agg(x order by (x->>'followers')::int desc) from (
        select jsonb_build_object('id', p.id, 'name', coalesce(nullif(p.display_name, ''), p.username), 'level', pr.level,
          'decks', count(distinct d.id), 'followers', count(f.user_id)) x
        from flash_decks d join profiles p on p.id = d.owner left join promos pr on pr.id = p.promo_id
        left join flash_follows f on f.deck_id = d.id
        where d.shared and p.role <> 'admin' group by p.id, pr.level order by count(f.user_id) desc limit 30) s), '[]'::jsonb))
  end;
$$;

-- Carte joueur : + « Relecteur », questions publiées et paquets partagés.
create or replace function public.player_card(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  p public.profiles;
  month_start timestamptz := date_trunc('month', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris';
  result jsonb;
begin
  select * into p from public.profiles where id = p_user;
  if me is null or p.id is null then return null; end if;
  if not (p.id = me or public.is_admin()
    or (p.leaderboard_visible and p.promo_id is not null and p.promo_id = (select promo_id from public.profiles where id = me))
    or exists (select 1 from public.friendships f where f.accepted
      and f.user_a = least(me, p.id) and f.user_b = greatest(me, p.id))) then
    return null;
  end if;

  with att as (
    select a.question_id, a.score, a.created_at from public.attempts a where a.user_id = p.id
  ),
  ue as (
    select t.name, count(*) as n from att
    join public.question_tags qt on qt.question_id = att.question_id
    join public.tags t on t.id = qt.tag_id and t.category = 'UE'
    group by t.name order by n desc limit 1
  ),
  duel as (
    select count(*) filter (where finished_at is not null) as played,
           count(*) filter (where winner = p.id) as won,
           coalesce(sum(case when finished_at is null then 0 when winner = p.id then 30 when winner is null then 10 else 5 end), 0) as xp
    from public.duels where p.id in (challenger, opponent)
  )
  select jsonb_build_object(
    'id', p.id,
    'name', coalesce(nullif(p.display_name, ''), p.username),
    'promo', (select name from public.promos where id = p.promo_id),
    'is_me', p.id = me,
    'friend', (select case when f.accepted then 'ami' when f.requested_by = me then 'envoyée' else 'reçue' end
               from public.friendships f where f.user_a = least(me, p.id) and f.user_b = greatest(me, p.id)),
    'since', p.created_at,
    'xp', (select coalesce(sum(10 + round(10 * score)), 0) from att)
          + (select coalesce(sum(xp), 0) from public.quest_claims where user_id = p.id)
          + (select xp from duel)
          + (select coalesce(sum(xp), 0) from public.flash_logs where user_id = p.id),
    'answers', (select count(*) from att),
    'perfect', (select count(*) from att where score >= 1),
    'month_answers', (select count(*) from att where created_at >= month_start),
    'active_days', (select count(distinct (created_at at time zone 'Europe/Paris')::date) from att),
    'favorite_ue', (select name from ue),
    'duels_played', (select played from duel),
    'duels_won', (select won from duel),
    'frame', e.frame, 'skin', e.skin, 'title', e.title, 'color', e.color,
    'achievements', coalesce((select jsonb_agg(ua.id order by ua.unlocked_at) from public.user_achievements ua where ua.user_id = p.id), '[]'::jsonb),
    'reviewer', p.role = 'editor',
    'proposed', (select count(*) from public.questions where proposed_by = p.id),
    'shared_decks', (select count(*) from public.flash_decks where owner = p.id and shared)
  ) into result
  from (select 1) x left join public.equipment e on e.user_id = p.id;
  return result;
end;
$$;

revoke execute on function public.submit_proposal(uuid, uuid, text, text, jsonb, text, boolean) from anon;
revoke execute on function public.my_proposals() from anon;
revoke execute on function public.list_proposals(text) from anon;
revoke execute on function public.review_proposal(uuid, boolean, text, text, text, jsonb, text, uuid) from anon;
revoke execute on function public.question_credit(uuid) from anon;
revoke execute on function public.set_deck_shared(uuid, boolean, uuid) from anon;
revoke execute on function public.community_decks() from anon;
revoke execute on function public.team_page() from anon;
