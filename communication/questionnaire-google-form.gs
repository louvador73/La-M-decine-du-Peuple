/**
 * Crée le Google Form « Ton avis sur La Médecine du Peuple » (questionnaire après les partiels de novembre 2026).
 * Mode d'emploi : https://script.google.com → Nouveau projet → coller ce fichier → Exécuter (fonction creerQuestionnaire)
 * → autoriser l'accès à Google Forms. Le lien à partager s'affiche dans le « Journal d'exécution ».
 */
function creerQuestionnaire() {
  const form = FormApp.create('Ton avis sur La Médecine du Peuple');
  form.setDescription(
    "Les partiels sont passés : aide-nous à améliorer le site (3 minutes). " +
    "30 pièces offertes sur ton compte pour te remercier (indique ton pseudo). Seules les questions marquées * sont obligatoires.\n— La Médecine du Peuple");
  form.setProgressBar(true);
  form.setCollectEmail(false);

  form.addTextItem().setTitle('Ton pseudo sur le site').setHelpText('Pour recevoir tes 30 pièces.').setRequired(true);

  // 1. Avis général
  form.addSectionHeaderItem().setTitle('Ton avis général');
  form.addScaleItem().setTitle('Quelle note donnes-tu au site ?').setBounds(0, 10).setLabels('Nul', 'Parfait').setRequired(true);
  form.addMultipleChoiceItem().setTitle("Le site t'a-t-il aidé à réviser les partiels ?").setRequired(true)
    .setChoiceValues(['Beaucoup', 'Un peu', 'Pas vraiment', "Je ne l'ai pas utilisé pour réviser"]);
  form.addGridItem().setTitle('Les QCM du site ressemblaient-ils aux questions du partiel ?')
    .setRows(['Infectiologie', 'Cardiologie', 'Médecine légale', 'Santé publique et LCA'])
    .setColumns(['Très proches', 'Assez', 'Peu', 'Pas fait / pas passé']);

  // 2. Chaque fonctionnalité de 1 à 5, avec un commentaire facultatif
  form.addPageBreakItem().setTitle('Note chaque fonctionnalité')
    .setHelpText("De 1 (inutile) à 5 (indispensable). Laisse vide si tu ne l'as pas utilisée. Un commentaire si tu veux.");
  [
    'QCM par matière', 'Annales des profs et annales par sujet', 'Dossiers progressifs', 'Épreuves blanches',
    'Ancrage (révision espacée)', 'Flashcards', 'Fiches de cours et synthèses', 'Outils : atlas ECG, radio, jeu Gram',
    'Jauge « Prêt pour le partiel ? »', 'Parcours', 'Duels et amis', 'Classement et grades', 'Quêtes du jour et série',
    'Boutique', 'Skins', 'Coffres',
  ].forEach(function (f) {
    form.addScaleItem().setTitle(f).setBounds(1, 5).setLabels('Inutile', 'Indispensable');
    form.addParagraphTextItem().setTitle('Commentaire : ' + f.charAt(0).toLowerCase() + f.slice(1) + ' (facultatif)');
  });

  // 3. Choix à faire pour le site
  form.addPageBreakItem().setTitle('Des choix à faire ensemble');
  form.addMultipleChoiceItem().setTitle("Les questions des dossiers progressifs doivent-elles partir dans l'ancrage ?")
    .setHelpText("Une question de dossier sortie de son cas clinique peut être difficile à revoir seule en ancrage.")
    .setChoiceValues(['Oui', 'Non', 'Sans avis']);
  form.addMultipleChoiceItem().setTitle("Les questions de dossiers déjà dans ton ancrage : on les supprime ou on les laisse ?")
    .setChoiceValues(['On les supprime', 'On les laisse', 'Sans avis']);
  form.addMultipleChoiceItem().setTitle('Classement : une saison par mois ou une saison par partiel ?')
    .setChoiceValues([
      'Une saison par mois (comme aujourd\'hui)',
      'Une saison par partiel : on bosse les QCM de la matière jusqu\'au partiel, le gagnant remporte le lot de la matière',
      'Sans avis',
    ]);

  form.addMultipleChoiceItem().setTitle('Prochaine UE Pneumologie-Hématologie : des polys ultra-essentiels ?')
    .setHelpText("On pense créer, d'ici 1 ou 2 semaines, des polys qui vont droit au but, faits à partir des diapos des profs. " +
      "On les continuera si vous les utilisez vraiment et que vous les trouvez utiles. Tu serais favorable ?")
    .setChoiceValues(['Oui, carrément', 'Oui, si ça reste vraiment court', 'Non, je préfère les diapos ou les ronéos', 'Sans avis']);
  form.addParagraphTextItem().setTitle('Ce que tu attendrais de ces polys (facultatif)')
    .setHelpText('Format, longueur, schémas, tableaux, « à retenir »…');

  form.addMultipleChoiceItem().setTitle('La page Parcours (les QCM dans l\'ordre des SEPI, façon Duolingo) : on la garde ou on la change ?')
    .setHelpText("Idée : la remplacer par un parcours façon « passe de combat » des jeux vidéo : l'XP que tu gagnes " +
      "débloque au fil du chemin des skins, des coffres, des pièces…")
    .setChoiceValues([
      'Passe de combat : débloquer des récompenses avec mon XP',
      'Garder le Parcours actuel (les QCM dans l\'ordre des SEPI)',
      'Les deux',
      'Sans avis',
    ]);

  // 4. Si le site devenait payant
  form.addPageBreakItem().setTitle('Si le site devenait en partie payant…')
    .setHelpText("Héberger le site et l'IA qui écrit les QCM coûte chaque mois. Rien n'est décidé : on veut ton avis avant.");
  form.addMultipleChoiceItem().setTitle('Quelle formule te paraîtrait la plus juste ?').setChoiceValues([
    'Freemium : QCM gratuits et illimités ; payant pour les fonctions avancées (ancrage au-delà de 5 QCM, fiches au-delà des premières, atlas et outils comme la radio ou l\'histologie)',
    'Abonnement à 5 € par mois, tout le site',
    '5 € par matière',
    "Je n'utiliserais plus le site s'il devenait payant",
  ]);
  form.addMultipleChoiceItem().setTitle('Combien serais-tu prêt à payer par mois ?')
    .setChoiceValues(['0 €', '2 €', '3 €', '5 €', '8 €', '10 € ou plus']);
  form.addParagraphTextItem().setTitle('Un commentaire sur le prix ? (facultatif)');

  // 5. Pour finir
  form.addPageBreakItem().setTitle('Pour finir');
  form.addParagraphTextItem().setTitle('Une remarque générale, autre chose à nous dire ?');
  form.addScaleItem().setTitle('Conseillerais-tu le site à un ami de ta promo ?').setBounds(0, 10).setLabels('Pas du tout', 'Sans hésiter');

  form.setConfirmationMessage('Merci ! Tes 30 pièces arrivent sur ton compte dans les prochains jours. — La Médecine du Peuple');
  const sheet = SpreadsheetApp.create('Réponses · Ton avis sur La Médecine du Peuple');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  Logger.log('Lien à partager : ' + form.getPublishedUrl());
  Logger.log('Modifier le formulaire : ' + form.getEditUrl());
  Logger.log('Réponses (Google Sheets) : ' + sheet.getUrl());
}
