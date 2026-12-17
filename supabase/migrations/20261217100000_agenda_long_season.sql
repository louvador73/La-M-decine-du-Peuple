-- 17/12, demande de Lounis :
-- 1. « Crée une saison jusqu'à la fin des partiels » : la saison 2 (ouverte le 1er décembre) n'est plus remise à zéro
--    le 1er janvier ; elle dure jusqu'à la fin des partiels de chaque promo (toutes les promos).
--    promos.season_from / promos.season_until : bornes de la saison longue de la promo (season_until null = date de fin
--    pas encore connue). Pendant la saison, la période 'month' du classement compte depuis season_from, et 'lastmonth'
--    (« gagnants du mois dernier ») ne renvoie rien tant que le mois dernier est dans la saison.
-- 2. Page « Agenda » : planning de la fac par promo (agenda_events, écrit par l'admin) et sessions personnelles de
--    chaque inscrit (agenda_sessions : travail autonome, révisions, activité perso ; visibles de leur auteur seul).

alter table public.promos add column if not exists season_from timestamptz;
alter table public.promos add column if not exists season_until timestamptz;
update public.promos set season_from = timestamptz '2026-12-01 00:00 Europe/Paris' where season_from is null;

create or replace function public.leaderboard_rows(p_scope text, p_period text, p_promo uuid)
 returns table(name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid, skin text, team text)
 language sql
 stable security definer
 set search_path to 'public'
 set work_mem to '16MB'
as $function$
  with local_now as (select now() at time zone 'Europe/Paris' as t),
  long_season as (
    select pr.season_from from public.promos pr
    where pr.id = p_promo and pr.season_from is not null and pr.season_from <= now()
      and (pr.season_until is null or now() < pr.season_until)
  ),
  bounds as (
    select
      case
        when p_period = 'week' then date_trunc('week', t) at time zone 'Europe/Paris'
        when p_period = 'month' then coalesce((select season_from from long_season), date_trunc('month', t) at time zone 'Europe/Paris')
        -- Saison longue : pas de « gagnants du mois dernier » tant que le mois dernier en fait partie.
        when p_period = 'lastmonth' and exists (
          select 1 from long_season where season_from <= (date_trunc('month', t) - interval '1 month') at time zone 'Europe/Paris'
        ) then 'infinity'::timestamptz
        when p_period = 'lastmonth' then (date_trunc('month', t) - interval '1 month') at time zone 'Europe/Paris'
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
revoke all on function public.leaderboard_rows(text, text, uuid) from public, anon, authenticated;
delete from public.leaderboard_cache;

-- Planning de la fac, par promo. Lecture : sa promo (et ses années en plus ne changent rien ici) ; l'équipe lit tout.
create table if not exists public.agenda_events (
  id uuid primary key default gen_random_uuid(),
  promo_id uuid not null references public.promos(id) on delete cascade,
  starts_on date not null,
  ends_on date,
  start_time time,
  end_time time,
  title text not null check (char_length(title) between 1 and 160),
  kind text not null default 'cours' check (kind in ('cours', 'sepi', 'td', 'partiel', 'examen', 'vacances', 'stage', 'autre')),
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on)
);
create index if not exists agenda_events_promo_idx on public.agenda_events (promo_id, starts_on);
alter table public.agenda_events enable row level security;
drop policy if exists agenda_events_read on public.agenda_events;
create policy agenda_events_read on public.agenda_events for select to authenticated using (
  promo_id = (select p.promo_id from public.profiles p where p.id = (select auth.uid())) or (select public.can_edit())
);
drop policy if exists agenda_events_admin on public.agenda_events;
create policy agenda_events_admin on public.agenda_events for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Sessions personnelles : chacun ne voit et ne modifie que les siennes.
create table if not exists public.agenda_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  start_time time,
  end_time time,
  title text not null check (char_length(title) between 1 and 120),
  kind text not null default 'revision' check (kind in ('revision', 'autonome', 'perso')),
  note text check (note is null or char_length(note) <= 500),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists agenda_sessions_user_idx on public.agenda_sessions (user_id, day);
alter table public.agenda_sessions enable row level security;
drop policy if exists agenda_sessions_own on public.agenda_sessions;
create policy agenda_sessions_own on public.agenda_sessions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Garde-fou : 3 000 sessions par compte au plus.
create or replace function public.agenda_sessions_limit() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from agenda_sessions where user_id = new.user_id) >= 3000 then
    raise exception 'Trop de sessions dans ton agenda (3 000 au plus).';
  end if;
  return new;
end $$;
drop trigger if exists agenda_sessions_limit on public.agenda_sessions;
create trigger agenda_sessions_limit before insert on public.agenda_sessions for each row execute function public.agenda_sessions_limit();

grant select, insert, update, delete on public.agenda_events, public.agenda_sessions to authenticated;
