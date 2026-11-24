-- Coffre cadeau (24/11, demande de Lounis) : « Coffre de bonne chance pour les partiels de jeudi », offert à chaque inscrit
-- qui ouvre le site jusqu'au jeudi 26/11 inclus (heure de Paris) ; plus généreux (20 à 40 pièces, gel 40 %, skin 8 %).
-- Skins exclusifs aux coffres : le Cérébelleux remplace Trésor et Diamant (personne ne les avait encore).
alter table public.chests drop constraint if exists chests_kind_check;
alter table public.chests add constraint chests_kind_check check (kind in ('level', 'daily', 'gift'));
alter table public.chests add column if not exists title text;

delete from public.shop_items s where s.id in ('cadre-tresor', 'cadre-diamant')
  and not exists (select 1 from public.purchases p where p.item_id = s.id);
insert into public.shop_items (id, kind, name, description, price, style, available, available_from, position) values
  ('cadre-cerebelleux', 'frame', 'Le Cérébelleux', 'Exclusif : ne s''obtient que dans un coffre 🎁 Dos voûté, rire en coin : il prépare un mauvais coup 🧠🤭', 0,
   '{"a": "#059669", "b": "#a7f3d0", "emblem": "cerebelleux", "emblemPos": "avatar", "exclusive": true, "chest": true}', false, null, 20)
on conflict (id) do update set style = excluded.style, available = false, price = 0, description = excluded.description;

create or replace function public.sync_chests()
returns setof public.chests language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  perform claim_level_rewards();
  perform claim_daily_chest();
  if now() < timestamptz '2026-11-27 00:00 Europe/Paris' then
    insert into chests (user_id, kind, source, title)
      values (auth.uid(), 'gift', 'cadeau-partiels-2026-11', 'Coffre de bonne chance pour les partiels de jeudi')
      on conflict do nothing;
  end if;
  return query select * from chests where user_id = auth.uid() and opened_at is null order by created_at, level nulls last;
end $$;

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
  elsif c.kind = 'gift' then
    coins := 20 + floor(random() * 21)::integer; p_skin := 0.08; p_gel := 0.40;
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
    values (uid, 'coffre-' || c.id, case c.kind when 'level' then 'Coffre du niveau ' || c.level when 'gift' then coalesce(c.title, 'Coffre cadeau') else 'Coffre du jour' end, coins)
    on conflict do nothing;
  update chests set opened_at = now(), reward = prize where id = c.id;
  return prize;
end $$;

