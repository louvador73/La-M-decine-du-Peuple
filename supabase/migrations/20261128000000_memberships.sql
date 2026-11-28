-- Adhésion libre (28/11, demande de Lounis) : les adhérents (de 1 à 15 €, payés sur Buy Me a Coffee) ont l'accès complet
-- jusqu'à la fin des partiels de février ; les autres passent en « Mode Hess » à partir du lundi 30/11 (5 QCM d'annales
-- par jour, 1re fiche de chaque matière). Accès complet sans payer : admins et rédacteurs, donateurs (cadre « Soutien »,
-- offert à vie), P2 (gratuit jusqu'à la fin de l'année). L'adhésion est enregistrée à la main par un admin.

create table if not exists public.memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  until timestamptz not null,
  created_at timestamptz not null default now(),
  created_by uuid
);
alter table public.memberships enable row level security;
drop policy if exists "adhesion lecture" on public.memberships;
create policy "adhesion lecture" on public.memberships for select using (user_id = (select auth.uid()) or public.is_admin());

-- Accès du compte connecté (hess_from : début du Mode Hess) : exempt = 'staff' | 'soutien' | 'p2' | 'adherent' | null (null = Mode Hess).
create or replace function public.my_access()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with me as (select p.id, p.role, pr.level from public.profiles p left join public.promos pr on pr.id = p.promo_id
              where p.id = auth.uid()),
       m as (select until from public.memberships where user_id = auth.uid())
  select jsonb_build_object(
    'exempt', case
      when me.role in ('admin', 'editor') then 'staff'
      when exists (select 1 from public.purchases where user_id = me.id and item_id = 'cadre-soutien') then 'soutien'
      when me.level = 'P2' then 'p2'
      when (select until from m) > now() then 'adherent'
    end,
    'member_until', (select until from m),
    'hess_from', timestamptz '2026-11-30 00:00 Europe/Paris')
  from me;
$$;

-- Adhérents (admins seulement).
create or replace function public.member_list()
returns table (user_id uuid, until timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select user_id, until from public.memberships where public.is_admin();
$$;

-- Enregistrer (jusqu'au 1er mars 2027, fin des partiels de février) ou retirer une adhésion (admins seulement).
create or replace function public.set_member(p_user uuid, p_on boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Réservé aux administrateurs';
  end if;
  if p_on then
    insert into public.memberships (user_id, until, created_by)
    values (p_user, timestamptz '2027-03-01 00:00 Europe/Paris', auth.uid())
    on conflict (user_id) do update set until = excluded.until;
  else
    delete from public.memberships where user_id = p_user;
  end if;
end;
$$;

revoke execute on function public.my_access() from public, anon;
revoke execute on function public.member_list() from public, anon;
revoke execute on function public.set_member(uuid, boolean) from public, anon;
grant execute on function public.my_access() to authenticated;
grant execute on function public.member_list() to authenticated;
grant execute on function public.set_member(uuid, boolean) to authenticated;
