-- Équipes (30/11, demande de Lounis) : des joueurs avaient choisi leur camp avant l'ouverture de la saison
-- (le choix était proposé sur la page du pass). Remise à zéro (sauf 667ekip, accès anticipé) et choix refusé avant le début.
delete from public.season_teams where season = 'saison-2'
  and user_id not in (select user_id from public.pass_early_access where season = 'saison-2');

create or replace function public.choose_team(p_team text)
returns text language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s pass_seasons; cur text;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  if p_team not in ('hemato', 'pneumo') then raise exception 'Équipe inconnue'; end if;
  select * into s from pass_seasons where now() < claim_until order by starts_at limit 1;
  if not found then raise exception 'Pas de saison en cours'; end if;
  if now() < pass_start_for(uid, s) then raise exception 'La saison n''a pas encore commencé'; end if;
  insert into season_teams (user_id, season, team) values (uid, s.id, p_team) on conflict do nothing;
  select team into cur from season_teams where user_id = uid and season = s.id;
  return cur;
end $$;
