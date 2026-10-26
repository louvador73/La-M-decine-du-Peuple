-- Inscription par lien d'invitation (ex. lien dans la bio Instagram) : /rejoindre/<code>.
-- La fonction serveur « signup » vérifie le lien, crée le compte et enregistre le nom, le prénom et
-- l'e-mail de contact. Les liens se gèrent dans Admin → Invitations (admins seulement).

create table public.invite_links (
  code text primary key check (code ~ '^[a-z0-9-]{3,40}$'),
  label text not null,
  promo_id uuid references public.promos (id) on delete set null,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses integer not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.invite_links enable row level security;

create policy "invitations admin" on public.invite_links for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Coordonnées saisies à l'inscription. Les profils ne sont lisibles que par leur titulaire et les admins.
alter table public.profiles
  add column first_name text,
  add column last_name text,
  add column contact_email text,
  add column invite_code text references public.invite_links (code) on delete set null;

create unique index profiles_contact_email_key on public.profiles (lower(contact_email));

-- Réserve une place sur un lien valide, de façon atomique (deux inscriptions simultanées ne peuvent
-- pas dépasser max_uses). Appelée uniquement par la fonction serveur, avec la clé service_role.
create or replace function public.use_invite(p_code text)
returns public.invite_links
language sql
security definer
set search_path = public
as $$
  update public.invite_links set uses = uses + 1
  where code = p_code and active
    and (expires_at is null or expires_at > now())
    and (max_uses is null or uses < max_uses)
  returning *;
$$;

-- Rend la place si la création du compte échoue ensuite.
create or replace function public.release_invite(p_code text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.invite_links set uses = greatest(uses - 1, 0) where code = p_code;
$$;

revoke execute on function public.use_invite(text) from public, anon, authenticated;
revoke execute on function public.release_invite(text) from public, anon, authenticated;
grant execute on function public.use_invite(text) to service_role;
grant execute on function public.release_invite(text) to service_role;
