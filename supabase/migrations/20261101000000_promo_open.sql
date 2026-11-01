-- Promos fermées : une promo dont l'espace n'est pas encore ouvert (P2 au 01/11/2026) n'est plus
-- proposée dans le choix de promo du classement, et set_my_promo() refuse de l'attribuer.
-- Les comptes déjà rangés dedans y restent.

alter table public.promos add column if not exists open boolean not null default true;
update public.promos set open = false where name = 'P2 2026-2027';

create or replace function public.set_my_promo(p_promo uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_promo is not null and not exists (select 1 from public.promos where id = p_promo and open) then
    raise exception 'Cette promo n''est pas encore ouverte';
  end if;
  update public.profiles set promo_id = p_promo where id = auth.uid();
end;
$$;

revoke execute on function public.set_my_promo(uuid) from public, anon;
grant execute on function public.set_my_promo(uuid) to authenticated;
