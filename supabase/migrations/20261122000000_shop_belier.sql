-- Avatar « Pr Bélier » (parodie d'un prof d'anatomie, avec son accord, demandée par Lounis le 22/11) :
-- cornes de bélier, planche d'anatomie et petit squelette ; boutique du lundi 23 novembre 2026, 0 h (Paris).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-belier', 'frame', 'Pr Bélier', 'Le prof d''anat qui connaît chaque os par cœur 🐏💀', 200,
   '{"a": "#0369a1", "b": "#bae6fd", "emblem": "belier", "emblemPos": "avatar"}', true, '2026-11-23 00:00 Europe/Paris', 11)
on conflict (id) do nothing;
