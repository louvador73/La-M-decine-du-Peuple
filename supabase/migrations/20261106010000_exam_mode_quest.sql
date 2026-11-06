-- La colle devient le mode examen des QCM (choix avant chaque session) : la quête est renommée.
-- Les réponses gardent attempts.mode = 'colle'.
update public.quests set title = 'Mode examen', description = 'Réponds à 10 QCM en mode examen' where id = 'passage-en-colle';
