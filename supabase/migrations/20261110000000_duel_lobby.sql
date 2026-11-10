-- Duels en direct (10/11, demande de Lounis) : salle d'attente et départ synchronisé.
-- Chaque joueur signale qu'il est prêt (et le redit toutes les quelques secondes tant qu'il attend) ;
-- dès que les deux le sont, le serveur fixe une heure de départ à + 5 s, la même pour les deux,
-- et chaque navigateur lance le compte à rebours en se calant sur l'heure du serveur.
alter table public.duels
  add column challenger_ready_at timestamptz,
  add column opponent_ready_at timestamptz,
  add column start_at timestamptz;

-- Je suis prêt (p_ready) ou je quitte la salle d'attente. Renvoie l'état de la salle.
create or replace function public.duel_ready(p_duel uuid, p_ready boolean default true)
returns json language plpgsql security definer set search_path = public as $$
declare
  d public.duels;
  me_challenger boolean;
  other_ready boolean;
  other_played boolean;
  my_played boolean;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  select * into d from public.duels where id = p_duel for update;
  if not found or auth.uid() not in (d.challenger, coalesce(d.opponent, d.challenger)) then raise exception 'Duel introuvable'; end if;
  me_challenger := auth.uid() = d.challenger;
  if me_challenger then
    update public.duels set challenger_ready_at = case when p_ready then now() end where id = d.id returning * into d;
  else
    update public.duels set opponent_ready_at = case when p_ready then now() end where id = d.id returning * into d;
  end if;
  other_ready := d.opponent is not null and coalesce(
    case when me_challenger then d.opponent_ready_at else d.challenger_ready_at end > now() - interval '15 seconds', false);
  other_played := (case when me_challenger then d.opponent_score else d.challenger_score end) is not null;
  my_played := (case when me_challenger then d.challenger_score else d.opponent_score end) is not null;
  -- Les deux sont là et personne n'a joué : départ dans 5 s (une heure de départ vieille de plus d'une minute est relancée).
  if p_ready and other_ready and not other_played and not my_played and d.finished_at is null
     and (d.start_at is null or d.start_at < now() - interval '60 seconds') then
    update public.duels set start_at = now() + interval '5 seconds' where id = d.id returning * into d;
  end if;
  return json_build_object(
    'now', now(),
    'start_at', case when d.start_at > now() - interval '60 seconds' then d.start_at end,
    'other_ready', other_ready,
    'other_played', other_played,
    'other_name', public.player_name(case when me_challenger then d.opponent else d.challenger end));
end;
$$;

-- Duels où l'adversaire m'attend en ce moment dans la salle d'attente (notification en haut à droite).
create or replace function public.duel_waiting()
returns table (code text, other_name text, ue_name text)
language sql stable security definer set search_path = public as $$
  select d.code, public.player_name(case when d.challenger = auth.uid() then d.opponent else d.challenger end), d.ue_name
  from public.duels d
  where auth.uid() in (d.challenger, d.opponent) and d.opponent is not null and d.finished_at is null
    and (case when d.challenger = auth.uid() then d.challenger_score else d.opponent_score end) is null
    and (case when d.challenger = auth.uid() then d.opponent_ready_at else d.challenger_ready_at end) > now() - interval '15 seconds'
    and d.created_at > now() - interval '7 days';
$$;

revoke execute on function public.duel_ready(uuid, boolean), public.duel_waiting() from public, anon;
grant execute on function public.duel_ready(uuid, boolean), public.duel_waiting() to authenticated;
