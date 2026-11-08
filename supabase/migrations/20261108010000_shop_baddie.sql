-- Avatar « Madame La Baddie » (femme d'une quarantaine d'années, blonde, accessoires de baddie et « slayyyy »,
-- demandée par Lounis le 08/11), en vente avec la boutique de la semaine du lundi 9 novembre 2026, 0 h (heure de Paris).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-baddie', 'frame', 'Madame La Baddie', 'Slayyyy : on révise, mais avec style 💅', 120,
   '{"a": "#ec4899", "b": "#fde68a", "emblem": "baddie", "emblemPos": "avatar"}', true, '2026-11-09 00:00 Europe/Paris', 10)
on conflict (id) do nothing;
