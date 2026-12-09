-- Filières (09/12, demande de Lounis : « démocratiser LMDP à toutes les filières de santé de la ville »).
-- Un seul site ; chaque promo appartient à une filière, qui donne au site ses couleurs, son logo et son nom :
--   medecine → « La Médecine du Peuple » (vert canard), kine → « Les Kinés du Peuple » (jaune),
--   pharma → « La Pharma du Peuple » (vert).
-- La filière d'un étudiant se déduit de sa promo : aucun profil à modifier.

alter table public.promos
  add column if not exists filiere text not null default 'medecine'
  check (filiere in ('medecine', 'kine', 'pharma'));

comment on column public.promos.filiere is
  'Filière de la promo (medecine, kine, pharma) : thème, logo et nom du site pour ses étudiants.';

-- La promo K3 de kiné (06/12) passe en filière kiné.
update public.promos set filiere = 'kine' where level like 'K%';
