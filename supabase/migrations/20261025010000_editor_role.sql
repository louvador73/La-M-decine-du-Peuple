-- Rôle « rédacteur » (editor) : gère le contenu (QCM, images, tags, banques, import)
-- mais pas les comptes, qui restent réservés aux admins.

alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('user', 'editor', 'admin'));

create or replace function public.can_edit()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('editor', 'admin'));
$$;

alter policy "banques admin" on public.banks using (public.can_edit()) with check (public.can_edit());
alter policy "tags admin" on public.tags using (public.can_edit()) with check (public.can_edit());
alter policy "qcm admin" on public.questions using (public.can_edit()) with check (public.can_edit());
alter policy "tags de qcm admin" on public.question_tags using (public.can_edit()) with check (public.can_edit());

alter policy "images admin ajout" on storage.objects with check (bucket_id = 'qcm-images' and public.can_edit());
alter policy "images admin modif" on storage.objects using (bucket_id = 'qcm-images' and public.can_edit());
alter policy "images admin suppression" on storage.objects using (bucket_id = 'qcm-images' and public.can_edit());
