-- Accès anticipé à la saison du pass (30/11, demande de Lounis : tester la saison 2 avant le 1er décembre sur son compte 667ekip).
-- pass_early_access : pour un joueur et une saison, début avancé (XP comptée, paliers réclamables, choix d'équipe et thèmes dès cette date).
create table if not exists public.pass_early_access (
  user_id uuid references auth.users (id) on delete cascade,
  season text references public.pass_seasons (id) on delete cascade,
  starts_at timestamptz not null,
  primary key (user_id, season)
);
alter table public.pass_early_access enable row level security;

-- Début de la saison pour un joueur (accès anticipé s'il en a un).
create or replace function public.pass_start_for(p_user uuid, s pass_seasons)
returns timestamptz language sql stable security definer set search_path = public as $$
  select least(s.starts_at, coalesce((select e.starts_at from pass_early_access e where e.user_id = p_user and e.season = s.id), s.starts_at));
$$;
revoke execute on function public.pass_start_for(uuid, pass_seasons) from public, anon, authenticated;

create or replace function public.my_pass()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; st timestamptz; xp bigint := 0; team text; member boolean;
begin
  if uid is null then return null; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then return null; end if;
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
declare uid uuid := auth.uid(); s pass_seasons; st timestamptz; t pass_tiers; xp bigint; src text; label text; item text; team text;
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

-- Lounis (667ekip) : saison 2 ouverte dès le 30/11.
insert into public.pass_early_access (user_id, season, starts_at)
select id, 'saison-2', '2026-11-30 00:00 Europe/Paris' from public.profiles where username = '667ekip'
on conflict (user_id, season) do update set starts_at = excluded.starts_at;
