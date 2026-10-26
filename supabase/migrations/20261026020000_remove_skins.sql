-- Retrait des articles « Marie Bady » et « Fahran de la corpo » (titres et couleurs).
-- Personne ne les possédait au moment du retrait.

update public.equipment set title = null where title in ('titre-marie-bady', 'titre-fahran-corpo');
update public.equipment set color = null where color in ('couleur-marie-bady', 'couleur-fahran-corpo');
delete from public.purchases where item_id in ('titre-marie-bady', 'couleur-marie-bady', 'titre-fahran-corpo', 'couleur-fahran-corpo');
delete from public.shop_items where id in ('titre-marie-bady', 'couleur-marie-bady', 'titre-fahran-corpo', 'couleur-fahran-corpo');
