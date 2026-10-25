-- Classement mensuel avec lots : le classement repart de zéro le 1er de chaque mois (heure de Paris)
-- et les 3 premiers de chaque promo gagnent les lots de `leaderboard_prizes`.
-- Anti-triche : pour l'XP des réponses, chaque QCM ne compte qu'une fois par jour (la meilleure note),
-- pour qu'on ne puisse pas gonfler son score en répétant les mêmes questions.

create table public.leaderboard_prizes (
  rank integer primary key check (rank between 1 and 3),
  label text not null
);

alter table public.leaderboard_prizes enable row level security;

create policy "lots lisibles" on public.leaderboard_prizes for select to authenticated using (true);
create policy "lots admin" on public.leaderboard_prizes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.leaderboard_prizes (rank, label) values
  (1, 'Un Collège (livre de médecine) au choix'),
  (2, 'Lot surprise'),
  (3, 'Lot surprise');

-- p_period : 'month' (mois en cours), 'lastmonth' (mois précédent, pour les gagnants), 'week' ou 'all'.
create or replace function public.leaderboard(p_scope text, p_period text)
returns table (
  rank bigint, is_me boolean, name text, promo text, xp bigint, answers bigint,
  frame text, title text, color text
)
language sql
stable
security definer
set search_path = public
as $$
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
  scored as (
    select p.id, coalesce(nullif(p.display_name, ''), p.username) as name, pr.name as promo,
      (coalesce(ax.xp, 0) + coalesce(qx.xp, 0))::bigint as xp, coalesce(ax.answers, 0)::bigint as answers,
      e.frame, e.title, e.color
    from players p
    left join public.promos pr on pr.id = p.promo_id
    left join answer_xp ax on ax.user_id = p.id
    left join quest_xp qx on qx.user_id = p.id
    left join public.equipment e on e.user_id = p.id
  )
  select rank() over (order by xp desc), id = auth.uid(), name, promo, xp, answers, frame, title, color
  from scored
  where xp > 0 or (id = auth.uid() and p_period <> 'lastmonth')
  order by xp desc, name
  limit 200;
$$;
