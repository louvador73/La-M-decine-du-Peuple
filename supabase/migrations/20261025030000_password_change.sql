-- Changement de mot de passe par l'utilisateur lui-même.
-- Tout compte créé (ou dont un admin réinitialise le mot de passe) doit choisir son mot de passe
-- à la connexion suivante.

alter table public.profiles add column must_change_password boolean not null default true;

-- Appelée par le site juste après auth.updateUser({ password }).
create or replace function public.password_changed()
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles set must_change_password = false where id = auth.uid();
$$;

revoke execute on function public.password_changed() from public, anon;
grant execute on function public.password_changed() to authenticated;
