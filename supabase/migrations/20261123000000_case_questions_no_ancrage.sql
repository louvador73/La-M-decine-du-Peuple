-- Questions de dossiers progressifs hors ancrage (23/11, demande de Lounis : une question de DP sortie de son dossier
-- n'a pas de sens en révision). Le site ne les envoie plus en ancrage (StudySession) ; le déclencheur l'impose en base,
-- et les cartes existantes sont retirées (sauvegardées dans cards_backup_20261123).
create or replace function cards_skip_no_ancrage() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from questions q where q.id = new.question_id and q.case_id is not null) then
    return null;
  end if;
  return new;
end $$;

create table if not exists cards_backup_20261123 as
  select k.* from cards k join questions q on q.id = k.question_id where q.case_id is not null;
revoke all on cards_backup_20261123 from anon, authenticated;
alter table cards_backup_20261123 enable row level security;

delete from cards k using questions q where k.question_id = q.id and q.case_id is not null;
