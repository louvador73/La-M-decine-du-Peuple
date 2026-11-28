-- Paiements Stripe (28/11) : chaque adhésion payée par le lien de paiement Stripe est notée ici par la fonction
-- stripe-webhook, qui enregistre aussitôt l'adhésion (memberships) du compte dont le pseudo a été saisi.
-- Pseudo introuvable : user_id null, à rattacher à la main (Admin → Comptes → « Adhérent ✅ »).
create table if not exists public.payments (
  id text primary key,                 -- identifiant de la session Stripe Checkout
  created_at timestamptz not null default now(),
  amount_cents integer,
  currency text,
  pseudo text,
  email text,
  user_id uuid references auth.users (id) on delete set null
);
alter table public.payments enable row level security;
drop policy if exists "paiements admin" on public.payments;
create policy "paiements admin" on public.payments for select using (public.is_admin());
