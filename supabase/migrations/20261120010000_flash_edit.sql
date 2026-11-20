-- Flashcards comme Anki (20/11, demande de Lounis) : modifier ou supprimer une carte (paquets qu'on peut écrire :
-- les siens, et les officiels pour les rédacteurs, déjà permis par la RLS de flash_cards), et suspendre une carte
-- pour soi (n'importe quel paquet visible) : elle ne revient plus en révision tant qu'on ne la réactive pas.
create table public.flash_suspended (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  card_id uuid not null references public.flash_cards (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
alter table public.flash_suspended enable row level security;
create policy "mes cartes suspendues" on public.flash_suspended for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Compteurs par paquet sans les cartes suspendues.
create or replace function public.flash_deck_stats()
returns table (deck_id uuid, cards integer, seen integer, due integer)
language sql stable security definer set search_path = public as $$
  with tomorrow as (select ((paris_today() + 1)::timestamp at time zone 'Europe/Paris') as t)
  select d.id, count(c.id)::integer, count(r.card_id)::integer,
         count(r.card_id) filter (where r.due < tomorrow.t)::integer
  from flash_decks d cross join tomorrow
  left join flash_cards c on c.deck_id = d.id
    and not exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid())
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where auth.uid() is not null and (d.owner is null or d.owner = auth.uid())
  group by d.id;
$$;

-- Cartes d'un paquet avec mon état, dont « suspendue ».
drop function public.flash_session(uuid);
create function public.flash_session(p_deck uuid)
returns table (id uuid, pos integer, front text, back text, stability double precision, difficulty double precision,
               due timestamptz, last_review timestamptz, ivl integer, reps integer, lapses integer, suspended boolean)
language sql stable security definer set search_path = public as $$
  select c.id, c.position, c.front, c.back, r.stability, r.difficulty, r.due, r.last_review, r.interval, r.reps, r.lapses,
         exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid())
  from flash_cards c
  join flash_decks d on d.id = c.deck_id and (d.owner is null or d.owner = auth.uid())
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where c.deck_id = p_deck and auth.uid() is not null
  order by c.position, c.created_at;
$$;
grant execute on function public.flash_session(uuid) to authenticated;
