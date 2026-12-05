-- Années ouvertes en plus de celle de la promo (05/12, demande de Lounis : une P2 souhaite lire le contenu D1).
-- Accordées au cas par cas par un admin, en SQL. Pas de politique UPDATE sur profiles : un étudiant ne peut pas se les donner.
alter table public.profiles add column if not exists extra_levels text[] not null default '{}';
