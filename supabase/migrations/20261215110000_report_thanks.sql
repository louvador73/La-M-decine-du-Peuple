-- Signalements suivis jusqu'au bout (15/12, demande de Lounis, piste « Montrer qu'on les écoute ») :
-- quand un rédacteur marque un signalement « corrigé », son auteur reçoit 10 pièces (bonuses « signalement-<id> »)
-- et un « Merci » sur l'accueil ; « Mes signalements » dans la page Avis montre le statut de chacun.
-- Pas de rattrapage : seuls les signalements corrigés à partir d'aujourd'hui rapportent des pièces.

create or replace function public.report_resolved() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and new.status <> 'ouvert' then
    new.resolved_at := coalesce(new.resolved_at, now());
    new.resolved_by := coalesce(auth.uid(), new.resolved_by);
    -- Pas de pièces pour un signalement corrigé par son propre auteur (rédacteur).
    if new.status = 'corrige' and old.status = 'ouvert' and new.user_id is distinct from auth.uid() then
      insert into public.bonuses (user_id, id, label, coins)
      values (new.user_id, 'signalement-' || new.id, 'Merci pour ton signalement', 10)
      on conflict do nothing;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists report_resolved on public.question_reports;
create trigger report_resolved before update of status on public.question_reports
  for each row execute function public.report_resolved();

-- Mes signalements, avec le début de l'énoncé et la matière (lisibles même si le QCM n'est plus dans ma bibliothèque).
create or replace function public.my_reports() returns table (
  id uuid, question_id uuid, reason text, comment text, status text, created_at timestamptz, resolved_at timestamptz,
  stem text, ue text, coins int
) language sql stable security definer set search_path = public as $$
  select r.id, r.question_id, r.reason, r.comment, r.status, r.created_at, r.resolved_at,
    left(regexp_replace(q.stem, '\s+', ' ', 'g'), 160),
    (select t.name from question_tags qt join tags t on t.id = qt.tag_id where qt.question_id = q.id and t.category = 'UE' limit 1),
    (select b.coins from bonuses b where b.user_id = r.user_id and b.id = 'signalement-' || r.id)
  from question_reports r join questions q on q.id = r.question_id
  where r.user_id = (select auth.uid())
  order by r.created_at desc
  limit 200
$$;

revoke execute on function public.my_reports() from anon, public;
grant execute on function public.my_reports() to authenticated;
revoke execute on function public.report_resolved() from anon, public;
