-- 11/12 (demande de Lounis) : en duel, choisir l'origine des QCM comme en S'entraîner (tag de catégorie « Source » :
-- annales des profs, SEPI présentiels, QCM IA, QCM d'étudiants…) pour cibler. p_source facultatif (null = toutes),
-- donc les anciens appels à deux arguments marchent encore. L'origine est ajoutée au libellé gardé dans duels.ue_name
-- (« Infectiologie · SEPI présentiels », « Toutes matières · Annales des profs ») : rien à changer à l'affichage.
-- Appliquée via le connecteur Supabase.
drop function if exists public.create_duel(uuid, uuid);

create or replace function public.create_duel(p_opponent uuid, p_ue uuid, p_source uuid default null)
returns public.duels
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  lvl text;
  ue public.tags;
  src public.tags;
  label text;
  ids uuid[];
  d public.duels;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if p_opponent is not null and not exists (
    select 1 from public.friendships where accepted and user_a = least(p_opponent, auth.uid()) and user_b = greatest(p_opponent, auth.uid())
  ) then raise exception 'Tu ne peux défier directement que tes amis (ou envoie un lien de défi)'; end if;
  select coalesce(pr.level, 'D1') into lvl from public.profiles p left join public.promos pr on pr.id = p.promo_id where p.id = auth.uid();
  if p_ue is not null then
    select * into ue from public.tags where id = p_ue and category = 'UE';
    if not found then raise exception 'UE inconnue'; end if;
  end if;
  if p_source is not null then
    select * into src from public.tags where id = p_source and category = 'Source';
    if not found then raise exception 'Origine inconnue'; end if;
  end if;
  select array_agg(id) into ids from (
    select q.id from public.questions q
    where q.case_id is null
      and (p_ue is null or exists (select 1 from public.question_tags qt where qt.question_id = q.id and qt.tag_id = p_ue))
      and (p_source is null or exists (select 1 from public.question_tags qt where qt.question_id = q.id and qt.tag_id = p_source))
      and not exists (select 1 from public.question_tags qt join public.tags t on t.id = qt.tag_id
                      where qt.question_id = q.id and t.category = 'UE' and t.level is not null and not (lvl = any(string_to_array(replace(t.level, ' ', ''), ','))))
    order by random() limit 10) x;
  if coalesce(array_length(ids, 1), 0) < 10 then
    raise exception '%', case when p_source is null then 'Pas assez de QCM pour un duel dans cette UE' else 'Pas assez de QCM de cette origine pour un duel (10 au moins)' end;
  end if;
  label := ue.name;
  if p_source is not null then
    label := coalesce(ue.name, 'Toutes matières') || ' · ' || case src.name
      when 'Faculté' then 'Annales des profs' when 'Claude' then 'QCM IA' when 'SEPI présentiel' then 'SEPI présentiels' else src.name end;
  end if;
  insert into public.duels (challenger, opponent, ue_name, question_ids)
  values (auth.uid(), p_opponent, label, ids) returning * into d;
  return d;
end;
$function$;

revoke execute on function public.create_duel(uuid, uuid, uuid) from public, anon;
grant execute on function public.create_duel(uuid, uuid, uuid) to authenticated;
