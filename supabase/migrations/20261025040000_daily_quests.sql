-- Quêtes quotidiennes : chaque jour (heure de Paris), 2 quêtes qui rapportent de l'XP et 2 qui
-- rapportent des pièces, tirées au sort dans le catalogue `quests`. La progression est calculée
-- côté serveur à partir des réponses et des fiches ouvertes du jour ; la récompense se réclame
-- via claim_quest(), une seule fois par quête et par jour. Les pièces serviront à la boutique.

-- Fiches ouvertes, pour les quêtes de lecture.
create table public.sheet_reads (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  sheet_id uuid not null references public.course_sheets (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index sheet_reads_user_idx on public.sheet_reads (user_id, created_at);

alter table public.sheet_reads enable row level security;

create policy "mes lectures" on public.sheet_reads for select to authenticated
  using (user_id = auth.uid());
create policy "ajouter mes lectures" on public.sheet_reads for insert to authenticated
  with check (user_id = auth.uid());

-- Catalogue des quêtes. metric : ce qui est compté sur la journée.
create table public.quests (
  id text primary key,
  title text not null,
  description text not null,
  metric text not null check (metric in ('answers', 'perfect', 'ancrage', 'colle', 'reads')),
  target integer not null check (target > 0),
  xp integer not null default 0 check (xp >= 0),
  coins integer not null default 0 check (coins >= 0),
  check ((xp > 0) <> (coins > 0))
);

alter table public.quests enable row level security;

create policy "quêtes lisibles" on public.quests for select to authenticated using (true);
create policy "quêtes admin" on public.quests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.quests (id, title, description, metric, target, xp, coins) values
  ('echauffement', 'Échauffement', 'Réponds à 10 QCM', 'answers', 10, 50, 0),
  ('marathon', 'Marathon', 'Réponds à 30 QCM', 'answers', 30, 150, 0),
  ('oeil-de-lynx', 'Œil de lynx', 'Réussis 5 QCM sans faute', 'perfect', 5, 60, 0),
  ('consolidation', 'Consolidation', 'Revois 5 QCM en ancrage', 'ancrage', 5, 60, 0),
  ('rat-de-bibliotheque', 'Rat de bibliothèque', 'Ouvre 3 fiches de cours', 'reads', 3, 40, 0),
  ('petit-boulot', 'Petit boulot', 'Réponds à 15 QCM', 'answers', 15, 0, 10),
  ('precision', 'Précision chirurgicale', 'Réussis 10 QCM sans faute', 'perfect', 10, 0, 20),
  ('gardien', 'Gardien de l''ancrage', 'Revois 10 QCM en ancrage', 'ancrage', 10, 0, 20),
  ('passage-en-colle', 'Passage en colle', 'Réponds à 10 QCM en mode colle', 'colle', 10, 0, 15),
  ('lecture-du-jour', 'Lecture du jour', 'Ouvre une fiche de cours', 'reads', 1, 0, 5);

-- Récompenses réclamées : l'historique sert de porte-monnaie (somme des pièces) et de bonus d'XP.
create table public.quest_claims (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  quest_id text not null references public.quests (id),
  xp integer not null,
  coins integer not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day, quest_id)
);

alter table public.quest_claims enable row level security;

-- Lecture seule : les réclamations passent par claim_quest().
create policy "mes récompenses" on public.quest_claims for select to authenticated
  using (user_id = auth.uid());

create or replace function public.paris_today()
returns date
language sql
stable
as $$
  select (now() at time zone 'Europe/Paris')::date;
$$;

-- Quêtes du jour de l'utilisateur connecté, avec sa progression.
create or replace function public.daily_quests()
returns table (
  id text, title text, description text, metric text, target integer,
  xp integer, coins integer, progress integer, claimed boolean
)
language sql
stable
security definer
set search_path = public
as $$
  with today as (
    select public.paris_today() as d,
           (public.paris_today()::timestamp at time zone 'Europe/Paris') as since
  ),
  picked as (
    (select q.* from public.quests q, today where q.xp > 0 order by md5(q.id || today.d::text) limit 2)
    union all
    (select q.* from public.quests q, today where q.coins > 0 order by md5(q.id || today.d::text) limit 2)
  ),
  done as (
    select
      count(*)::integer as answers,
      count(*) filter (where a.score = 1)::integer as perfect,
      count(*) filter (where a.mode = 'ancrage')::integer as ancrage,
      count(*) filter (where a.mode = 'colle')::integer as colle
    from public.attempts a, today
    where a.user_id = auth.uid() and a.created_at >= today.since
  ),
  reads as (
    select count(*)::integer as reads
    from public.sheet_reads r, today
    where r.user_id = auth.uid() and r.created_at >= today.since
  )
  select p.id, p.title, p.description, p.metric, p.target, p.xp, p.coins,
    least(p.target, case p.metric
      when 'answers' then done.answers
      when 'perfect' then done.perfect
      when 'ancrage' then done.ancrage
      when 'colle' then done.colle
      else reads.reads
    end) as progress,
    exists (
      select 1 from public.quest_claims c, today
      where c.user_id = auth.uid() and c.day = today.d and c.quest_id = p.id
    ) as claimed
  from picked p, done, reads
  order by p.xp desc, p.coins desc, p.target;
$$;

-- Réclame la récompense d'une quête du jour terminée.
create or replace function public.claim_quest(p_quest text)
returns public.quest_claims
language plpgsql
security definer
set search_path = public
as $$
declare
  q record;
  claim public.quest_claims;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise';
  end if;
  select * into q from public.daily_quests() d where d.id = p_quest;
  if not found then
    raise exception 'Cette quête n''est pas une quête du jour';
  end if;
  if q.claimed then
    raise exception 'Récompense déjà réclamée';
  end if;
  if q.progress < q.target then
    raise exception 'Quête pas encore terminée';
  end if;
  insert into public.quest_claims (user_id, day, quest_id, xp, coins)
  values (auth.uid(), public.paris_today(), q.id, q.xp, q.coins)
  returning * into claim;
  return claim;
end;
$$;

revoke execute on function public.daily_quests() from public, anon;
grant execute on function public.daily_quests() to authenticated;
revoke execute on function public.claim_quest(text) from public, anon;
grant execute on function public.claim_quest(text) to authenticated;
