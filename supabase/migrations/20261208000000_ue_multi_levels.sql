-- 08/12 (demande de Lounis) : une UE peut être partagée entre plusieurs années, écrites « D1,P2 » dans tags.level.
-- Le site le gère dans src/lib/levels.ts (ueLevels / isHiddenLevel). Ici : l'UE « Épidémio » (annale de
-- méthodes en épidémiologie) ouverte aux D1 et aux P2, et create_duel qui accepte une UE à plusieurs années.
-- Appliquée via le connecteur Supabase (execute_sql).
do $$
declare def text;
begin
  def := pg_get_functiondef('public.create_duel(uuid,uuid)'::regprocedure);
  if def like '%t.level <> lvl%' then
    def := replace(def, 't.level <> lvl', 'not (lvl = any(string_to_array(replace(t.level, '' '', ''''), '','')))');
    execute def;
  end if;
end $$;

update tags set level = 'D1,P2' where category = 'UE' and name = 'Épidémio';
