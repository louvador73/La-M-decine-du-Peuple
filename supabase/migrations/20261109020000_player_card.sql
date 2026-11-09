-- Carte joueur (09/11, demande de Lounis) : en cliquant sur un joueur (classement, amis), on voit son avatar,
-- son niveau, ses statistiques et ses succès. Visible pour soi, sa promo et ses amis.

-- Succès débloqués (calculés dans le navigateur du joueur, enregistrés pour être montrés sur sa carte).
create table public.user_achievements (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (id ~ '^[a-z0-9-]{2,30}$'),
  unlocked_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.user_achievements enable row level security;
create policy "mes succès" on public.user_achievements for select to authenticated using (user_id = auth.uid());
create policy "ajouter mes succès" on public.user_achievements for insert to authenticated with check (user_id = auth.uid());

-- Le classement renvoie aussi l'identifiant de chaque joueur (pour ouvrir sa carte).
do $$
declare def text := pg_get_functiondef('public.leaderboard(text,text)'::regprocedure);
begin
  if position('title text, color text)' in def) = 0 or position('frame, title, color' || chr(10) || '  from scored' in def) = 0 then
    raise exception 'leaderboard() : motif introuvable';
  end if;
  def := replace(def, 'title text, color text)', 'title text, color text, player_id uuid)');
  def := replace(def, 'frame, title, color' || chr(10) || '  from scored', 'frame, title, color, id' || chr(10) || '  from scored');
  drop function public.leaderboard(text, text);
  execute def;
end $$;
revoke execute on function public.leaderboard(text, text) from public, anon;
grant execute on function public.leaderboard(text, text) to authenticated;

create or replace function public.player_card(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  p public.profiles;
  month_start timestamptz := date_trunc('month', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris';
  result jsonb;
begin
  select * into p from public.profiles where id = p_user;
  if me is null or p.id is null then return null; end if;
  -- Soi-même, un admin, la même promo, ou un ami.
  if not (p.id = me or public.is_admin()
    or (p.leaderboard_visible and p.promo_id is not null and p.promo_id = (select promo_id from public.profiles where id = me))
    or exists (select 1 from public.friendships f where f.accepted
      and f.user_a = least(me, p.id) and f.user_b = greatest(me, p.id))) then
    return null;
  end if;

  with att as (
    select a.question_id, a.score, a.created_at from public.attempts a where a.user_id = p.id
  ),
  ue as (
    select t.name, count(*) as n from att
    join public.question_tags qt on qt.question_id = att.question_id
    join public.tags t on t.id = qt.tag_id and t.category = 'UE'
    group by t.name order by n desc limit 1
  ),
  duel as (
    select count(*) filter (where finished_at is not null) as played,
           count(*) filter (where winner = p.id) as won,
           coalesce(sum(case when finished_at is null then 0 when winner = p.id then 30 when winner is null then 10 else 5 end), 0) as xp
    from public.duels where p.id in (challenger, opponent)
  )
  select jsonb_build_object(
    'id', p.id,
    'name', coalesce(nullif(p.display_name, ''), p.username),
    'promo', (select name from public.promos where id = p.promo_id),
    'is_me', p.id = me,
    'friend', (select case when f.accepted then 'ami' when f.requested_by = me then 'envoyée' else 'reçue' end
               from public.friendships f where f.user_a = least(me, p.id) and f.user_b = greatest(me, p.id)),
    'since', p.created_at,
    'xp', (select coalesce(sum(10 + round(10 * score)), 0) from att)
          + (select coalesce(sum(xp), 0) from public.quest_claims where user_id = p.id)
          + (select xp from duel),
    'answers', (select count(*) from att),
    'perfect', (select count(*) from att where score >= 1),
    'month_answers', (select count(*) from att where created_at >= month_start),
    'active_days', (select count(distinct (created_at at time zone 'Europe/Paris')::date) from att),
    'favorite_ue', (select name from ue),
    'duels_played', (select played from duel),
    'duels_won', (select won from duel),
    'frame', e.frame, 'title', e.title, 'color', e.color,
    'achievements', coalesce((select jsonb_agg(ua.id order by ua.unlocked_at) from public.user_achievements ua where ua.user_id = p.id), '[]'::jsonb)
  ) into result
  from (select 1) x left join public.equipment e on e.user_id = p.id;
  return result;
end;
$$;

revoke execute on function public.player_card(uuid) from public, anon;
grant execute on function public.player_card(uuid) to authenticated;
