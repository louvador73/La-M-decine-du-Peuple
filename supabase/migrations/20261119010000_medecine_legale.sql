-- Nouvelle matière « Médecine légale » (UE de D1) : on y range les QCM de médecine légale qui étaient classés en LCA.
-- Ce sont ceux des annales « Partiel médecine légale D1 2025-2026 » (10) et « Annales UNESS LCA » (15, source
-- « LCA (médecine légale, déontologie) »). Ils quittent l'UE « LCA » et ne gardent que « Médecine légale » ; leurs autres tags
-- (Annales, Source, Difficulté) ne changent pas. Rejouable sans effet une seconde fois.
insert into public.tags (name, category, level)
values ('Médecine légale', 'UE', 'D1')
on conflict (category, name) do nothing;

with ml as (
  select distinct qt.question_id
  from public.question_tags qt
  join public.tags t on t.id = qt.tag_id
  where t.category = 'Annales' and t.name in ('Partiel médecine légale D1 2025-2026', 'Annales UNESS LCA')
), retire as (
  delete from public.question_tags qt
  using ml, public.tags lca
  where qt.question_id = ml.question_id and qt.tag_id = lca.id and lca.category = 'UE' and lca.name = 'LCA'
  returning qt.question_id
)
insert into public.question_tags (question_id, tag_id)
select ml.question_id, (select id from public.tags where category = 'UE' and name = 'Médecine légale')
from ml
on conflict do nothing;
