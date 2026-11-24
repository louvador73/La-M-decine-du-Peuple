-- « Prêt pour le partiel ? » (25/11, demande de Lounis) : date du partiel de chaque UE, pour le compte à rebours.
-- Null = pas de date connue (la jauge s'affiche sans compte à rebours). À remplir en SQL, par exemple :
--   update tags set exam_date = '2026-12-10' where category = 'UE' and name = 'Cardiologie';
alter table public.tags add column if not exists exam_date date;
comment on column public.tags.exam_date is 'Date du partiel de l''UE (tags de catégorie UE) : compte à rebours de « Prêt pour le partiel ? ».';
