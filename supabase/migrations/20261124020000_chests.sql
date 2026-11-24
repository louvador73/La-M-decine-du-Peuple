-- Coffres (24/11, demande de Lounis : « ça rajouterait de la dopamine ») :
--  * un coffre de niveau à chaque niveau atteint, à la place des pièces de niveau (il contient au moins ces pièces) ;
--  * un coffre du jour quand les 4 quêtes du jour sont réclamées.
-- Le contenu est tiré au sort par le serveur à l'ouverture : pièces (toujours), parfois x3, un gel de série,
-- ou un skin (de la boutique, déjà sorti, pas encore possédé ; ou un des skins exclusifs aux coffres).

create table if not exists public.chests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('level', 'daily')),
  source text not null,          -- 'niveau-12', 'quetes-2026-11-24'
  level integer,
  created_at timestamptz not null default now(),
  opened_at timestamptz,
  reward jsonb,
  unique (user_id, source)
);
alter table public.chests enable row level security;
drop policy if exists chests_read on public.chests;
create policy chests_read on public.chests for select using (user_id = auth.uid());

-- Skins exclusifs aux coffres (hors vente).
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-tresor', 'frame', 'Trésor', 'Exclusif : ne s''obtient que dans un coffre 🎁', 0,
   '{"a": "#b45309", "b": "#fde68a", "emblem": "tresor", "exclusive": true, "chest": true}', false, null, 20),
  ('cadre-diamant', 'frame', 'Diamant', 'Exclusif et très rare : ne s''obtient que dans un coffre 💎', 0,
   '{"a": "#0e7490", "b": "#a5f3fc", "pulse": true, "emblem": "diamant", "exclusive": true, "chest": true}', false, null, 21)
on conflict (id) do nothing;

-- Passage de niveau : un coffre par niveau pas encore récompensé (avant : des pièces). Renvoie le nombre de coffres créés.
create or replace function public.claim_level_rewards()
returns integer language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); lvl integer; last integer; made integer := 0; n integer;
begin
  if uid is null then return 0; end if;
  lvl := level_from_xp(total_xp_of(uid));
  insert into level_rewards (user_id, level) values (uid, 0) on conflict do nothing;
  select level into last from level_rewards where user_id = uid for update;
  if lvl <= last then return 0; end if;
  for n in (last + 1)..lvl loop
    if n >= 1 then
      insert into chests (user_id, kind, source, level) values (uid, 'level', 'niveau-' || n, n) on conflict do nothing;
      if found then made := made + 1; end if;
    end if;
  end loop;
  update level_rewards set level = lvl where user_id = uid;
  return made;
end $$;

-- Coffre du jour : dès que les 4 quêtes du jour sont réclamées. Renvoie 1 s'il vient d'être créé.
create or replace function public.claim_daily_chest()
returns integer language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); total integer; done integer;
begin
  if uid is null then return 0; end if;
  select count(*), count(*) filter (where claimed) into total, done from daily_quests();
  if total = 0 or done < total then return 0; end if;
  insert into chests (user_id, kind, source) values (uid, 'daily', 'quetes-' || paris_today()) on conflict do nothing;
  return case when found then 1 else 0 end;
end $$;

-- Coffres à ouvrir (après avoir créé ceux qui sont dus).
create or replace function public.sync_chests()
returns setof public.chests language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  perform claim_level_rewards();
  perform claim_daily_chest();
  return query select * from chests where user_id = auth.uid() and opened_at is null order by created_at, level nulls last;
end $$;

-- Ouverture d'un coffre : tirage au sort côté serveur, gains versés aussitôt.
create or replace function public.open_chest(p_chest uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); c chests; coins integer; jackpot boolean; prize jsonb; item shop_items;
  p_skin numeric; p_gel numeric;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  select * into c from chests where id = p_chest and user_id = uid for update;
  if not found then raise exception 'Coffre introuvable'; end if;
  if c.opened_at is not null then return c.reward; end if;

  if c.kind = 'level' then
    coins := level_coins(c.level); p_skin := 0.04; p_gel := 0.20;
  else
    coins := 8 + floor(random() * 8)::integer; p_skin := 0.015; p_gel := 0.15;
  end if;
  jackpot := random() < 0.10;
  if jackpot then coins := coins * 3; end if;
  prize := jsonb_build_object('coins', coins, 'jackpot', jackpot);

  if random() < p_skin then
    -- 1 fois sur 3, un skin exclusif aux coffres s'il en reste un à gagner ; sinon un skin de la boutique déjà sorti.
    if random() < 0.34 then
      select * into item from shop_items s where (s.style->>'chest')::boolean
        and not exists (select 1 from purchases p where p.user_id = uid and p.item_id = s.id) order by random() limit 1;
    end if;
    if item.id is null then
      select * into item from shop_items s where s.kind = 'frame' and s.available and s.price > 0
        and (s.available_from is null or s.available_from <= now())
        and not exists (select 1 from purchases p where p.user_id = uid and p.item_id = s.id) order by random() limit 1;
    end if;
    if item.id is not null then
      insert into purchases (user_id, item_id, price) values (uid, item.id, 0) on conflict do nothing;
      prize := prize || jsonb_build_object('skin', jsonb_build_object('id', item.id, 'name', item.name, 'style', item.style, 'exclusive', coalesce((item.style->>'chest')::boolean, false)));
    end if;
  end if;

  if not prize ? 'skin' and random() < p_gel then
    if (select count(*) from streak_freezes where user_id = uid and used_on is null) < 2 then
      insert into streak_freezes (user_id, price) values (uid, 0);
      prize := prize || jsonb_build_object('gel', true);
    else
      coins := coins + 20;
      prize := prize || jsonb_build_object('coins', coins, 'gel_full', true);
    end if;
  end if;

  insert into bonuses (user_id, id, label, coins)
    values (uid, 'coffre-' || c.id, case c.kind when 'level' then 'Coffre du niveau ' || c.level else 'Coffre du jour' end, coins)
    on conflict do nothing;
  update chests set opened_at = now(), reward = prize where id = c.id;
  return prize;
end $$;

revoke all on function public.open_chest(uuid) from public, anon;
revoke all on function public.sync_chests() from public, anon;
revoke all on function public.claim_daily_chest() from public, anon;
grant execute on function public.open_chest(uuid) to authenticated;
grant execute on function public.sync_chests() to authenticated;
grant execute on function public.claim_daily_chest() to authenticated;
