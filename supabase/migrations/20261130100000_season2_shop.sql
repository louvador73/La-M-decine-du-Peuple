-- Boutique de la saison 2 (pneumo-hémato), 30/11, demande de Lounis.
-- * 5 avatars à thème, un nouveau chaque semaine (mise en vente le mardi 1er décembre puis chaque lundi, 0 h Paris).
-- * « Le Lymphocyte T » : exclusif aux coffres (style.chest, tiré par open_chest comme Le Cérébelleux).
-- * Nouveaux cosmétiques : effets de bonne réponse (emplacement « effect »), sons de bonne réponse (« sound »)
--   et cadres animés (style.anim : respiration ou battement), en vente dès le 1er décembre.

alter table public.shop_items drop constraint if exists shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check
  check (kind in ('frame', 'title', 'color', 'theme', 'emote', 'effect', 'sound'));

alter table public.equipment add column if not exists effect text references public.shop_items (id);
alter table public.equipment add column if not exists sound text references public.shop_items (id);

create or replace function public.equip_item(p_kind text, p_item text)
returns public.equipment
language plpgsql
security definer
set search_path = public
as $$
declare
  eq public.equipment;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise';
  end if;
  if p_kind not in ('frame', 'title', 'color', 'theme', 'effect', 'sound') then
    raise exception 'Emplacement inconnu';
  end if;
  if p_item is not null and not exists (
    select 1 from public.purchases p join public.shop_items i on i.id = p.item_id
    where p.user_id = auth.uid() and p.item_id = p_item and i.kind = p_kind
  ) then
    raise exception 'Tu ne possèdes pas cet article';
  end if;
  insert into public.equipment (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  update public.equipment set
    frame = case when p_kind = 'frame' then p_item else frame end,
    title = case when p_kind = 'title' then p_item else title end,
    color = case when p_kind = 'color' then p_item else color end,
    theme = case when p_kind = 'theme' then p_item else theme end,
    effect = case when p_kind = 'effect' then p_item else effect end,
    sound = case when p_kind = 'sound' then p_item else sound end,
    updated_at = now()
  where user_id = auth.uid()
  returning * into eq;
  return eq;
end;
$$;

insert into public.shop_items (id, kind, name, description, price, style, position, available, available_from) values
  ('cadre-pneumologue-fou', 'frame', 'Le Pneumologue fou', 'Stéthoscope géant et poumons en ballons : il ausculte tout ce qui respire.', 150,
    '{"a": "#0284c7", "b": "#bae6fd", "emblem": "pneumologue_fou", "emblemPos": "avatar"}', 30, true, '2026-11-30 23:00:00+00'),
  ('cadre-dr-plaquette', 'frame', 'Dr Plaquette', 'Petite mais héroïque : arrive la première sur la brèche, cape au vent.', 150,
    '{"a": "#7c3aed", "b": "#e9d5ff", "emblem": "plaquette", "emblemPos": "avatar"}', 31, true, '2026-12-06 23:00:00+00'),
  ('cadre-globule-rouge', 'frame', 'Le Globule rouge', 'Biconcave, sans noyau et toujours chargé d''O₂.', 150,
    '{"a": "#dc2626", "b": "#fecaca", "emblem": "globule_rouge", "emblemPos": "avatar"}', 32, true, '2026-12-13 23:00:00+00'),
  ('cadre-hematologue-tenebres', 'frame', 'L''Hématologue des ténèbres', 'Blouse noire, pipette de sang, il lit les frottis à la lueur de la lune.', 150,
    '{"a": "#18181b", "b": "#f43f5e", "pulse": true, "emblem": "hematologue_tenebres", "emblemPos": "avatar"}', 33, true, '2026-12-20 23:00:00+00'),
  ('cadre-mme-spirometre', 'frame', 'Mme Spiromètre', 'VEMS au top, ongles parfaits : elle souffle, ça slay.', 150,
    '{"a": "#db2777", "b": "#a5f3fc", "emblem": "mme_spirometre", "emblemPos": "avatar"}', 34, true, '2026-12-27 23:00:00+00'),
  ('cadre-lymphocyte-t', 'frame', 'Le Lymphocyte T', 'Soldat de l''immunité en armure, bouclier CD4. Seulement dans les coffres.', 0,
    '{"a": "#0f766e", "b": "#99f6e4", "pulse": true, "chest": true, "exclusive": true, "emblem": "lymphocyte_t", "emblemPos": "avatar"}', 35, false, null),
  ('cadre-anime-respiration', 'frame', 'Cadre Respiration', 'Cadre animé qui inspire et expire, avec ses petits poumons.', 100,
    '{"a": "#0ea5e9", "b": "#e0f2fe", "anim": "breath", "emblem": "mini_poumons"}', 36, true, '2026-11-30 23:00:00+00'),
  ('cadre-anime-battement', 'frame', 'Cadre Battement', 'Cadre animé qui bat comme un cœur : boum-boum.', 100,
    '{"a": "#e11d48", "b": "#ffe4e6", "anim": "beat", "emblem": "mini_coeur"}', 37, true, '2026-11-30 23:00:00+00'),
  ('effet-bulles-o2', 'effect', 'Bulles d''O₂', 'À chaque bonne réponse, des bulles d''oxygène montent et éclatent.', 100,
    '{"a": "#0ea5e9", "b": "#e0f2fe", "fx": "o2"}', 40, true, '2026-11-30 23:00:00+00'),
  ('effet-gouttes-sang', 'effect', 'Gouttes de sang', 'À chaque bonne réponse, une pluie de gouttes de sang.', 100,
    '{"a": "#dc2626", "b": "#fee2e2", "fx": "blood"}', 41, true, '2026-11-30 23:00:00+00'),
  ('son-inspiration', 'sound', 'Inspiration', 'Une grande inspiration à chaque bonne réponse.', 60,
    '{"a": "#0ea5e9", "b": "#e0f2fe", "sound": "breath"}', 50, true, '2026-11-30 23:00:00+00'),
  ('son-battement', 'sound', 'Battement', 'Un « boum-boum » de cœur à chaque bonne réponse.', 60,
    '{"a": "#e11d48", "b": "#ffe4e6", "sound": "beat"}', 51, true, '2026-11-30 23:00:00+00')
on conflict (id) do nothing;
