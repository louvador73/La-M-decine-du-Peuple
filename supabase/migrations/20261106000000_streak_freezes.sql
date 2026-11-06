-- Série de jours (façon Duolingo) et gels de série.
-- Un jour compte dans la série dès qu'on a répondu à au moins un QCM (heure de Paris). La série d'aujourd'hui
-- n'est pas perdue tant que la journée n'est pas finie. Un gel acheté en boutique protège un jour manqué :
-- il est consommé automatiquement (used_on = le jour sauvé), à condition d'avoir été acheté au plus tard ce jour-là
-- et que tous les jours du trou puissent être couverts (sinon la série est perdue et les gels sont gardés).
-- Un jour gelé ne compte pas dans la série, il l'empêche seulement de retomber à zéro. 2 gels au plus en stock.

create table public.streak_freezes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  price integer not null check (price >= 0),
  bought_at timestamptz not null default now(),
  used_on date,
  unique (user_id, used_on)
);
create index streak_freezes_user on public.streak_freezes (user_id);

alter table public.streak_freezes enable row level security;
-- Lecture seule : achat par buy_streak_freeze(), consommation par streak_status().
create policy "mes gels" on public.streak_freezes for select to authenticated using (user_id = auth.uid());

-- Les gels achetés sont déduits du solde.
create or replace function public.coin_balance()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select (coalesce((select sum(coins) from public.quest_claims where user_id = auth.uid()), 0)
        + coalesce((select sum(coins) from public.bonuses where user_id = auth.uid()), 0)
        - coalesce((select sum(price) from public.purchases where user_id = auth.uid()), 0)
        - coalesce((select sum(price) from public.streak_freezes where user_id = auth.uid()), 0))::integer;
$$;

create or replace function public.buy_streak_freeze()
returns public.streak_freezes
language plpgsql
security definer
set search_path = public
as $$
declare
  price constant integer := 40;
  bought public.streak_freezes;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise';
  end if;
  perform pg_advisory_xact_lock(hashtext('achat:' || auth.uid()::text));
  if (select count(*) from public.streak_freezes where user_id = auth.uid() and used_on is null) >= 2 then
    raise exception 'Tu as déjà 2 gels de série, le maximum';
  end if;
  if public.coin_balance() < price then
    raise exception 'Pas assez de pièces';
  end if;
  insert into public.streak_freezes (user_id, price) values (auth.uid(), price) returning * into bought;
  return bought;
end;
$$;

-- État de la série du joueur (consomme les gels nécessaires) :
-- streak, today_done, best (meilleure série), freezes (gels en stock), price (prix d'un gel),
-- days : les 7 derniers jours, du plus ancien à aujourd'hui, avec leur état (done, frozen, missed, today).
create or replace function public.streak_status()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  today date := public.paris_today();
  active date[];
  frozen date[];
  d date;
  gap date;
  gap_len integer;
  n integer := 0;
  run integer := 0;
  best integer := 0;
  prev date;
  f record;
  week jsonb := '[]';
begin
  if me is null then
    raise exception 'Connexion requise';
  end if;
  perform pg_advisory_xact_lock(hashtext('achat:' || me::text));
  select coalesce(array_agg(distinct (created_at at time zone 'Europe/Paris')::date), '{}') into active
    from public.attempts where user_id = me;

  -- Remonte le temps depuis aujourd'hui (ou hier si rien encore aujourd'hui).
  d := case when today = any(active) then today else today - 1 end;
  loop
    exit when d < today - 800;
    if d = any(active) then
      n := n + 1;
      d := d - 1;
    elsif exists (select 1 from public.streak_freezes where user_id = me and used_on = d) then
      d := d - 1;
    else
      -- Trou : jours manqués consécutifs jusqu'au jour actif précédent.
      exit when not exists (select 1 from unnest(active) a where a < d);
      gap_len := 0;
      gap := d;
      while not (gap = any(active)) and not exists (select 1 from public.streak_freezes where user_id = me and used_on = gap) loop
        gap_len := gap_len + 1;
        gap := gap - 1;
      end loop;
      -- Chaque jour du trou doit être couvert par un gel acheté au plus tard le premier jour manqué.
      if (select count(*) from public.streak_freezes
            where user_id = me and used_on is null and (bought_at at time zone 'Europe/Paris')::date <= d - gap_len + 1) < gap_len then
        exit;
      end if;
      for i in 0 .. gap_len - 1 loop
        update public.streak_freezes set used_on = d - i
          where id = (select id from public.streak_freezes
                        where user_id = me and used_on is null and (bought_at at time zone 'Europe/Paris')::date <= d - gap_len + 1
                        order by bought_at limit 1);
      end loop;
      d := d - gap_len;
    end if;
  end loop;

  -- Meilleure série : jours actifs consécutifs, les jours gelés faisant le pont.
  select coalesce(array_agg(used_on), '{}') into frozen from public.streak_freezes where user_id = me and used_on is not null;
  for f in select x from unnest(active || frozen) x group by x order by x loop
    if prev is not null and f.x = prev + 1 then
      run := run + case when f.x = any(active) then 1 else 0 end;
    else
      run := case when f.x = any(active) then 1 else 0 end;
    end if;
    best := greatest(best, run);
    prev := f.x;
  end loop;
  best := greatest(best, n);

  for i in reverse 6 .. 0 loop
    d := today - i;
    week := week || jsonb_build_object('day', d, 'state',
      case when d = any(active) then 'done'
           when d = any(frozen) then 'frozen'
           when d = today then 'today'
           else 'missed' end);
  end loop;

  return jsonb_build_object(
    'streak', n,
    'today_done', today = any(active),
    'best', best,
    'freezes', (select count(*) from public.streak_freezes where user_id = me and used_on is null),
    'price', 40,
    'days', week);
end;
$$;

revoke execute on function public.buy_streak_freeze() from public, anon;
revoke execute on function public.streak_status() from public, anon;
grant execute on function public.buy_streak_freeze() to authenticated;
grant execute on function public.streak_status() to authenticated;
