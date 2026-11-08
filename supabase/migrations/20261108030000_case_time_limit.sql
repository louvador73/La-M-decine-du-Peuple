-- Durée maximale d'une épreuve (minutes) : compte à rebours en mode examen, puis envoi automatique des réponses.
-- Le début est mémorisé dans le navigateur au premier lancement (quitter puis revenir ne remet pas le chrono à zéro).
alter table case_files add column if not exists time_limit_min int;
-- Épreuve blanche de LCA n° 1 : 1 h 30 (demande de Lounis, 08/11).
update case_files set time_limit_min = 90 where id = '00241618-cf2e-4726-931f-d88833b4f08f';
