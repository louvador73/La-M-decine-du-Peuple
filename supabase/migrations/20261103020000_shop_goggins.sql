-- Avatar « Goggins » (coureur de l'extrême en cartoon, demandé par Lounis le 03/11),
-- en vente avec la boutique de la semaine du lundi 9 novembre 2026, 0 h (heure de Paris).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-goggins', 'frame', 'Goggins', 'Stay hard : on révise même quand ça brûle.', 120,
   '{"a": "#b91c1c", "b": "#fdba74", "emblem": "goggins", "emblemPos": "avatar"}', true, '2026-11-09 00:00 Europe/Paris', 9)
on conflict (id) do nothing;
