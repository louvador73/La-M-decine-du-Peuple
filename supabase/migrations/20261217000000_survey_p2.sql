-- Questionnaire des P2 Med après les partiels du 17/12/2026 (demande de Lounis) : page /avis, ouvert jusqu'au 10/01/2027 inclus.
-- Même table et même fonction que le questionnaire des D1 (20261126000000_surveys.sql), fermé le 15/12.
create or replace function public.submit_survey(p_survey text, p_answers jsonb)
returns integer language plpgsql security definer set search_path = public as $$
declare uid uuid := (select auth.uid()); closes timestamptz;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  closes := case p_survey
    when 'partiels-2026-11' then timestamptz '2026-12-15 00:00 Europe/Paris'
    when 'partiels-p2-2026-12' then timestamptz '2027-01-11 00:00 Europe/Paris'
  end;
  if closes is null then raise exception 'Questionnaire inconnu'; end if;
  if now() >= closes then raise exception 'Ce questionnaire est terminé, merci !'; end if;
  if jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 30000 then raise exception 'Réponses invalides'; end if;
  insert into survey_responses (survey, user_id, answers) values (p_survey, uid, p_answers) on conflict do nothing;
  return case when found then 1 else 0 end;
end $$;
revoke all on function public.submit_survey(text, jsonb) from public, anon;
grant execute on function public.submit_survey(text, jsonb) to authenticated;
