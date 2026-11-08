-- Temps d'une épreuve : en mode examen, les réponses sont toutes enregistrées à la fin (en quelques secondes),
-- donc l'écart entre la première et la dernière ne mesure rien. La session enregistre désormais le temps écoulé
-- depuis son début dans attempts.answer->>'elapsed_ms' : c'est lui qui fait foi en mode examen.
-- Pour la correction pas à pas, on garde l'écart entre la première et la dernière réponse.
-- Temps inconnu (mode examen terminé avant cette mesure) : seconds = null, classé après les ex aequo chronométrés.
create or replace function case_ranking(p_case uuid)
returns table (username text, display_name text, promo text, score numeric, total int, seconds int, finished_at timestamptz)
language sql stable security definer set search_path = public as $$
  with cf as (select available_from, available_until from case_files where id = p_case),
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
           max(f.created_at) finished_at
    from firsts f group by f.user_id
  )
  select p.username, coalesce(p.display_name, p.username), pr.name, agg.score,
         (select count(*)::int from qs), agg.seconds, agg.finished_at
  from agg join profiles p on p.id = agg.user_id left join promos pr on pr.id = p.promo_id
  where p.leaderboard_visible and agg.answered = (select count(*) from qs)
  order by agg.score desc, agg.seconds asc nulls last, agg.finished_at asc;
$$;
