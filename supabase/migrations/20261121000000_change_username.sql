-- Changer son pseudo une seule fois (21/11, demande de Lounis : une inscrite avait mis son nom complet).
-- Le pseudo est aussi l'identifiant de connexion (compte « pseudo@ancrage.local ») : on change le pseudo du profil,
-- l'adresse du compte et celle de l'identité « email ». Le nom affiché personnalisé est effacé pour que le
-- nouveau pseudo apparaisse partout (classement, duels, amis). Un admin peut le changer sans limite (en base).
alter table public.profiles add column if not exists username_changed_at timestamptz;

create or replace function public.change_username(p_new text)
returns text
language plpgsql security definer set search_path = public, auth as $$
declare
  v_uid uuid := auth.uid();
  v_new text := lower(trim(coalesce(p_new, '')));
  v_old text;
  v_changed timestamptz;
  v_domain text;
begin
  if v_uid is null then raise exception 'Connecte-toi d''abord'; end if;
  select username, username_changed_at into v_old, v_changed from profiles where id = v_uid;
  if v_old is null then raise exception 'Compte introuvable'; end if;
  if v_changed is not null and not exists (select 1 from profiles where id = v_uid and role = 'admin') then
    raise exception 'Tu as déjà changé ton pseudo une fois : écris-nous via « Avis » si besoin';
  end if;
  if v_new !~ '^[a-z0-9._-]{3,32}$' then
    raise exception 'Pseudo invalide : 3 à 32 caractères, lettres sans accent, chiffres, . _ -';
  end if;
  if v_new = v_old then raise exception 'C''est déjà ton pseudo'; end if;
  v_domain := split_part((select email from auth.users where id = v_uid), '@', 2);
  if exists (select 1 from profiles where username = v_new)
     or exists (select 1 from auth.users where lower(email) = v_new || '@' || v_domain) then
    raise exception 'Ce pseudo est déjà pris';
  end if;

  update auth.users
     set email = v_new || '@' || v_domain,
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('username', v_new),
         updated_at = now()
   where id = v_uid;
  update auth.identities
     set identity_data = identity_data || jsonb_build_object('email', v_new || '@' || v_domain), updated_at = now()
   where user_id = v_uid and provider = 'email';
  update profiles set username = v_new, display_name = null, username_changed_at = now() where id = v_uid;
  return v_new;
end;
$$;
revoke execute on function public.change_username(text) from public, anon;
grant execute on function public.change_username(text) to authenticated;
