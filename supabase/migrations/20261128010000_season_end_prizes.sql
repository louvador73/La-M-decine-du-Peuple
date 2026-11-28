-- Lots de la saison 1 des D1 (28/11, demande de Lounis), propres à la saison close : season_ends.prizes,
-- lus en priorité par l'écran de fin de saison et le classement figé. Le 3e reçoit ses 1 000 pièces (bonuses).
alter table public.season_ends add column if not exists prizes jsonb;
update public.season_ends set prizes = '[{"rank":1,"label":"Le Collège de Neurologie (dernière édition)"},{"rank":2,"label":"Un skin créé de A à Z pour toi (ton avatar ou ce que tu veux)"},{"rank":3,"label":"1 000 pièces + l''adhésion offerte pour Pneumo-Hémato"}]'::jsonb
where season = 1 and promo_id = (select id from public.promos where name = 'D1 2026-2027');
insert into public.bonuses (user_id, id, label, coins)
select player_id, 'saison-1-podium-3', 'Lot de la 3e place, saison 1', 1000 from public.season_results
where season = 1 and rank = 3 and promo_id = (select id from public.promos where name = 'D1 2026-2027')
on conflict do nothing;
