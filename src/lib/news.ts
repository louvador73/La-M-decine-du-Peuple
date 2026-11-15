// Nouveautés du site affichées sur l'accueil, de la plus récente à la plus ancienne.
// `ue` : nom du tag UE concerné ; l'annonce n'est montrée qu'aux étudiants qui voient cette UE.
export interface NewsItem {
  date: string; // AAAA-MM-JJ
  icon: string;
  title: string;
  text: string;
  to?: string;
  ue?: string;
}

export const NEWS: NewsItem[] = [
  { date: "2026-11-13", icon: "▶️", title: "Reprends ta session où tu l'as laissée", to: "/libre",
    text: "Tu quittes une session de QCM en plein milieu (page fermée, appel, pause…) ? Elle t'attend en haut de S'entraîner : « Reprendre où j'en étais », avec tes réponses, même en mode examen." },
  { date: "2026-11-12", icon: "⏯️", title: "Dossiers : reprendre, revoir la correction, refaire", to: "/dossiers",
    text: "Un dossier commencé se reprend là où tu t'étais arrêté (ou se recommence depuis le début). Un dossier terminé garde sa correction : revois tes réponses avec l'explication de chaque proposition, ou refais-le." },
  { date: "2026-11-11", icon: "💊", title: "Nouvel article de LCA : IPP et cancer du pancréas", ue: "LCA", to: "/dossiers",
    text: "16 questions au format du prof sur Kearns 2017 (étude cas-témoins nichée et cohorte rétrospective), corrigées proposition par proposition. L'article est à lire à côté, avec la traduction d'un clic." },
  { date: "2026-11-11", icon: "📄", title: "Article LCA EDN 2026 : partiel blanc sur BEST-CLI", ue: "LCA", to: "/dossiers",
    text: "Un vrai article du NEJM (chirurgie ou endovasculaire dans l'ischémie critique), 23 questions au format des TD, l'article en PDF à côté. Rédigé par Onur GULER avec Claude." },
  { date: "2026-11-15", icon: "🗺️", title: "Le parcours a son onglet", to: "/parcours",
    text: "Ton parcours façon Duolingo (unités, leçons de 10 QCM, couronnes en or 👑) quitte l'accueil et passe dans l'onglet « Parcours », pour garder un accueil léger." },
  { date: "2026-11-11", icon: "🎯", title: "170 QCM d'entraînement au partiel de LCA", ue: "LCA", to: "/dossiers",
    text: "5 articles fictifs au format du partiel (essai émulé, essais randomisés, non-infériorité, cohorte), plus des QCM d'épidémiologie, d'hygiène et de cours, corrigés proposition par proposition. Les QCM d'Onur GULER, merci à lui !" },
  { date: "2026-11-11", icon: "📰", title: "Annales de LCA : ECN, ECNi et partiels de D1", ue: "LCA", to: "/dossiers",
    text: "69 questions pour la veille du partiel : les 2 articles des ECN 2022 (corrigé officiel), REVOLENS (ECNi), le partiel D1 2025 (essai émulé) et la médecine légale 2025-26. Articles en PDF et explication par proposition." },
  { date: "2026-11-10", icon: "⚓", title: "« Pas besoin d'ancrage »", to: "/libre",
    text: "Une erreur d'inattention ? Après un QCM faux, le bouton « Pas besoin d'ancrage » à côté du message d'ancrage empêche ce QCM de revenir en révision. Ta réponse et ton XP comptent quand même." },
  { date: "2026-11-10", icon: "⚔️", title: "Duels en direct", to: "/duels",
    text: "Les défis s'affichent en haut à droite sur toutes les pages. Prêts tous les deux ? Un compte à rebours vous lance en même temps, tu vois l'avancée de ton adversaire en direct, et dès que l'un a fini, le duel s'arrête pour les deux. Le plus rapide met la pression 😈" },
  { date: "2026-11-09", icon: "🗺️", title: "Ton parcours, leçon par leçon", to: "/parcours",
    text: "Nouvelle mise en page : chaque UE devient un parcours par SEPI, en leçons de 10 QCM. Fais-les toutes justes pour les passer en or 👑 et débloquer la suivante." },
  { date: "2026-11-09", icon: "🪪", title: "Cartes joueur et récap du mois", to: "/recap",
    text: "Clique sur un nom au classement pour voir sa carte (niveau, stats, succès). Et ton récap du mois en diapos, à envoyer à tes amis." },
  { date: "2026-11-09", icon: "🏅", title: "Succès à débloquer", to: "/succes",
    text: "21 badges à collectionner (Sniper, Marathonien, Maître du Gram…), dont 5 cachés. Et maintenant : combos, +XP animé et écran de passage de niveau à envoyer à tes amis." },
  { date: "2026-11-09", icon: "⚔️", title: "Tes amis sur l'accueil", to: "/duels",
    text: "Accepte tes demandes d'ami et défie tes amis en un clic, directement depuis l'accueil. Les duels ont aussi leur onglet dans S'entraîner." },
  { date: "2026-11-09", icon: "🦴", title: "Loco : 549 QCM de cours et 12 fiches", ue: "Appareil locomoteur", to: "/libre",
    text: "Les QCM des 12 cours des SEPI 1, 2 et 4 (imagerie, histologie, hanche, genou, marche, rééducation), corrigés proposition par proposition, et les cours en PDF dans Fiches de cours." },
  { date: "2026-11-08", icon: "💚", title: "Supportez-nous", to: "/soutenir",
    text: "Un petit don aide à faire vivre le site, et débloque le cadre exclusif « Soutien »." },
  { date: "2026-11-08", icon: "🦴", title: "Annales d'appareil locomoteur", ue: "Appareil locomoteur", to: "/libre",
    text: "123 questions des examens 2020 à 2025 (histo, rhumato, pharmaco, imagerie, genou, marche), dont un dossier progressif, avec les radios et une explication par proposition." },
  { date: "2026-11-07", icon: "🏆", title: "Épreuve blanche de LCA", ue: "LCA", to: "/dossiers",
    text: "Un article inédit, 19 questions, du dimanche 8 à 14 h au lundi 9 à 14 h. Mode examen chronométré et classement de la promo." },
  { date: "2026-11-07", icon: "🦠", title: "Annales UNESS d'infectio-dermato", ue: "Infectiologie", to: "/dossiers",
    text: "60 questions : 4 dossiers progressifs (grossesse, pneumonie, labo de bactério, CMV) et 25 questions de viro, dermato avec photos et pharmaco." },
  { date: "2026-11-07", icon: "📊", title: "SQI de LCA n°2", ue: "LCA", to: "/libre",
    text: "15 questions : non-infériorité, biais, cas-témoins, tests diagnostiques et hygiène hospitalière, corrigées et expliquées." },
  { date: "2026-11-07", icon: "⚖️", title: "Annales UNESS de LCA", ue: "LCA", to: "/libre",
    text: "15 questions de médecine légale et déontologie (certificats, plaies, autopsie, secret, ordonnances), corrigées et expliquées." },
  { date: "2026-11-06", icon: "📱", title: "L'appli sur ton téléphone",
    text: "Installe La Médecine du Peuple sur ton écran d'accueil : plein écran, icône, ouverture en un geste." },
  { date: "2026-11-06", icon: "⚔️", title: "Les duels arrivent", to: "/duels",
    text: "Ajoute tes amis et défie-les sur 10 QCM, ou envoie un lien de défi à n'importe qui. Le gagnant prend +30 XP." },
  { date: "2026-11-06", icon: "⏱️", title: "La colle devient le mode examen", to: "/libre",
    text: "Avant chaque session de QCM, choisis la correction (directe ou à la fin), le nombre de QCM et le chrono." },
  { date: "2026-11-06", icon: "🔥", title: "Ta série de jours", to: "/boutique?onglet=gels",
    text: "Réponds à 1 QCM par jour pour faire grimper ta série. Un jour de repos ? Un gel de série (boutique) la protège." },
  { date: "2026-11-06", icon: "🦠", title: "Infectio : SEPI 6 et 8", ue: "Infectiologie", to: "/libre",
    text: "65 nouveaux QCM de bactério (respiratoire, tuberculose, urinaire, IST, zoonoses, H. pylori, anaérobies), dont 8 dossiers progressifs." },
  { date: "2026-11-06", icon: "🩻", title: "Quiz de radio : plus de légendes", ue: "Cardiologie", to: "/outils/radio",
    text: "En « Repérer une structure », les légendes sont cachées : seule la coupe utile s'affiche, avec un « ? » sur le repère." },
  { date: "2026-11-05", icon: "📄", title: "TD de LCA 1 à 4", ue: "LCA", to: "/dossiers",
    text: "Les 4 TD en dossiers progressifs, avec le corrigé du prof et l'article en PDF." },
  { date: "2026-11-04", icon: "🩻", title: "Atlas de radiologie", ue: "Cardiologie", to: "/outils/radio",
    text: "121 images des cours du SEPI 3, et un quiz pour repérer les structures ou deviner la pathologie." },
  { date: "2026-11-03", icon: "🦠", title: "Jeu « Gram + ou Gram − »", ue: "Infectiologie", to: "/outils/gram",
    text: "20 bactéries des cours d'infectio : à toi de trouver leur Gram." },
  { date: "2026-11-03", icon: "📝", title: "SQI infectio 2026 et SEPI 1", ue: "Infectiologie", to: "/libre",
    text: "Les 47 questions de la SQI 2026 et 78 QCM sur le SEPI 1 de parasito-mycologie." },
  { date: "2026-11-03", icon: "🔤", title: "Lecteur d'article et vocabulaire", ue: "LCA", to: "/outils/vocabulaire",
    text: "Traduction des mots d'un clic dans les articles de TD, et ta liste de vocabulaire exportable dans Anki." },
  { date: "2026-11-03", icon: "⏭", title: "Passer un QCM, finir une session", to: "/libre",
    text: "Laisse un QCM de côté sans perdre de points, ou arrête quand tu veux et vois ton bilan." },
  { date: "2026-11-02", icon: "❤️", title: "Atlas ECG", ue: "Cardiologie", to: "/outils/ecg",
    text: "33 tracés calés sur le cours, et un mode « Devine » pour t'entraîner à les lire." },
  { date: "2026-11-02", icon: "🚩", title: "Signaler un QCM",
    text: "Une erreur ? Signale-la après la correction : le QCM est mis de côté le temps qu'on le vérifie." },
  { date: "2026-11-02", icon: "🛍️", title: "Boutique de la saison 1", to: "/boutique",
    text: "Avatars La Barrière et Oussama, cadre Stéthoscope. Goggins arrive le 9 novembre." },
  { date: "2026-10-31", icon: "🔬", title: "Dermatologie (SEPI 2)", ue: "Infectiologie", to: "/libre",
    text: "32 QCM, dont 9 sur photo." },
  { date: "2026-10-29", icon: "💊", title: "L'infectiologie arrive", ue: "Infectiologie", to: "/libre",
    text: "Des centaines de QCM par chapitre, la SQI 2024 et les fiches de cours." },
  { date: "2026-10-29", icon: "📚", title: "Annales de cardio 2021 à 2024", ue: "Cardiologie", to: "/libre",
    text: "Les SQI corrigées, avec une explication pour chaque proposition." },
];

// Annonces visibles pour un étudiant qui voit les UE `ueNames`.
export function newsFor(ueNames: Set<string>, items: NewsItem[] = NEWS): NewsItem[] {
  return items.filter((n) => !n.ue || ueNames.has(n.ue));
}
