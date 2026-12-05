-- Inscription libre de Supabase encore ouverte (05/12) : le réglage « Allow new users to sign up » ne peut être changé que
-- dans le tableau de bord. En attendant (et en plus), la base refuse tout compte dont l'e-mail n'est pas un identifiant
-- du site (pseudo@ancrage.local, créé par la fonction signup ou par un admin). Ces adresses ne reçoivent pas de mail :
-- un compte créé directement par /auth/v1/signup ne peut donc jamais être confirmé.
create or replace function public.only_site_accounts()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is null or new.email not like '%@ancrage.local' then
    raise exception 'Inscription fermée : passe par un lien d''invitation du site.';
  end if;
  return new;
end $$;

drop trigger if exists only_site_accounts on auth.users;
create trigger only_site_accounts before insert or update of email on auth.users
  for each row execute function public.only_site_accounts();
