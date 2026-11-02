-- Signalement d'un QCM par les joueurs (erreur, hors programme…), traité par les rédacteurs dans Admin → Signalements.
create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason text not null check (reason in ('correction', 'inexact', 'hors_cours', 'ambigu', 'inutile', 'autre')),
  comment text check (comment is null or length(comment) <= 1000),
  status text not null default 'ouvert' check (status in ('ouvert', 'corrige', 'rejete')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);

-- Un seul signalement ouvert par joueur et par QCM.
create unique index if not exists question_reports_open_once on public.question_reports (question_id, user_id) where status = 'ouvert';
create index if not exists question_reports_status on public.question_reports (status, created_at);

alter table public.question_reports enable row level security;
create policy "signalement : envoi" on public.question_reports for insert to authenticated
  with check (user_id = auth.uid() and status = 'ouvert');
create policy "signalement : lecture" on public.question_reports for select to authenticated
  using (user_id = auth.uid() or public.can_edit());
create policy "signalement : traitement" on public.question_reports for update to authenticated
  using (public.can_edit()) with check (public.can_edit());
