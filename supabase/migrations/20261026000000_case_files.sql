-- Dossiers progressifs : un énoncé clinique commun et une suite de QCM liés (questions.case_id,
-- dans l'ordre de questions.case_step). Sur le site, ils se font d'une traite, dans l'ordre :
-- la question suivante ne se débloque qu'une fois la précédente validée.

create table public.case_files (
  id uuid primary key default gen_random_uuid(),
  bank_id uuid references public.banks (id) on delete set null,
  title text not null,
  intro text not null,
  image_url text,
  source text,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.case_files enable row level security;

create policy "dossiers lisibles" on public.case_files for select to authenticated using (true);
create policy "dossiers rédaction" on public.case_files for all to authenticated
  using (public.can_edit()) with check (public.can_edit());

-- Supprimer un dossier supprime ses questions.
alter table public.questions
  add column case_id uuid references public.case_files (id) on delete cascade,
  add column case_step integer;

create index questions_case_idx on public.questions (case_id, case_step);

-- La vue liste les colonnes de questions au moment de sa création : on la recrée pour y ajouter
-- case_id et case_step.
drop view public.questions_with_tags;

create view public.questions_with_tags
with (security_invoker = true)
as
  select q.*,
    coalesce(array_agg(qt.tag_id) filter (where qt.tag_id is not null), '{}') as tag_ids
  from public.questions q
  left join public.question_tags qt on qt.question_id = q.id
  group by q.id;

grant select on public.questions_with_tags to authenticated;
