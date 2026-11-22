-- Épreuve en plusieurs parties dans un seul dossier (22/11, demande de Lounis : un seul chrono d'1 h pour
-- l'épreuve blanche de cardio = DP 1 + DP 2 + questions isolées). parts = [{"from": 1, "title": "…", "intro": "…"}, …] :
-- chaque partie a son énoncé, affiché au-dessus de ses questions (from = première étape de la partie).
alter table case_files add column if not exists parts jsonb;
comment on column case_files.parts is
  'Parties d''une épreuve : [{from, title, intro}] ; l''énoncé de la partie remplace l''énoncé général au-dessus de ses questions.';
