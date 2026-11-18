// Contenu de l'atlas ECG, calé sur le cours « L'électrocardiogramme normal et pathologique » (UE2, Pr Vanzetto) :
// seules les notions du cours y figurent, avec ses seuils. Les tracés sont dessinés par le site (les images du
// diaporama ne peuvent pas être diffusées). Les cartes avec image (table ecg_cards) s'ajoutent depuis Admin → ECG.

export const ECG_FAMILIES = ["ECG normal", "Hypertrophies", "Troubles de conduction", "Ischémie et nécrose", "Troubles du rythme", "Péricardite et kaliémie"] as const;
export type EcgFamily = (typeof ECG_FAMILIES)[number];

export interface EcgCard {
  id: string;
  family: EcgFamily | string;
  title: string;
  signs: string[];       // signes clés, dans l'ordre où on les cherche
  tip?: string | null;   // à retenir
  trace?: string | null; // tracé dessiné (clé de TRACES)
  image_url?: string | null;
  credit?: string | null; // source de l'image (obligatoire pour une image)
}

export const DRAWN_CARDS: EcgCard[] = [
  // ---------- ECG normal
  { id: "sinus", family: "ECG normal", trace: "sinus", title: "Rythme sinusal normal",
    signs: ["Rythme régulier (RR réguliers)", "Chaque QRS est précédé d'une onde P, chaque P est suivie d'un QRS", "PR constant, < 0,20 s",
      "Fréquence de repos entre 50 et 120/min", "P < 0,10 s et < 2,5 mm ; QRS < 0,08 s ; QTc < 0,40 s"],
    tip: "La référence : compare chaque tracé à celui-ci. Méthode de lecture : rythme, fréquence, P, PR, QRS (axe, durée, Q, hypertrophie), repolarisation (ST, T, QT)." },
  { id: "tachy_sinus", family: "ECG normal", trace: "tachy_sinus", title: "Tachycardie sinusale",
    signs: ["Rythme sinusal : une P avant chaque QRS", "Fréquence de repos > 120/min"] },
  { id: "brady_sinus", family: "ECG normal", trace: "brady_sinus", title: "Bradycardie sinusale",
    signs: ["Rythme sinusal : une P avant chaque QRS", "Fréquence de repos < 50/min"] },

  // ---------- Hypertrophies
  { id: "had", family: "Hypertrophies", trace: "had", title: "Hypertrophie atriale droite",
    signs: ["Onde P ample, pointue : amplitude > 2,5 mm", "Durée de P normale (< 0,10 s)", "À chercher en DII, DIII et V1"] },
  { id: "hag", family: "Hypertrophies", trace: "hag", title: "Hypertrophie atriale gauche",
    signs: ["Onde P large : durée > 0,10 s", "P bifide (en « M »)"] },
  { id: "hvg", family: "Hypertrophies", trace: "hvg", title: "Hypertrophie ventriculaire gauche",
    signs: ["Indice de Sokolow : S en V2 + R en V5 ou V6 > 35 mm", "Normalement < 35 mm"],
    tip: "Peut s'accompagner d'une déviation axiale gauche." },
  { id: "hvd", family: "Hypertrophies", trace: "hvd", title: "Hypertrophie ventriculaire droite",
    signs: ["En V1 : R ≥ S (rapport R/S ≥ 1), alors que normalement R < S", "Déviation axiale droite (> +120°)"] },

  // ---------- Troubles de conduction
  { id: "bsa", family: "Troubles de conduction", trace: "bsa", title: "Bloc sino-atrial",
    signs: ["Bloc dans le nœud sinusal ou entre le nœud sinusal et l'oreillette droite", "Onde P manquante : pause sinusale", "Bradycardie"] },
  { id: "bav1", family: "Troubles de conduction", trace: "bav1", title: "BAV du 1er degré",
    signs: ["Conduction atrioventriculaire ralentie", "PR allongé > 0,20 s", "Chaque P est suivie d'un QRS"] },
  { id: "bav2_m1", family: "Troubles de conduction", trace: "bav2_m1", title: "BAV 2 Mobitz I (Luciani-Wenckebach)",
    signs: ["Bloc intermittent : une P bloquée, non suivie de QRS", "PR qui s'allonge progressivement avant la P bloquée"] },
  { id: "bav2_m2", family: "Troubles de conduction", trace: "bav2_m2", title: "BAV 2 Mobitz II",
    signs: ["Bloc intermittent : une P bloquée, non suivie de QRS", "Sans allongement progressif du PR avant"] },
  { id: "bav3", family: "Troubles de conduction", trace: "bav3", title: "BAV du 3e degré (complet)",
    signs: ["Bloc atrioventriculaire permanent : aucune P n'est conduite", "Dissociation atrioventriculaire complète", "Les P et les QRS battent chacun à leur rythme"] },
  { id: "bbd", family: "Troubles de conduction", trace: "bbd", title: "Bloc de branche droit",
    signs: ["QRS ≥ 0,12 s (complet) ; 0,08 à 0,12 s si incomplet", "Aspect RSR' en V1-V2 (± V3)", "Onde S large en DI, aVL, V5, V6", "Troubles de la repolarisation liés au bloc"] },
  { id: "bbg", family: "Troubles de conduction", trace: "bbg", title: "Bloc de branche gauche",
    signs: ["QRS ≥ 0,12 s (complet) ; 0,08 à 0,12 s si incomplet", "Aspect QS en V1-V2-V3", "R en plateau en DI, aVL, V5, V6, sans onde q", "Troubles de la repolarisation liés au bloc"],
    tip: "Devant un BBG, on arrête l'analyse : la repolarisation n'est plus interprétable." },
  { id: "hbag", family: "Troubles de conduction", trace: "hbag", title: "Hémibloc antérieur gauche",
    signs: ["DI positif, aVF négatif (DII, DIII, aVF négatifs)", "Axe dévié à gauche, au-delà de −45°"],
    tip: "Associé à un BBD, c'est un bloc bifasciculaire ; avec en plus un BAV 1, trifasciculaire : risque élevé de BAV 3 paroxystique." },
  { id: "hbpg", family: "Troubles de conduction", trace: "hbpg", title: "Hémibloc postérieur gauche",
    signs: ["DI négatif, aVF positif (DII, DIII, aVF positifs)", "Axe dévié à droite, au-delà de +120°"] },

  // ---------- Ischémie et nécrose
  { id: "t_neg", family: "Ischémie et nécrose", trace: "t_neg", title: "Ischémie sous-épicardique",
    signs: ["Onde T négative", "Symétrique"] },
  { id: "t_geante", family: "Ischémie et nécrose", trace: "t_geante", title: "Ischémie sous-endocardique",
    signs: ["Onde T positive, géante", "Symétrique"] },
  { id: "st_moins", family: "Ischémie et nécrose", trace: "st_moins", title: "Lésion sous-endocardique",
    signs: ["Sous-décalage du segment ST"],
    tip: "Exemple du cours : sous-décalage pendant une crise d'angor d'effort, qui disparaît après la crise." },
  { id: "st_plus", family: "Ischémie et nécrose", trace: "st_plus", title: "Onde de Pardee (lésion sous-épicardique)",
    signs: ["Sus-décalage du segment ST", "+ onde T positive géante qui l'englobe", "= onde de Pardee"],
    tip: "Onde de Pardee = infarctus du myocarde aigu. Signes directs en face de l'infarctus, miroir à l'opposé." },
  { id: "miroir", family: "Ischémie et nécrose", trace: "miroir", title: "Infarctus inférieur avec miroir",
    signs: ["Signes directs dans les dérivations en face de l'infarctus (inférieur : DII, DIII, aVF)", "Signes en miroir dans les dérivations opposées (sous-décalage)", "Le miroir est facultatif mais spécifique de l'infarctus"],
    tip: "Topographie : V1 = VD et septum ; V2-V4 = antérieur ; V5-V6 = latéral ; DI-aVL = latéral haut ; DII-DIII-aVF = inférieur. Infarctus postérieur : V8-V9, miroir en V1-V2." },
  { id: "q_necrose", family: "Ischémie et nécrose", trace: "q_necrose", title: "Onde Q de nécrose",
    signs: ["Onde Q « profonde et large » = nécrose myocardique", "Durée ≥ 0,04 s ou profondeur ≥ 1/3 du QRS", "Normale : q « petite et fine » (< 0,04 s et < 1/3 du QRS)"] },

  // ---------- Troubles du rythme
  { id: "fa", family: "Troubles du rythme", trace: "fa", title: "Fibrillation atriale",
    signs: ["Rythme atrial anarchique : pas d'onde P", "Réponse ventriculaire irrégulière (arythmie)", "QRS non équidistants et non équipotentiels", "QRS fins (supraventriculaire)"],
    tip: "Réponse lente = brady-arythmie, rapide = tachy-arythmie. Risque majeur des tachycardies atriales : l'embolie." },
  { id: "flutter", family: "Troubles du rythme", trace: "flutter", title: "Flutter atrial",
    signs: ["Circuit de réentrée : oreillettes à 300/min (ondes F en dents de scie)", "Fréquence ventriculaire régulière", "2/1 → QRS à 150/min ; 3/1 → 100/min ; 4/1 → 75/min"],
    tip: "Une tachycardie régulière à 150/min doit faire chercher un flutter 2/1." },
  { id: "esv", family: "Troubles du rythme", trace: "esv", title: "Extrasystole ventriculaire",
    signs: ["QRS prématuré, large (origine ventriculaire, hors des voies de His)", "Pas d'onde P avant", "Isolée ou polymorphe ; en doublet, triplet, salve"] },
  { id: "bigeminisme", family: "Troubles du rythme", trace: "bigeminisme", title: "Bigéminisme ventriculaire",
    signs: ["Alternance : un battement sinusal, une extrasystole ventriculaire", "Trigéminisme : une ESV tous les deux battements sinusaux"] },
  { id: "tv", family: "Troubles du rythme", trace: "tv", title: "Tachycardie ventriculaire",
    signs: ["Tachycardie à QRS larges (origine ventriculaire)", "Régulière", "Pas de lien avec les P"],
    tip: "Arythmie ventriculaire : souvent mal tolérée, risque majeur de mort subite." },
  { id: "torsades", family: "Troubles du rythme", trace: "torsades", title: "Torsades de pointes",
    signs: ["Tachycardie ventriculaire à QRS larges", "QRS qui changent d'amplitude et « tournent » autour de la ligne de base"],
    tip: "Complication de l'hypokaliémie (QT allongé)." },
  { id: "fv", family: "Troubles du rythme", trace: "fv", title: "Fibrillation ventriculaire",
    signs: ["Activité ventriculaire anarchique", "Aucun QRS identifiable"],
    tip: "Risque majeur : mort subite." },
  { id: "asystolie", family: "Troubles du rythme", trace: "asystolie", title: "Asystolie",
    signs: ["Tracé plat", "Aucune activité électrique"] },

  // ---------- Péricardite et kaliémie
  { id: "pericardite", family: "Péricardite et kaliémie", trace: "pericardite", title: "Péricardite",
    signs: ["Sus-décalage du ST concave (vers le haut)", "Diffus : dans toutes les dérivations", "Pas de signe en miroir", "Sous-décalage du segment PQ"],
    tip: "À opposer à l'infarctus : sus-décalage limité à un territoire, avec miroir." },
  { id: "hyperk", family: "Péricardite et kaliémie", trace: "hyperk", title: "Hyperkaliémie",
    signs: ["Ondes T géantes, pointues", "Puis élargissement des QRS"],
    tip: "Évolue vers le bloc sino-atrial et l'asystolie." },
  { id: "hypok", family: "Péricardite et kaliémie", trace: "hypok", title: "Hypokaliémie",
    signs: ["Ondes T plates", "Allongement du QT", "± onde U"],
    tip: "Expose aux arythmies ventriculaires, dont les torsades de pointes." },
];
