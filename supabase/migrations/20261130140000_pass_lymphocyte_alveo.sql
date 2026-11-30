-- Pass de combat de la saison 2 (30/11, demande de Lounis) :
-- - le Lymphocyte T quitte les coffres (personne ne l'avait) et entre dans le pass : palier 22 de la voie gratuite, team Hémato ;
--   équivalent pneumo : « Le Macrophage alvéolaire » (nouveau skin) ;
-- - l'Érythro-Héros (palier 30 Légendaire) devient le skin de la team Hémato ; équivalent pneumo : « Alvéo-Héros » (nouveau skin).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-alveo-heros', 'frame', 'Alvéo-Héros', 'Team Pneumo · pass Légendaire de la saison 2, palier 30. Une grappe d''alvéoles en super-héros, cape au vent 🫁', 0,
   '{"a": "#0284c7", "b": "#fecdd3", "pulse": true, "emblem": "alveo", "emblemPos": "avatar", "exclusive": true, "pass": true}', false, null, 35),
  ('cadre-macrophage', 'frame', 'Le Macrophage alvéolaire', 'Team Pneumo · pass de combat de la saison 2, palier 22 (gratuit). Il avale toutes les poussières qui arrivent dans l''alvéole.', 0,
   '{"a": "#b45309", "b": "#bae6fd", "emblem": "macrophage", "emblemPos": "avatar", "exclusive": true, "pass": true}', false, null, 36)
on conflict (id) do update set name = excluded.name, description = excluded.description, style = excluded.style, available = false, price = 0, position = excluded.position;

update public.shop_items set
  style = (style - 'chest') || '{"pass": true}',
  description = 'Team Hémato · pass de combat de la saison 2, palier 22 (gratuit). Soldat de l''immunité en armure, bouclier CD4.'
where id = 'cadre-lymphocyte-t';

update public.shop_items set description = 'Team Hémato · pass Légendaire de la saison 2, palier 30. Le globule rouge qui porte l''oxygène, cape au vent 🩸'
where id = 'cadre-erythro-heros';

update public.pass_tiers set reward = '{"type": "skin", "team": {"hemato": "cadre-lymphocyte-t", "pneumo": "cadre-macrophage"}}'
where season = 'saison-2' and tier = 22 and track = 'free';
update public.pass_tiers set reward = '{"type": "skin", "team": {"hemato": "cadre-erythro-heros", "pneumo": "cadre-alveo-heros"}}'
where season = 'saison-2' and tier = 30 and track = 'legend';
