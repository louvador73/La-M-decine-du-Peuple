-- Pass de combat (30/11, demande de Lounis) : remplace le Parcours. Un pass par saison de révision, du 1er décembre aux
-- partiels de février (saison 2) : 40 paliers débloqués par l'XP gagnée pendant la saison (même calcul que le classement :
-- meilleure note par QCM et par jour, quêtes, duels, flashcards), 50 000 XP pour le dernier. Récompenses : pièces, coffres,
-- gels de série et, au palier 40, le skin exclusif « Érythro-Héros ». Chaque palier se réclame une fois (claim_pass).

create table if not exists public.pass_seasons (
  id text primary key,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,        -- fin du décompte d'XP
  claim_until timestamptz not null     -- derniers retraits de récompenses
);

create table if not exists public.pass_tiers (
  season text references public.pass_seasons (id) on delete cascade,
  tier integer not null,
  xp integer not null,
  reward jsonb not null,               -- {"type": "coins"|"chest"|"freeze"|"skin", "amount"?, "item"?}
  primary key (season, tier)
);

create table if not exists public.pass_claims (
  user_id uuid references auth.users (id) on delete cascade,
  season text,
  tier integer,
  created_at timestamptz not null default now(),
  primary key (user_id, season, tier)
);

alter table public.pass_seasons enable row level security;
alter table public.pass_tiers enable row level security;
alter table public.pass_claims enable row level security;
drop policy if exists "pass lecture" on public.pass_seasons;
create policy "pass lecture" on public.pass_seasons for select using (true);
drop policy if exists "paliers lecture" on public.pass_tiers;
create policy "paliers lecture" on public.pass_tiers for select using (true);
drop policy if exists "mes paliers" on public.pass_claims;
create policy "mes paliers" on public.pass_claims for select using (user_id = (select auth.uid()));

-- Skin exclusif du palier 40 : globule rouge héroïque à cape, poumons en ailes (dessin original, emblème « erythro »).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-erythro-heros', 'frame', 'Érythro-Héros', 'Exclusif : dernier palier du pass de combat de la saison 2 🏆 Le globule rouge qui porte l''oxygène… et la promo 🫁🩸', 0,
   '{"a": "#b91c1c", "b": "#fecaca", "pulse": true, "emblem": "erythro", "emblemPos": "avatar", "exclusive": true, "pass": true}', false, null, 21)
on conflict (id) do update set style = excluded.style, description = excluded.description, available = false, price = 0;

insert into public.pass_seasons (id, title, starts_at, ends_at, claim_until) values
  ('saison-2', 'Pass de combat · Saison 2 (pneumo-hémato)',
   timestamptz '2026-12-01 00:00 Europe/Paris', timestamptz '2027-03-01 00:00 Europe/Paris', timestamptz '2027-03-08 00:00 Europe/Paris')
on conflict (id) do nothing;

-- 40 paliers : XP cumulée en courbe douce (les premiers vont vite), arrondie à 50 ; 50 000 XP au palier 40.
insert into public.pass_tiers (season, tier, xp, reward)
select 'saison-2', k, (round(50000 * power(k / 40.0, 1.35) / 50) * 50)::int,
  case
    when k = 40 then jsonb_build_object('type', 'skin', 'item', 'cadre-erythro-heros')
    when k % 5 = 0 then jsonb_build_object('type', 'chest')
    when k % 10 = 3 then jsonb_build_object('type', 'freeze')
    else jsonb_build_object('type', 'coins', 'amount', 10 + 2 * (k / 5))
  end
from generate_series(1, 40) k
on conflict (season, tier) do nothing;

-- XP gagnée par un joueur entre deux dates (mêmes règles que leaderboard_rows).
create or replace function public.pass_xp(p_user uuid, p_since timestamptz, p_until timestamptz)
returns bigint language sql stable security definer set search_path = public as $$
  with best as (
    select max(a.score) as score from attempts a
    where a.user_id = p_user and a.created_at >= p_since and a.created_at < p_until
    group by a.question_id, (a.created_at at time zone 'Europe/Paris')::date
  )
  select coalesce((select sum(10 + round(10 * score)) from best), 0)
       + coalesce((select sum(c.xp) from quest_claims c where c.user_id = p_user and c.created_at >= p_since and c.created_at < p_until), 0)
       + coalesce((select sum(case when d.winner = p_user then 30 when d.winner is null then 10 else 5 end) from duels d
                   where p_user in (d.challenger, d.opponent) and d.finished_at >= p_since and d.finished_at < p_until), 0)
       + coalesce((select sum(f.xp) from flash_logs f where f.user_id = p_user and f.created_at >= p_since and f.created_at < p_until), 0);
$$;

-- Pass en cours (ou à venir) pour le joueur connecté : saison, XP, paliers et ceux déjà réclamés.
create or replace function public.my_pass()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; xp bigint := 0;
begin
  if uid is null then return null; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then return null; end if;
  if now() >= s.starts_at then xp := pass_xp(uid, s.starts_at, least(now(), s.ends_at) + interval '1 second'); end if;
  return jsonb_build_object(
    'id', s.id, 'title', s.title, 'starts_at', s.starts_at, 'ends_at', s.ends_at, 'claim_until', s.claim_until, 'xp', xp,
    'tiers', (select jsonb_agg(jsonb_build_object('tier', t.tier, 'xp', t.xp, 'reward', t.reward,
                'claimed', exists (select 1 from pass_claims c where c.user_id = uid and c.season = s.id and c.tier = t.tier))
              order by t.tier) from pass_tiers t where t.season = s.id));
end $$;

-- Réclamer la récompense d'un palier atteint (une seule fois).
create or replace function public.claim_pass(p_tier integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; t pass_tiers; xp bigint; src text; label text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  select * into s from pass_seasons where now() >= starts_at and now() < claim_until order by starts_at limit 1;
  if not found then raise exception 'Pas de pass de combat en cours'; end if;
  select * into t from pass_tiers where season = s.id and tier = p_tier;
  if not found then raise exception 'Palier introuvable'; end if;
  xp := pass_xp(uid, s.starts_at, least(now(), s.ends_at) + interval '1 second');
  if xp < t.xp then raise exception 'Palier pas encore atteint'; end if;
  insert into pass_claims (user_id, season, tier) values (uid, s.id, p_tier) on conflict do nothing;
  if not found then return t.reward || '{"already": true}'; end if;
  src := 'pass-' || s.id || '-' || p_tier;
  label := 'Pass de combat · palier ' || p_tier;
  case t.reward->>'type'
    when 'coins' then
      insert into bonuses (user_id, id, label, coins) values (uid, src, label, (t.reward->>'amount')::int) on conflict do nothing;
    when 'chest' then
      insert into chests (user_id, kind, source, title) values (uid, 'gift', src, 'Coffre du pass · palier ' || p_tier) on conflict do nothing;
    when 'freeze' then
      if (select count(*) from streak_freezes where user_id = uid and used_on is null) >= 2 then
        insert into bonuses (user_id, id, label, coins) values (uid, src, label || ' (gel en stock plein)', 20) on conflict do nothing;
        return t.reward || '{"coins_instead": 20}';
      end if;
      insert into streak_freezes (user_id, price) values (uid, 0);
    when 'skin' then
      insert into purchases (user_id, item_id, price) values (uid, t.reward->>'item', 0) on conflict do nothing;
  end case;
  return t.reward;
end $$;

revoke execute on function public.pass_xp(uuid, timestamptz, timestamptz) from public, anon, authenticated;
revoke execute on function public.my_pass() from public, anon;
revoke execute on function public.claim_pass(integer) from public, anon;
grant execute on function public.my_pass() to authenticated;
grant execute on function public.claim_pass(integer) to authenticated;
