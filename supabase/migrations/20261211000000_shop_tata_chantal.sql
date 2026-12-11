-- Avatar « Tata Chantal » (11/12, demande de Lounis, d'après une photo fournie par Lounis) :
-- skin d'une enseignante de la direction pédagogique, « aka CDP, la goat de la direction ». En vente tout de suite, rayon Profs.
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-tata-chantal', 'frame', 'Tata Chantal', 'aka CDP, la goat de la direction 🐐👑', 200,
   '{"a": "#7f1d2a", "b": "#fecdd3", "emblem": "tata_chantal", "emblemPos": "avatar"}', true, null, 13)
on conflict (id) do nothing;
