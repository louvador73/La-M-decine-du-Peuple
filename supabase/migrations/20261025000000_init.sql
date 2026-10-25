-- Ancrage QCM — schéma initial.
-- À exécuter dans Supabase : SQL Editor → coller ce fichier → Run.

-- ---------------------------------------------------------------------------
-- Profils et rôles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  display_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Chaque compte créé (par la fonction admin-users ou le tableau de bord Supabase) reçoit un profil.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'display_name'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Banques, tags, QCM
-- ---------------------------------------------------------------------------

create table public.banks (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Item',
  color text,
  created_at timestamptz not null default now(),
  unique (category, name)
);

-- options : [{ "key": "A", "text": "...", "correct": true, "explanation": "..." }]
-- accepted_answers : réponses acceptées pour une QROC.
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  bank_id uuid references public.banks (id) on delete set null,
  type text not null check (type in ('single', 'multiple', 'qroc')),
  stem text not null check (length(trim(stem)) > 0),
  image_url text,
  options jsonb not null default '[]'::jsonb,
  accepted_answers text[] not null default '{}',
  explanation text,
  source text,
  position integer,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index questions_bank_idx on public.questions (bank_id, position);

create or replace function public.validate_question()
returns trigger
language plpgsql
as $$
declare
  n_options integer := jsonb_array_length(new.options);
  n_correct integer := (select count(*) from jsonb_array_elements(new.options) o where (o ->> 'correct')::boolean);
begin
  if new.type = 'qroc' then
    if coalesce(array_length(new.accepted_answers, 1), 0) = 0 then
      raise exception 'Une QROC doit avoir au moins une réponse acceptée';
    end if;
  else
    if n_options < 2 then
      raise exception 'Un QCM doit avoir au moins 2 propositions';
    end if;
    if new.type = 'single' and n_correct <> 1 then
      raise exception 'Un QCM à réponse unique doit avoir exactement une bonne réponse';
    end if;
    if new.type = 'multiple' and n_correct < 1 then
      raise exception 'Un QCM à réponses multiples doit avoir au moins une bonne réponse';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger questions_validate
  before insert or update on public.questions
  for each row execute function public.validate_question();

create table public.question_tags (
  question_id uuid not null references public.questions (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (question_id, tag_id)
);

create index question_tags_tag_idx on public.question_tags (tag_id);

-- Vue pratique : chaque QCM avec la liste de ses tags (respecte les droits de l'appelant).
create view public.questions_with_tags
with (security_invoker = true)
as
  select q.*,
    coalesce(array_agg(qt.tag_id) filter (where qt.tag_id is not null), '{}') as tag_ids
  from public.questions q
  left join public.question_tags qt on qt.question_id = q.id
  group by q.id;

-- ---------------------------------------------------------------------------
-- Progression : ancrage (une carte par utilisateur et par QCM) et historique
-- ---------------------------------------------------------------------------

create table public.cards (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  state text not null check (state in ('ancrage', 'ancre')),
  stability double precision,
  difficulty double precision,
  due timestamptz not null,
  last_review timestamptz,
  interval_days integer,
  reps integer not null default 0,
  lapses integer not null default 0,
  streak integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create index cards_due_idx on public.cards (user_id, state, due);

create table public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  mode text not null check (mode in ('libre', 'colle', 'ancrage')),
  score numeric(3, 2) not null,
  discordances integer not null,
  answer jsonb,
  created_at timestamptz not null default now()
);

create index attempts_user_idx on public.attempts (user_id, created_at);

-- ---------------------------------------------------------------------------
-- Droits (Row Level Security)
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.banks enable row level security;
alter table public.tags enable row level security;
alter table public.questions enable row level security;
alter table public.question_tags enable row level security;
alter table public.cards enable row level security;
alter table public.attempts enable row level security;

-- Profils : chacun voit le sien, les admins voient tout. Les modifications passent par la fonction admin-users.
create policy "profil visible" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

-- Contenu : lisible par tout utilisateur connecté, modifiable par les admins.
create policy "banques lisibles" on public.banks for select to authenticated using (true);
create policy "banques admin" on public.banks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "tags lisibles" on public.tags for select to authenticated using (true);
create policy "tags admin" on public.tags for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "qcm lisibles" on public.questions for select to authenticated using (true);
create policy "qcm admin" on public.questions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "tags de qcm lisibles" on public.question_tags for select to authenticated using (true);
create policy "tags de qcm admin" on public.question_tags for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Progression : chacun gère uniquement la sienne.
create policy "mes cartes" on public.cards for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "mes tentatives" on public.attempts for select to authenticated
  using (user_id = auth.uid());
create policy "ajouter mes tentatives" on public.attempts for insert to authenticated
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Images des QCM (stockage public en lecture, écriture réservée aux admins)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('qcm-images', 'qcm-images', true)
on conflict (id) do nothing;

create policy "images lisibles" on storage.objects for select to authenticated
  using (bucket_id = 'qcm-images');
create policy "images admin ajout" on storage.objects for insert to authenticated
  with check (bucket_id = 'qcm-images' and public.is_admin());
create policy "images admin modif" on storage.objects for update to authenticated
  using (bucket_id = 'qcm-images' and public.is_admin());
create policy "images admin suppression" on storage.objects for delete to authenticated
  using (bucket_id = 'qcm-images' and public.is_admin());
