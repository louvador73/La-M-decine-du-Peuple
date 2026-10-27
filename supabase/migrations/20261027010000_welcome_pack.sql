-- Welcome pack : 67 pièces et le cadre exclusif « Pionnier » pour tous les inscrits d'avant la saison 1
-- (1er novembre 2026, heure de Paris). Les pièces passent par une table de bonus, réutilisable.

create table public.bonuses (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  label text not null,
  coins integer not null check (coins >= 0),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.bonuses enable row level security;

-- Lecture seule : les bonus sont attribués côté serveur.
create policy "mes bonus" on public.bonuses for select to authenticated
  using (user_id = auth.uid());

create or replace function public.coin_balance()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select (coalesce((select sum(coins) from public.quest_claims where user_id = auth.uid()), 0)
        + coalesce((select sum(coins) from public.bonuses where user_id = auth.uid()), 0)
        - coalesce((select sum(price) from public.purchases where user_id = auth.uid()), 0))::integer;
$$;

-- Cadre hors vente (available = false), seulement offert ; « exclusive » l'affiche comme tel dans la boutique.
insert into public.shop_items (id, kind, name, description, price, style, available, position) values
  ('cadre-pionnier', 'frame', 'Pionnier', 'Offert aux membres arrivés avant la saison 1. Introuvable ensuite.', 0,
   '{"a": "#ca8a04", "b": "#fde68a", "emblem": "pionnier", "exclusive": true}', false, 0)
on conflict (id) do nothing;

create or replace function public.grant_welcome_pack(p_user uuid)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.bonuses (user_id, id, label, coins)
  values (p_user, 'welcome-pack', 'Welcome pack', 67) on conflict do nothing;
  insert into public.purchases (user_id, item_id, price)
  values (p_user, 'cadre-pionnier', 0) on conflict do nothing;
$$;

revoke execute on function public.grant_welcome_pack(uuid) from public, anon, authenticated;

-- Nouveaux inscrits : le pack tombe à la création du profil, jusqu'au lancement de la saison 1.
create or replace function public.welcome_pack_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if now() < timestamp '2026-11-01 00:00' at time zone 'Europe/Paris' then
    perform public.grant_welcome_pack(new.id);
  end if;
  return new;
end;
$$;

create trigger welcome_pack after insert on public.profiles
  for each row execute function public.welcome_pack_on_signup();

-- Inscrits déjà présents.
select public.grant_welcome_pack(id) from public.profiles
where created_at < timestamp '2026-11-01 00:00' at time zone 'Europe/Paris';
