-- Compte à rebours à la seconde (25/11, demande de Lounis : « le partiel c'est jeudi à 9 h ») : date ET heure du partiel.
-- exam_date (date seule, 20261125010000) est remplacée par exam_at ; elle reste le temps que l'ancienne version du site
-- (qui la lit) ne soit plus servie, puis pourra être supprimée.
alter table public.tags add column if not exists exam_at timestamptz;
comment on column public.tags.exam_at is 'Date et heure du partiel de l''UE (tags de catégorie UE) : compte à rebours de « Prêt pour le partiel ? ».';
-- Partiels D1 du jeudi 26 novembre 2026, 9 h (heure de Paris) : toutes les UE de D1.
update public.tags set exam_at = '2026-11-26 09:00:00 Europe/Paris' where category = 'UE' and level = 'D1';
