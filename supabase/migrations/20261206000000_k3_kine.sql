-- Espace K3 de kiné (06/12, demande de Lounis) : nouvelle année « K3 », deux UE (Anatomie NSM, PEC MSK),
-- promo fermée (pas proposée aux D1/P2) et lien d'invitation dédié qui y range d'office.
-- Les K3 ont l'accès complet sans adhésion, comme les P2 (my_access → 'k3').
insert into public.tags (name, category, level)
select v.name, 'UE', 'K3' from (values ('Anatomie NSM'), ('PEC MSK')) v(name)
where not exists (select 1 from public.tags t where t.name = v.name and t.category = 'UE');

insert into public.promos (name, level, open)
select 'K3 Kiné 2026-2027', 'K3', false
where not exists (select 1 from public.promos where name = 'K3 Kiné 2026-2027');

insert into public.invite_links (code, label, promo_id, max_uses, active)
select 'k3-kine', 'K3 Kiné', (select id from public.promos where name = 'K3 Kiné 2026-2027'), null, true
where not exists (select 1 from public.invite_links where code = 'k3-kine');

create or replace function public.my_access()
 returns jsonb
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  with me as (select p.id, p.role, pr.level from public.profiles p left join public.promos pr on pr.id = p.promo_id
              where p.id = auth.uid()),
       m as (select until from public.memberships where user_id = auth.uid())
  select jsonb_build_object(
    'exempt', case
      when me.role in ('admin', 'editor') then 'staff'
      when exists (select 1 from public.purchases where user_id = me.id and item_id = 'cadre-soutien') then 'soutien'
      when me.level = 'P2' then 'p2'
      when me.level = 'K3' then 'k3'
      when (select until from m) > now() then 'adherent'
    end,
    'member_until', (select until from m),
    'hess_from', timestamptz '2026-11-30 00:00 Europe/Paris')
  from me;
$function$;
