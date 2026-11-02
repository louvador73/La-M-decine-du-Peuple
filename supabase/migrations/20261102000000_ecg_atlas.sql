-- Atlas ECG : cartes avec image (tracés du cours ou d'internet), en plus des tracés dessinés par le site
-- (src/lib/ecgAtlas.ts). Ajoutées par les rédacteurs dans Admin → ECG ; la source (credit) est affichée.
create table if not exists public.ecg_cards (
  id uuid primary key default gen_random_uuid(),
  family text not null,
  title text not null check (length(trim(title)) > 0),
  signs text[] not null default '{}',
  tip text,
  image_url text not null,
  credit text not null check (length(trim(credit)) > 0),
  position integer not null default 0,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.ecg_cards enable row level security;
create policy "ecg lisibles" on public.ecg_cards for select to authenticated using (true);
create policy "ecg rédaction" on public.ecg_cards for all to authenticated using (public.can_edit()) with check (public.can_edit());
