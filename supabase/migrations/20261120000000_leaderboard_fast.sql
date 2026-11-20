-- Classement : « statement timeout » (> 8 s) corrigé. Le calcul de total_xp (XP depuis l'inscription, colonne pas encore
-- utilisée par le site) était fait par des sous-requêtes corrélées dans un CTE que le planificateur rejouait pour chaque
-- couple de joueurs (171 × 171 = 29 241 évaluations, ~9 s à 60 000 réponses). Il est maintenant calculé en une passe,
-- par des agrégats par joueur, et matérialisé. Mêmes valeurs qu'avant, même signature : rien ne change pour le site.
create or replace function public.leaderboard(p_scope text, p_period text)
returns table(rank bigint, is_me boolean, name text, promo text, xp bigint, answers bigint, frame text, title text, color text, player_id uuid, total_xp bigint)
language sql stable security definer
set search_path to 'public'
as $function$
  with me as (
    select promo_id from public.profiles where id = auth.uid()
  ),
  local_now as (
    select now() at time zone 'Europe/Paris' as t
  ),
  bounds as (
    select
      case p_period
        when 'week' then date_trunc('week', t) at time zone 'Europe/Paris'
        when 'month' then date_trunc('month', t) at time zone 'Europe/Paris'
        when 'lastmonth' then (date_trunc('month', t) - interval '1 month') at time zone 'Europe/Paris'
        else '-infinity'::timestamptz
      end as since,
      case p_period
        when 'lastmonth' then date_trunc('month', t) at time zone 'Europe/Paris'
        else 'infinity'::timestamptz
      end as until
    from local_now
  ),
  players as materialized (
    select p.* from public.profiles p, me
    where auth.uid() is not null
      and (p.leaderboard_visible or p.id = auth.uid())
      and (p_scope = 'all' or (me.promo_id is not null and p.promo_id = me.promo_id))
  ),
  best as (
    select a.user_id, max(a.score) as score
    from public.attempts a, bounds
    where a.created_at >= bounds.since and a.created_at < bounds.until
      and a.user_id in (select id from players)
    group by a.user_id, a.question_id, (a.created_at at time zone 'Europe/Paris')::date
  ),
  answer_xp as (
    select user_id, count(*) as answers, sum(10 + round(10 * score)) as xp
    from best group by user_id
  ),
  quest_xp as (
    select c.user_id, sum(c.xp) as xp
    from public.quest_claims c, bounds
    where c.created_at >= bounds.since and c.created_at < bounds.until
      and c.user_id in (select id from players)
    group by c.user_id
  ),
  duel_xp as (
    select u.user_id, sum(case when d.winner = u.user_id then 30 when d.winner is null then 10 else 5 end) as xp
    from public.duels d, bounds, lateral (values (d.challenger), (d.opponent)) u(user_id)
    where d.finished_at >= bounds.since and d.finished_at < bounds.until
      and u.user_id in (select id from players)
    group by u.user_id
  ),
  flash_xp as (
    select f.user_id, sum(f.xp) as xp
    from public.flash_logs f, bounds
    where f.created_at >= bounds.since and f.created_at < bounds.until
      and f.user_id in (select id from players)
    group by f.user_id
  ),
  -- XP depuis l'inscription : un agrégat par source (au lieu d'une sous-requête par joueur), puis une seule jointure.
  total_xp as materialized (
    select p.id,
      coalesce(ta.xp, 0) + coalesce(tq.xp, 0) + coalesce(td.xp, 0) + coalesce(tf.xp, 0) as xp
    from players p
    left join (
      select a.user_id, sum(10 + round(10 * a.score)) as xp
      from public.attempts a where a.user_id in (select id from players) group by a.user_id
    ) ta on ta.user_id = p.id
    left join (
      select c.user_id, sum(c.xp) as xp
      from public.quest_claims c where c.user_id in (select id from players) group by c.user_id
    ) tq on tq.user_id = p.id
    left join (
      select u.user_id, sum(case when d.winner = u.user_id then 30 when d.winner is null then 10 else 5 end) as xp
      from public.duels d, lateral (values (d.challenger), (d.opponent)) u(user_id)
      where d.finished_at is not null and u.user_id in (select id from players)
      group by u.user_id
    ) td on td.user_id = p.id
    left join (
      select f.user_id, sum(f.xp) as xp
      from public.flash_logs f where f.user_id in (select id from players) group by f.user_id
    ) tf on tf.user_id = p.id
  ),
  scored as (
    select p.id, coalesce(nullif(p.display_name, ''), p.username) as name, pr.name as promo,
      (coalesce(ax.xp, 0) + coalesce(qx.xp, 0) + coalesce(dx.xp, 0) + coalesce(fx.xp, 0))::bigint as xp, coalesce(ax.answers, 0)::bigint as answers,
      e.frame, e.title, e.color, tx.xp::bigint as total_xp
    from players p
    left join public.promos pr on pr.id = p.promo_id
    left join answer_xp ax on ax.user_id = p.id
    left join quest_xp qx on qx.user_id = p.id
    left join duel_xp dx on dx.user_id = p.id
    left join flash_xp fx on fx.user_id = p.id
    left join public.equipment e on e.user_id = p.id
    left join total_xp tx on tx.id = p.id
  )
  select rank() over (order by xp desc), id = auth.uid(), name, promo, xp, answers, frame, title, color, id, total_xp
  from scored
  where p_period <> 'lastmonth' or xp > 0
  order by xp desc, name
  limit 200;
$function$;
