-- Questionnaire d'avis après les partiels (26/11, demande de Lounis) : page /avis, lien partagé en story.
-- Une réponse par inscrit et par questionnaire ; 30 pièces offertes à l'envoi (ligne bonuses « sondage-<questionnaire> »).
create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  survey text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  answers jsonb not null,
  created_at timestamptz not null default now(),
  unique (survey, user_id)
);
alter table public.survey_responses enable row level security;
drop policy if exists survey_read on public.survey_responses;
create policy survey_read on public.survey_responses for select
  to authenticated using (user_id = (select auth.uid()) or (select public.can_edit()));

-- Envoi : enregistre la réponse (une seule fois) et verse les pièces. Renvoie le nombre de pièces gagnées (0 si déjà répondu).
create or replace function public.submit_survey(p_survey text, p_answers jsonb)
returns integer language plpgsql security definer set search_path = public as $$
declare uid uuid := (select auth.uid()); coins integer := 30;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  if p_survey <> 'partiels-2026-11' then raise exception 'Questionnaire inconnu'; end if;
  if now() >= timestamptz '2026-12-15 00:00 Europe/Paris' then raise exception 'Ce questionnaire est terminé, merci !'; end if;
  if jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 30000 then raise exception 'Réponses invalides'; end if;
  insert into survey_responses (survey, user_id, answers) values (p_survey, uid, p_answers) on conflict do nothing;
  if not found then return 0; end if;
  insert into bonuses (user_id, id, label, coins) values (uid, 'sondage-' || p_survey, 'Questionnaire après les partiels', coins)
    on conflict do nothing;
  return coins;
end $$;
revoke all on function public.submit_survey(text, jsonb) from public, anon;
grant execute on function public.submit_survey(text, jsonb) to authenticated;
