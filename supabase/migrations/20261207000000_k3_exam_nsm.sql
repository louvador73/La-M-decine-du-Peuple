-- Espace K3 de kiné : UE « Examen NSM » (examen clinique neuro-sensitivo-moteur, partiel du 10/12/2026).
insert into public.tags (name, category, level)
select 'Examen NSM', 'UE', 'K3'
where not exists (select 1 from public.tags t where t.name = 'Examen NSM' and t.category = 'UE');
