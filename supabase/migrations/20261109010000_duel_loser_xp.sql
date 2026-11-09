-- Duels (09/11, demande de Lounis) : le perdant gagne quand même 5 XP pour avoir participé
-- (gagnant +30, égalité parfaite +10 chacun, perdant +5). Même calcul dans le classement (leaderboard)
-- et sur l'accueil (my_duel_xp) : on reprend leur définition en remplaçant seulement la part du perdant.
do $$
declare f regprocedure;
begin
  foreach f in array array['public.leaderboard(text,text)'::regprocedure, 'public.my_duel_xp()'::regprocedure] loop
    if position('else 0 end' in pg_get_functiondef(f)) = 0 then
      raise exception 'Motif introuvable dans %', f;
    end if;
    execute replace(pg_get_functiondef(f), 'else 0 end', 'else 5 end');
  end loop;
end $$;
