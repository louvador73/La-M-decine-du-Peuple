-- Lots avec image (28/11, demande de Lounis : « met ça dans les récompenses dorénavant ») : leaderboard_prizes.image
-- (chemin servi par le site, public/lots/), et mêmes lots (avec images) pour les prochaines saisons et la saison 1 des D1.
alter table public.leaderboard_prizes add column if not exists image text;
insert into public.leaderboard_prizes (rank, label, image) values
  (1, 'Le Collège de Neurologie (dernière édition)', '/lots/college-neurologie.jpg'),
  (2, 'Un skin créé de A à Z pour toi (ton avatar ou ce que tu veux)', '/lots/skin-sur-mesure.jpg'),
  (3, '1 000 pièces + l''adhésion offerte pour Pneumo-Hémato', null)
on conflict (rank) do update set label = excluded.label, image = excluded.image;
update public.season_ends set prizes = '[{"rank":1,"label":"Le Collège de Neurologie (dernière édition)","image":"/lots/college-neurologie.jpg"},{"rank":2,"label":"Un skin créé de A à Z pour toi (ton avatar ou ce que tu veux)","image":"/lots/skin-sur-mesure.jpg"},{"rank":3,"label":"1 000 pièces + l''adhésion offerte pour Pneumo-Hémato"}]'::jsonb
where season = 1 and promo_id = (select id from public.promos where name = 'D1 2026-2027');
