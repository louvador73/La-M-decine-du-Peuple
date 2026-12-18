-- Numéros de saison des P2 (18/12, remarque de Lounis : « en soi les P2 c'est la deuxième saison ») : les P2 n'avaient
-- pas eu de fin de saison 1 (close le 28/11 pour les seuls D1). La saison figée le 18/12 devient leur saison 1,
-- celle du lundi 21/12 leur saison 2. Le site lit la dernière fin de saison de la promo du joueur (api/season.ts).
update public.season_results set season = 1 where season = 2 and promo_id = '7d878dd5-6036-4917-9218-d47a9ecfb609';
update public.season_ends set season = 1 where season = 2 and promo_id = '7d878dd5-6036-4917-9218-d47a9ecfb609';
update public.promos set season = 2 where id = '7d878dd5-6036-4917-9218-d47a9ecfb609';
