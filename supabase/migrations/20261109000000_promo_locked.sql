-- Année d'études choisie une seule fois (09/11, demande de Lounis) : à l'inscription, ou plus tard pour les
-- quelques comptes sans promo. Ensuite, elle est verrouillée (un admin peut toujours changer la sienne ; celle des
-- étudiants se corrige en base si besoin).
create or replace function public.set_my_promo(p_promo uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and exists (select 1 from public.profiles where id = auth.uid() and promo_id is not null) then
    raise exception 'Ton année est déjà choisie : elle ne peut plus être modifiée.';
  end if;
  if p_promo is null or not exists (select 1 from public.promos where id = p_promo and open) then
    raise exception 'Cette promo n''est pas ouverte';
  end if;
  update public.profiles set promo_id = p_promo where id = auth.uid();
end;
$$;
