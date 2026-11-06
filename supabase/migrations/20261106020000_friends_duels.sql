-- Amis et duels (onglet Communauté → Duels).
-- Amis : demande puis acceptation (user_a < user_b). Duel : 10 QCM tirés au hasard (une UE ou toutes),
-- les mêmes pour les deux joueurs ; un ami est défié directement, ou n'importe qui par un lien /duel/<code>
-- (relever le défi rend amis). Le meilleur total gagne (à égalité, le plus rapide) : +30 XP au gagnant,
-- +10 XP chacun en cas d'égalité parfaite, comptés dans le classement. Un duel non joué expire au bout de 7 jours.
-- Les profils des autres joueurs ne sont pas lisibles : tout passe par des fonctions qui ne renvoient que le nom.

create table public.friendships (
  user_a uuid not null references auth.users (id) on delete cascade,
  user_b uuid not null references auth.users (id) on delete cascade,
  requested_by uuid not null references auth.users (id) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);
alter table public.friendships enable row level security;
create policy "mes amitiés" on public.friendships for select to authenticated using (auth.uid() in (user_a, user_b));

create table public.duels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default substr(md5(gen_random_uuid()::text), 1, 8),
  challenger uuid not null references auth.users (id) on delete cascade,
  opponent uuid references auth.users (id) on delete cascade,
  ue_name text,
  question_ids uuid[] not null,
  challenger_score numeric,
  challenger_seconds integer,
  opponent_score numeric,
  opponent_seconds integer,
  winner uuid,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index duels_challenger on public.duels (challenger);
create index duels_opponent on public.duels (opponent);
alter table public.duels enable row level security;
create policy "mes duels" on public.duels for select to authenticated using (auth.uid() in (challenger, opponent));

create or replace function public.player_name(p uuid)
returns text language sql stable security definer set search_path = public as $$
  select coalesce(nullif(display_name, ''), username) from public.profiles where id = p;
$$;
revoke execute on function public.player_name(uuid) from public, anon, authenticated;

-- Recherche de joueurs à ajouter en ami (pseudo ou nom affiché), sans les comptes cachés du classement.
create or replace function public.search_players(p_query text)
returns table (id uuid, name text, promo text, status text)
language sql stable security definer set search_path = public as $$
  select p.id, coalesce(nullif(p.display_name, ''), p.username), pr.name,
    case when f.accepted then 'ami' when f.requested_by = auth.uid() then 'envoyée' when f.user_a is not null then 'reçue' else 'aucun' end
  from public.profiles p
  left join public.promos pr on pr.id = p.promo_id
  left join public.friendships f on f.user_a = least(p.id, auth.uid()) and f.user_b = greatest(p.id, auth.uid())
  where auth.uid() is not null and p.id <> auth.uid() and p.leaderboard_visible
    and length(trim(p_query)) >= 2
    and (p.username ilike '%' || trim(p_query) || '%' or p.display_name ilike '%' || trim(p_query) || '%')
  order by coalesce(nullif(p.display_name, ''), p.username)
  limit 10;
$$;

-- Envoie une demande d'ami, ou l'accepte si l'autre l'avait déjà demandée.
create or replace function public.request_friend(p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
declare f public.friendships;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if p_user = auth.uid() or not exists (select 1 from public.profiles where id = p_user) then raise exception 'Joueur introuvable'; end if;
  select * into f from public.friendships where user_a = least(p_user, auth.uid()) and user_b = greatest(p_user, auth.uid());
  if not found then
    insert into public.friendships (user_a, user_b, requested_by) values (least(p_user, auth.uid()), greatest(p_user, auth.uid()), auth.uid());
  elsif not f.accepted and f.requested_by <> auth.uid() then
    update public.friendships set accepted = true where user_a = f.user_a and user_b = f.user_b;
  end if;
end;
$$;

-- Refuse une demande, l'annule, ou retire un ami.
create or replace function public.remove_friend(p_user uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.friendships where user_a = least(p_user, auth.uid()) and user_b = greatest(p_user, auth.uid());
$$;

-- Mes amis et mes demandes : status = ami, envoyée (j'attends) ou reçue (à accepter).
create or replace function public.my_friends()
returns table (id uuid, name text, promo text, status text)
language sql stable security definer set search_path = public as $$
  select o.id, coalesce(nullif(o.display_name, ''), o.username), pr.name,
    case when f.accepted then 'ami' when f.requested_by = auth.uid() then 'envoyée' else 'reçue' end
  from public.friendships f
  join public.profiles o on o.id = case when f.user_a = auth.uid() then f.user_b else f.user_a end
  left join public.promos pr on pr.id = o.promo_id
  where auth.uid() in (f.user_a, f.user_b)
  order by f.accepted, coalesce(nullif(o.display_name, ''), o.username);
$$;

-- Crée un duel : contre un ami (p_opponent) ou ouvert à tous par son lien (p_opponent null).
-- 10 QCM isolés (hors dossiers) de l'UE choisie, ou de toutes les UE de l'année du joueur.
create or replace function public.create_duel(p_opponent uuid, p_ue uuid)
returns public.duels language plpgsql security definer set search_path = public as $$
declare
  lvl text;
  ue public.tags;
  ids uuid[];
  d public.duels;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if p_opponent is not null and not exists (
    select 1 from public.friendships where accepted and user_a = least(p_opponent, auth.uid()) and user_b = greatest(p_opponent, auth.uid())
  ) then raise exception 'Tu ne peux défier directement que tes amis (ou envoie un lien de défi)'; end if;
  select coalesce(pr.level, 'D1') into lvl from public.profiles p left join public.promos pr on pr.id = p.promo_id where p.id = auth.uid();
  if p_ue is not null then
    select * into ue from public.tags where id = p_ue and category = 'UE';
    if not found then raise exception 'UE inconnue'; end if;
  end if;
  select array_agg(id) into ids from (
    select q.id from public.questions q
    where q.case_id is null
      and (p_ue is null or exists (select 1 from public.question_tags qt where qt.question_id = q.id and qt.tag_id = p_ue))
      and not exists (select 1 from public.question_tags qt join public.tags t on t.id = qt.tag_id
                      where qt.question_id = q.id and t.category = 'UE' and t.level is not null and t.level <> lvl)
    order by random() limit 10) x;
  if coalesce(array_length(ids, 1), 0) < 10 then raise exception 'Pas assez de QCM pour un duel dans cette UE'; end if;
  insert into public.duels (challenger, opponent, ue_name, question_ids)
  values (auth.uid(), p_opponent, ue.name, ids) returning * into d;
  return d;
end;
$$;

-- Ouvre un duel par son code : le premier qui relève un défi ouvert en devient l'adversaire (et l'ami du lanceur).
create or replace function public.join_duel(p_code text)
returns public.duels language plpgsql security definer set search_path = public as $$
declare d public.duels;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  select * into d from public.duels where code = p_code for update;
  if not found then raise exception 'Ce défi n''existe pas'; end if;
  if d.opponent is null and d.challenger <> auth.uid() then
    update public.duels set opponent = auth.uid() where id = d.id returning * into d;
    insert into public.friendships (user_a, user_b, requested_by, accepted)
    values (least(d.challenger, auth.uid()), greatest(d.challenger, auth.uid()), d.challenger, true)
    on conflict (user_a, user_b) do update set accepted = true;
  end if;
  if auth.uid() not in (d.challenger, coalesce(d.opponent, d.challenger)) then raise exception 'Ce défi a déjà été relevé par quelqu''un d''autre'; end if;
  return d;
end;
$$;

-- Enregistre le total (sur 10) et le temps d'un joueur ; le second à jouer clôt le duel.
create or replace function public.submit_duel(p_duel uuid, p_score numeric, p_seconds integer)
returns public.duels language plpgsql security definer set search_path = public as $$
declare d public.duels;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  select * into d from public.duels where id = p_duel for update;
  if not found or auth.uid() not in (d.challenger, coalesce(d.opponent, d.challenger)) then raise exception 'Duel introuvable'; end if;
  if d.created_at < now() - interval '7 days' and d.finished_at is null then raise exception 'Ce duel a expiré'; end if;
  p_score := least(greatest(p_score, 0), array_length(d.question_ids, 1));
  if auth.uid() = d.challenger then
    if d.challenger_score is not null then raise exception 'Tu as déjà joué ce duel'; end if;
    update public.duels set challenger_score = p_score, challenger_seconds = p_seconds where id = d.id returning * into d;
  else
    if d.opponent_score is not null then raise exception 'Tu as déjà joué ce duel'; end if;
    update public.duels set opponent_score = p_score, opponent_seconds = p_seconds where id = d.id returning * into d;
  end if;
  if d.challenger_score is not null and d.opponent_score is not null then
    update public.duels set finished_at = now(), winner = case
      when challenger_score > opponent_score then challenger
      when opponent_score > challenger_score then opponent
      when challenger_seconds < opponent_seconds then challenger
      when opponent_seconds < challenger_seconds then opponent
    end where id = d.id returning * into d;
  end if;
  return d;
end;
$$;

-- Mes duels, du plus récent au plus ancien, avec le nom de l'autre joueur.
create or replace function public.my_duels()
returns table (id uuid, code text, ue_name text, question_ids uuid[], i_am_challenger boolean, other_id uuid, other_name text,
  my_score numeric, my_seconds integer, other_score numeric, other_seconds integer, won boolean, tie boolean, finished boolean, expired boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select d.id, d.code, d.ue_name, d.question_ids, d.challenger = auth.uid(),
    case when d.challenger = auth.uid() then d.opponent else d.challenger end,
    public.player_name(case when d.challenger = auth.uid() then d.opponent else d.challenger end),
    case when d.challenger = auth.uid() then d.challenger_score else d.opponent_score end,
    case when d.challenger = auth.uid() then d.challenger_seconds else d.opponent_seconds end,
    -- Le score de l'autre reste caché tant que je n'ai pas joué.
    case when (case when d.challenger = auth.uid() then d.challenger_score else d.opponent_score end) is null then null
         when d.challenger = auth.uid() then d.opponent_score else d.challenger_score end,
    case when (case when d.challenger = auth.uid() then d.challenger_score else d.opponent_score end) is null then null
         when d.challenger = auth.uid() then d.opponent_seconds else d.challenger_seconds end,
    case when d.finished_at is null then null else coalesce(d.winner = auth.uid(), false) end,
    d.finished_at is not null and d.winner is null,
    d.finished_at is not null,
    d.finished_at is null and d.created_at < now() - interval '7 days',
    d.created_at
  from public.duels d
  where auth.uid() in (d.challenger, d.opponent)
  order by d.created_at desc
  limit 50;
$$;

-- Le fil des duels de la promo : les derniers duels terminés (« Jean Marc a battu Pierre en Infectio »).
create or replace function public.duel_feed()
returns table (winner_name text, loser_name text, tie boolean, ue_name text, winner_score numeric, loser_score numeric, finished_at timestamptz)
language sql stable security definer set search_path = public as $$
  select public.player_name(coalesce(d.winner, d.challenger)),
    public.player_name(case when d.winner = d.opponent then d.challenger else d.opponent end),
    d.winner is null, d.ue_name,
    case when d.winner = d.opponent then d.opponent_score else d.challenger_score end,
    case when d.winner = d.opponent then d.challenger_score else d.opponent_score end,
    d.finished_at
  from public.duels d
  join public.profiles a on a.id = d.challenger
  join public.profiles b on b.id = d.opponent
  where d.finished_at is not null and auth.uid() is not null
    and (a.promo_id = (select promo_id from public.profiles where id = auth.uid())
      or b.promo_id = (select promo_id from public.profiles where id = auth.uid()))
  order by d.finished_at desc
  limit 30;
$$;

-- XP gagnée en duel par le joueur connecté (accueil, niveau).
create or replace function public.my_duel_xp()
returns integer language sql stable security definer set search_path = public as $$
  select coalesce(sum(case when winner = auth.uid() then 30 when winner is null then 10 else 0 end), 0)::integer
  from public.duels where finished_at is not null and auth.uid() in (challenger, opponent);
$$;

-- Classement : l'XP des duels s'ajoute à celle des QCM et des quêtes.
create or replace function public.leaderboard(p_scope text, p_period text)
 returns table(rank bigint, is_me boolean, name text, promo text, xp bigint, answers bigint, frame text, title text, color text)
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with me as (
    select promo_id from public.profiles where id = auth.uid()
  ),
  local_now as (
    select now() at time zone 'Europe/Paris' as t
  ),
  bounds as (
    select
      case p_period
        when 'week' then date_trunc('week', t) at time zone 'Europe/Paris'
        when 'month' then date_trunc('month', t) at time zone 'Europe/Paris'
        when 'lastmonth' then (date_trunc('month', t) - interval '1 month') at time zone 'Europe/Paris'
        else '-infinity'::timestamptz
      end as since,
      case p_period
        when 'lastmonth' then date_trunc('month', t) at time zone 'Europe/Paris'
        else 'infinity'::timestamptz
      end as until
    from local_now
  ),
  players as (
    select p.* from public.profiles p, me
    where auth.uid() is not null
      and (p.leaderboard_visible or p.id = auth.uid())
      and (p_scope = 'all' or (me.promo_id is not null and p.promo_id = me.promo_id))
  ),
  -- Meilleure note par QCM et par jour.
  best as (
    select a.user_id, max(a.score) as score
    from public.attempts a, bounds
    where a.created_at >= bounds.since and a.created_at < bounds.until
      and a.user_id in (select id from players)
    group by a.user_id, a.question_id, (a.created_at at time zone 'Europe/Paris')::date
  ),
  answer_xp as (
    select user_id, count(*) as answers, sum(10 + round(10 * score)) as xp
    from best group by user_id
  ),
  quest_xp as (
    select c.user_id, sum(c.xp) as xp
    from public.quest_claims c, bounds
    where c.created_at >= bounds.since and c.created_at < bounds.until
      and c.user_id in (select id from players)
    group by c.user_id
  ),
  duel_xp as (
    select u.user_id, sum(case when d.winner = u.user_id then 30 when d.winner is null then 10 else 0 end) as xp
    from public.duels d, bounds, lateral (values (d.challenger), (d.opponent)) u(user_id)
    where d.finished_at >= bounds.since and d.finished_at < bounds.until
      and u.user_id in (select id from players)
    group by u.user_id
  ),
  scored as (
    select p.id, coalesce(nullif(p.display_name, ''), p.username) as name, pr.name as promo,
      (coalesce(ax.xp, 0) + coalesce(qx.xp, 0) + coalesce(dx.xp, 0))::bigint as xp, coalesce(ax.answers, 0)::bigint as answers,
      e.frame, e.title, e.color
    from players p
    left join public.promos pr on pr.id = p.promo_id
    left join answer_xp ax on ax.user_id = p.id
    left join quest_xp qx on qx.user_id = p.id
    left join duel_xp dx on dx.user_id = p.id
    left join public.equipment e on e.user_id = p.id
  )
  select rank() over (order by xp desc), id = auth.uid(), name, promo, xp, answers, frame, title, color
  from scored
  where p_period <> 'lastmonth' or xp > 0
  order by xp desc, name
  limit 200;
$function$;

revoke execute on function public.search_players(text), public.request_friend(uuid), public.remove_friend(uuid), public.my_friends(),
  public.create_duel(uuid, uuid), public.join_duel(text), public.submit_duel(uuid, numeric, integer), public.my_duels(),
  public.duel_feed(), public.my_duel_xp() from public, anon;
grant execute on function public.search_players(text), public.request_friend(uuid), public.remove_friend(uuid), public.my_friends(),
  public.create_duel(uuid, uuid), public.join_duel(text), public.submit_duel(uuid, numeric, integer), public.my_duels(),
  public.duel_feed(), public.my_duel_xp() to authenticated;
