-- Fin de saison (28/11, demande de Lounis : « les partiels sont passés, la saison doit être finie dès maintenant »).
-- Le classement mensuel continue de tourner en base, mais une saison peut être close plus tôt pour une promo :
-- on fige alors son classement dans season_results (résultats définitifs, lus par l'écran de fin de saison
-- et par la page Classement jusqu'au début de la saison suivante, le 1er du mois).
create table if not exists public.season_ends (
  season integer not null,
  promo_id uuid not null references public.promos (id) on delete cascade,
  ended_at timestamptz not null default now(),
  next_start timestamptz not null,
  players integer not null default 0,
  answers bigint not null default 0,
  primary key (season, promo_id)
);
create table if not exists public.season_results (
  season integer not null,
  promo_id uuid not null references public.promos (id) on delete cascade,
  rank integer not null,
  player_id uuid not null,
  name text not null,
  xp bigint not null,
  answers bigint not null,
  frame text,
  title text,
  color text,
  primary key (season, promo_id, player_id)
);
alter table public.season_ends enable row level security;
alter table public.season_results enable row level security;
-- Lecture : sa propre promo (comme le classement), ou tout pour les rédacteurs.
drop policy if exists season_ends_read on public.season_ends;
create policy season_ends_read on public.season_ends for select to authenticated using (
  promo_id = (select p.promo_id from public.profiles p where p.id = (select auth.uid())) or (select public.can_edit()));
drop policy if exists season_results_read on public.season_results;
create policy season_results_read on public.season_results for select to authenticated using (
  promo_id = (select p.promo_id from public.profiles p where p.id = (select auth.uid())) or (select public.can_edit()));

-- Clôture : fige le classement du mois en cours d'une promo (joueurs avec de l'XP, ex aequo au même rang).
create or replace function public.close_season(p_season integer, p_promo uuid, p_next_start timestamptz)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  delete from season_results where season = p_season and promo_id = p_promo;
  insert into season_results (season, promo_id, rank, player_id, name, xp, answers, frame, title, color)
  select p_season, p_promo, rank() over (order by r.xp desc), r.player_id, r.name, r.xp, r.answers, r.frame, r.title, r.color
  from leaderboard_rows('promo', 'month', p_promo) r where r.xp > 0 and r.player_id is not null;
  get diagnostics n = row_count;
  insert into season_ends (season, promo_id, ended_at, next_start, players, answers)
  select p_season, p_promo, now(), p_next_start, n, coalesce(sum(answers), 0) from season_results where season = p_season and promo_id = p_promo
  on conflict (season, promo_id) do update set ended_at = excluded.ended_at, next_start = excluded.next_start,
    players = excluded.players, answers = excluded.answers;
  return n;
end $$;
revoke all on function public.close_season(integer, uuid, timestamptz) from public, anon, authenticated;

-- Saison 1 des D1 close maintenant ; la saison 2 commence le 1er décembre à 0 h (heure de Paris).
select public.close_season(1, (select id from promos where name = 'D1 2026-2027'), timestamptz '2026-12-01 00:00 Europe/Paris');
