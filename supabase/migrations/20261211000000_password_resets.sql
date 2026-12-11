-- Mot de passe ou pseudo oublié (11/12, demande de Lounis) : l'étudiant donne son e-mail (ou son pseudo),
-- la fonction « password-reset » lui envoie son pseudo et un lien valable 1 h pour choisir un nouveau mot de passe.
-- Seule l'empreinte SHA-256 du jeton est gardée. Aucune politique : seule la fonction (service_role) y accède.
create table if not exists public.password_resets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index if not exists password_resets_user_idx on public.password_resets (user_id, created_at desc);
alter table public.password_resets enable row level security;
