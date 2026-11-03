// Jeu « Gram + ou Gram − » : bactéries dont la coloration de Gram est sans ambiguïté.
// Écartées volontairement : mycobactéries (BAAR), Mycoplasma (sans paroi), Chlamydia, Rickettsia, spirochètes.

export type Gram = "+" | "-";

export interface Germ { name: string; gram: Gram; shape: string }

export const GERMS: Germ[] = [
  // Gram +
  { name: "Staphylococcus aureus", gram: "+", shape: "Cocci en amas (grappes de raisin)" },
  { name: "Staphylococcus epidermidis", gram: "+", shape: "Cocci en amas" },
  { name: "Staphylococcus saprophyticus", gram: "+", shape: "Cocci en amas" },
  { name: "Streptococcus pyogenes", gram: "+", shape: "Cocci en chaînettes (streptocoque du groupe A)" },
  { name: "Streptococcus agalactiae", gram: "+", shape: "Cocci en chaînettes (streptocoque du groupe B)" },
  { name: "Streptococcus pneumoniae", gram: "+", shape: "Diplocoques lancéolés (pneumocoque)" },
  { name: "Enterococcus faecalis", gram: "+", shape: "Cocci en diplocoques ou courtes chaînettes" },
  { name: "Enterococcus faecium", gram: "+", shape: "Cocci en diplocoques ou courtes chaînettes" },
  { name: "Listeria monocytogenes", gram: "+", shape: "Petit bacille" },
  { name: "Bacillus anthracis", gram: "+", shape: "Grand bacille sporulé (charbon)" },
  { name: "Bacillus cereus", gram: "+", shape: "Grand bacille sporulé" },
  { name: "Clostridioides difficile", gram: "+", shape: "Bacille anaérobie sporulé" },
  { name: "Clostridium tetani", gram: "+", shape: "Bacille anaérobie sporulé (tétanos)" },
  { name: "Clostridium botulinum", gram: "+", shape: "Bacille anaérobie sporulé (botulisme)" },
  { name: "Clostridium perfringens", gram: "+", shape: "Bacille anaérobie (gangrène gazeuse)" },
  { name: "Corynebacterium diphtheriae", gram: "+", shape: "Bacille (diphtérie)" },
  { name: "Cutibacterium acnes", gram: "+", shape: "Bacille anaérobie" },
  { name: "Actinomyces israelii", gram: "+", shape: "Bacille anaérobie ramifié" },
  { name: "Nocardia asteroides", gram: "+", shape: "Bacille ramifié" },
  { name: "Streptococcus mutans", gram: "+", shape: "Cocci en chaînettes" },
  // Gram −
  { name: "Escherichia coli", gram: "-", shape: "Bacille (entérobactérie)" },
  { name: "Klebsiella pneumoniae", gram: "-", shape: "Bacille (entérobactérie)" },
  { name: "Proteus mirabilis", gram: "-", shape: "Bacille (entérobactérie)" },
  { name: "Enterobacter cloacae", gram: "-", shape: "Bacille (entérobactérie)" },
  { name: "Serratia marcescens", gram: "-", shape: "Bacille (entérobactérie)" },
  { name: "Citrobacter freundii", gram: "-", shape: "Bacille (entérobactérie)" },
  { name: "Salmonella Typhi", gram: "-", shape: "Bacille (entérobactérie, fièvre typhoïde)" },
  { name: "Shigella flexneri", gram: "-", shape: "Bacille (entérobactérie)" },
  { name: "Yersinia pestis", gram: "-", shape: "Bacille (peste)" },
  { name: "Pseudomonas aeruginosa", gram: "-", shape: "Bacille non fermentant (pyocyanique)" },
  { name: "Acinetobacter baumannii", gram: "-", shape: "Coccobacille non fermentant" },
  { name: "Stenotrophomonas maltophilia", gram: "-", shape: "Bacille non fermentant" },
  { name: "Neisseria meningitidis", gram: "-", shape: "Diplocoques en grains de café (méningocoque)" },
  { name: "Neisseria gonorrhoeae", gram: "-", shape: "Diplocoques en grains de café (gonocoque)" },
  { name: "Moraxella catarrhalis", gram: "-", shape: "Diplocoques" },
  { name: "Haemophilus influenzae", gram: "-", shape: "Petit coccobacille" },
  { name: "Bordetella pertussis", gram: "-", shape: "Petit coccobacille (coqueluche)" },
  { name: "Legionella pneumophila", gram: "-", shape: "Bacille (légionellose)" },
  { name: "Helicobacter pylori", gram: "-", shape: "Bacille spiralé (incurvé)" },
  { name: "Campylobacter jejuni", gram: "-", shape: "Bacille incurvé (en S, « ailes de mouette »)" },
  { name: "Vibrio cholerae", gram: "-", shape: "Bacille incurvé (choléra)" },
  { name: "Pasteurella multocida", gram: "-", shape: "Coccobacille (morsures animales)" },
  { name: "Brucella melitensis", gram: "-", shape: "Petit coccobacille (brucellose)" },
  { name: "Francisella tularensis", gram: "-", shape: "Petit coccobacille (tularémie)" },
  { name: "Bacteroides fragilis", gram: "-", shape: "Bacille anaérobie" },
];
