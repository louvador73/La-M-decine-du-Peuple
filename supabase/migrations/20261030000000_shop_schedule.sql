-- Articles programmés : un article dont available_from est dans le futur reste caché de la boutique
-- et ne peut pas être acheté avant cette date. Premiers articles programmés : les avatars de la
-- boutique de la saison 1 (lundi 2 novembre 2026, 0 h, heure de Paris).

alter table public.shop_items add column if not exists available_from timestamptz;

create or replace function public.buy_item(p_item text)
returns public.purchases
language plpgsql
security definer
set search_path = public
as $$
declare
  item public.shop_items;
  bought public.purchases;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise';
  end if;
  -- Un achat à la fois par joueur, pour que le solde ne puisse pas être dépensé deux fois.
  perform pg_advisory_xact_lock(hashtext('achat:' || auth.uid()::text));
  select * into item from public.shop_items where id = p_item;
  if not found or not item.available or coalesce(item.available_from > now(), false) then
    raise exception 'Cet article n''est pas en vente';
  end if;
  if exists (select 1 from public.purchases where user_id = auth.uid() and item_id = p_item) then
    raise exception 'Tu possèdes déjà cet article';
  end if;
  if public.coin_balance() < item.price then
    raise exception 'Pas assez de pièces';
  end if;
  insert into public.purchases (user_id, item_id, price)
  values (auth.uid(), item.id, item.price)
  returning * into bought;
  return bought;
end;
$$;

insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-la-barriere', 'frame', 'La Barrière', 'Prof en costume cravate, sourcils froncés : on ne passe pas.', 120,
   '{"a": "#b45309", "b": "#fde68a", "emblem": "barriere", "emblemPos": "avatar"}', true, '2026-11-02 00:00 Europe/Paris', 6),
  ('cadre-oussama', 'frame', 'Oussama', 'Futur président général d''Altimed.', 120,
   '{"a": "#0369a1", "b": "#7dd3fc", "emblem": "oussama", "emblemPos": "avatar"}', true, '2026-11-02 00:00 Europe/Paris', 7)
on conflict (id) do nothing;
