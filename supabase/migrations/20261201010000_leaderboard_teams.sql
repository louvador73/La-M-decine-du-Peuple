-- 01/12, demande de Lounis : au classement des D1, voir le camp de chaque joueur (Hémato / Pneumo), et en haut de
-- Communauté le cumul d'XP de chaque équipe depuis l'ouverture de la saison.
-- 1. leaderboard() / leaderboard_rows() recréées avec la colonne team (camp de la saison en cours, season_teams).

drop function if exists public.leaderboard(text, text);
drop function if exists public.leaderboard_rows(text, text, uuid);

create function public.leaderboard_rows(p_scope text, p_period text, p_promo uuid)
 returns table(name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid, skin text, team text)
 language sql
 stable security definer
 set search_path to 'public'
 set work_mem to '16MB'
as $function$
  with local_now as (select now() at time zone 'Europe/Paris' as t),
  bounds as (
    select
      case p_period
        when 'week' then date_trunc('week', t) at time zone 'Europe/Paris'
        when 'month' then date_trunc('month', t) at time zone 'Europe/Paris'
        when 'lastmonth' then (date_trunc('month', t) - interval '1 month') at time zone 'Europe/Paris'
        else '-infinity'::timestamptz
      end as since,
      case p_period when 'lastmonth' then date_trunc('month', t) at time zone 'Europe/Paris' else 'infinity'::timestamptz end as until
    from local_now
  ),
  season as (select id from public.pass_seasons where now() < claim_until order by starts_at limit 1),
  players as materialized (
    select p.* from public.profiles p
    where p.leaderboard_visible and (p_scope = 'all' or p.promo_id = p_promo)
  ),
  best as (
    select a.user_id, max(a.score) as score
    from public.attempts a, bounds
    where a.created_at >= bounds.since and a.created_at < bounds.until and a.user_id in (select id from players)
    group by a.user_id, a.question_id, (a.created_at at time zone 'Europe/Paris')::date
  ),
  answer_xp as (select user_id, count(*) as answers, sum(10 + round(10 * score)) as xp from best group by user_id),
  quest_xp as (
    select c.user_id, sum(c.xp) as xp from public.quest_claims c, bounds
    where c.created_at >= bounds.since and c.created_at < bounds.until and c.user_id in (select id from players)
    group by c.user_id
  ),
  duel_xp as (
    select u.user_id, sum(case when d.winner = u.user_id then 30 when d.winner is null then 10 else 5 end) as xp
    from public.duels d, bounds, lateral (values (d.challenger), (d.opponent)) u(user_id)
    where d.finished_at >= bounds.since and d.finished_at < bounds.until and u.user_id in (select id from players)
    group by u.user_id
  ),
  flash_xp as (
    select f.user_id, sum(f.xp) as xp from public.flash_logs f, bounds
    where f.created_at >= bounds.since and f.created_at < bounds.until and f.user_id in (select id from players)
    group by f.user_id
  ),
  scored as (
    select p.id, coalesce(nullif(p.display_name, ''), p.username) as name, pr.name as promo,
      (coalesce(ax.xp, 0) + coalesce(qx.xp, 0) + coalesce(dx.xp, 0) + coalesce(fx.xp, 0))::bigint as xp,
      coalesce(ax.answers, 0)::bigint as answers, e.frame, e.title, e.color, e.skin, st.team
    from players p
    left join public.promos pr on pr.id = p.promo_id
    left join answer_xp ax on ax.user_id = p.id
    left join quest_xp qx on qx.user_id = p.id
    left join duel_xp dx on dx.user_id = p.id
    left join flash_xp fx on fx.user_id = p.id
    left join public.equipment e on e.user_id = p.id
    left join public.season_teams st on st.user_id = p.id and st.season = (select id from season)
  )
  select name, promo, xp, answers, frame, title, color, id, skin, team from scored
  where p_period <> 'lastmonth' or xp > 0
  order by xp desc, name
  limit 200;
$function$;

create function public.leaderboard(p_scope text, p_period text)
 returns table(rank bigint, is_me boolean, name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid, total_xp bigint, skin text, team text)
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_uid uuid := auth.uid();
  v_promo uuid;
  v_key text;
  v_rows jsonb;
begin
  if v_uid is null then return; end if;
  select p.promo_id into v_promo from public.profiles p where p.id = v_uid;
  if p_scope <> 'all' and v_promo is null then return; end if;
  v_key := p_scope || ':' || p_period || ':' || case when p_scope = 'all' then 'all' else v_promo::text end;

  select c.rows into v_rows from public.leaderboard_cache c where c.key = v_key and c.computed_at > now() - interval '15 minutes';
  if v_rows is null then
    perform pg_advisory_xact_lock(hashtext('leaderboard:' || v_key));
    select c.rows into v_rows from public.leaderboard_cache c where c.key = v_key and c.computed_at > now() - interval '15 minutes';
    if v_rows is null then
      select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) into v_rows from public.leaderboard_rows(p_scope, p_period, v_promo) x;
      insert into public.leaderboard_cache as c (key, computed_at, rows) values (v_key, now(), v_rows)
        on conflict (key) do update set computed_at = excluded.computed_at, rows = excluded.rows;
    end if;
  end if;

  return query
    select rank() over (order by (e->>'xp')::bigint desc), (e->>'player_id')::uuid = v_uid, e->>'name', e->>'promo',
      (e->>'xp')::bigint, (e->>'answers')::bigint, e->>'frame', e->>'title', e->>'color', (e->>'player_id')::uuid, null::bigint, e->>'skin', e->>'team'
    from jsonb_array_elements(v_rows) e
    order by (e->>'xp')::bigint desc, e->>'name';
end;
$function$;

revoke all on function public.leaderboard_rows(text, text, uuid) from public, anon, authenticated;
revoke execute on function public.leaderboard(text, text) from public, anon;
grant execute on function public.leaderboard(text, text) to authenticated;
delete from public.leaderboard_cache;

-- 2. Cumul d'XP de chaque équipe depuis le début de la saison (mêmes règles que le classement : meilleure note par QCM
--    et par jour, quêtes, duels, flashcards), gardé 10 minutes dans leaderboard_cache. Null pour qui n'a pas la saison (P2).
create or replace function public.team_scores()
returns jsonb language plpgsql security definer set search_path = public set work_mem = '16MB' as $$
declare uid uuid := auth.uid(); s pass_seasons; v jsonb; k text;
begin
  if uid is null then return null; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found or not pass_allowed(uid, s) then return null; end if;
  k := 'teams:' || s.id;
  select c.rows into v from leaderboard_cache c where c.key = k and c.computed_at > now() - interval '10 minutes';
  if v is not null then return v; end if;
  perform pg_advisory_xact_lock(hashtext('leaderboard:' || k));
  select c.rows into v from leaderboard_cache c where c.key = k and c.computed_at > now() - interval '10 minutes';
  if v is not null then return v; end if;
  with members as materialized (select user_id, team from season_teams where season = s.id),
  best as (
    select a.user_id, max(a.score) as score from attempts a
    where a.created_at >= s.starts_at and a.created_at < s.ends_at and a.user_id in (select user_id from members)
    group by a.user_id, a.question_id, (a.created_at at time zone 'Europe/Paris')::date
  ),
  xp as (
    select user_id, sum(10 + round(10 * score)) as xp from best group by user_id
    union all
    select c.user_id, sum(c.xp) from quest_claims c
      where c.created_at >= s.starts_at and c.created_at < s.ends_at and c.user_id in (select user_id from members) group by c.user_id
    union all
    select u.user_id, sum(case when d.winner = u.user_id then 30 when d.winner is null then 10 else 5 end)
      from duels d, lateral (values (d.challenger), (d.opponent)) u(user_id)
      where d.finished_at >= s.starts_at and d.finished_at < s.ends_at and u.user_id in (select user_id from members) group by u.user_id
    union all
    select f.user_id, sum(f.xp) from flash_logs f
      where f.created_at >= s.starts_at and f.created_at < s.ends_at and f.user_id in (select user_id from members) group by f.user_id
  ),
  per_team as (
    select m.team, count(distinct m.user_id) as players, coalesce(sum(x.xp), 0)::bigint as xp
    from members m left join xp x on x.user_id = m.user_id group by m.team
  )
  select jsonb_build_object(
    'season', s.id,
    'hemato', coalesce((select jsonb_build_object('xp', xp, 'players', players) from per_team where team = 'hemato'), '{"xp": 0, "players": 0}'),
    'pneumo', coalesce((select jsonb_build_object('xp', xp, 'players', players) from per_team where team = 'pneumo'), '{"xp": 0, "players": 0}'))
  into v;
  insert into leaderboard_cache as c (key, computed_at, rows) values (k, now(), v)
    on conflict (key) do update set computed_at = excluded.computed_at, rows = excluded.rows;
  return v;
end $$;
revoke execute on function public.team_scores() from public, anon;
grant execute on function public.team_scores() to authenticated;
