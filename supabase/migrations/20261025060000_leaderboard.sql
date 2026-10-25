-- Classement : XP de la semaine (depuis lundi, heure de Paris) ou depuis toujours, dans sa promo ou
-- sur tout le site. Chacun choisit sa promo dans la liste gérée par les admins et peut masquer son nom.
-- L'XP est calculée comme sur l'accueil (src/lib/game.ts) : 10 + 10 × note par réponse, plus l'XP
-- des quêtes du jour.

create table public.promos (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table public.promos enable row level security;

create policy "promos lisibles" on public.promos for select to authenticated using (true);
create policy "promos admin" on public.promos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.promos (name) values ('D1 2026-2027');

alter table public.profiles
  add column promo_id uuid references public.promos (id) on delete set null,
  add column leaderboard_visible boolean not null default true;

-- Les profils ne sont modifiables que via la fonction admin-users : ces deux réglages passent par ici.
create or replace function public.set_my_promo(p_promo uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles set promo_id = p_promo where id = auth.uid();
$$;

create or replace function public.set_leaderboard_visible(p_visible boolean)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles set leaderboard_visible = p_visible where id = auth.uid();
$$;

-- p_scope : 'promo' (ma promo) ou 'all' ; p_period : 'week' ou 'all'.
-- Ne renvoie ni identifiants ni e-mails : le nom affiché, la promo, l'XP et les cosmétiques équipés.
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
  since as (
    select case when p_period = 'week'
      then date_trunc('week', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'
      else '-infinity'::timestamptz end as t
  ),
  players as (
    select p.* from public.profiles p, me
    where auth.uid() is not null
      and (p.leaderboard_visible or p.id = auth.uid())
      and (p_scope = 'all' or (me.promo_id is not null and p.promo_id = me.promo_id))
  ),
  answer_xp as (
    select a.user_id, count(*) as answers, sum(10 + round(10 * a.score)) as xp
    from public.attempts a, since
    where a.created_at >= since.t and a.user_id in (select id from players)
    group by a.user_id
  ),
  quest_xp as (
    select c.user_id, sum(c.xp) as xp
    from public.quest_claims c, since
    where c.created_at >= since.t and c.user_id in (select id from players)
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
  where xp > 0 or id = auth.uid()
  order by xp desc, name
  limit 200;
$$;

revoke execute on function public.set_my_promo(uuid) from public, anon;
grant execute on function public.set_my_promo(uuid) to authenticated;
revoke execute on function public.set_leaderboard_visible(boolean) from public, anon;
grant execute on function public.set_leaderboard_visible(boolean) to authenticated;
revoke execute on function public.leaderboard(text, text) from public, anon;
grant execute on function public.leaderboard(text, text) to authenticated;
