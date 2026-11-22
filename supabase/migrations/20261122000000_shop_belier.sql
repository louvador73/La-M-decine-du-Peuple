-- Avatar « Pr Bélier » (parodie d'un prof d'anatomie pathologique, avec son accord, demandée par Lounis le 22/11) :
-- cornes de bélier, coupe histologique en HES et lame de microscope ; boutique du lundi 23 novembre 2026, 0 h (Paris).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-belier', 'frame', 'Pr Bélier', 'Le prof d''anapath qui fonce tête baissée dans les lames 🐏🔬', 120,
   '{"a": "#7c3aed", "b": "#f9a8d4", "emblem": "belier", "emblemPos": "avatar"}', true, '2026-11-23 00:00 Europe/Paris', 11)
on conflict (id) do nothing;
