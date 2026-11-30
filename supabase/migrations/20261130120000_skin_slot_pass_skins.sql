-- 30/11, demandes de Lounis :
-- 1. « il faut que les badges on puisse les associer avec des skins » : un skin (avatar, cadre dont l'emblème remplit
--    le badge : style.emblemPos = 'avatar') et un badge (les autres cadres : stéthoscope, faluche, Pionnier, Soutien,
--    cadres animés…) s'équipent en même temps. Nouvel emplacement equipment.skin ; les articles restent kind 'frame'.
-- 2. « les skins ils se débloquent dans le pass de combat […] en fonction de si on a choisi hémato ou pneumo » :
--    les skins de saison ne sont plus vendus, ils sont des récompenses du pass, différentes selon l'équipe
--    (récompense {"type": "skin", "team": {"hemato": …, "pneumo": …}}, déjà gérée par claim_pass). Nouveau skin
--    pneumo « Le Plongeur des abysses » pour faire la paire avec « L'Hématologue des ténèbres ».
-- 3. Coffres de rareté croissante dans le pass : bois, argent, or, légendaire (chests.rarity, contenu dans open_chest).

-- 1. Emplacement skin
alter table public.equipment add column if not exists skin text references public.shop_items (id);

update public.equipment e set skin = e.frame, frame = null
from public.shop_items i
where i.id = e.frame and i.style->>'emblemPos' = 'avatar' and e.skin is null;

create or replace function public.equip_item(p_kind text, p_item text)
returns public.equipment
language plpgsql
security definer
set search_path = public
as $$
declare
  eq public.equipment;
  it public.shop_items;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise';
  end if;
  if p_kind not in ('frame', 'skin', 'title', 'color', 'theme', 'effect', 'sound') then
    raise exception 'Emplacement inconnu';
  end if;
  if p_item is not null then
    select i.* into it from public.purchases p join public.shop_items i on i.id = p.item_id
    where p.user_id = auth.uid() and p.item_id = p_item;
    if it.id is null or it.kind <> (case when p_kind = 'skin' then 'frame' else p_kind end) then
      raise exception 'Tu ne possèdes pas cet article';
    end if;
    if p_kind = 'skin' and coalesce(it.style->>'emblemPos', '') <> 'avatar' then
      raise exception 'Cet article est un badge, pas un skin';
    end if;
    if p_kind = 'frame' and coalesce(it.style->>'emblemPos', '') = 'avatar' then
      raise exception 'Cet article est un skin, pas un badge';
    end if;
  end if;
  insert into public.equipment (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  update public.equipment set
    frame = case when p_kind = 'frame' then p_item else frame end,
    skin = case when p_kind = 'skin' then p_item else skin end,
    title = case when p_kind = 'title' then p_item else title end,
    color = case when p_kind = 'color' then p_item else color end,
    theme = case when p_kind = 'theme' then p_item else theme end,
    effect = case when p_kind = 'effect' then p_item else effect end,
    sound = case when p_kind = 'sound' then p_item else sound end,
    updated_at = now()
  where user_id = auth.uid()
  returning * into eq;
  return eq;
end;
$$;

-- Le classement et la carte joueur montrent aussi le skin.
drop function if exists public.leaderboard(text, text);
drop function if exists public.leaderboard_rows(text, text, uuid);

create function public.leaderboard_rows(p_scope text, p_period text, p_promo uuid)
 returns table(name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid, skin text)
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
      coalesce(ax.answers, 0)::bigint as answers, e.frame, e.title, e.color, e.skin
    from players p
    left join public.promos pr on pr.id = p.promo_id
    left join answer_xp ax on ax.user_id = p.id
    left join quest_xp qx on qx.user_id = p.id
    left join duel_xp dx on dx.user_id = p.id
    left join flash_xp fx on fx.user_id = p.id
    left join public.equipment e on e.user_id = p.id
  )
  select name, promo, xp, answers, frame, title, color, id, skin from scored
  where p_period <> 'lastmonth' or xp > 0
  order by xp desc, name
  limit 200;
$function$;

create function public.leaderboard(p_scope text, p_period text)
 returns table(rank bigint, is_me boolean, name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid, total_xp bigint, skin text)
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
      (e->>'xp')::bigint, (e->>'answers')::bigint, e->>'frame', e->>'title', e->>'color', (e->>'player_id')::uuid, null::bigint, e->>'skin'
    from jsonb_array_elements(v_rows) e
    order by (e->>'xp')::bigint desc, e->>'name';
end;
$function$;

revoke all on function public.leaderboard_rows(text, text, uuid) from public, anon, authenticated;
revoke execute on function public.leaderboard(text, text) from public, anon;
grant execute on function public.leaderboard(text, text) to authenticated;
delete from public.leaderboard_cache;

create or replace function public.player_card(p_user uuid)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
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
    'achievements', coalesce((select jsonb_agg(ua.id order by ua.unlocked_at) from public.user_achievements ua where ua.user_id = p.id), '[]'::jsonb)
  ) into result
  from (select 1) x left join public.equipment e on e.user_id = p.id;
  return result;
end;
$function$;

-- 2. Skins de saison : récompenses du pass selon l'équipe, plus en vente.
insert into public.shop_items (id, kind, name, description, price, style, position, available, available_from) values
  ('cadre-plongeur-abysses', 'frame', 'Le Plongeur des abysses', '', 0,
    '{"a": "#0c4a6e", "b": "#22d3ee", "pulse": true, "emblem": "plongeur_abysses", "emblemPos": "avatar"}', 38, false, null)
on conflict (id) do nothing;

update public.shop_items set price = 0, available = false, available_from = null,
  style = style || '{"pass": true, "exclusive": true}'::jsonb,
  description = d.descr
from (values
  ('cadre-globule-rouge', 'Team Hémato · pass de combat de la saison 2, palier 12 (gratuit). Biconcave, sans noyau et chargé d''O₂.'),
  ('cadre-pneumologue-fou', 'Team Pneumo · pass de combat de la saison 2, palier 12 (gratuit). Stéthoscope géant et poumons en ballons.'),
  ('cadre-dr-plaquette', 'Team Hémato · pass Légendaire de la saison 2, palier 6. Petite mais héroïque, cape au vent.'),
  ('cadre-mme-spirometre', 'Team Pneumo · pass Légendaire de la saison 2, palier 6. VEMS au top, ongles parfaits.'),
  ('cadre-hematologue-tenebres', 'Team Hémato · pass Légendaire de la saison 2, palier 38. Blouse noire et pipette de sang.'),
  ('cadre-plongeur-abysses', 'Team Pneumo · pass Légendaire de la saison 2, palier 38. Bouteille d''O₂ et lampe frontale, il respire là où personne ne respire.')
) as d(id, descr)
where shop_items.id = d.id;

update public.pass_tiers set reward = '{"type": "skin", "team": {"hemato": "cadre-globule-rouge", "pneumo": "cadre-pneumologue-fou"}}'
  where season = 'saison-2' and track = 'free' and tier = 12;
update public.pass_tiers set reward = '{"type": "skin", "team": {"hemato": "cadre-dr-plaquette", "pneumo": "cadre-mme-spirometre"}}'
  where season = 'saison-2' and track = 'legend' and tier = 6;
update public.pass_tiers set reward = '{"type": "skin", "team": {"hemato": "cadre-hematologue-tenebres", "pneumo": "cadre-plongeur-abysses"}}'
  where season = 'saison-2' and track = 'legend' and tier = 38;

-- 3. Coffres de rareté croissante.
alter table public.chests add column if not exists rarity text check (rarity in ('bois', 'argent', 'or', 'legendaire'));

update public.pass_tiers set reward = jsonb_build_object('type', 'chest', 'rarity', r.rarity)
from (values ('free', 10, 'bois'), ('free', 20, 'argent'), ('free', 30, 'or'), ('free', 40, 'legendaire'),
             ('legend', 5, 'bois'), ('legend', 15, 'argent'), ('legend', 25, 'argent'), ('legend', 35, 'or'), ('legend', 45, 'legendaire'))
  as r(track, tier, rarity)
where pass_tiers.season = 'saison-2' and pass_tiers.track = r.track and pass_tiers.tier = r.tier;

-- Contenu : bois 10-20 pièces, argent 25-45, or 60-100, légendaire 150-250 (jackpot ×3 sauf légendaire) ;
-- skin 3 / 8 / 18 / 50 % (un exclusif des coffres d'abord : 1 fois sur 3, 2 fois sur 3 pour le légendaire) ; gel 15 / 25 / 35 / 50 %.
create or replace function public.open_chest(p_chest uuid)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  uid uuid := auth.uid(); c chests; coins integer; jackpot boolean; prize jsonb; item shop_items;
  p_skin numeric; p_gel numeric; p_excl numeric := 0.34; label text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  select * into c from chests where id = p_chest and user_id = uid for update;
  if not found then raise exception 'Coffre introuvable'; end if;
  if c.opened_at is not null then return c.reward; end if;
  if c.rarity = 'bois' then
    coins := 10 + floor(random() * 11)::integer; p_skin := 0.03; p_gel := 0.15;
  elsif c.rarity = 'argent' then
    coins := 25 + floor(random() * 21)::integer; p_skin := 0.08; p_gel := 0.25;
  elsif c.rarity = 'or' then
    coins := 60 + floor(random() * 41)::integer; p_skin := 0.18; p_gel := 0.35;
  elsif c.rarity = 'legendaire' then
    coins := 150 + floor(random() * 101)::integer; p_skin := 0.50; p_gel := 0.50; p_excl := 0.67;
  elsif c.kind = 'level' then
    coins := level_coins(c.level); p_skin := 0.04; p_gel := 0.20;
  elsif c.kind = 'gift' then
    coins := 20 + floor(random() * 21)::integer; p_skin := 0.08; p_gel := 0.40;
  else
    coins := 8 + floor(random() * 8)::integer; p_skin := 0.015; p_gel := 0.15;
  end if;
  jackpot := coalesce(c.rarity, '') <> 'legendaire' and random() < 0.10;
  if jackpot then coins := coins * 3; end if;
  prize := jsonb_build_object('coins', coins, 'jackpot', jackpot);
  if random() < p_skin then
    if random() < p_excl then
      select * into item from shop_items s where (s.style->>'chest')::boolean
        and not exists (select 1 from purchases p where p.user_id = uid and p.item_id = s.id) order by random() limit 1;
    end if;
    if item.id is null then
      select * into item from shop_items s where s.kind = 'frame' and s.available and s.price > 0
        and (s.available_from is null or s.available_from <= now())
        and not exists (select 1 from purchases p where p.user_id = uid and p.item_id = s.id) order by random() limit 1;
    end if;
    if item.id is not null then
      insert into purchases (user_id, item_id, price) values (uid, item.id, 0) on conflict do nothing;
      prize := prize || jsonb_build_object('skin', jsonb_build_object('id', item.id, 'name', item.name, 'style', item.style, 'exclusive', coalesce((item.style->>'chest')::boolean, false)));
    end if;
  end if;
  if not prize ? 'skin' and random() < p_gel then
    if (select count(*) from streak_freezes where user_id = uid and used_on is null) < 2 then
      insert into streak_freezes (user_id, price) values (uid, 0);
      prize := prize || jsonb_build_object('gel', true);
    else
      coins := coins + 20;
      prize := prize || jsonb_build_object('coins', coins, 'gel_full', true);
    end if;
  end if;
  label := case c.kind when 'level' then 'Coffre du niveau ' || c.level when 'gift' then coalesce(c.title, 'Coffre cadeau') else 'Coffre du jour' end;
  insert into bonuses (user_id, id, label, coins) values (uid, 'coffre-' || c.id, label, coins) on conflict do nothing;
  update chests set opened_at = now(), reward = prize where id = c.id;
  return prize;
end $function$;

-- claim_pass : le coffre du pass prend la rareté du palier (le reste est inchangé, voir 20261130010000_battle_pass_v2.sql).
create or replace function public.claim_pass(p_tier integer, p_track text default 'free')
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; t pass_tiers; xp bigint; src text; label text; item text; team text; rar text;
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
      rar := t.reward->>'rarity';
      insert into chests (user_id, kind, source, title, rarity) values (uid, 'gift', src,
        case rar when 'bois' then 'Coffre en bois' when 'argent' then 'Coffre en argent' when 'or' then 'Coffre en or'
          when 'legendaire' then 'Coffre légendaire' else 'Coffre du pass' end || ' · palier ' || p_tier, rar) on conflict do nothing;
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
revoke execute on function public.claim_pass(integer, text) from public, anon;
grant execute on function public.claim_pass(integer, text) to authenticated;
