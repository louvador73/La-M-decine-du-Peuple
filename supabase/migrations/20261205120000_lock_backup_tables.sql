-- Tables de sauvegarde lisibles sans connexion (alerte « RLS Disabled in Public » du 05/12) : RLS activée sans
-- politique = plus aucun accès par l'API (postgres et les fonctions SECURITY DEFINER y accèdent toujours).
alter table public.lca_ue_move_20261124 enable row level security;
alter table public.questions_slashes_backup_20261125 enable row level security;
alter table public.cards_backup_20261130 enable row level security;
revoke execute on function public.only_site_accounts() from anon, authenticated, public;
