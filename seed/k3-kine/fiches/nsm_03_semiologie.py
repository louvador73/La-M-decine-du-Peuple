FILE = "nsm-03-semiologie-motrice.html"
UE = "Anatomie NSM"
TITLE = "Sémiologie des lésions du système moteur"
SUB = "Séquence 4 · syndrome pyramidal, extrapyramidal, neurogène périphérique, myasthénique, myogène ; syndromes lobaires, thalamique et alternes"
SRC = "TD e-learning « Sémiologie des lésions du système moteur » (Dr A. Robin) et synthèse étudiante de la séquence 4"
DEF = "Devant un déficit moteur, on cherche le niveau de l'atteinte : 1er motoneurone (syndrome pyramidal), noyaux gris centraux (extrapyramidal), 2e motoneurone (neurogène périphérique), jonction neuromusculaire (myasthénique) ou muscle (myogène)."
SECTIONS = [
 ("Syndrome pyramidal (1er motoneurone)", [
  "Paralysie **flasque** à la phase aiguë, puis **hypertonie élastique** (spasticité) des fléchisseurs du MS et extenseurs du MI.",
  "ROT **vifs, diffusés, polycinétiques** ; signe de **Hoffmann** (main), clonus rotulien, trépidation épileptoïde du pied.",
  "Signe de **Babinski** (extension lente et majestueuse) ; réflexes cutanés abdominaux **abolis**.",
  "**Pas d'atrophie, pas de fasciculations** ; marche en **fauchage** (extension du MI, varus équin) ; dissociation automatico-volontaire.",
  "Attention aux **troubles de déglutition**."]),
 ("Topographie du syndrome pyramidal", ("table", ["Siège", "Tableau"], [
  ["Cortex", "Hémiplégie controlatérale **non proportionnelle** (brachio-faciale ou crurale) ± troubles sensitifs"],
  ["Capsule interne", "Hémiplégie **motrice pure proportionnelle**"],
  ["Tronc cérébral", "**Syndrome alterne** : nerf crânien **homolatéral** + hémiplégie **controlatérale**"],
  ["Moelle cervicale", "Tétraplégie / tétraparésie"],
  ["Moelle dorsale ou lombaire", "Paraplégie / paraparésie"]])),
 ("Central ou périphérique ?", ("table", ["", "Central (pyramidal)", "Périphérique (neurogène)"], [
  ["Distribution", "Homonculus : hémi-, tétra-, paraparésie", "Racine, plexus, nerf"],
  ["Marche", "Fauchage", "**Steppage**"],
  ["Atrophie / fasciculations", "Absentes", "Présentes"],
  ["ROT", "Vifs, diffusés, polycinétiques", "Faibles ou **abolis**"],
  ["Tonus", "Augmenté (spasticité)", "Diminué (flasque)"],
  ["Babinski / RCA", "Babinski +, RCA abolis", "RCA préservés (sauf déficit sensitif)"]])),
 ("Syndrome extrapyramidal (parkinsonien)", [
  ("Akinésie / bradykinésie / hypokinésie", "amimie, micrographie, hypophonie, dysphagie, marche à petits pas, festination, **freezing**, perte du ballant du bras"),
  ("Rigidité", "hypertonie **plastique** « en tuyau de plomb », **roue dentée**, attitude en flexion"),
  ("Tremblement de repos", "lent (4 à 6 Hz), aggravé par le calcul mental et les émotions, **diminue à l'initiation du mouvement**"),
  "Atteinte des noyaux gris centraux, **substance noire** (dopamine) ++."]),
 ("Réflexes ostéo-tendineux", ("table", ["Réflexe", "Muscle", "Réponse", "Racine"], [
  ["Rotulien", "Quadriceps", "Extension du genou", "**L4**"],
  ["Achilléen", "Triceps sural", "Extension du pied", "**S1**"],
  ["Bicipital", "Biceps", "Flexion du coude", "C6 (C5-C6)"],
  ["Tricipital", "Triceps", "Extension du coude", "**C7**"],
  ["Stylo-radial", "Brachio-radial (long supinateur)", "Flexion-supination", "C6"],
  ["Ulnaire (ulno-pronateur)", "Pronateurs", "Pronation", "C8"]])),
 ("Neurogène, myasthénique, myogène", [
  ("Neurogène périphérique", "2e motoneurone ; parésie, ROT abolis, hypotonie, amyotrophie ; **steppage** = paralysie des releveurs (nerf fibulaire comprimé contre la tête de la fibula)"),
  ("Myasthénique", "jonction neuromusculaire ; **fatigabilité** : ptosis, diplopie, troubles de la phonation et de la déglutition, chute de la tête, membres proximaux ; test à l'**anticholinestérasique**, ENMG = **décrément** à la stimulation répétitive"),
  ("Myogène", "déficit des **ceintures** : marche **dandinante**, scapula ailée, faciès myopathique ; amyotrophie ou **pseudo-hypertrophie** ; réflexe myotonique à la percussion")]),
 ("Syndromes lobaires", [
  ("Rolandique", "hémiplégie et déficit sensitif controlatéraux ; crises **bravais-jacksonniennes** (marche le long de l'homonculus)"),
  ("Frontal", "inertie, **apathie** sans tristesse, défaut d'inhibition (orbitofrontal), troubles de la planification (dorsolatéral)"),
  ("Pariétal", "déficit sensitif controlatéral, astéréognosie, extinction, **héminégligence** (droit ++), main étrangère, quadranopsie **inférieure**, **apraxies**"),
  ("Temporal", "aphasie de Wernicke (gauche), agnosie auditive, quadranopsie **supérieure**, amnésie antérograde (2 hippocampes)"),
  ("Occipital", "hémianopsie latérale homonyme controlatérale, cécité corticale, agnosies visuelles")]),
 ("Syndromes alternes du tronc cérébral", [
  ("Weber (mésencéphale)", "III homolatéral (ptosis, mydriase, œil dévié) + **hémiplégie controlatérale**"),
  ("Wallenberg (bulbe)", "V, IX, X homolatéraux (déglutition, hypoesthésie de la face), Claude Bernard-Horner et syndrome cérébelleux **homolatéraux** + hypoesthésie **thermo-algique controlatérale** du tronc et des membres")]),
]
TRAPS = [
 "Hémiplégie proportionnelle pure = capsule interne ; non proportionnelle = cortex.",
 "Steppage = périphérique (releveurs) ; fauchage = central (pyramidal).",
 "Tremblement parkinsonien = de repos, il diminue au mouvement volontaire (≠ tremblement d'action).",
]
RETENIR = [
 "Pyramidal : spasticité, ROT vifs, Babinski, pas d'amyotrophie.",
 "Périphérique : ROT abolis, hypotonie, amyotrophie, fasciculations.",
 "Myasthénie : fatigabilité (ptosis, diplopie), décrément à l'ENMG ; myopathie : ceintures, marche dandinante.",
 "Rotulien L4, achilléen S1, tricipital C7, bicipital et stylo-radial C6.",
]
