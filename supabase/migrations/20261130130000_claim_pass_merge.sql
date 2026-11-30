-- 30/11 : deux sessions ont réécrit claim_pass le même jour (accès anticipé : 20261130020000_pass_early_access.sql ;
-- coffres de rareté : 20261130120000_skin_slot_pass_skins.sql, appliquée après et qui avait perdu l'accès anticipé).
-- Version qui réunit les deux : début de saison propre au joueur (pass_start_for) + rareté du coffre.
create or replace function public.claim_pass(p_tier integer, p_track text default 'free')
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; st timestamptz; t pass_tiers; xp bigint; src text; label text; item text; team text; rar text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then raise exception 'Pas de pass de combat en cours'; end if;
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
revoke execute on function public.claim_pass(integer, text) from public, anon;
grant execute on function public.claim_pass(integer, text) to authenticated;
