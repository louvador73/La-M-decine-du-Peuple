-- Coffre de bonne chance des P2 Med pour les partiels du jeudi 17/12 (16/12, demande de Lounis) :
-- créé par sync_chests() pour tout compte d'une promo de level P2 qui ouvre l'accueil jusqu'au 17/12 inclus (Paris).
-- Même contenu généreux que le coffre cadeau des D1 du 24/11 (kind 'gift').
create or replace function public.sync_chests()
 returns setof chests
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if auth.uid() is null then return; end if;
  perform claim_level_rewards();
  perform claim_daily_chest();
  if now() < timestamptz '2026-12-18 00:00 Europe/Paris'
     and exists (select 1 from profiles p join promos pr on pr.id = p.promo_id
                 where p.id = auth.uid() and pr.level = 'P2') then
    insert into chests (user_id, kind, source, title)
      values (auth.uid(), 'gift', 'cadeau-partiels-p2-2026-12', 'Coffre de bonne chance pour les partiels')
      on conflict do nothing;
  end if;
  return query select * from chests where user_id = auth.uid() and opened_at is null order by created_at, level nulls last;
end $function$;
