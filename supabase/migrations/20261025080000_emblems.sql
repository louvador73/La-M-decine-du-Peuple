-- Emblèmes cartoon sur les cadres (dessinés dans src/components/Emblems.tsx) et retrait des articles « Imam ».

update public.shop_items set style = style || '{"emblem": "rat"}', description = 'Un rat à lunettes plongé dans son livre.'
where id = 'cadre-rat-bump';
update public.shop_items set style = style || '{"emblem": "67"}', description = 'L''autocollant 67, rouge et blanc.'
where id = 'cadre-67ers';
update public.shop_items set style = style || '{"emblem": "faluche", "emblemPos": "top"}', description = 'La faluche couverte de pin''s sur la tête, et un cœur qui bat.'
where id = 'cadre-president-ecg';

-- Personne ne possédait ces articles au moment du retrait.
update public.equipment set frame = null where frame = 'cadre-imam';
update public.equipment set title = null where title = 'titre-imam';
delete from public.purchases where item_id in ('cadre-imam', 'titre-imam');
delete from public.shop_items where id in ('cadre-imam', 'titre-imam');
