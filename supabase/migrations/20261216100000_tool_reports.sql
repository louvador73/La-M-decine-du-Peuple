-- Signaler une erreur dans les outils (16/12, demande de Lounis : « la fonctionnalité de signalement pour tous les outils,
-- pas seulement les QCM ») : atlas ECG, Gram + / Gram −, atlas de radiologie, histologie (sein-prostate et digestive),
-- « Pointe l'anomalie ». Même circuit que question_reports : motif + précision, traité par les rédacteurs de l'année
-- de l'UE de l'outil (Admin → Signalements → Outils), 10 pièces à l'auteur quand c'est corrigé, suivi dans « Mes signalements ».
create table if not exists public.tool_reports (
  id uuid primary key default gen_random_uuid(),
  tool text not null check (tool in ('ecg', 'gram', 'radio', 'histo', 'histodig', 'imagerie')),
  item_id text not null check (length(item_id) between 1 and 200),      -- identifiant de l'image, du tracé, du germe, du repère…
  item_label text not null check (length(item_label) between 1 and 300), -- ce que voyait l'étudiant (titre, réponse attendue)
  ue text check (ue is null or length(ue) <= 100),                        -- UE de l'outil, pour les droits des rédacteurs
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason text not null check (reason in ('correction', 'inexact', 'image', 'repere', 'bug', 'autre')),
  comment text check (comment is null or length(comment) <= 1000),
  status text not null default 'ouvert' check (status in ('ouvert', 'corrige', 'rejete')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);

-- Un seul signalement ouvert par joueur et par élément.
create unique index if not exists tool_reports_open_once on public.tool_reports (tool, item_id, user_id) where status = 'ouvert';
create index if not exists tool_reports_status on public.tool_reports (status, created_at);

-- Rédacteur qui peut traiter un signalement d'outil : celui de l'année de l'UE (admin : tout ; outil sans UE connue : admin).
create or replace function public.tool_report_editable(p_ue text) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or exists (select 1 from tags t where t.category = 'UE' and t.name = p_ue and level_editable(t.level));
$$;
revoke execute on function public.tool_report_editable(text) from public, anon;
grant execute on function public.tool_report_editable(text) to authenticated;

alter table public.tool_reports enable row level security;
create policy "signalement outil : envoi" on public.tool_reports for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'ouvert' and resolved_at is null and resolved_by is null);
create policy "signalement outil : lecture" on public.tool_reports for select to authenticated
  using (user_id = (select auth.uid()) or ((select can_edit()) and tool_report_editable(ue)));
create policy "signalement outil : traitement" on public.tool_reports for update to authenticated
  using (tool_report_editable(ue)) with check (tool_report_editable(ue));

-- Même déclencheur que les QCM : resolved_at / resolved_by, et 10 pièces (bonuses « signalement-<id> ») quand c'est corrigé.
drop trigger if exists report_resolved on public.tool_reports;
create trigger report_resolved before update of status on public.tool_reports
  for each row execute function public.report_resolved();

-- Mes signalements : QCM et outils (question_id null pour un outil ; stem = « <outil> · <élément> », ue = UE de l'outil).
create or replace function public.my_reports() returns table (
  id uuid, question_id uuid, reason text, comment text, status text, created_at timestamptz, resolved_at timestamptz,
  stem text, ue text, coins int
) language sql stable security definer set search_path = public as $$
  select * from (
    select r.id, r.question_id, r.reason, r.comment, r.status, r.created_at, r.resolved_at,
      left(regexp_replace(q.stem, '\s+', ' ', 'g'), 160),
      (select t.name from question_tags qt join tags t on t.id = qt.tag_id where qt.question_id = q.id and t.category = 'UE' limit 1),
      (select b.coins from bonuses b where b.user_id = r.user_id and b.id = 'signalement-' || r.id)
    from question_reports r join questions q on q.id = r.question_id
    where r.user_id = (select auth.uid())
    union all
    select r.id, null::uuid, r.reason, r.comment, r.status, r.created_at, r.resolved_at,
      left(case r.tool when 'ecg' then 'Atlas ECG' when 'gram' then 'Gram + ou Gram −' when 'radio' then 'Atlas de radiologie'
        when 'histo' then 'Histologie du sein et de la prostate' when 'histodig' then 'Histologie digestive'
        when 'imagerie' then 'Pointe l''anomalie' else r.tool end || ' · ' || r.item_label, 160),
      r.ue,
      (select b.coins from bonuses b where b.user_id = r.user_id and b.id = 'signalement-' || r.id)
    from tool_reports r
    where r.user_id = (select auth.uid())
  ) x
  order by created_at desc
  limit 200
$$;
revoke execute on function public.my_reports() from anon, public;
grant execute on function public.my_reports() to authenticated;
