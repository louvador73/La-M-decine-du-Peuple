-- Ancrage plus rapide (30/11, remarque d'un inscrit relayée par Lounis : « aucun QCM ancré alors que je les revois souvent »).
-- Nouvelle règle (src/lib/srs.ts) : ancré après 4 réussites sans faute d'affilée sur 4 jours différents, dans tous les modes.
-- Rattrapage : la série de chaque QCM en ancrage est recalculée d'après l'historique des réponses (jours distincts, heure de
-- Paris, avec une réussite sans faute après le dernier jour d'échec) ; à 4 ou plus, le QCM devient ancré. Sauvegarde avant.
create table if not exists cards_backup_20261130 as select * from cards where state = 'ancrage';

with a as (
  select a.user_id, a.question_id, a.created_at,
    (a.score = 1 and coalesce(a.answer->>'adjust', '') <> 'hesitated') as ok
  from attempts a
  join cards c on c.user_id = a.user_id and c.question_id = a.question_id and c.state = 'ancrage'
),
lastbad as (
  select user_id, question_id, max(created_at) filter (where not ok) as lb from a group by 1, 2
),
run as (
  select a.user_id, a.question_id,
    count(distinct (a.created_at at time zone 'Europe/Paris')::date) filter (
      where a.ok and (l.lb is null or (a.created_at at time zone 'Europe/Paris')::date > (l.lb at time zone 'Europe/Paris')::date)
    ) as n
  from a join lastbad l using (user_id, question_id)
  group by 1, 2
)
update cards c
set streak = greatest(c.streak, r.n),
    state = case when greatest(c.streak, r.n) >= 4 then 'ancre' else c.state end
from run r
where c.user_id = r.user_id and c.question_id = r.question_id and c.state = 'ancrage'
  and r.n > c.streak;
