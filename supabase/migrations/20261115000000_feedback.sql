-- Retours des inscrits (idée, remarque, correction, problème) : envoyés depuis /retours, lus par les rédacteurs dans Admin → Retours.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('idee', 'remarque', 'correction', 'bug')),
  message text not null check (length(btrim(message)) between 3 and 2000),
  page text check (page is null or length(page) <= 200),
  contact_email text check (contact_email is null or length(contact_email) <= 200),
  status text not null default 'nouveau' check (status in ('nouveau', 'en_cours', 'traite', 'rejete')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);
create index if not exists feedback_status on public.feedback (status, created_at desc);

-- Anti-spam : 5 retours par heure et par compte.
create or replace function public.feedback_rate_limit() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.feedback where user_id = new.user_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Trop de retours envoyés : réessaie dans une heure.' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists feedback_rate_limit on public.feedback;
create trigger feedback_rate_limit before insert on public.feedback for each row execute function public.feedback_rate_limit();

alter table public.feedback enable row level security;
create policy "retour : envoi" on public.feedback for insert to authenticated
  with check (user_id = auth.uid() and status = 'nouveau');
create policy "retour : lecture" on public.feedback for select to authenticated
  using (user_id = auth.uid() or public.can_edit());
create policy "retour : traitement" on public.feedback for update to authenticated
  using (public.can_edit()) with check (public.can_edit());
