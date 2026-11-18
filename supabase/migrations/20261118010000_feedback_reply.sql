-- Réponse de l'équipe à un retour : écrite par un rédacteur (Admin → Retours), lue par l'inscrit dans « Mes retours ».
alter table public.feedback add column if not exists reply text check (reply is null or length(btrim(reply)) between 1 and 2000);
alter table public.feedback add column if not exists replied_at timestamptz;

-- Un inscrit ne peut pas s'écrire lui-même une réponse : à l'envoi, pas de réponse.
-- (La mise à jour reste réservée aux rédacteurs par la politique « retour : traitement ».)
drop policy if exists "retour : envoi" on public.feedback;
create policy "retour : envoi" on public.feedback for insert to authenticated
  with check (user_id = auth.uid() and status = 'nouveau' and reply is null and replied_at is null);
