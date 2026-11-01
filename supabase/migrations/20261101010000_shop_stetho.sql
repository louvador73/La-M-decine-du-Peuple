-- Cadre « Stéthoscope » : emblème porté autour du cou du badge (style.emblemPos = 'neck'),
-- en vente avec la boutique de la saison 1 (lundi 2 novembre 2026, 0 h, heure de Paris).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-stetho', 'frame', 'Stéthoscope', 'Autour du cou, comme en stage.', 80,
   '{"a": "#475569", "b": "#cbd5e1", "emblem": "stetho", "emblemPos": "neck"}', true, '2026-11-02 00:00 Europe/Paris', 8)
on conflict (id) do nothing;
