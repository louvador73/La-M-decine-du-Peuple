// Contenu de l'atlas ECG : les cartes dessinées par le site. Les cartes avec image (cours, internet)
// sont en base (table ecg_cards) et s'ajoutent depuis Admin → ECG.

export const ECG_FAMILIES = ["Rythme sinusal", "Troubles du rythme", "Troubles de conduction", "Ischémie et ioniques"] as const;
export type EcgFamily = (typeof ECG_FAMILIES)[number];

export interface EcgCard {
  id: string;
  family: EcgFamily | string;
  title: string;
  signs: string[];       // signes clés, dans l'ordre où on les cherche
  tip?: string | null;   // piège ou réflexe à retenir
  trace?: string | null; // tracé dessiné (clé de TRACES)
  image_url?: string | null;
  credit?: string | null; // source de l'image (obligatoire pour une image)
}

export const DRAWN_CARDS: EcgCard[] = [
  { id: "sinus", family: "Rythme sinusal", trace: "sinus", title: "Rythme sinusal normal",
    signs: ["Une onde P avant chaque QRS, un QRS après chaque P", "PR constant entre 120 et 200 ms", "QRS fins (< 120 ms)", "Fréquence entre 60 et 100/min"],
    tip: "La référence : compare chaque tracé à celui-ci." },
  { id: "tachy_sinus", family: "Rythme sinusal", trace: "tachy_sinus", title: "Tachycardie sinusale",
    signs: ["Rythme sinusal (P avant chaque QRS)", "Fréquence > 100/min", "QRS fins, réguliers"],
    tip: "Cherche la cause : fièvre, douleur, anémie, hypovolémie, hyperthyroïdie…" },
  { id: "brady_sinus", family: "Rythme sinusal", trace: "brady_sinus", title: "Bradycardie sinusale",
    signs: ["Rythme sinusal (P avant chaque QRS)", "Fréquence < 60/min", "PR normal et constant"],
    tip: "Physiologique chez le sportif ; penser aux bêtabloquants." },
  { id: "fa", family: "Troubles du rythme", trace: "fa", title: "Fibrillation atriale",
    signs: ["Pas d'onde P", "Ligne de base trémulante (ondes f)", "RR irrégulier (« irrégulièrement irrégulier »)", "QRS fins"],
    tip: "Le trouble du rythme le plus fréquent : penser au risque embolique (CHA₂DS₂-VASc)." },
  { id: "flutter", family: "Troubles du rythme", trace: "flutter", title: "Flutter atrial",
    signs: ["Ondes F en dents de scie, régulières, vers 300/min", "Pas de retour à la ligne isoélectrique", "Conduction souvent 2:1 : QRS réguliers à 150/min"],
    tip: "Une tachycardie régulière à 150/min doit faire chercher un flutter 2:1." },
  { id: "esa", family: "Troubles du rythme", trace: "esa", title: "Extrasystole atriale",
    signs: ["Onde P' prématurée, de forme différente de la P sinusale", "QRS fin, identique aux autres", "Repos non compensateur"] },
  { id: "esv", family: "Troubles du rythme", trace: "esv", title: "Extrasystole ventriculaire",
    signs: ["QRS prématuré, large (> 120 ms) et déformé", "Pas d'onde P avant", "Onde T de sens opposé au QRS", "Repos compensateur"] },
  { id: "tv", family: "Troubles du rythme", trace: "tv", title: "Tachycardie ventriculaire",
    signs: ["Tachycardie à QRS larges (> 120 ms)", "Régulière, souvent 150 à 250/min", "Dissociation atrioventriculaire"],
    tip: "Toute tachycardie à QRS larges est une TV jusqu'à preuve du contraire : urgence." },
  { id: "torsades", family: "Troubles du rythme", trace: "torsades", title: "Torsades de pointes",
    signs: ["TV polymorphe à QRS larges", "Les QRS changent d'amplitude et « tournent » autour de la ligne de base", "Sur QT long"],
    tip: "Penser hypokaliémie, hypomagnésémie et médicaments allongeant le QT." },
  { id: "fv", family: "Troubles du rythme", trace: "fv", title: "Fibrillation ventriculaire",
    signs: ["Ondulations anarchiques, rapides, d'amplitude variable", "Aucun QRS identifiable"],
    tip: "Arrêt cardiaque : choc électrique externe immédiat." },
  { id: "asystolie", family: "Troubles du rythme", trace: "asystolie", title: "Asystolie",
    signs: ["Tracé plat", "Aucune activité électrique"],
    tip: "Vérifier les électrodes et le gain avant de conclure. Rythme non choquable." },
  { id: "bav1", family: "Troubles de conduction", trace: "bav1", title: "BAV du 1er degré",
    signs: ["PR allongé (> 200 ms)", "PR constant", "Chaque P est suivie d'un QRS"] },
  { id: "bav2_m1", family: "Troubles de conduction", trace: "bav2_m1", title: "BAV 2 Mobitz I (Luciani-Wenckebach)",
    signs: ["PR qui s'allonge progressivement", "Jusqu'à une P bloquée (non suivie de QRS)", "Puis le cycle recommence"],
    tip: "Bloc souvent nodal, en général bénin." },
  { id: "bav2_m2", family: "Troubles de conduction", trace: "bav2_m2", title: "BAV 2 Mobitz II",
    signs: ["PR constant", "Une P brutalement bloquée, sans allongement préalable"],
    tip: "Bloc infra-nodal : risque d'évolution vers le BAV complet, indication de pacemaker." },
  { id: "bav3", family: "Troubles de conduction", trace: "bav3", title: "BAV du 3e degré (complet)",
    signs: ["P régulières et QRS réguliers, sans aucun lien entre eux", "Fréquence des P > fréquence des QRS", "QRS d'échappement, souvent larges et lents"],
    tip: "Urgence : risque de syncope (Adams-Stokes) et d'arrêt." },
  { id: "st_plus", family: "Ischémie et ioniques", trace: "st_plus", title: "Sus-décalage du ST (lésion sous-épicardique)",
    signs: ["ST sus-décalé, convexe vers le haut", "Englobant l'onde T : onde de Pardee", "Dans un territoire systématisé, avec miroir"],
    tip: "Douleur thoracique + sus-décalage persistant = SCA ST+ : reperfusion en urgence." },
  { id: "hyperk", family: "Ischémie et ioniques", trace: "hyperk", title: "Hyperkaliémie",
    signs: ["Ondes T amples, pointues, symétriques", "Puis élargissement des QRS, aplatissement des P"],
    tip: "Urgence vitale si signes ECG : gluconate de calcium en premier." },
];
