-- Classement des épreuves anonyme (13/12, demande de Lounis, épreuve blanche d'hygiène n° 1) :
-- « on peut savoir sa place mais on n'a pas vision du classement des autres ».
-- Un étudiant ne reçoit que sa propre ligne (rang, nombre de participants) ; s'il n'a pas fini,
-- une ligne sans joueur (username null) qui donne seulement le nombre de participants.
-- L'admin et les rédacteurs (can_edit()) reçoivent toujours le classement complet.
-- Plus d'accès anonyme (anon) : réservé aux comptes connectés.
drop function if exists public.case_ranking(uuid);

create function public.case_ranking(p_case uuid)
 returns table(username text, display_name text, promo text, score numeric, total integer, seconds integer,
               finished_at timestamptz, rank integer, participants integer)
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with cf as (select available_from, available_until, ranked_exam_only from case_files where id = p_case),
  qs as (select id from questions where case_id = p_case),
  firsts as (
    select distinct on (a.user_id, a.question_id) a.user_id, a.question_id, a.score, a.created_at, a.mode,
           (a.answer->>'elapsed_ms')::numeric elapsed_ms
    from attempts a join qs on qs.id = a.question_id, cf
    where (cf.available_from is null or a.created_at >= cf.available_from)
      and (cf.available_until is null or a.created_at <= cf.available_until)
    order by a.user_id, a.question_id, a.created_at
  ),
  agg as (
    select f.user_id, sum(f.score)::numeric score, count(*)::int answered,
           case when bool_and(f.mode = 'colle') then (max(f.elapsed_ms) / 1000)::int
                else greatest(extract(epoch from (max(f.created_at) - min(f.created_at)))::int, 0) end seconds,
           max(f.created_at) finished_at,
           bool_and(f.mode = 'colle') all_exam
    from firsts f group by f.user_id
  ),
  ranked as (
    select p.id user_id, p.username, coalesce(p.display_name, p.username) display_name, pr.name promo, agg.score,
           (select count(*)::int from qs) total, agg.seconds, agg.finished_at,
           (row_number() over (order by agg.score desc, agg.seconds asc nulls last, agg.finished_at asc))::int rank,
           (count(*) over ())::int participants
    from agg join profiles p on p.id = agg.user_id left join promos pr on pr.id = p.promo_id, cf
    where p.leaderboard_visible and agg.answered = (select count(*) from qs)
      and (not cf.ranked_exam_only or agg.all_exam)
  ),
  visible as (
    select * from ranked where public.can_edit() or ranked.user_id = (select auth.uid())
  )
  select v.username, v.display_name, v.promo, v.score, v.total, v.seconds, v.finished_at, v.rank, v.participants
  from visible v
  union all
  -- Pas (encore) classé : seulement le nombre de participants.
  select null, null, null, null, (select count(*)::int from qs), null, null, null,
         (select count(*)::int from ranked)
  where not exists (select 1 from visible) and (select auth.uid()) is not null
  order by rank nulls last;
$function$;

revoke all on function public.case_ranking(uuid) from public, anon;
grant execute on function public.case_ranking(uuid) to authenticated;
