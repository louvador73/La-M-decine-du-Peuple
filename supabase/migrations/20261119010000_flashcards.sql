-- Flashcards (19/11, demande de Lounis) : paquets officiels (owner null, gérés par les rédacteurs) et paquets
-- personnels importés d'Anki par chaque étudiant (visibles de lui seul). Révision espacée FSRS côté navigateur
-- (même moteur que l'ancrage), état par joueur dans flash_reviews.
-- XP : moins qu'un QCM (10 à 20 XP) : 1 XP pour « À revoir », 3 XP sinon ; une carte ne rapporte qu'une fois
-- par jour (heure de Paris) et au plus 150 XP de flashcards par jour. Calculé en base (flash_logs).

create table public.flash_decks (
  id uuid primary key default gen_random_uuid(),
  owner uuid references auth.users (id) on delete cascade default auth.uid(),
  title text not null check (length(title) between 1 and 120),
  description text check (length(description) <= 2000),
  ue_tag_id uuid references public.tags (id) on delete set null,
  sepi_tag_id uuid references public.tags (id) on delete set null,
  source text check (length(source) <= 200),
  created_at timestamptz not null default now()
);
create index flash_decks_owner_idx on public.flash_decks (owner);

create table public.flash_cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.flash_decks (id) on delete cascade,
  position integer not null default 0,
  front text not null check (length(front) between 1 and 20000),
  back text not null check (length(back) <= 20000),
  created_at timestamptz not null default now()
);
create index flash_cards_deck_idx on public.flash_cards (deck_id, position);

create table public.flash_reviews (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  card_id uuid not null references public.flash_cards (id) on delete cascade,
  stability double precision,
  difficulty double precision,
  due timestamptz not null,
  last_review timestamptz,
  interval integer,
  reps integer not null default 0,
  lapses integer not null default 0,
  primary key (user_id, card_id)
);
create index flash_reviews_due_idx on public.flash_reviews (user_id, due);

-- Pas de clé étrangère vers flash_cards : l'XP reste quand un paquet est supprimé (comme attempts).
create table public.flash_logs (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  card_id uuid not null,
  grade smallint not null check (grade between 1 and 4),
  xp smallint not null default 0,
  created_at timestamptz not null default now()
);
create index flash_logs_user_idx on public.flash_logs (user_id, created_at);

alter table public.flash_decks enable row level security;
alter table public.flash_cards enable row level security;
alter table public.flash_reviews enable row level security;
alter table public.flash_logs enable row level security;

-- Paquets : officiels pour tous les inscrits, personnels pour leur auteur.
create policy "paquets visibles" on public.flash_decks for select to authenticated
  using (owner is null or owner = auth.uid());
create policy "créer un paquet" on public.flash_decks for insert to authenticated
  with check (owner = auth.uid() or (owner is null and public.can_edit()));
create policy "modifier un paquet" on public.flash_decks for update to authenticated
  using (owner = auth.uid() or (owner is null and public.can_edit()))
  with check (owner = auth.uid() or (owner is null and public.can_edit()));
create policy "supprimer un paquet" on public.flash_decks for delete to authenticated
  using (owner = auth.uid() or (owner is null and public.can_edit()));

create or replace function public.flash_deck_writable(p_deck uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from flash_decks d where d.id = p_deck
    and (d.owner = auth.uid() or (d.owner is null and can_edit())));
$$;

create policy "cartes visibles" on public.flash_cards for select to authenticated
  using (exists (select 1 from public.flash_decks d where d.id = deck_id and (d.owner is null or d.owner = auth.uid())));
create policy "écrire des cartes" on public.flash_cards for insert to authenticated
  with check (public.flash_deck_writable(deck_id));
create policy "modifier des cartes" on public.flash_cards for update to authenticated
  using (public.flash_deck_writable(deck_id)) with check (public.flash_deck_writable(deck_id));
create policy "supprimer des cartes" on public.flash_cards for delete to authenticated
  using (public.flash_deck_writable(deck_id));

create policy "mes révisions" on public.flash_reviews for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "mon historique de flashcards" on public.flash_logs for select to authenticated
  using (user_id = auth.uid());
create policy "noter une flashcard" on public.flash_logs for insert to authenticated
  with check (user_id = auth.uid());

-- Garde-fous : 30 paquets personnels et 5 000 cartes par paquet au plus.
create or replace function public.flash_limits() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'flash_decks' then
    if new.owner is not null and (select count(*) from flash_decks where owner = new.owner) >= 30 then
      raise exception 'Tu as déjà 30 paquets : supprimes-en un avant d''en importer un autre.';
    end if;
  elsif (select count(*) from flash_cards where deck_id = new.deck_id) >= 5000 then
    raise exception 'Un paquet ne peut pas dépasser 5 000 cartes.';
  end if;
  return new;
end $$;
create trigger flash_decks_limit before insert on public.flash_decks for each row execute function public.flash_limits();
create trigger flash_cards_limit before insert on public.flash_cards for each row execute function public.flash_limits();

-- XP d'une révision : fixée par la base, jamais par le navigateur.
create or replace function public.flash_log_xp() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  since timestamptz := (paris_today()::timestamp at time zone 'Europe/Paris');
  today_xp integer;
begin
  new.user_id := auth.uid();
  new.created_at := now();
  if not exists (select 1 from flash_cards c join flash_decks d on d.id = c.deck_id
                 where c.id = new.card_id and (d.owner is null or d.owner = new.user_id)) then
    raise exception 'Carte introuvable';
  end if;
  perform pg_advisory_xact_lock(hashtext('flash:' || new.user_id::text));
  if exists (select 1 from flash_logs where user_id = new.user_id and card_id = new.card_id and xp > 0 and created_at >= since) then
    new.xp := 0;
  else
    select coalesce(sum(xp), 0) into today_xp from flash_logs where user_id = new.user_id and created_at >= since;
    new.xp := greatest(0, least(case when new.grade = 1 then 1 else 3 end, 150 - today_xp));
  end if;
  return new;
end $$;
create trigger flash_logs_xp before insert on public.flash_logs for each row execute function public.flash_log_xp();

create or replace function public.my_flash_xp() returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(sum(xp), 0)::integer from flash_logs where user_id = auth.uid();
$$;
grant execute on function public.my_flash_xp() to authenticated;

-- Images des cartes : espace public (chemins impossibles à deviner), écriture dans son dossier
-- (<id du joueur>/…) ou dans « officiel/ » pour les rédacteurs. 2 Mo et images seulement.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('flashcards', 'flashcards', true, 2097152, array['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;
create policy "images de flashcards : envoi" on storage.objects for insert to authenticated
  with check (bucket_id = 'flashcards' and ((storage.foldername(name))[1] = auth.uid()::text
    or ((storage.foldername(name))[1] = 'officiel' and public.can_edit())));
create policy "images de flashcards : suppression" on storage.objects for delete to authenticated
  using (bucket_id = 'flashcards' and ((storage.foldername(name))[1] = auth.uid()::text
    or ((storage.foldername(name))[1] = 'officiel' and public.can_edit())));

-- L'XP des flashcards compte partout comme les autres : niveau, classement, carte joueur, série, quêtes.
create or replace function public.total_xp_of(p_user uuid) returns bigint language sql stable security definer set search_path = public as $$
  select coalesce((select sum(10 + round(10 * a.score)) from attempts a where a.user_id = p_user), 0)
       + coalesce((select sum(c.xp) from quest_claims c where c.user_id = p_user), 0)
       + coalesce((select sum(case when d.winner = p_user then 30 when d.winner is null then 10 else 5 end)
                   from duels d where p_user in (d.challenger, d.opponent) and d.finished_at is not null), 0)
       + coalesce((select sum(f.xp) from flash_logs f where f.user_id = p_user), 0);
$$;

do $$
declare src text; out text;
begin
  -- Classement : XP des flashcards de la période et depuis l'inscription.
  src := pg_get_functiondef('public.leaderboard(text, text)'::regprocedure);
  out := replace(src, '  total_xp as (', '  flash_xp as (
    select f.user_id, sum(f.xp) as xp
    from public.flash_logs f, bounds
    where f.created_at >= bounds.since and f.created_at < bounds.until
      and f.user_id in (select id from players)
    group by f.user_id
  ),
  total_xp as (');
  out := replace(out, 'and d.finished_at is not null), 0) as xp', 'and d.finished_at is not null), 0)
      + coalesce((select sum(f.xp) from public.flash_logs f where f.user_id = p.id), 0) as xp');
  out := replace(out, '+ coalesce(dx.xp, 0))::bigint as xp', '+ coalesce(dx.xp, 0) + coalesce(fx.xp, 0))::bigint as xp');
  out := replace(out, '    left join duel_xp dx on dx.user_id = p.id', '    left join duel_xp dx on dx.user_id = p.id
    left join flash_xp fx on fx.user_id = p.id');
  if (length(out) - length(src)) < 300 or position('fx.xp' in out) = 0 or position('left join flash_xp' in out) = 0 then
    raise exception 'leaderboard : remplacement incomplet';
  end if;
  execute out;

  -- Carte joueur.
  src := pg_get_functiondef('public.player_card(uuid)'::regprocedure);
  out := replace(src, '+ (select xp from duel),', '+ (select xp from duel)
          + (select coalesce(sum(xp), 0) from public.flash_logs where user_id = p.id),');
  if out = src then raise exception 'player_card : remplacement incomplet'; end if;
  execute out;

  -- Série : un jour compte aussi avec des flashcards révisées.
  src := pg_get_functiondef('public.streak_status()'::regprocedure);
  out := replace(src, 'from public.attempts where user_id = me;',
    'from (select created_at from public.attempts where user_id = me
          union all select created_at from public.flash_logs where user_id = me) x;');
  if out = src then raise exception 'streak_status : remplacement incomplet'; end if;
  execute out;

  -- Quêtes : nouvelle mesure « flash » (cartes révisées aujourd'hui).
  src := pg_get_functiondef('public.daily_quests()'::regprocedure);
  out := replace(src, '  reads as (', '  flash as (
    select count(*)::integer as n
    from public.flash_logs f, today
    where f.user_id = auth.uid() and f.created_at >= today.since
  ),
  reads as (');
  out := replace(out, 'when ''colle'' then done.colle', 'when ''colle'' then done.colle
      when ''flash'' then flash.n');
  out := replace(out, 'from picked p, done, reads', 'from picked p, done, reads, flash');
  if position('flash.n' in out) = 0 or position('reads, flash' in out) = 0 then
    raise exception 'daily_quests : remplacement incomplet';
  end if;
  execute out;
end $$;

alter table public.quests drop constraint if exists quests_metric_check;
alter table public.quests add constraint quests_metric_check
  check (metric in ('answers', 'perfect', 'ancrage', 'colle', 'reads', 'flash'));
insert into public.quests (id, title, description, metric, target, xp, coins) values
  ('flash-30', 'Mémoire d''éléphant', 'Révise 30 flashcards', 'flash', 30, 60, 0),
  ('flash-15', 'Petit paquet', 'Révise 15 flashcards', 'flash', 15, 0, 10)
on conflict (id) do nothing;

-- Lecture (migration « flashcards_read », appliquée à part) :
-- compteurs par paquet visible (cartes, déjà vues, dues aujourd'hui) et cartes d'un paquet avec mon état.
create or replace function public.flash_deck_stats()
returns table (deck_id uuid, cards integer, seen integer, due integer)
language sql stable security definer set search_path = public as $$
  with tomorrow as (select ((paris_today() + 1)::timestamp at time zone 'Europe/Paris') as t)
  select d.id, count(c.id)::integer, count(r.card_id)::integer,
         count(r.card_id) filter (where r.due < tomorrow.t)::integer
  from flash_decks d cross join tomorrow
  left join flash_cards c on c.deck_id = d.id
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where auth.uid() is not null and (d.owner is null or d.owner = auth.uid())
  group by d.id;
$$;
grant execute on function public.flash_deck_stats() to authenticated;

create or replace function public.flash_session(p_deck uuid)
returns table (id uuid, pos integer, front text, back text, stability double precision, difficulty double precision,
               due timestamptz, last_review timestamptz, ivl integer, reps integer, lapses integer)
language sql stable security definer set search_path = public as $$
  select c.id, c.position, c.front, c.back, r.stability, r.difficulty, r.due, r.last_review, r.interval, r.reps, r.lapses
  from flash_cards c
  join flash_decks d on d.id = c.deck_id and (d.owner is null or d.owner = auth.uid())
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where c.deck_id = p_deck and auth.uid() is not null
  order by c.position, c.created_at;
$$;
grant execute on function public.flash_session(uuid) to authenticated;
