-- Version bêta gratuite (09/12, demande de Lounis) : l'adhésion libre ne concerne pour l'instant que les D1 de médecine.
-- Toute autre promo (P2, K3 de kiné, pharma…) a l'accès complet : « le site pour votre promo est en version bêta de test,
-- du coup c'est gratuit ». P2 et K3 gardent leur valeur (le site s'en sert : don des P2, onglet Parcours) ;
-- les nouvelles promos reçoivent 'beta'. Sans promo : D1, donc adhésion.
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
      when me.level is not null and me.level <> 'D1' then 'beta'
      when (select until from m) > now() then 'adherent'
    end,
    'member_until', (select until from m),
    'hess_from', timestamptz '2026-11-30 00:00 Europe/Paris')
  from me;
$function$;
