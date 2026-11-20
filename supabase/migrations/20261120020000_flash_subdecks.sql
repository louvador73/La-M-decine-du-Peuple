-- Sous-paquets des flashcards (20/11, demande de Lounis) : chaque carte garde son sous-paquet Anki
-- (« 01. Amœbose », ou « Partie 1::Chapitre 2 » s'il y a plusieurs niveaux ; null = à la racine du paquet).
-- On révise le paquet entier, un sous-paquet (avec les siens), ou plusieurs sous-paquets choisis.
alter table public.flash_cards add column subdeck text check (subdeck is null or length(subdeck) between 1 and 300);
create index flash_cards_subdeck_idx on public.flash_cards (deck_id, subdeck);

-- Compteurs par sous-paquet (paquets visibles, sans les cartes suspendues), comme flash_deck_stats().
create or replace function public.flash_subdeck_stats()
returns table (deck_id uuid, subdeck text, cards integer, seen integer, due integer)
language sql stable security definer set search_path = public as $$
  with tomorrow as (select ((paris_today() + 1)::timestamp at time zone 'Europe/Paris') as t)
  select c.deck_id, c.subdeck, count(*)::integer, count(r.card_id)::integer,
         count(r.card_id) filter (where r.due < tomorrow.t)::integer
  from flash_cards c cross join tomorrow
  join flash_decks d on d.id = c.deck_id and (d.owner is null or d.owner = auth.uid())
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where auth.uid() is not null and c.subdeck is not null
    and not exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid())
  group by c.deck_id, c.subdeck;
$$;
grant execute on function public.flash_subdeck_stats() to authenticated;

drop function public.flash_session(uuid);
create function public.flash_session(p_deck uuid)
returns table (id uuid, pos integer, front text, back text, stability double precision, difficulty double precision,
               due timestamptz, last_review timestamptz, ivl integer, reps integer, lapses integer, suspended boolean, subdeck text)
language sql stable security definer set search_path = public as $$
  select c.id, c.position, c.front, c.back, r.stability, r.difficulty, r.due, r.last_review, r.interval, r.reps, r.lapses,
         exists (select 1 from flash_suspended s where s.card_id = c.id and s.user_id = auth.uid()), c.subdeck
  from flash_cards c
  join flash_decks d on d.id = c.deck_id and (d.owner is null or d.owner = auth.uid())
  left join flash_reviews r on r.card_id = c.id and r.user_id = auth.uid()
  where c.deck_id = p_deck and auth.uid() is not null
  order by c.position, c.created_at;
$$;
grant execute on function public.flash_session(uuid) to authenticated;
