-- Duels en direct, suite (10/11, demande de Lounis) : on voit l'avancée de l'adversaire pendant le duel,
-- et dès que l'un des deux a fini, le duel s'arrête aussi pour l'autre (ses réponses partent telles quelles).
alter table public.duels
  add column challenger_progress smallint not null default 0,
  add column opponent_progress smallint not null default 0;

-- Appelée toutes les 2 s pendant un duel en direct : j'envoie mon nombre de QCM répondus,
-- je reçois celui de l'adversaire et s'il a terminé (son score reste caché tant que je n'ai pas fini).
create or replace function public.duel_live(p_duel uuid, p_progress integer)
returns json language plpgsql security definer set search_path = public as $$
declare
  d public.duels;
  me_challenger boolean;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  select * into d from public.duels where id = p_duel for update;
  if not found or auth.uid() not in (d.challenger, coalesce(d.opponent, d.challenger)) then raise exception 'Duel introuvable'; end if;
  me_challenger := auth.uid() = d.challenger;
  p_progress := least(greatest(coalesce(p_progress, 0), 0), array_length(d.question_ids, 1));
  if me_challenger then
    update public.duels set challenger_progress = p_progress where id = d.id returning * into d;
  else
    update public.duels set opponent_progress = p_progress where id = d.id returning * into d;
  end if;
  return json_build_object(
    'other_progress', case when me_challenger then d.opponent_progress else d.challenger_progress end,
    'other_finished', (case when me_challenger then d.opponent_score else d.challenger_score end) is not null,
    'total', array_length(d.question_ids, 1));
end;
$$;

revoke execute on function public.duel_live(uuid, integer) from public, anon;
grant execute on function public.duel_live(uuid, integer) to authenticated;
