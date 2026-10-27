-- Premier cadre « avatar » : l'emblème remplit tout le badge (style.emblemPos = 'avatar', dessiné dans src/components/Emblems.tsx).

insert into public.shop_items (id, kind, name, description, price, style, available, position) values
  ('cadre-kylian', 'frame', 'Kylian', 'Avatar cartoon de l''attaquant en bleu, n° 10 dans le dos.', 120,
   '{"a": "#1e3a8a", "b": "#fbbf24", "emblem": "kylian", "emblemPos": "avatar"}', true, 5)
on conflict (id) do nothing;
