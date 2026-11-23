-- Classement d'une épreuve en mode examen seulement (23/11, demande de Lounis, épreuve blanche de cardio n° 1).
-- Appliquée le 23/11 via le connecteur Supabase.
-- case_files.ranked_exam_only : si vrai, case_ranking ne classe que les joueurs dont la première réponse
-- à chaque question (dans la fenêtre) a été donnée en mode examen (attempts.mode = 'colle').
-- Faux par défaut : le classement figé de l'épreuve de LCA n° 1 (tous modes) ne change pas.
alter table public.case_files add column if not exists ranked_exam_only boolean not null default false;

CREATE OR REPLACE FUNCTION public.case_ranking(p_case uuid)
 RETURNS TABLE(username text, display_name text, promo text, score numeric, total integer, seconds integer, finished_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  )
  select p.username, coalesce(p.display_name, p.username), pr.name, agg.score,
         (select count(*)::int from qs), agg.seconds, agg.finished_at
  from agg join profiles p on p.id = agg.user_id left join promos pr on pr.id = p.promo_id, cf
  where p.leaderboard_visible and agg.answered = (select count(*) from qs)
    and (not cf.ranked_exam_only or agg.all_exam)
  order by agg.score desc, agg.seconds asc nulls last, agg.finished_at asc;
$function$;

update public.case_files set ranked_exam_only = true where id = '3a7ce75e-bc01-401d-950f-795ef3435722';
