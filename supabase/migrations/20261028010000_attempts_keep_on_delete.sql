-- Supprimer un QCM ne doit plus effacer les réponses des joueurs, donc leur XP.
-- On retire la clé étrangère (et sa suppression en cascade) : la réponse garde l'identifiant du QCM disparu.
-- Les identifiants sont des UUID jamais réutilisés ; le site ignore déjà les réponses dont le QCM n'existe plus
-- (statistiques, ancrage) tout en les comptant dans l'XP, la série et le classement.
alter table public.attempts drop constraint if exists attempts_question_id_fkey;
