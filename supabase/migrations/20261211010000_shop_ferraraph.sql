-- Avatar « FerraRaph » (11/12, demande de Lounis, d'après une photo fournie par Lounis) : skin d'étudiant,
-- rayon Étudiants, en vente tout de suite.
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-ferraraph', 'frame', 'FerraRaph', 'Plus de conquêtes que d''heures de révision ; il ne laisse pas la gent féminine indifférente, le Chiric 😏', 200,
   '{"a": "#475569", "b": "#fda4af", "emblem": "ferraraph", "emblemPos": "avatar"}', true, null, 14)
on conflict (id) do nothing;
