-- Paquets suggérés (20/11, demande de Lounis) : les paquets officiels sont proposés, chacun ajoute ceux qu'il veut
-- à « Mes paquets ». Ceux déjà révisés le 20/11 sont ajoutés d'office.
create table public.flash_follows (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  deck_id uuid not null references public.flash_decks (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, deck_id)
);
alter table public.flash_follows enable row level security;
create policy "mes paquets ajoutés" on public.flash_follows for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.flash_decks d where d.id = deck_id and d.owner is null));

insert into public.flash_follows (user_id, deck_id)
select distinct r.user_id, c.deck_id
from public.flash_reviews r join public.flash_cards c on c.id = r.card_id join public.flash_decks d on d.id = c.deck_id
where d.owner is null
on conflict do nothing;
