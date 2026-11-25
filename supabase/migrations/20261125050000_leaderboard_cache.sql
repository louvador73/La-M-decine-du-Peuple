-- Base saturée le 25/11 (veille des partiels) : le classement était recalculé à chaque affichage, pour chaque joueur
-- (≈ 10 000 calculs par jour, première charge de la base). Il est maintenant calculé au plus une fois toutes les
-- 15 minutes par promo et par période, et gardé dans leaderboard_cache. Un verrou consultatif évite que dix joueurs
-- le recalculent en même temps. Le compte qui appelle n'apparaît que s'il est visible (seul le compte demo ne l'est pas).
create table if not exists public.leaderboard_cache (
  key text primary key,
  computed_at timestamptz not null,
  rows jsonb not null
);
alter table public.leaderboard_cache enable row level security; -- aucune politique : lu seulement par leaderboard()

create or replace function public.leaderboard_rows(p_scope text, p_period text, p_promo uuid)
 returns table(name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid)
 language sql stable security definer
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
      coalesce(ax.answers, 0)::bigint as answers, e.frame, e.title, e.color
    from players p
    left join public.promos pr on pr.id = p.promo_id
    left join answer_xp ax on ax.user_id = p.id
    left join quest_xp qx on qx.user_id = p.id
    left join duel_xp dx on dx.user_id = p.id
    left join flash_xp fx on fx.user_id = p.id
    left join public.equipment e on e.user_id = p.id
  )
  select name, promo, xp, answers, frame, title, color, id from scored
  where p_period <> 'lastmonth' or xp > 0
  order by xp desc, name
  limit 200;
$function$;
revoke all on function public.leaderboard_rows(text, text, uuid) from public, anon, authenticated;

drop function if exists public.leaderboard(text, text);
create function public.leaderboard(p_scope text, p_period text)
 returns table(rank bigint, is_me boolean, name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid, total_xp bigint)
 language plpgsql volatile security definer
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
      (e->>'xp')::bigint, (e->>'answers')::bigint, e->>'frame', e->>'title', e->>'color', (e->>'player_id')::uuid, null::bigint
    from jsonb_array_elements(v_rows) e
    order by (e->>'xp')::bigint desc, e->>'name';
end;
$function$;
grant execute on function public.leaderboard(text, text) to authenticated;
