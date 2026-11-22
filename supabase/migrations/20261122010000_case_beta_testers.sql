-- Bêta-test d'un dossier (22/11, demande de Lounis : épreuve blanche de cardio testée par Amine, Momo et Imran) :
-- tant que case_files.beta_testers n'est pas vide, le dossier et ses questions ne sont lisibles que par ces comptes
-- (et les rédacteurs). Pour l'ouvrir à tous : beta_testers = null (et régler available_from / available_until).
alter table case_files add column if not exists beta_testers uuid[];

comment on column case_files.beta_testers is
  'Bêta-test : si non vide, seuls ces comptes (et les rédacteurs) voient le dossier et ses questions. NULL = tout le monde.';

drop policy if exists "dossiers lisibles" on case_files;
create policy "dossiers lisibles" on case_files for select
  using (can_edit() or (
    (beta_testers is null or cardinality(beta_testers) = 0 or auth.uid() = any(beta_testers))
    and (available_from is null or available_from <= now())));

-- Dossiers cachés au joueur courant : pas encore ouverts, ou en bêta-test sans lui.
create or replace function closed_case_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from case_files
  where (available_from is not null and available_from > now())
     or (beta_testers is not null and cardinality(beta_testers) > 0 and not (coalesce(auth.uid() = any(beta_testers), false)));
$$;
revoke all on function closed_case_ids() from public;
grant execute on function closed_case_ids() to authenticated, anon;
