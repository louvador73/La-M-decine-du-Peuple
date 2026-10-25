-- Boutique de cosmétiques, payés avec les pièces des quêtes du jour.
-- Solde = pièces gagnées (quest_claims) − pièces dépensées (purchases). Achats et équipement
-- passent par buy_item() et equip_item(), qui vérifient le solde et la possession côté serveur.
-- style : couleurs du cosmétique ({"a": "#…", "b": "#…"}), utilisées par le site pour l'afficher.

create table public.shop_items (
  id text primary key,
  kind text not null check (kind in ('frame', 'title', 'color', 'theme')),
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  style jsonb not null default '{}',
  available boolean not null default true,
  position integer not null default 0
);

alter table public.shop_items enable row level security;

create policy "boutique lisible" on public.shop_items for select to authenticated using (true);
create policy "boutique admin" on public.shop_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.shop_items (id, kind, name, description, price, style, position, available) values
  -- Titres, affichés sous le nom sur l'accueil.
  ('titre-imam', 'title', 'Imam', 'Guide spirituel de la promo.', 30, '{"a": "#15803d"}', 1, true),
  ('titre-casseur', 'title', 'Casseur', 'Personne ne lui résiste en colle.', 30, '{"a": "#52525b"}', 2, true),
  ('titre-marie-bady', 'title', 'Marie Bady', 'Une légende.', 30, '{"a": "#db2777"}', 3, true),
  ('titre-president-ecg', 'title', 'Président de l''ECG', 'Lit un QRS les yeux fermés.', 30, '{"a": "#dc2626"}', 4, true),
  ('titre-fahran-corpo', 'title', 'Fahran de la corpo', 'Toujours au premier rang des soirées.', 30, '{"a": "#7c3aed"}', 5, true),
  ('titre-rat-bump', 'title', 'Rat de la BUMP', 'Habite à la bibliothèque.', 30, '{"a": "#92400e"}', 6, true),
  ('titre-abonne-crous', 'title', 'Abonné du Crous', 'Menu à 1 € tous les midis.', 30, '{"a": "#0369a1"}', 7, true),
  ('titre-67ers', 'title', '67ers', 'Fierté du Bas-Rhin.', 30, '{"a": "#b91c1c"}', 8, true),
  -- Cadres autour du badge de niveau.
  ('cadre-imam', 'frame', 'Imam', 'Cadre vert et or.', 80, '{"a": "#15803d", "b": "#eab308"}', 1, true),
  ('cadre-president-ecg', 'frame', 'Président de l''ECG', 'Cadre rouge qui bat comme un cœur.', 80, '{"a": "#dc2626", "b": "#fca5a5", "pulse": true}', 2, true),
  ('cadre-rat-bump', 'frame', 'Rat de la BUMP', 'Cadre couleur vieux grimoire.', 80, '{"a": "#92400e", "b": "#fbbf24"}', 3, true),
  ('cadre-67ers', 'frame', '67ers', 'Cadre rouge et blanc.', 80, '{"a": "#b91c1c", "b": "#f5f5f5"}', 4, true),
  -- Couleurs du badge et de la barre d'XP.
  ('couleur-casseur', 'color', 'Casseur', 'Noir mat, sans pitié.', 50, '{"a": "#3f3f46", "b": "#a1a1aa"}', 1, true),
  ('couleur-marie-bady', 'color', 'Marie Bady', 'Rose éclatant.', 50, '{"a": "#db2777", "b": "#f9a8d4"}', 2, true),
  ('couleur-fahran-corpo', 'color', 'Fahran de la corpo', 'Violet de soirée.', 50, '{"a": "#7c3aed", "b": "#c4b5fd"}', 3, true),
  ('couleur-abonne-crous', 'color', 'Abonné du Crous', 'Bleu cantine.', 50, '{"a": "#0369a1", "b": "#7dd3fc"}', 4, true),
  -- Thèmes : à venir.
  ('theme-bump', 'theme', 'Rat de la BUMP', 'Le site aux couleurs de la bibliothèque. Bientôt disponible.', 150, '{"a": "#92400e", "b": "#fbbf24"}', 1, false),
  ('theme-crous', 'theme', 'Abonné du Crous', 'Le site aux couleurs du Crous. Bientôt disponible.', 150, '{"a": "#0369a1", "b": "#7dd3fc"}', 2, false);

create table public.purchases (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id text not null references public.shop_items (id),
  price integer not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- Un cosmétique équipé par emplacement.
create table public.equipment (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  frame text references public.shop_items (id),
  title text references public.shop_items (id),
  color text references public.shop_items (id),
  theme text references public.shop_items (id),
  updated_at timestamptz not null default now()
);

alter table public.purchases enable row level security;
alter table public.equipment enable row level security;

-- Lecture seule : les modifications passent par buy_item() et equip_item().
create policy "mes achats" on public.purchases for select to authenticated using (user_id = auth.uid());
create policy "mon équipement" on public.equipment for select to authenticated using (user_id = auth.uid());

create or replace function public.coin_balance()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select (coalesce((select sum(coins) from public.quest_claims where user_id = auth.uid()), 0)
        - coalesce((select sum(price) from public.purchases where user_id = auth.uid()), 0))::integer;
$$;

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
  if not found or not item.available then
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

-- Équipe un cosmétique possédé, ou vide l'emplacement si p_item est null.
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
  if p_kind not in ('frame', 'title', 'color', 'theme') then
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
    updated_at = now()
  where user_id = auth.uid()
  returning * into eq;
  return eq;
end;
$$;

revoke execute on function public.coin_balance() from public, anon;
grant execute on function public.coin_balance() to authenticated;
revoke execute on function public.buy_item(text) from public, anon;
grant execute on function public.buy_item(text) to authenticated;
revoke execute on function public.equip_item(text, text) from public, anon;
grant execute on function public.equip_item(text, text) to authenticated;
