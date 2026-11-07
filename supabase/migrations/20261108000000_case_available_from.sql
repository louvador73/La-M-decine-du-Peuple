-- Épreuves blanches : un dossier progressif peut n'ouvrir qu'à une date donnée (« article inédit »).
-- Tant que la date n'est pas passée, ni le dossier ni ses questions ne sont lisibles par un étudiant :
-- le verrou est côté serveur (RLS), pas seulement dans l'interface, sinon le sujet fuiterait par l'API.
alter table case_files add column if not exists available_from timestamptz;
-- Fin de l'épreuve : le classement ne compte que les réponses données entre available_from et available_until.
alter table case_files add column if not exists available_until timestamptz;

comment on column case_files.available_from is
  'Date d''ouverture du dossier. NULL = ouvert. Tant qu''elle est future, le dossier et ses questions sont invisibles (sauf rédacteurs).';

-- Dossiers : masqués avant l'heure d'ouverture.
drop policy if exists "dossiers lisibles" on case_files;
create policy "dossiers lisibles" on case_files for select
  using (available_from is null or available_from <= now() or can_edit());

-- Questions : une question rattachée à un dossier non encore ouvert est masquée elle aussi.
-- La liste des dossiers fermés est lue par une fonction SECURITY DEFINER : lue directement dans la règle,
-- elle passerait elle-même par la RLS de case_files, qui cache justement ces dossiers, et reviendrait vide.
create or replace function closed_case_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from case_files where available_from is not null and available_from > now();
$$;
revoke all on function closed_case_ids() from public;
grant execute on function closed_case_ids() to authenticated, anon;

drop policy if exists "qcm lisibles" on questions;
create policy "qcm lisibles" on questions for select
  using (case_id is null or can_edit() or case_id not in (select closed_case_ids()));

create index if not exists case_files_available_from_idx on case_files (available_from) where available_from is not null;

-- Classement d'une épreuve : seules les réponses données pendant la fenêtre comptent, et la PREMIÈRE tentative de chaque joueur sur chaque question compte
-- (une épreuve blanche se fait une fois), départage au temps mis entre la première et la dernière réponse.
-- Seuls les joueurs ayant répondu à toutes les questions sont classés.
create or replace function case_ranking(p_case uuid)
returns table (username text, display_name text, promo text, score numeric, total int, seconds int, finished_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  with cf as (select available_from, available_until from case_files where id = p_case),
  qs as (
    select id from questions where case_id = p_case
  ),
  firsts as (
    -- première réponse de chaque joueur à chaque question du dossier
    select distinct on (a.user_id, a.question_id)
      a.user_id, a.question_id, a.score, a.created_at
    from attempts a
    join qs on qs.id = a.question_id, cf
    where (cf.available_from is null or a.created_at >= cf.available_from)
      and (cf.available_until is null or a.created_at <= cf.available_until)
    order by a.user_id, a.question_id, a.created_at
  ),
  agg as (
    select f.user_id,
           sum(f.score)::numeric as score,
           count(*)::int as answered,
           greatest(extract(epoch from (max(f.created_at) - min(f.created_at)))::int, 0) as seconds,
           max(f.created_at) as finished_at
    from firsts f
    group by f.user_id
  )
  select p.username,
         coalesce(p.display_name, p.username) as display_name,
         pr.name as promo,
         agg.score,
         (select count(*)::int from qs) as total,
         agg.seconds,
         agg.finished_at
  from agg
  join profiles p on p.id = agg.user_id
  left join promos pr on pr.id = p.promo_id
  where p.leaderboard_visible
    and agg.answered = (select count(*) from qs)
  order by agg.score desc, agg.seconds asc, agg.finished_at asc;
$$;

revoke all on function case_ranking(uuid) from public;
grant execute on function case_ranking(uuid) to authenticated;
