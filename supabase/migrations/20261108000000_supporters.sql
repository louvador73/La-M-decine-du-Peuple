-- « Supportez-nous » : cadre exclusif « Soutien », offert par un admin aux personnes qui ont fait un don (Ko-fi).
-- Hors vente (available = false) ; attribué ou retiré seulement par set_supporter().

insert into public.shop_items (id, kind, name, description, price, style, available, position) values
  ('cadre-soutien', 'frame', 'Soutien', 'Offert aux personnes qui soutiennent le site par un don. Merci !', 0,
   '{"a": "#0f766e", "b": "#5eead4", "emblem": "soutien", "exclusive": true}', false, 0)
on conflict (id) do nothing;

-- Comptes qui ont le cadre (admins seulement).
create or replace function public.supporter_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select user_id from public.purchases where item_id = 'cadre-soutien' and public.is_admin();
$$;

-- Offrir (p_on = true) ou retirer le cadre « Soutien » (admins seulement).
create or replace function public.set_supporter(p_user uuid, p_on boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  if p_on then
    insert into public.purchases (user_id, item_id, price) values (p_user, 'cadre-soutien', 0) on conflict do nothing;
  else
    update public.equipment set frame = null where user_id = p_user and frame = 'cadre-soutien';
    delete from public.purchases where user_id = p_user and item_id = 'cadre-soutien';
  end if;
end;
$$;

revoke execute on function public.supporter_ids() from public, anon;
revoke execute on function public.set_supporter(uuid, boolean) from public, anon;
grant execute on function public.supporter_ids() to authenticated;
grant execute on function public.set_supporter(uuid, boolean) to authenticated;
