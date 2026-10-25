-- Fiches de cours (PDF), rangées par matière puis par chapitre.
-- Lisibles par tout utilisateur connecté, gérées par les admins et rédacteurs.

create table public.course_sheets (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  chapter text,
  title text not null,
  file_path text not null unique,
  file_size bigint,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.course_sheets enable row level security;

create policy "fiches lisibles" on public.course_sheets for select to authenticated using (true);
create policy "fiches rédaction" on public.course_sheets for all to authenticated
  using (public.can_edit()) with check (public.can_edit());

-- Stockage privé : les PDF ne s'ouvrent que via un lien temporaire signé, réservé aux connectés.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fiches', 'fiches', false, 52428800, array['application/pdf'])
on conflict (id) do nothing;

create policy "fiches pdf lisibles" on storage.objects for select to authenticated
  using (bucket_id = 'fiches');
create policy "fiches pdf ajout" on storage.objects for insert to authenticated
  with check (bucket_id = 'fiches' and public.can_edit());
create policy "fiches pdf modif" on storage.objects for update to authenticated
  using (bucket_id = 'fiches' and public.can_edit());
create policy "fiches pdf suppression" on storage.objects for delete to authenticated
  using (bucket_id = 'fiches' and public.can_edit());
