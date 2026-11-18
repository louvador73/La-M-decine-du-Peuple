-- Dossiers sans ancrage (18/11, demande de Lounis : les TD de LCA ne doivent pas revenir en ancrage).
alter table case_files add column if not exists no_ancrage boolean not null default false;

update case_files set no_ancrage = true where id in (
  '948c73af-ecdc-41eb-abb4-7d472aec0c9e','446bbef1-c325-4514-b8a3-01bc01169d93',
  '48095954-4d38-44bb-b4bd-2a11486543d7','66e7db6a-bd55-483a-803b-05ef332f40b7');

-- Les questions des dossiers sans ancrage ne peuvent pas entrer en ancrage (la ligne est ignorée).
create or replace function cards_skip_no_ancrage() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from questions q join case_files c on c.id = q.case_id where q.id = new.question_id and c.no_ancrage) then
    return null;
  end if;
  return new;
end $$;

drop trigger if exists cards_skip_no_ancrage on cards;
create trigger cards_skip_no_ancrage before insert or update on cards
  for each row execute function cards_skip_no_ancrage();

delete from cards k using questions q, case_files c
where k.question_id = q.id and q.case_id = c.id and c.no_ancrage;
