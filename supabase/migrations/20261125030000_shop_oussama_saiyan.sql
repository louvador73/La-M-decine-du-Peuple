-- Avatar « Oussama Saiyan » (25/11, demande de Lounis) : Oussama (lunettes, barbe) en mode surpuissant,
-- cheveux dorés en pics, yeux qui brillent, aura verte ; en vente tout de suite, 200 pièces.
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-oussama-saiyan', 'frame', 'Oussama Saiyan', 'Futur président général d''Altimed, version surpuissante ⚡💚', 200,
   '{"a": "#15803d", "b": "#bbf7d0", "pulse": true, "emblem": "oussama_saiyan", "emblemPos": "avatar"}', true, null, 12)
on conflict (id) do nothing;
