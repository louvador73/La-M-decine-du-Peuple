NUM = 3
TITLE = "Bactériologie : hémocultures, staphylocoques, streptocoques et endocardite"
SUB = "Archives (3.p-1, 2025-2026) et retrans 2026-2027 (3/sp-2). Trois cas cliniques : septicémie à SARM sur cathéter, érysipèle, endocardite à streptocoque D."
SECTIONS = [
 dict(title="Hémocultures : prélèvement et laboratoire", items=[
  ("Volume", "bactériémie souvent < 1 bactérie/mL : **40 à 60 mL** au total, **4 à 6 flacons en une seule fois** (2 à 3 paires aérobie + anaérobie), 8 à 10 mL par flacon"),
  ("Ordre", "antisepsie de la peau → désinfection de l'opercule juste avant → ponction et remplissage → identification au lit"),
  ("Laboratoire", "incubation à 37 °C en **automate** (détection du CO2), premières positivités en 12-14 h, jusqu'à 5 jours ; flacon positif → **Gram** + subculture → identification (**MALDI-TOF**) et antibiogramme"),
  ("Endocardite", "bactériémie continue : **2 paires en une fois**, indépendamment des pics fébriles ; prévenir le labo (incubation prolongée) ; //Coxiella// non cultivable → sérologie"),
 ]),
 dict(title="Staphylocoques", items=[
  ("Gram", "cocci Gram + **en amas** (streptocoques et entérocoques : en chaînettes ; //Neisseria// : cocci Gram −)"),
  ("Identification", "**catalase +** (strepto : −) ; **coagulase +** = //S. aureus// ; MALDI-TOF"),
  ("Pénicillinase", "90 % des staphylocoques : résistants à la pénicilline G, sensibles à l'oxacilline (péni M)"),
  ("SARM", "gène //mecA// → **PLP2a** de faible affinité ; détecté par la **céfoxitine** (sensible si ≥ 22 mm) ; résistant à toutes les bêta-lactamines ; BMR : **précautions contact** (chambre seule, hygiène des mains, surblouse, **pas de masque**)"),
  ("Infection sur cathéter", "culture quantitative du cathéter (≥ 1 000 UFC/mL) ou hémocultures différentielles (cathéter positif > 2 h avant la périphérie) ; l'écouvillonnage de surface ne sert à rien"),
  ("Nosocomiale", "absente à l'admission, apparue après au moins 48 h"),
 ]),
 dict(title="Streptocoques", kind="dx", items=[
  ("Hémolyse (gélose au sang frais)", "**bêta** = totale, halo clair (strepto A, B…) ; **alpha** = partielle, verdâtre (pneumocoque, //viridans//) ; **gamma** = absente ; la gélose chocolat (sang cuit, facteur X) ne permet pas de la lire"),
  ("Groupage de Lancefield", "polysaccharide C de la paroi (A, B, C, G…) ; agglutination de latex anti-A = //S. pyogenes//"),
  ("Optochine", "distingue le **pneumocoque** (sensible) des autres streptocoques alpha-hémolytiques"),
  ("Aminosides", "**résistance naturelle de bas niveau** (pas de chaîne respiratoire) = phénotype sauvage ; synergie avec les bêta-lactamines"),
  ("Pièges du « jeu des erreurs »", "angine = strepto A (pas //S. aureus//) ; protéine M = strepto A (protéine A = //S. aureus//) ; portage nasal de //S. aureus// ≈ 30 % ; strepto B = dépistage pendant la grossesse ; PVL = //S. aureus// ; résistance aux C3G = entérocoque"),
 ]),
 dict(title="Endocardite infectieuse", items=[
  ("Mécanisme", "germe greffé sur un endocarde lésé, une prothèse ou une valve native (toxicomane) : **végétations** (biofilm), risque d'emboles"),
  ("Diagnostic", "hémocultures + **échographie** (ETT ± ETO) ; sérologies si hémocultures négatives"),
  ("Germes", "//viridans// (bucco-dentaire), **strepto D //bovis//** (digestif : chercher une lésion colique → **coloscopie**), entérocoque (urinaire, digestif), //S. aureus// (valve native, aigu, cutané, cœur droit du toxicomane), staphylocoques à coagulase négative (prothèse), HACCEK, champignons, //Coxiella//"),
  ("Traitement", "bactéricide, synergique, prolongé ; **CMI** des bêta-lactamines pour adapter posologie et durée"),
 ]),
]
RETENIR = [
 "Hémocultures : 40 à 60 mL, 4 à 6 flacons d'un coup ; endocardite : 2 paires en une fois, prévenir le labo.",
 "SARM : céfoxitine < 22 mm ; précautions contact, pas de masque.",
 "Bêta-hémolyse = halo clair ; optochine = pneumocoque ; strepto D (bovis) → coloscopie.",
]
