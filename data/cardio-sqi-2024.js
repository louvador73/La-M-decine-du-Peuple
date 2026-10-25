// Banque de QCM — UE 2 Cardio — annale SQI 2024.
// Réponses : corrigé de l'annale. Explications : rédigées par Claude, à vérifier avec le cours.
// Pour ajouter une annale : créer un fichier sur ce modèle et l'inclure dans index.html.
window.QCM_BANK = (window.QCM_BANK || []).concat([
  {
    id: "sqi24-q1", ue: "Cardio", source: "SQI 2024", num: 1,
    notion: "Pharmacologie cardiovasculaire",
    stem: "Concernant les médicaments anti-arythmiques :",
    options: {
      A: "La flécaïne est contre-indiquée chez l'insuffisant cardiaque",
      B: "L'amiodarone peut induire des pneumopathies interstitielles",
      C: "L'amiodarone peut induire des hypothyroïdies",
      D: "La lidocaïne agit uniquement à l'étage ventriculaire",
      E: "Les inhibiteurs calciques agissent uniquement à l'étage ventriculaire"
    },
    answer: ["A", "B", "C", "D"],
    why: {
      A: "Classe IC : effet inotrope négatif et pro-arythmogène sur cardiopathie structurelle (essai CAST).",
      B: "Toxicité pulmonaire classique de l'amiodarone, à surveiller.",
      C: "Riche en iode : dysthyroïdies dans les deux sens (hypo et hyper).",
      D: "Classe IB : action sur le tissu ventriculaire (arythmies ventriculaires).",
      E: "Faux : vérapamil et diltiazem (classe IV) agissent surtout sur le nœud sinusal et le nœud AV (étage supraventriculaire)."
    }
  },
  {
    id: "sqi24-q2", ue: "Cardio", source: "SQI 2024", num: 2,
    notion: "Pharmacologie cardiovasculaire",
    stem: "Les antagonistes des récepteurs AT1 de l'angiotensine peuvent induire :",
    options: {
      A: "Une hypotension orthostatique",
      B: "Une hypocalcémie",
      C: "Une insuffisance rénale aiguë",
      D: "Une hyperkaliémie",
      E: "Une fœtotoxicité"
    },
    answer: ["A", "C", "D", "E"],
    why: {
      A: "Effet vasodilatateur, surtout chez le sujet âgé ou déplété.",
      B: "Faux : pas d'effet sur la calcémie.",
      C: "Baisse de la pression de filtration (vasodilatation de l'artériole efférente), surtout si sténose des artères rénales ou hypovolémie.",
      D: "Baisse de l'aldostérone → rétention de potassium.",
      E: "Contre-indiqués aux 2e et 3e trimestres (atteinte rénale fœtale)."
    }
  },
  {
    id: "sqi24-q3", ue: "Cardio", source: "SQI 2024", num: 3,
    notion: "Pathologie artérielle périphérique",
    stem: "Concernant l'ischémie aiguë (de membre), quelle(s) est (sont) la (les) proposition(s) exacte(s) ?",
    options: {
      A: "Elle est due à une thrombose veineuse fémorale aiguë",
      B: "Elle justifie une désobstruction en urgence",
      C: "Un déficit sensitivo-moteur de la jambe ischémique est un marqueur de gravité",
      D: "Elle est très douloureuse",
      E: "Elle nécessite un angioscanner injecté pour son diagnostic"
    },
    answer: ["B", "C", "D"],
    why: {
      A: "Faux : c'est une occlusion artérielle aiguë (embolie ou thrombose artérielle).",
      B: "Urgence de revascularisation : le pronostic du membre est en jeu.",
      C: "Le déficit sensitivo-moteur signe une ischémie sévère et menaçante.",
      D: "Douleur brutale et intense : c'est l'un des « 5 P » (pain, pallor, pulselessness, paresthesia, paralysis).",
      E: "Faux : le diagnostic est clinique ; l'imagerie ne doit pas retarder la revascularisation."
    }
  },
  {
    id: "sqi24-q4", ue: "Cardio", source: "SQI 2024", num: 4,
    notion: "Pathologie artérielle périphérique",
    stem: "Concernant l'index de pression systolique à la cheville (IPS), quelle(s) est (sont) la (les) proposition(s) exacte(s) ?",
    options: {
      A: "C'est le rapport de la pression mesurée à la cheville sur la pression humérale",
      B: "La valeur normale de l'IPS n'est pas la même sur les 2 jambes",
      C: "Un IPS < 0,9 définit une artériopathie des membres inférieurs",
      D: "Les pressions se mesurent avec un stéthoscope",
      E: "L'IPS est augmenté en cas de médiacalcose"
    },
    answer: ["A", "C", "E"],
    why: {
      A: "IPS = PAS cheville / PAS humérale (la plus haute des deux bras).",
      B: "Faux : mêmes normes des deux côtés (environ 0,9 à 1,3).",
      C: "Définition de l'AOMI.",
      D: "Faux : on mesure avec une sonde doppler de poche.",
      E: "Artères calcifiées et incompressibles → IPS faussement élevé (> 1,3). Dans l'annale : « argumenté », lu comme « augmenté »."
    }
  },
  {
    id: "sqi24-q5", ue: "Cardio", source: "SQI 2024", num: 5,
    notion: "Pathologie artérielle périphérique",
    stem: "Concernant l'exploration vasculaire par doppler et échographie, quelle(s) est (sont) la (les) proposition(s) exacte(s) ?",
    options: {
      A: "Le flux artériel fémoral normal comporte une composante diastolique",
      B: "En cas de sténose artérielle serrée (> 60 %), il existe une accélération des flux en regard de la sténose",
      C: "Le diagnostic de thrombose veineuse repose sur l'incompressibilité de la veine en échographie",
      D: "Un doppler veineux normal montre un reflux veineux dans les veines saphènes lors de la compression du mollet",
      E: "L'artériopathie du diabétique touche préférentiellement les artères de jambe"
    },
    answer: ["A", "B", "C", "E"],
    why: {
      A: "Flux triphasique normal : pic systolique, reflux protodiastolique, puis flux antérograde en diastole.",
      B: "Même débit dans une lumière réduite → hausse des vitesses.",
      C: "Critère diagnostique principal de la TVP.",
      D: "Faux : un reflux traduit une insuffisance valvulaire veineuse (pathologique).",
      E: "Atteinte distale, sous-poplitée, typique du diabète."
    }
  },
  {
    id: "sqi24-q6", ue: "Cardio", source: "SQI 2024", num: 6,
    notion: "Coronaropathie et explorations",
    stem: "Parmi les examens suivants, lesquels permettent de dépister l'ischémie myocardique ?",
    options: {
      A: "Le scanner coronaire",
      B: "La scintigraphie myocardique couplée à l'effort",
      C: "L'IRM de perfusion avec stress pharmacologique",
      D: "L'échographie d'effort",
      E: "L'épreuve d'effort"
    },
    answer: ["B", "C", "D", "E"],
    why: {
      A: "Faux : examen anatomique (sténoses, calcifications), il ne montre pas l'ischémie, qui est fonctionnelle.",
      B: "Test fonctionnel : défaut de perfusion à l'effort.",
      C: "Test fonctionnel : défaut de perfusion sous stress.",
      D: "Test fonctionnel : trouble de la cinétique segmentaire à l'effort.",
      E: "Test fonctionnel : modifications ECG et symptômes à l'effort."
    }
  },
  {
    id: "sqi24-q7", ue: "Cardio", source: "SQI 2024", num: 7,
    notion: "Coronaropathie et explorations",
    stem: "Que montre cette image de cathétérisme cardiaque ?",
    image: "img/sqi24-q7-coronarographie.jpg",
    options: {
      A: "L'artère coronaire gauche",
      B: "L'artère coronaire droite",
      C: "Une thrombose coronaire complète",
      D: "Une sténose coronaire",
      E: "Une insuffisance mitrale"
    },
    answer: ["B", "D"],
    why: {
      A: "Faux : on ne voit pas de tronc commun qui se divise en IVA et circonflexe.",
      B: "Trajet en « C » dans le sillon auriculo-ventriculaire droit.",
      C: "Faux : le vaisseau reste opacifié en aval, il n'y a pas d'occlusion.",
      D: "Rétrécissement localisé de la lumière.",
      E: "Faux : une IM se voit en ventriculographie gauche ou en échographie, pas en coronarographie."
    }
  },
  {
    id: "sqi24-q8", ue: "Cardio", source: "SQI 2024", num: 8,
    notion: "Coronaropathie et explorations",
    stem: "Le cathétérisme cardiaque droit permet :",
    options: {
      A: "De calculer le débit cardiaque",
      B: "De mesurer un gradient de pression de rétrécissement aortique",
      C: "De mesurer la réserve coronaire (FFR)",
      D: "De mettre en évidence une hypertension artérielle pulmonaire",
      E: "D'estimer la pression capillaire pulmonaire"
    },
    answer: ["A", "D", "E"],
    why: {
      A: "Par thermodilution ou méthode de Fick.",
      B: "Faux : le gradient aortique se mesure par cathétérisme gauche (artériel).",
      C: "Faux : la FFR se mesure pendant une coronarographie (voie artérielle).",
      D: "Examen de référence pour le diagnostic d'HTAP (PAPm mesurée).",
      E: "Pression capillaire bloquée (PAPO), reflet de la pression de l'OG."
    }
  },
  {
    id: "sqi24-q9", ue: "Cardio", source: "SQI 2024", num: 9,
    notion: "Sémiologie cardiovasculaire",
    stem: "Parmi les signes cliniques suivants, lesquels sont des signes d'insuffisance cardiaque droite ?",
    options: {
      A: "Râles crépitants aux bases pulmonaires",
      B: "Œdèmes des membres inférieurs",
      C: "Ascite",
      D: "Turgescence jugulaire",
      E: "Hépatalgie"
    },
    answer: ["B", "C", "D", "E"],
    why: {
      A: "Faux : congestion pulmonaire, signe d'insuffisance cardiaque gauche.",
      B: "Congestion systémique : œdèmes déclives, bilatéraux, blancs, mous, prenant le godet.",
      C: "Congestion systémique.",
      D: "Hausse de la pression veineuse centrale (+ reflux hépato-jugulaire).",
      E: "Foie cardiaque congestif, douloureux (surtout à l'effort)."
    }
  },
  {
    id: "sqi24-q10", ue: "Cardio", source: "SQI 2024", num: 10,
    notion: "Sémiologie cardiovasculaire",
    stem: "Quelles sont les caractéristiques du souffle de sténose aortique ?",
    options: {
      A: "Temps : télésystolique",
      B: "Irradiations : carotides",
      C: "Tonalité : basse fréquence",
      D: "Forme : il augmente jusqu'à un pic puis diminue (forme en losange)",
      E: "Localisation : foyer mitral"
    },
    answer: ["B", "D"],
    why: {
      A: "Faux : souffle mésosystolique éjectionnel (il débute après B1).",
      B: "Irradiation classique vers les carotides.",
      C: "Faux : souffle rude, râpeux, plutôt aigu ; le souffle grave typique est le roulement diastolique du rétrécissement mitral.",
      D: "Crescendo-decrescendo (losangique).",
      E: "Faux : foyer aortique (2e espace intercostal droit)."
    }
  },
  {
    id: "sqi24-q11", ue: "Cardio", source: "SQI 2024", num: 11,
    notion: "Biomarqueurs cardiaques",
    stem: "Concernant les marqueurs de nécrose myocardique :",
    options: {
      A: "La troponine cardiaque augmente dans le sang uniquement en cas de nécrose myocardique",
      B: "En cas de nécrose myocardique, la troponine cardiaque est synthétisée en excès pour réparer le tissu nécrosé",
      C: "La troponine cardiaque est un marqueur présentant une forte valeur prédictive positive pour l'infarctus du myocarde",
      D: "La troponine cardiaque est un marqueur de nécrose myocardique dont la sensibilité ne cesse d'être améliorée par les entreprises du diagnostic",
      E: "Il est recommandé de refaire le dosage de la troponine cardiaque quelques heures après le premier pour améliorer la performance diagnostique"
    },
    answer: ["D", "E"],
    why: {
      A: "Faux : elle augmente aussi dans la myocardite, l'embolie pulmonaire, le sepsis, l'insuffisance rénale chronique, etc.",
      B: "Faux : elle est libérée par les cardiomyocytes lésés, pas synthétisée pour réparer.",
      C: "Faux : spécifique du myocarde mais pas de l'IDM, donc VPP limitée ; sa force est surtout sa VPN.",
      D: "Dosages hypersensibles (troponine hs) de plus en plus sensibles.",
      E: "Cinétique (algorithmes H0/H1 ou H0/H3) : améliore le diagnostic."
    }
  },
  {
    id: "sqi24-q12", ue: "Cardio", source: "SQI 2024", num: 12,
    notion: "Biomarqueurs cardiaques",
    stem: "Concernant les marqueurs de dysfonction myocardique :",
    options: {
      A: "Un bon marqueur de dysfonction myocardique doit être très précoce (sensible)",
      B: "Le NT-proBNP agit sur des récepteurs à plusieurs endroits de l'organisme pour diminuer la charge cardiaque",
      C: "Le NT-proBNP est une protéine plus petite que le proBNP",
      D: "Les seuils d'exclusion et d'inclusion du marqueur NT-proBNP dépendent du poids du patient",
      E: "Le marqueur BNP est moins stable dans le sang que le NT-proBNP"
    },
    answer: ["C", "E"],
    why: {
      A: "Faux : la précocité est le critère des marqueurs de nécrose ; un marqueur de dysfonction doit surtout refléter la sévérité (stress pariétal). À vérifier avec la formulation du cours.",
      B: "Faux : c'est le BNP qui est actif (natriurèse, vasodilatation) ; le NT-proBNP est un fragment inactif.",
      C: "Le proBNP (108 acides aminés) est clivé en BNP (32) et NT-proBNP (76).",
      D: "Faux : les seuils dépendent surtout de l'âge (et de la fonction rénale), pas du poids.",
      E: "Demi-vie du BNP d'environ 20 min, contre 1 à 2 h pour le NT-proBNP."
    }
  },
  {
    id: "sqi24-q13", ue: "Cardio", source: "SQI 2024", num: 13,
    notion: "Échocardiographie",
    stem: "L'image A est prise en systole en mode doppler couleur. L'image B est prise en mode doppler continu dans la même incidence, le capteur doppler étant placé dans l'axe du flux mitral. Quelle(s) proposition(s) concernant l'interprétation de ces images est (sont) exacte(s) ?",
    image: "img/sqi24-q13-echo.jpg",
    options: {
      A: "Le flux couleur sur l'image A objective une insuffisance mitrale",
      B: "La cavité contenant le flux couleur dans l'image A est le ventricule droit",
      C: "Le spectre doppler positif sur l'image B correspond au flux transmitral de remplissage ventriculaire gauche",
      D: "Le spectre doppler négatif sur l'image B correspond à un rétrécissement aortique",
      E: "Le spectre doppler négatif sur l'image B correspond à une insuffisance mitrale"
    },
    answer: ["A", "C", "E"],
    why: {
      A: "Jet régurgitant en systole, du VG vers l'OG.",
      B: "Faux : c'est l'oreillette gauche (coupe apicale 4 cavités).",
      C: "Ondes E et A diastoliques qui se dirigent vers la sonde apicale.",
      D: "Faux : on est dans l'axe du flux mitral, pas aortique.",
      E: "Flux systolique à haute vitesse qui s'éloigne de la sonde, vers l'OG."
    }
  },
  {
    id: "sqi24-q14", ue: "Cardio", source: "SQI 2024", num: 14,
    notion: "Échocardiographie",
    stem: "Quelle(s) proposition(s) s'applique(nt) à la mesure de la fraction d'éjection du ventricule gauche (FEVG) par échocardiographie transthoracique ? (VTS = volume télésystolique VG ; VTD = volume télédiastolique VG)",
    options: {
      A: "FEVG = VTS / VTD",
      B: "FEVG = (VTD − VTS) / VTD",
      C: "FEVG = (VTS − VTD) / VTS",
      D: "Sa valeur normale est de 0,60 ± 0,05 (ou 60 % ± 5 %)",
      E: "Toutes les autres propositions sont fausses"
    },
    answer: ["B", "D"],
    why: {
      A: "Faux : VTS / VTD est la fraction du volume qui reste dans le VG, pas celle qui est éjectée.",
      B: "Volume d'éjection systolique rapporté au VTD.",
      C: "Faux : formule inversée (le résultat serait négatif).",
      D: "Valeur normale retenue dans ce cours.",
      E: "Faux : B et D sont exactes."
    }
  },
  {
    id: "sqi24-q15", ue: "Cardio", source: "SQI 2024", num: 15,
    notion: "ECG",
    stem: "Quelle(s) proposition(s) s'applique(nt) à l'interprétation de ce tracé ECG ?",
    image: "img/sqi24-q15-ecg.jpg",
    options: {
      A: "Bloc sino-atrial",
      B: "Bloc atrio-ventriculaire du 1er degré",
      C: "Bloc atrio-ventriculaire du 2e degré type Luciani-Wenckebach",
      D: "Bloc atrio-ventriculaire du 2e degré type Mobitz II",
      E: "Bloc atrio-ventriculaire du 3e degré"
    },
    answer: ["C"],
    why: {
      A: "Faux : dans un BSA, l'onde P est absente (pause sans P).",
      B: "Faux : BAV 1 = PR constant > 200 ms, toutes les P sont conduites.",
      C: "Le PR s'allonge progressivement jusqu'à une onde P bloquée, puis le cycle recommence.",
      D: "Faux : Mobitz II = P bloquée brutalement, sans allongement préalable du PR.",
      E: "Faux : BAV 3 = dissociation atrio-ventriculaire complète."
    }
  },
  {
    id: "sqi24-q16", ue: "Cardio", source: "SQI 2024", num: 16,
    notion: "ECG",
    stem: "Quelle(s) proposition(s) concernant l'électrocardiogramme de l'infarctus du myocarde est (sont) exacte(s) ?",
    options: {
      A: "Le premier signe à apparaître est une augmentation d'amplitude de l'onde T",
      B: "La phase aiguë est caractérisée par un sus-décalage du segment ST dans le territoire de la nécrose",
      C: "Un sous-décalage en miroir dans les dérivations opposées à celles de la nécrose est un signe spécifique d'infarctus",
      D: "L'onde Q de nécrose disparaît dans les 3 mois suivant l'infarctus",
      E: "La présence d'un bloc de branche gauche est pathognomonique d'un infarctus du myocarde"
    },
    answer: ["A", "B", "C"],
    why: {
      A: "Onde T géante, ample et pointue (ischémie sous-endocardique hyperaiguë).",
      B: "Lésion sous-épicardique : sus-ST convexe, systématisé.",
      C: "Le miroir distingue le ST+ de l'IDM d'une péricardite ou d'une repolarisation précoce.",
      D: "Faux : l'onde Q persiste en général (séquelle).",
      E: "Faux : un BBG n'est jamais pathognomonique ; un BBG récent dans un contexte de douleur thoracique se prend en charge comme un ST+."
    }
  },
  {
    id: "sqi24-q17", ue: "Cardio", source: "SQI 2024", num: 17,
    notion: "ECG",
    stem: "La correspondance entre dérivations enregistrées et territoires myocardiques explorés est fondamentale pour le diagnostic topographique des infarctus. Quelle(s) proposition(s) est (sont) exacte(s) ?",
    options: {
      A: "V1-V2 explorent le territoire du septum interventriculaire",
      B: "V3-V4 explorent la paroi antérieure du ventricule gauche",
      C: "D2-D3-aVF explorent la paroi latérale haute du ventricule gauche",
      D: "V5-V6 explorent la paroi latérale du ventricule gauche",
      E: "aVR explore le ventricule droit"
    },
    answer: ["A", "B", "D"],
    why: {
      A: "Territoire septal.",
      B: "Territoire antérieur (apical).",
      C: "Faux : D2-D3-aVF = paroi inférieure ; latéral haut = D1-aVL.",
      D: "Territoire latéral bas.",
      E: "Faux : le VD s'explore par les dérivations droites (V3R, V4R)."
    }
  },
  {
    id: "sqi24-q18", ue: "Cardio", source: "SQI 2024", num: 18,
    notion: "Pharmacologie cardiovasculaire",
    stem: "Le furosémide :",
    options: {
      A: "Induit des hypernatrémies",
      B: "Induit des hyperkaliémies",
      C: "Induit des hypercalcémies",
      D: "Induit des hyperuricémies",
      E: "Induit des hyperglycémies"
    },
    answer: ["A", "D", "E"],
    why: {
      A: "Urine hypotonique (perte d'eau libre) → possible hypernatrémie, contrairement aux thiazidiques qui donnent des hyponatrémies.",
      B: "Faux : hypokaliémie (diurétique hypokaliémiant).",
      C: "Faux : hypercalciurie → tendance à l'hypocalcémie ; ce sont les thiazidiques qui donnent des hypercalcémies.",
      D: "Compétition avec la sécrétion tubulaire d'acide urique.",
      E: "Effet métabolique (moins marqué qu'avec les thiazidiques)."
    }
  },
  {
    id: "sqi24-q19", ue: "Cardio", source: "SQI 2024", num: 19,
    notion: "Pharmacologie cardiovasculaire",
    stem: "Concernant les médicaments anticoagulants :",
    options: {
      A: "Les héparines de bas poids moléculaire s'accumulent en cas d'insuffisance rénale",
      B: "Les anticoagulants oraux directs comme le rivaroxaban sont source de multiples interactions avec l'alimentation",
      C: "Les antivitamines K sont source de nombreuses interactions médicamenteuses",
      D: "Les anticoagulants oraux directs comme le rivaroxaban nécessitent des contrôles biologiques d'activité anticoagulante",
      E: "Tous les médicaments anticoagulants exposent au risque d'hémorragie"
    },
    answer: ["A", "C", "E"],
    why: {
      A: "Élimination rénale : contre-indiquées en curatif si la clairance est < 30 mL/min.",
      B: "Faux : peu d'interactions alimentaires (contrairement aux AVK et à la vitamine K).",
      C: "Métabolisme par le CYP2C9 et forte liaison protéique → nombreuses interactions.",
      D: "Faux : pas de surveillance biologique de routine.",
      E: "Risque commun à tous les anticoagulants."
    }
  },
  {
    id: "sqi24-q20", ue: "Cardio", source: "SQI 2024", num: 20,
    notion: "Physiologie cardiovasculaire",
    stem: "À propos de la vasomotricité :",
    options: {
      A: "C'est une propriété que l'on ne retrouve que dans le système artériel",
      B: "Une augmentation de débit dans une artériole provoque une vasodilatation",
      C: "Une stimulation sympathique augmente le volume du système vasculaire",
      D: "La noradrénaline entraîne une élévation des résistances artérielles systémiques",
      E: "Toutes les autres propositions sont fausses"
    },
    answer: ["B", "D"],
    why: {
      A: "Faux : les veines ont aussi une vasomotricité (veinoconstriction, rôle de réservoir).",
      B: "Vasodilatation flux-dépendante : le cisaillement libère du NO.",
      C: "Faux : la veinoconstriction sympathique diminue la capacitance, donc le volume du lit vasculaire.",
      D: "Effet α1 vasoconstricteur.",
      E: "Faux : B et D sont exactes."
    }
  },
  {
    id: "sqi24-q21", ue: "Cardio", source: "SQI 2024", num: 21,
    notion: "Physiologie cardiovasculaire",
    stem: "À propos du contrôle de la volémie chez l'homme, quelles sont les propositions vraies ?",
    options: {
      A: "La volémie totale est en moyenne de 80 mL/kg",
      B: "Une augmentation du volume de l'oreillette droite provoque une augmentation de la diurèse",
      C: "L'angiotensine II inhibe la sécrétion d'hormone antidiurétique (ADH)",
      D: "Une augmentation brutale de la volémie par perfusion veineuse augmente la pression artérielle",
      E: "Toutes les autres propositions sont fausses"
    },
    answer: ["A", "B", "D"],
    why: {
      A: "Environ 70 à 80 mL/kg (environ 5 L chez l'adulte).",
      B: "Étirement auriculaire → sécrétion d'ANP et baisse de l'ADH (réflexe de Gauer-Henry).",
      C: "Faux : l'angiotensine II stimule l'ADH et la soif.",
      D: "Hausse du retour veineux → hausse du débit cardiaque et de la PA.",
      E: "Faux : A, B et D sont exactes."
    }
  },
  {
    id: "sqi24-q22", ue: "Cardio", source: "SQI 2024", num: 22,
    notion: "Pathologie artérielle périphérique",
    stem: "Monsieur V. se présente à votre consultation. À gauche, vous retrouvez un souffle fémoral et un pouls poplité faible, et vous ne percevez pas les pouls tibial postérieur et pédieux. Quelle est la lésion la plus probable ?",
    options: {
      A: "Une sténose aortique",
      B: "Une occlusion iliaque gauche",
      C: "Une sténose iliaque gauche",
      D: "Une occlusion fémorale gauche",
      E: "Une sténose fémorale gauche"
    },
    answer: ["E"],
    why: {
      A: "Faux : l'atteinte serait bilatérale.",
      B: "Faux : le pouls fémoral serait aboli.",
      C: "Faux : la lésion se situe en aval de l'aine.",
      D: "Faux : une occlusion ne « souffle » pas, et le pouls poplité serait aboli.",
      E: "Souffle (flux turbulent) au niveau fémoral et pouls poplité encore perçu : lésion fémorale non occlusive."
    }
  },
  {
    id: "sqi24-q23", ue: "Cardio", source: "SQI 2024", num: 23,
    notion: "Imagerie thoracique",
    stem: "Cette patiente est hospitalisée aux urgences pour essoufflement. Quelle(s) réponse(s) est (sont) correcte(s) concernant cette radiographie thoracique ?",
    image: "img/sqi24-q23-radio.jpg",
    options: {
      A: "Fils de sternotomie",
      B: "Cardiomégalie",
      C: "Pneumonie de la base droite",
      D: "Lignes septales",
      E: "Épanchement pleural droit"
    },
    answer: ["A", "B", "D", "E"],
    why: {
      A: "Cerclages métalliques médians : antécédent de chirurgie cardiaque.",
      B: "Rapport cardiothoracique > 0,5.",
      C: "Faux : pas de foyer alvéolaire systématisé ; le tableau est celui d'une surcharge.",
      D: "Lignes de Kerley B : œdème interstitiel.",
      E: "Comblement du cul-de-sac droit. L'ensemble évoque une insuffisance cardiaque gauche décompensée."
    }
  }
]);
