-- Difficulté des QCM déjà en ligne (15/11/2026, demande de Lounis : « les anciens QCM sont assez difficiles,
-- mets-les en moyen et en difficile »). Appliqué une fois via le connecteur Supabase ; ne touche que les QCM
-- sans difficulté, donc rejouable sans effet sur ceux déjà classés.
--   Difficile : annales des profs (Source « Faculté ») et toutes les questions de dossiers progressifs ;
--   Moyen     : les autres QCM isolés (générés par IA, QCM d'étudiants).
-- Les nouveaux QCM générés par l'IA reçoivent leur difficulté à l'import (ligne « % Facile/Moyen/Difficile »).
begin;
insert into tags(category,name) select 'Difficulté', n from (values ('Facile'),('Moyen'),('Difficile')) v(n)
  where not exists (select 1 from tags where category='Difficulté' and name=v.n);
with todo as (
  select q.id,
    case when q.case_id is not null or exists (select 1 from question_tags qt join tags t on t.id=qt.tag_id
      where qt.question_id=q.id and t.category='Source' and t.name='Faculté') then 'Difficile' else 'Moyen' end as lvl
  from questions q
  where not exists (select 1 from question_tags qt join tags t on t.id=qt.tag_id where qt.question_id=q.id and t.category='Difficulté'))
insert into question_tags(question_id, tag_id)
select todo.id, t.id from todo join tags t on t.category='Difficulté' and t.name=todo.lvl;
commit;
