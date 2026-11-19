-- Pièces à chaque passage de niveau (19/11, demande de Lounis) : 5 pièces, +1 tous les 2 niveaux, 10 au plus.
-- Les pièces vont dans `bonuses` (id « niveau-N »), déjà comptées par coin_balance() et le portefeuille.
-- Départ au niveau actuel de chacun (pas de rattrapage des niveaux passés) : `level_rewards.level`.

create table if not exists public.level_rewards (
  user_id uuid primary key references auth.users (id) on delete cascade,
  level integer not null default 0
);
alter table public.level_rewards enable row level security;
create policy "mon niveau récompensé" on public.level_rewards for select to authenticated using (user_id = auth.uid());

-- Même règle que levelFor (src/lib/game.ts) : le niveau n coûte 100 × max(1, n) XP.
create or replace function public.level_from_xp(p_xp bigint) returns integer language plpgsql immutable as $$
declare lvl integer := 0; rest bigint := p_xp;
begin
  while rest >= 100 * greatest(1, lvl) loop
    rest := rest - 100 * greatest(1, lvl);
    lvl := lvl + 1;
  end loop;
  return lvl;
end $$;

create or replace function public.level_coins(p_level integer) returns integer language sql immutable as $$
  select least(10, 5 + greatest(0, p_level - 1) / 2);
$$;

-- XP depuis l'inscription : réponses + quêtes + duels (comme l'accueil).
create or replace function public.total_xp_of(p_user uuid) returns bigint language sql stable security definer set search_path = public as $$
  select coalesce((select sum(10 + round(10 * a.score)) from attempts a where a.user_id = p_user), 0)
       + coalesce((select sum(c.xp) from quest_claims c where c.user_id = p_user), 0)
       + coalesce((select sum(case when d.winner = p_user then 30 when d.winner is null then 10 else 5 end)
                   from duels d where p_user in (d.challenger, d.opponent) and d.finished_at is not null), 0);
$$;
revoke execute on function public.total_xp_of(uuid) from public, anon, authenticated;

-- Donne les pièces des niveaux atteints depuis la dernière récompense ; renvoie le nombre de pièces gagnées.
create or replace function public.claim_level_rewards() returns integer language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); lvl integer; last integer; total integer := 0; n integer;
begin
  if uid is null then return 0; end if;
  lvl := level_from_xp(total_xp_of(uid));
  insert into level_rewards (user_id, level) values (uid, 0) on conflict do nothing;
  select level into last from level_rewards where user_id = uid for update;
  if lvl <= last then return 0; end if;
  for n in (last + 1)..lvl loop
    if n >= 1 then
      insert into bonuses (user_id, id, label, coins) values (uid, 'niveau-' || n, 'Niveau ' || n, level_coins(n))
        on conflict do nothing;
      total := total + level_coins(n);
    end if;
  end loop;
  update level_rewards set level = lvl where user_id = uid;
  return total;
end $$;
grant execute on function public.claim_level_rewards() to authenticated;

-- Point de départ : le niveau actuel de chaque inscrit.
insert into public.level_rewards (user_id, level)
select p.id, public.level_from_xp(public.total_xp_of(p.id)) from public.profiles p
on conflict (user_id) do nothing;
