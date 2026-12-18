-- Fin de la saison 2 des P2 Med (18/12, demande de Lounis : « fige le classement des P2 et fais-leur l'animation
-- comme pour les D1 » ; partiels du 17/12 passés). Classement figé par close_season (période month = depuis
-- season_from, 1er décembre), puis saison 3 du 19/12 0 h Paris jusqu'à la fin des partiels du 23/03.
-- promos.season : numéro de la saison longue en cours (sinon le site le déduit du mois de season_from).
alter table public.promos add column if not exists season integer;

select public.close_season(2, '7d878dd5-6036-4917-9218-d47a9ecfb609', timestamptz '2026-12-19 00:00 Europe/Paris');

update public.promos set season = 3, season_from = timestamptz '2026-12-19 00:00 Europe/Paris',
  season_until = timestamptz '2027-03-24 00:00 Europe/Paris'
where id = '7d878dd5-6036-4917-9218-d47a9ecfb609';
