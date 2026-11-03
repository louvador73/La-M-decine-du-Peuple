-- PDF de l'article étudié dans un dossier (TD de LCA), stocké dans le bucket privé « fiches ».
alter table public.case_files add column if not exists article_path text;
