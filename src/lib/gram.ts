// Jeu « Gram + ou Gram − » : uniquement les bactéries citées dans les cours de bactériologie d'infectio D1
// (Drive d'Amine, MÉDECINE/DERMATOLOGIE-INFECTIOLOGIE/D1/COURS) : SEPI 3 (staphylocoques et streptocoques,
// bactériémies, endocardites), SEPI 6 (infections urinaires, respiratoires, de la femme enceinte, IST)
// et SEPI 12 (antibiotiques, résistance).
// Écartées car leur coloration de Gram n'est pas utilisable : mycobactéries (BAAR), Treponema, Chlamydia,
// Mycoplasma, Ureaplasma, Coxiella, Tropheryma, et Gardnerella (Gram variable).

export type Gram = "+" | "-";

export interface Germ { name: string; gram: Gram; shape: string; sepi: string }

export const GERMS: Germ[] = [
  // Gram +
  { name: "Staphylococcus aureus", gram: "+", shape: "Cocci en amas (grappes de raisin)", sepi: "SEPI 3" },
  { name: "Staphylococcus epidermidis", gram: "+", shape: "Cocci en amas (staphylocoque à coagulase négative)", sepi: "SEPI 3" },
  { name: "Staphylococcus saprophyticus", gram: "+", shape: "Cocci en amas (cystite de la femme jeune)", sepi: "SEPI 3" },
  { name: "Streptococcus pyogenes", gram: "+", shape: "Cocci en chaînettes (streptocoque du groupe A)", sepi: "SEPI 3" },
  { name: "Streptococcus agalactiae", gram: "+", shape: "Cocci en chaînettes (streptocoque du groupe B)", sepi: "SEPI 3" },
  { name: "Streptococcus dysgalactiae", gram: "+", shape: "Cocci en chaînettes (groupes C et G)", sepi: "SEPI 3" },
  { name: "Streptococcus pneumoniae", gram: "+", shape: "Diplocoques lancéolés (pneumocoque)", sepi: "SEPI 3" },
  { name: "Streptococcus gallolyticus", gram: "+", shape: "Cocci en chaînettes (ex-S. bovis, endocardite)", sepi: "SEPI 3" },
  { name: "Streptococcus mutans", gram: "+", shape: "Cocci en chaînettes (streptocoque oral, carie)", sepi: "SEPI 3" },
  { name: "Enterococcus faecalis", gram: "+", shape: "Cocci en diplocoques ou courtes chaînettes", sepi: "SEPI 3" },
  { name: "Enterococcus faecium", gram: "+", shape: "Cocci en diplocoques ou courtes chaînettes", sepi: "SEPI 3" },
  { name: "Aerococcus urinae", gram: "+", shape: "Cocci en amas ou tétrades", sepi: "SEPI 6" },
  { name: "Listeria monocytogenes", gram: "+", shape: "Petit bacille (listériose de la femme enceinte)", sepi: "SEPI 6" },
  { name: "Corynebacterium diphtheriae", gram: "+", shape: "Bacille (diphtérie)", sepi: "SEPI 6" },
  { name: "Corynebacterium urealyticum", gram: "+", shape: "Bacille (infection urinaire)", sepi: "SEPI 6" },
  { name: "Lactobacillus spp.", gram: "+", shape: "Bacille (flore vaginale et urétrale)", sepi: "SEPI 6" },
  { name: "Cutibacterium acnes", gram: "+", shape: "Bacille anaérobie (ex-Propionibacterium)", sepi: "SEPI 3" },
  { name: "Clostridioides difficile", gram: "+", shape: "Bacille anaérobie sporulé (colite pseudomembraneuse)", sepi: "SEPI 12" },
  // Gram −
  { name: "Escherichia coli", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Klebsiella spp.", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Proteus mirabilis", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Enterobacter spp.", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Serratia spp.", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Citrobacter spp.", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Morganella morganii", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Providencia stuartii", gram: "-", shape: "Bacille (entérobactérie)", sepi: "SEPI 6" },
  { name: "Salmonella enterica Typhi", gram: "-", shape: "Bacille (entérobactérie, fièvre typhoïde)", sepi: "SEPI 3" },
  { name: "Shigella dysenteriae", gram: "-", shape: "Bacille (entérobactérie, dysenterie)", sepi: "SEPI 3" },
  { name: "Pseudomonas aeruginosa", gram: "-", shape: "Bacille non fermentant (pyocyanique)", sepi: "SEPI 6" },
  { name: "Acinetobacter baumannii", gram: "-", shape: "Coccobacille non fermentant", sepi: "SEPI 6" },
  { name: "Stenotrophomonas maltophilia", gram: "-", shape: "Bacille non fermentant", sepi: "SEPI 6" },
  { name: "Burkholderia cepacia", gram: "-", shape: "Bacille non fermentant", sepi: "SEPI 6" },
  { name: "Oligella urethralis", gram: "-", shape: "Coccobacille (infection urinaire)", sepi: "SEPI 6" },
  { name: "Haemophilus influenzae", gram: "-", shape: "Petit coccobacille", sepi: "SEPI 6" },
  { name: "Haemophilus ducreyi", gram: "-", shape: "Petit coccobacille (chancre mou)", sepi: "SEPI 6" },
  { name: "Bordetella pertussis", gram: "-", shape: "Petit coccobacille (coqueluche)", sepi: "SEPI 6" },
  { name: "Legionella pneumophila", gram: "-", shape: "Bacille (légionellose)", sepi: "SEPI 6" },
  { name: "Moraxella catarrhalis", gram: "-", shape: "Diplocoques", sepi: "SEPI 6" },
  { name: "Neisseria gonorrhoeae", gram: "-", shape: "Diplocoques en grains de café (gonocoque)", sepi: "SEPI 6" },
  { name: "Francisella tularensis", gram: "-", shape: "Petit coccobacille (tularémie)", sepi: "SEPI 6" },
  { name: "Brucella melitensis", gram: "-", shape: "Petit coccobacille (brucellose)", sepi: "SEPI 3" },
  { name: "Bartonella henselae", gram: "-", shape: "Petit bacille (maladie des griffes du chat)", sepi: "SEPI 3" },
  { name: "Kingella kingae", gram: "-", shape: "Coccobacille (groupe HACEK, endocardite)", sepi: "SEPI 3" },
  { name: "Cardiobacterium hominis", gram: "-", shape: "Bacille (groupe HACEK, endocardite)", sepi: "SEPI 3" },
  { name: "Eikenella corrodens", gram: "-", shape: "Bacille (groupe HACEK, endocardite)", sepi: "SEPI 3" },
  { name: "Bacteroides spp.", gram: "-", shape: "Bacille anaérobie", sepi: "SEPI 12" },
];
