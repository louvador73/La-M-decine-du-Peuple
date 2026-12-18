-- Saison 3 des P2 décalée au lundi 21/12 0 h Paris (18/12, demande de Lounis : « la prochaine saison, fais-la démarrer ce lundi »).
update public.season_ends set next_start = timestamptz '2026-12-21 00:00 Europe/Paris' where season = 2 and promo_id = '7d878dd5-6036-4917-9218-d47a9ecfb609';
update public.promos set season_from = timestamptz '2026-12-21 00:00 Europe/Paris' where id = '7d878dd5-6036-4917-9218-d47a9ecfb609';
