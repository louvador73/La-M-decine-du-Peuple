-- Vocabulaire anglais des articles : mots enregistrés par chaque étudiant depuis le lecteur d'article,
-- exportables en deck Anki (page Outils → Mon vocabulaire).
create table public.vocab_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  word text not null check (char_length(word) between 1 and 80),
  translation text not null check (char_length(translation) between 1 and 200),
  context text check (char_length(context) <= 300),
  source text check (char_length(source) <= 200),
  created_at timestamptz not null default now(),
  unique (user_id, word)
);

alter table public.vocab_words enable row level security;

create policy "mon vocabulaire lecture" on public.vocab_words for select to authenticated using (user_id = auth.uid());
create policy "mon vocabulaire ajout" on public.vocab_words for insert to authenticated with check (user_id = auth.uid());
create policy "mon vocabulaire modif" on public.vocab_words for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "mon vocabulaire suppression" on public.vocab_words for delete to authenticated using (user_id = auth.uid());
