-- Saison 2 « Hémato vs Pneumo » réservée aux D1 (01/12, demande de Lounis : « la saison ne concerne que les D1 »).
-- pass_seasons.levels : années de promo qui ont la saison (null = toutes). Sans promo = D1 ; admin et rédacteurs l'ont toujours.
-- Les P2 qui avaient déjà choisi un camp le perdent ; ce qu'ils ont récupéré (10 paliers) leur reste.
alter table public.pass_seasons add column if not exists levels text[];
update public.pass_seasons set levels = '{D1}' where id = 'saison-2';

create or replace function public.pass_allowed(p_user uuid, s pass_seasons)
returns boolean language sql stable security definer set search_path = public as $$
  select s.levels is null
    or exists (select 1 from profiles p left join promos pr on pr.id = p.promo_id
               where p.id = p_user and (p.role in ('admin', 'editor') or coalesce(pr.level, 'D1') = any (s.levels)));
$$;
revoke execute on function public.pass_allowed(uuid, pass_seasons) from public, anon, authenticated;

delete from public.season_teams st using public.pass_seasons s
where st.season = s.id and s.id = 'saison-2' and not public.pass_allowed(st.user_id, s);

create or replace function public.my_pass()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; st timestamptz; xp bigint := 0; team text; member boolean;
begin
  if uid is null then return null; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then return null; end if;
  if not pass_allowed(uid, s) then return null; end if;
  st := pass_start_for(uid, s);
  if now() >= st then xp := pass_xp(uid, st, least(now(), s.ends_at) + interval '1 second'); end if;
  select t.team into team from season_teams t where t.user_id = uid and t.season = s.id;
  member := (my_access()->>'exempt') is not null;
  return jsonb_build_object(
    'id', s.id, 'title', s.title, 'starts_at', st, 'ends_at', s.ends_at, 'claim_until', s.claim_until, 'xp', xp,
    'team', team, 'legend', member,
    'tiers', (select jsonb_agg(jsonb_build_object('tier', t.tier, 'track', t.track, 'xp', t.xp, 'reward', t.reward,
                'claimed', exists (select 1 from pass_claims c where c.user_id = uid and c.season = s.id and c.tier = t.tier and c.track = t.track))
              order by t.tier, t.track) from pass_tiers t where t.season = s.id));
end $$;

create or replace function public.claim_pass(p_tier integer, p_track text default 'free')
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; st timestamptz; t pass_tiers; xp bigint; src text; label text; item text; team text; rar text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then raise exception 'Pas de pass de combat en cours'; end if;
  if not pass_allowed(uid, s) then raise exception 'Ce pass de combat n''est pas ouvert à ta promo'; end if;
  st := pass_start_for(uid, s);
  if now() < st then raise exception 'Pas de pass de combat en cours'; end if;
  select * into t from pass_tiers where season = s.id and tier = p_tier and track = p_track;
  if not found then raise exception 'Palier introuvable'; end if;
  if p_track = 'legend' and (my_access()->>'exempt') is null then raise exception 'La voie Légendaire est réservée aux adhérents'; end if;
  xp := pass_xp(uid, st, least(now(), s.ends_at) + interval '1 second');
  if xp < t.xp then raise exception 'Palier pas encore atteint'; end if;
  item := t.reward->>'item';
  if t.reward ? 'team' then
    select x.team into team from season_teams x where x.user_id = uid and x.season = s.id;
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

create or replace function public.choose_team(p_team text)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; cur text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  if p_team not in ('hemato', 'pneumo') then raise exception 'Équipe inconnue'; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then raise exception 'Pas de saison en cours'; end if;
  if not pass_allowed(uid, s) then raise exception 'Cette saison n''est pas ouverte à ta promo'; end if;
  if now() < pass_start_for(uid, s) then raise exception 'La saison n''a pas encore commencé'; end if;
  insert into season_teams (user_id, season, team) values (uid, s.id, p_team) on conflict do nothing;
  select team into cur from season_teams where user_id = uid and season = s.id;
  return cur;
end $$;
