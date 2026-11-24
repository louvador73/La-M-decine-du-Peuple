-- Site lent (25/11, demande de Lounis) : 36 politiques RLS appelaient auth.uid() pour chaque ligne lue
-- (alerte « auth_rls_initplan » de Supabase). `(select auth.uid())` est évalué une seule fois par requête.
-- Même sens pour chaque politique : seule la forme change. Généré depuis pg_policies le 25/11.
alter policy "ajouter mes tentatives" on public.attempts with check ((user_id = (select auth.uid())));
alter policy "mes tentatives" on public.attempts using ((user_id = (select auth.uid())));
alter policy "mes bonus" on public.bonuses using ((user_id = (select auth.uid())));
alter policy "mes cartes" on public.cards using ((user_id = (select auth.uid()))) with check ((user_id = (select auth.uid())));
alter policy "dossiers lisibles" on public.case_files using ((can_edit() OR (((beta_testers IS NULL) OR (cardinality(beta_testers) = 0) OR ((select auth.uid()) = ANY (beta_testers))) AND ((available_from IS NULL) OR (available_from <= now())))));
alter policy chests_read on public.chests using ((user_id = (select auth.uid())));
alter policy "mes duels" on public.duels using ((((select auth.uid()) = challenger) OR ((select auth.uid()) = opponent)));
alter policy "mon équipement" on public.equipment using ((user_id = (select auth.uid())));
alter policy "retour : envoi" on public.feedback with check (((user_id = (select auth.uid())) AND (status = 'nouveau'::text) AND (reply IS NULL) AND (replied_at IS NULL)));
alter policy "retour : lecture" on public.feedback using (((user_id = (select auth.uid())) OR can_edit()));
alter policy "cartes visibles" on public.flash_cards using ((EXISTS ( SELECT 1
   FROM flash_decks d
  WHERE ((d.id = flash_cards.deck_id) AND ((d.owner IS NULL) OR (d.owner = (select auth.uid())))))));
alter policy "créer un paquet" on public.flash_decks with check (((owner = (select auth.uid())) OR ((owner IS NULL) AND can_edit())));
alter policy "modifier un paquet" on public.flash_decks using (((owner = (select auth.uid())) OR ((owner IS NULL) AND can_edit()))) with check (((owner = (select auth.uid())) OR ((owner IS NULL) AND can_edit())));
alter policy "paquets visibles" on public.flash_decks using (((owner IS NULL) OR (owner = (select auth.uid()))));
alter policy "supprimer un paquet" on public.flash_decks using (((owner = (select auth.uid())) OR ((owner IS NULL) AND can_edit())));
alter policy "mes paquets ajoutés" on public.flash_follows using ((user_id = (select auth.uid()))) with check (((user_id = (select auth.uid())) AND (EXISTS ( SELECT 1
   FROM flash_decks d
  WHERE ((d.id = flash_follows.deck_id) AND (d.owner IS NULL))))));
alter policy "mon historique de flashcards" on public.flash_logs using ((user_id = (select auth.uid())));
alter policy "noter une flashcard" on public.flash_logs with check ((user_id = (select auth.uid())));
alter policy "mes révisions" on public.flash_reviews using ((user_id = (select auth.uid()))) with check ((user_id = (select auth.uid())));
alter policy "mes cartes suspendues" on public.flash_suspended using ((user_id = (select auth.uid()))) with check ((user_id = (select auth.uid())));
alter policy "mes amitiés" on public.friendships using ((((select auth.uid()) = user_a) OR ((select auth.uid()) = user_b)));
alter policy "mon niveau récompensé" on public.level_rewards using ((user_id = (select auth.uid())));
alter policy "profil visible" on public.profiles using (((id = (select auth.uid())) OR is_admin()));
alter policy "mes achats" on public.purchases using ((user_id = (select auth.uid())));
alter policy "mes récompenses" on public.quest_claims using ((user_id = (select auth.uid())));
alter policy "signalement : envoi" on public.question_reports with check (((user_id = (select auth.uid())) AND (status = 'ouvert'::text)));
alter policy "signalement : lecture" on public.question_reports using (((user_id = (select auth.uid())) OR can_edit()));
alter policy "ajouter mes lectures" on public.sheet_reads with check ((user_id = (select auth.uid())));
alter policy "mes lectures" on public.sheet_reads using ((user_id = (select auth.uid())));
alter policy "mes gels" on public.streak_freezes using ((user_id = (select auth.uid())));
alter policy "ajouter mes succès" on public.user_achievements with check ((user_id = (select auth.uid())));
alter policy "mes succès" on public.user_achievements using ((user_id = (select auth.uid())));
alter policy "mon vocabulaire ajout" on public.vocab_words with check ((user_id = (select auth.uid())));
alter policy "mon vocabulaire lecture" on public.vocab_words using ((user_id = (select auth.uid())));
alter policy "mon vocabulaire modif" on public.vocab_words using ((user_id = (select auth.uid()))) with check ((user_id = (select auth.uid())));
alter policy "mon vocabulaire suppression" on public.vocab_words using ((user_id = (select auth.uid())));

-- Classement : work_mem relevé pour que le regroupement des réponses du mois (≈ 90 000 lignes, par joueur, QCM et jour)
-- ne déborde plus sur disque (« Disk Usage: 3632kB » dans le plan du 25/11).
alter function public.leaderboard(text, text) set work_mem = '16MB';
