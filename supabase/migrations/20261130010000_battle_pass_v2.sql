-- Pass de combat, version 2 (30/11, demande de Lounis) : saison 2 « Hémato vs Pneumo ».
-- - 50 paliers (50 000 XP au dernier), en 5 zones de 10 le long de l'arbre respiratoire puis de la circulation
--   (Trachée → Bronches → Alvéoles → Capillaires → Moelle osseuse), un boss tous les 10 paliers (gros palier, sans défi) ;
-- - deux voies : gratuite (tout le monde, Mode Hess compris) et « Légendaire » (adhérents, donateurs, P2, équipe) ;
-- - choix d'une équipe pour la saison (hémato ou pneumo, définitif) : le skin du palier 50 de la voie Légendaire
--   dépend de l'équipe (« Hémoglobine » ou « Le Souffle »).
-- Aucune récompense n'avait encore été réclamée (la saison commence le 1er décembre) : les paliers sont remplacés.

alter table public.pass_tiers add column if not exists track text not null default 'free' check (track in ('free', 'legend'));
alter table public.pass_tiers drop constraint if exists pass_tiers_pkey;
alter table public.pass_tiers add primary key (season, tier, track);
alter table public.pass_claims add column if not exists track text not null default 'free';
alter table public.pass_claims drop constraint if exists pass_claims_pkey;
alter table public.pass_claims add primary key (user_id, season, tier, track);

-- Équipes de la saison.
create table if not exists public.season_teams (
  user_id uuid references auth.users (id) on delete cascade,
  season text references public.pass_seasons (id) on delete cascade,
  team text not null check (team in ('hemato', 'pneumo')),
  chosen_at timestamptz not null default now(),
  primary key (user_id, season)
);
alter table public.season_teams enable row level security;
drop policy if exists "mon equipe" on public.season_teams;
create policy "mon equipe" on public.season_teams for select using (user_id = (select auth.uid()));

-- Émoticônes de duel (utilisables plus tard en duel) : nouvelle sorte d'objet.
alter table public.shop_items drop constraint if exists shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check check (kind in ('frame', 'title', 'color', 'theme', 'emote'));

insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-hemoglobine', 'frame', 'Hémoglobine', 'Mythique : palier 50 du pass Légendaire, team Hémato 🩸 Un globule rouge en armure qui transporte quatre O₂ brillants.', 0,
   '{"a": "#7f1d1d", "b": "#fca5a5", "pulse": true, "emblem": "hemoglobine", "emblemPos": "avatar", "exclusive": true, "pass": true}', false, null, 22),
  ('cadre-souffle', 'frame', 'Le Souffle', 'Mythique : palier 50 du pass Légendaire, team Pneumo 🫁 Un avatar porté par un vent bleu.', 0,
   '{"a": "#0369a1", "b": "#bae6fd", "pulse": true, "emblem": "souffle", "emblemPos": "avatar", "exclusive": true, "pass": true}', false, null, 23),
  ('titre-survivant-s2', 'title', 'Survivant de la saison 2', 'Pass de combat de la saison 2, palier 25.', 0, '{"a": "#0f766e", "exclusive": true, "pass": true}', false, null, 40),
  ('titre-chasseur-boss', 'title', 'Chasseur de boss', 'Pass Légendaire de la saison 2, palier 20.', 0, '{"a": "#b45309", "exclusive": true, "pass": true}', false, null, 41),
  ('titre-legende-s2', 'title', 'Légende du Souffle et du Sang', 'Pass de combat de la saison 2, palier 50.', 0, '{"a": "#9f1239", "exclusive": true, "pass": true}', false, null, 42),
  ('emote-inspire', 'emote', '🫁 Inspire… expire', 'Émoticône de duel, pass Légendaire de la saison 2.', 0, '{"exclusive": true, "pass": true}', false, null, 1),
  ('emote-saigne', 'emote', '🩸 Ça saigne !', 'Émoticône de duel, pass Légendaire de la saison 2.', 0, '{"exclusive": true, "pass": true}', false, null, 2)
on conflict (id) do update set name = excluded.name, description = excluded.description, style = excluded.style, available = false, price = 0;

update public.shop_items set description = 'Exclusif : palier 30 du pass Légendaire de la saison 2 🏆 Le globule rouge qui porte l''oxygène… et la promo 🫁🩸'
  where id = 'cadre-erythro-heros';

delete from public.pass_tiers where season = 'saison-2';
insert into public.pass_tiers (season, tier, track, xp, reward)
select 'saison-2', k, tr, (round(50000 * power(k / 50.0, 1.35) / 50) * 50)::int,
  case tr
    when 'free' then case
      when k = 50 then '{"type": "title", "item": "titre-legende-s2"}'::jsonb
      when k = 25 then '{"type": "title", "item": "titre-survivant-s2"}'::jsonb
      when k % 10 = 0 then '{"type": "chest"}'::jsonb
      when k in (15, 35) then '{"type": "freeze"}'::jsonb
      else jsonb_build_object('type', 'coins', 'amount', 8 + 2 * (k / 5)) end
    else case
      when k = 50 then '{"type": "skin", "team": {"hemato": "cadre-hemoglobine", "pneumo": "cadre-souffle"}}'::jsonb
      when k = 30 then '{"type": "skin", "item": "cadre-erythro-heros"}'::jsonb
      when k = 20 then '{"type": "title", "item": "titre-chasseur-boss"}'::jsonb
      when k = 10 then '{"type": "emote", "item": "emote-inspire"}'::jsonb
      when k = 40 then '{"type": "emote", "item": "emote-saigne"}'::jsonb
      when k % 5 = 0 then '{"type": "chest"}'::jsonb
      when k in (8, 28, 48) then '{"type": "freeze"}'::jsonb
      else jsonb_build_object('type', 'coins', 'amount', 15 + 3 * (k / 5)) end
  end
from generate_series(1, 50) k, (values ('free'), ('legend')) t(tr);

-- Choisir son équipe (une fois par saison, définitif).
create or replace function public.choose_team(p_team text)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s text; cur text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  if p_team not in ('hemato', 'pneumo') then raise exception 'Équipe inconnue'; end if;
  select id into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if s is null then raise exception 'Pas de saison en cours'; end if;
  insert into season_teams (user_id, season, team) values (uid, s, p_team) on conflict do nothing;
  select team into cur from season_teams where user_id = uid and season = s;
  return cur;
end $$;

-- Effectifs des deux équipes (pour l'affiche « Hémato vs Pneumo »).
create or replace function public.team_counts()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'hemato', count(*) filter (where team = 'hemato'),
    'pneumo', count(*) filter (where team = 'pneumo'))
  from season_teams where season = (select id from pass_seasons where now() < claim_until order by starts_at limit 1);
$$;

create or replace function public.my_pass()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; xp bigint := 0; team text; member boolean;
begin
  if uid is null then return null; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then return null; end if;
  if now() >= s.starts_at then xp := pass_xp(uid, s.starts_at, least(now(), s.ends_at) + interval '1 second'); end if;
  select st.team into team from season_teams st where st.user_id = uid and st.season = s.id;
  member := (my_access()->>'exempt') is not null;
  return jsonb_build_object(
    'id', s.id, 'title', s.title, 'starts_at', s.starts_at, 'ends_at', s.ends_at, 'claim_until', s.claim_until, 'xp', xp,
    'team', team, 'legend', member,
    'tiers', (select jsonb_agg(jsonb_build_object('tier', t.tier, 'track', t.track, 'xp', t.xp, 'reward', t.reward,
                'claimed', exists (select 1 from pass_claims c where c.user_id = uid and c.season = s.id and c.tier = t.tier and c.track = t.track))
              order by t.tier, t.track) from pass_tiers t where t.season = s.id));
end $$;

drop function if exists public.claim_pass(integer);
create or replace function public.claim_pass(p_tier integer, p_track text default 'free')
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; t pass_tiers; xp bigint; src text; label text; item text; team text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  select * into s from pass_seasons where now() >= starts_at and now() < claim_until order by starts_at limit 1;
  if not found then raise exception 'Pas de pass de combat en cours'; end if;
  select * into t from pass_tiers where season = s.id and tier = p_tier and track = p_track;
  if not found then raise exception 'Palier introuvable'; end if;
  if p_track = 'legend' and (my_access()->>'exempt') is null then raise exception 'La voie Légendaire est réservée aux adhérents'; end if;
  xp := pass_xp(uid, s.starts_at, least(now(), s.ends_at) + interval '1 second');
  if xp < t.xp then raise exception 'Palier pas encore atteint'; end if;
  item := t.reward->>'item';
  if t.reward ? 'team' then
    select st.team into team from season_teams st where st.user_id = uid and st.season = s.id;
    if team is null then raise exception 'Choisis ton équipe pour recevoir ce skin'; end if;
    item := t.reward->'team'->>team;
  end if;
  insert into pass_claims (user_id, season, tier, track) values (uid, s.id, p_tier, p_track) on conflict do nothing;
  if not found then return t.reward || '{"already": true}'; end if;
  src := 'pass-' || s.id || '-' || p_track || '-' || p_tier;
  label := 'Pass de combat · palier ' || p_tier || case when p_track = 'legend' then ' (Légendaire)' else '' end;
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
    else
      insert into purchases (user_id, item_id, price) values (uid, item, 0) on conflict do nothing;
  end case;
  return t.reward || jsonb_build_object('item', item);
end $$;

revoke execute on function public.choose_team(text) from public, anon;
revoke execute on function public.team_counts() from public, anon;
revoke execute on function public.claim_pass(integer, text) from public, anon;
grant execute on function public.choose_team(text) to authenticated;
grant execute on function public.team_counts() to authenticated;
grant execute on function public.claim_pass(integer, text) to authenticated;
