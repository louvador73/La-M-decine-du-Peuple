-- Espaces par année d'études (D1, P2…). Une UE (tag de catégorie UE) et une promo portent une année ;
-- un étudiant ne voit que les QCM, dossiers et fiches des UE de l'année de sa promo (filtre côté site).
alter table public.tags add column if not exists level text;
alter table public.promos add column if not exists level text;

update public.tags set level = 'D1' where category = 'UE' and name in ('Cardiologie', 'Infectiologie');
update public.promos set level = 'D1' where name = 'D1 2026-2027';
insert into public.promos (name, level) select 'P2 2026-2027', 'P2'
  where not exists (select 1 from public.promos where name = 'P2 2026-2027');
