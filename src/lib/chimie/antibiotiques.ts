// Relations structure-activité des antibiotiques, reprises du cours de chimie
// thérapeutique du Pr E. Nicolle. Chaque cran de jauge vient d'une phrase du poly :
// rien n'est calculé et aucun pourcentage n'est inventé.
import { Mol } from "./engine";
import { CEF3, CEF7, CEF7A, PEN6, PEN_ASSOC, Q1, Q6, Q7, Q8, cepheme, cnums, pename, pnums, quinolone, qnums, type Option } from "./structures";

export interface Effet { j: number; d: number; r: string }
export interface PositionDef { cle: string; titre: string; opts: Record<string, Option>; effets: Record<string, Effet[]> }
export interface MoleculeDef { nom: string; gen: string; voie: string; det: string }
export interface FamilleDef {
  nom: string; titre: string; sub: string;
  core: (m: Mol) => void;
  nums: (m: Mol) => string;
  jauges: string[];
  base: number[];
  baseR: Effet[];
  positions: PositionDef[];
  molecules: Record<string, MoleculeDef>;
  verrou?: string;
}

export const NIVEAUX = ["nul", "faible", "moyen", "fort", "très fort"];

export const FAMILLES: Record<string, FamilleDef> = {
  penicillines: {
    nom: "Pénicillines", titre: "Pénicillines — noyau péname",
    sub: "Acide 6-aminopénicillanique : β-lactame accolé à une thiazolidine. La pharmacomodulation porte sur la chaîne latérale acylaminée en 6.",
    core: (m) => { pename(m, "S"); }, nums: pnums,
    jauges: ["Spectre Gram +", "Spectre Gram −", "Résistance aux pénicillinases", "Stabilité en milieu acide", "Absorption digestive (VO)"],
    base: [2, 0, 0, 0, 0],
    baseR: [
      { j: 0, d: 2, r: "Le spectre des pénicillines naturelles est limité, orienté vers les bacilles et cocci Gram +." },
      { j: 2, d: 0, r: "Elles sont très sensibles à toutes les pénicillinases hydrolysantes." },
      { j: 3, d: 0, r: "Le cycle β-lactame non plan est très sensible aux attaques nucléophiles et à l'acidité gastrique." }],
    positions: [
      { cle: "r6", titre: "Chaîne latérale en 6", opts: PEN6, effets: {
        benzyle: [
          { j: 0, d: 2, r: "Activité sur les cocci Gram +, par exemple le streptocoque A." },
          { j: 3, d: 0, r: "Le benzyle est électrodonneur, riche en électrons : il déstabilise le cycle en milieu acide, d'où l'impossibilité de la VO." }],
        phenoxy: [
          { j: 0, d: 2, r: "Même orientation Gram + que la pénicilline G." },
          { j: 3, d: 3, r: "L'éther phénoxyméthyle est électroattracteur : effet stabilisateur en milieu acide gastrique." },
          { j: 4, d: 2, r: "La stabilité acide autorise l'utilisation par voie orale." }],
        dimethoxy: [
          { j: 0, d: 1, r: "Spectre étroit : moins efficace que les pénicillines naturelles, mais bien plus sur les staphylocoques producteurs de pénicillinases." },
          { j: 2, d: 4, r: "Deux méthoxyles en ortho du cycle aromatique forment un bouclier stérique contre les pénicillinases." },
          { j: 3, d: 0, r: "R reste électrodonneur (benzène + OCH₃) : la méticilline est sensible à l'acidité gastrique, inutilisable per os." }],
        isoxazolyle: [
          { j: 0, d: 1, r: "Spectre étroit orienté sur les staphylocoques dorés producteurs de pénicillinases." },
          { j: 2, d: 4, r: "Encombrement stérique autour du C=O latéral : résistance aux pénicillinases." },
          { j: 3, d: 3, r: "L'isoxazolyle est un hétérocycle électroattracteur (O et N) : résistance à l'acidité gastrique." },
          { j: 4, d: 2, r: "La stabilité acide permet la voie orale." }],
        amino: [
          { j: 0, d: 1, r: "L'augmentation de l'activité sur les Gram − a pour corollaire la diminution de l'effet sur les Gram +." },
          { j: 1, d: 2, r: "Le groupe amino hydrophile permet le franchissement de la membrane externe des Gram − par la voie des porines." },
          { j: 2, d: 0, r: "Pas assez encombrée autour du C=O latéral : elle reste sensible aux pénicillinases." },
          { j: 3, d: 2, r: "L'amine en α du C=O latéral attire les électrons et apporte la résistance à l'acide gastrique." },
          { j: 4, d: 1, r: "Résorption digestive d'environ 40 % seulement : insuffisant, d'où des troubles digestifs." }],
        hydroxyamino: [
          { j: 0, d: 1, r: "Corollaire de l'élargissement vers les Gram − : activité Gram + diminuée." },
          { j: 1, d: 2, r: "Hydrophilie du groupe amino : passage par les porines des Gram −." },
          { j: 2, d: 0, r: "Comme l'ampicilline, elle n'est pas assez encombrée : sensible aux pénicillinases." },
          { j: 3, d: 2, r: "Amine en α électroattractrice : stabilité en milieu acide." },
          { j: 4, d: 3, r: "Le phénol en para renforce l'analogie avec la tyrosine : transport actif très favorisé, résorption ≈ 70 %." }],
        carboxy: [
          { j: 0, d: -1, r: "Corollaire de l'élargissement vers les Gram − : l'activité sur les Gram + diminue." },
          { j: 1, d: 3, r: "Le COOH polaire élargit le spectre vers les Gram −, avec un élargissement caractéristique à Pseudomonas aeruginosa." },
          { j: 2, d: 1, r: "Le COOH, plus encombrant que le groupe amino, apporte la résistance à quelques β-lactamases." },
          { j: 3, d: 3, r: "L'acide carboxylique en α est électroattracteur : les carboxypénicillines sont stables en milieu acide." },
          { j: 4, d: 0, r: "Malgré cette stabilité, la résorption est insuffisante : l'hydrophilie apportée par le COOH est trop importante. Injectable seulement." }],
        ureide: [
          { j: 0, d: -1, r: "Spectre déplacé vers les Gram −." },
          { j: 1, d: 4, r: "L'uréide apporte un spectre encore plus étendu aux Gram − que les carboxypénicillines : Pseudomonas et entérobactéries productrices de β-lactamases." },
          { j: 2, d: 1, r: "L'uréide devrait jouer un rôle de bouclier stérique, mais il n'est pas très efficace." },
          { j: 3, d: 0, r: "Le groupement uréide s'hydrolyse comme un amide en milieu acide : pas de VO." },
          { j: 4, d: 0, r: "Résorption digestive très faible voire nulle à cause de l'hydrophilie de l'uréide." }],
        amidine: [
          { j: 0, d: -2, r: "Spectre très étroit : pas d'activité notable sur les Gram +." },
          { j: 1, d: 2, r: "Spectre limité aux bacilles Gram − non producteurs de pénicillinases, en particulier les entérobactéries comme E. coli." },
          { j: 3, d: 3, r: "Le groupe amidine est électroattracteur (N et CO) : stabilité en milieu acide gastrique." },
          { j: 4, d: 2, r: "Le pivmécillinam, prodrug ester, est utilisable par voie orale." }] } },
      { cle: "assoc", titre: "Association", opts: PEN_ASSOC, effets: {
        seule: [],
        clav: [{ j: 2, d: 4, r: "L'acide clavulanique est un inhibiteur puissant et irréversible de la plupart des β-lactamases. Peu actif seul : il n'a pas de chaîne acylaminée en 6." }],
        tazo: [{ j: 2, d: 4, r: "Le tazobactam est une pénicilline sulfone inhibitrice de β-lactamases, toujours associée à une β-lactamine." }] } }],
    molecules: {
      "benzyle|seule": { nom: "Pénicilline G (benzylpénicilline)", gen: "Pénicilline naturelle", voie: "VP : IM, IV (t½ 0,6 à 1 h)", det: "Issue de Penicillium notatum. Instable en milieu acide à cause du benzyle électrodonneur." },
      "phenoxy|seule": { nom: "Pénicilline V (phénoxyméthylpénicilline)", gen: "Pénicilline naturelle", voie: "VO", det: "L'éther électroattracteur la rend stable en milieu acide gastrique." },
      "dimethoxy|seule": { nom: "Méticilline", gen: "Groupe M", voie: "Pas de VO", det: "Plus utilisée en thérapeutique : sert d'outil diagnostique pour les germes méti-S / méti-R." },
      "isoxazolyle|seule": { nom: "Oxacilline, cloxacilline", gen: "Groupe M · isoxazolylpénicillines", voie: "VO", det: "Antistaphylococciques. DCI reconnaissable au « -oxa- » comme dans isoxazolyle." },
      "amino|seule": { nom: "Ampicilline (TOTAPEN®)", gen: "Groupe A · aminopénicillines", voie: "VO, résorption ≈ 40 %", det: "Chef de file des pénicillines à spectre modifié. Ampholyte : zwitterion au niveau digestif." },
      "hydroxyamino|seule": { nom: "Amoxicilline", gen: "Groupe A · aminopénicillines", voie: "VO, résorption ≈ 70 %", det: "Le phénol change tout sur le plan pharmacocinétique : analogie avec la tyrosine." },
      "hydroxyamino|clav": { nom: "Amoxicilline + acide clavulanique", gen: "AUGMENTIN®, CIBLOR®", voie: "VO et IV", det: "L'association contourne la sensibilité de l'amoxicilline aux pénicillinases." },
      "carboxy|seule": { nom: "Ticarcilline", gen: "Carboxypénicilline", voie: "Injectable, usage hospitalier", det: "Segment-clé « -car- ». Active sur Pseudomonas aeruginosa." },
      "ureide|seule": { nom: "Pipéracilline, mezlocilline", gen: "Uréidopénicilline", voie: "VP uniquement, usage hospitalier", det: "Demi-vie courte : l'uréide est hydrolysé par les amidases." },
      "ureide|tazo": { nom: "Pipéracilline + tazobactam", gen: "Uréidopénicilline associée", voie: "VP", det: "Le tazobactam compense le bouclier stérique peu efficace de l'uréide." },
      "amidine|seule": { nom: "Mécillinam (pivmécillinam, SELEXIDE®)", gen: "Amidinopénicilline · suffixe -cillinam", voie: "VO", det: "Spectre très étroit : cystite aiguë de la femme. Éliminé actif par voie urinaire." } },
  },
  cephalosporines: {
    nom: "Céphalosporines", titre: "Céphalosporines — noyau céphème",
    sub: "Acide 7-aminocéphalosporanique : β-lactame accolé à une 1,3-dihydrothiazine. Deux zones de pharmacomodulation : la chaîne en 7 et le substituant en 3.",
    core: cepheme, nums: cnums,
    jauges: ["Spectre Gram +", "Spectre Gram −", "Résistance aux céphalosporinases", "Stabilité en milieu acide", "Absorption digestive (VO)"],
    base: [2, 1, 1, 1, 0],
    baseR: [
      { j: 0, d: 2, r: "Le noyau céphème garde une bonne activité sur les germes Gram +." },
      { j: 1, d: 1, r: "La céphalosporine C avait déjà une activité Gram − que les pénicillines naturelles n'avaient pas." },
      { j: 2, d: 1, r: "Le cycle à six sommets est moins tendu que le cycle à cinq des pénicillines : plus de stabilité chimique et biochimique." },
      { j: 3, d: 1, r: "La résonance entre N et C=C, propre aux céphalosporines, augmente la stabilité moléculaire." }],
    positions: [
      { cle: "r7a", titre: "Position 7α (sous-groupe)", opts: CEF7A, effets: {
        h: [],
        ocH3: [{ j: 2, d: 0, r: "Un méthoxy en 7α définit le sous-groupe des céphamycines : céfoxitine en C2G, céfotétan en C3G." }] } },
      { cle: "r7", titre: "Chaîne latérale en 7 (spectre, stabilité)", opts: CEF7, effets: {
        acyl: [
          { j: 0, d: 2, r: "Bonne activité sur les germes Gram + : profil de 1ʳᵉ génération." },
          { j: 1, d: 0, r: "Action modeste sur les germes Gram −." },
          { j: 2, d: -1, r: "Les C1G sont fortement hydrolysées par les céphalosporinases, donc inactives sur les germes producteurs." },
          { j: 4, d: 0, r: "Trop hydrophiles pour la VO : la céfazoline a un logP de −0,58, elle est utilisée par voie parentérale." }],
        amine: [
          { j: 0, d: 2, r: "Profil Gram + de 1ʳᵉ génération." },
          { j: 2, d: -1, r: "Toujours hydrolysée par les céphalosporinases." },
          { j: 3, d: 2, r: "R électroattracteur : stabilité à l'hydrolyse acide." },
          { j: 4, d: 3, r: "La chaîne α-aminée permet le transport actif par les transporteurs de tripeptides, par analogie structurale." }],
        amineOH: [
          { j: 0, d: 2, r: "Profil Gram + de 1ʳᵉ génération." },
          { j: 2, d: -1, r: "Toujours sensible aux céphalosporinases." },
          { j: 3, d: 2, r: "R électroattracteur : stabilité à l'hydrolyse acide." },
          { j: 4, d: 4, r: "L'OH en para renforce l'analogie avec la tyrosine, comme pour l'amoxicilline : transport actif amélioré." }],
        oxime: [
          { j: 1, d: 1, r: "Amélioration de l'activité contre les Gram − par rapport aux C1G." },
          { j: 2, d: 2, r: "L'éther d'oxime joue un rôle de bouclier stérique : le diastéréoisomère Z gêne l'attaque du carbonyle par les céphalosporinases." },
          { j: 3, d: 2, r: "Chaîne électroattractrice : stabilité à l'hydrolyse acide." },
          { j: 4, d: 2, r: "La chaîne α-oximinée permet elle aussi le transport actif par les transporteurs de tripeptides." }],
        oxiAmino: [
          { j: 1, d: 2, r: "Spectre élargi des Gram + aux Gram −, caractéristique des C3G et C4G." },
          { j: 2, d: 3, r: "Bonne résistance aux céphalosporinases par effet de bouclier stérique de l'éther d'oxime en 7." },
          { j: 3, d: 2, r: "Chaîne électroattractrice : stabilité à l'hydrolyse acide." },
          { j: 4, d: 2, r: "Transport actif : bonne diffusion dans des sites inaccessibles aux C1G et C2G, par exemple le liquide cérébro-spinal." }],
        sulfo: [
          { j: 0, d: -2, r: "Spectre étroit : la cefsulodine est dirigée presque exclusivement vers Pseudomonas aeruginosa." },
          { j: 1, d: 2, r: "Activité antipyocyanique : le groupe acide sulfonique en fait une β-sulfocéphalosporine." },
          { j: 4, d: 0, r: "Le sel sodique est très hydrosoluble : utilisable par voie IV mais pas par VO." }] } },
      { cle: "r3", titre: "Substituant en 3 (hydrophilie, stabilité)", opts: CEF3, effets: {
        ester: [{ j: 4, d: 0, r: "L'ester acétoxyméthyle est hydrolysé dans l'organisme : il a justement été supprimé pour améliorer la stabilité par VO." }],
        methyle: [
          { j: 3, d: 1, r: "Le simple méthyle a d'abord remplacé l'ester pour gagner en stabilité." },
          { j: 4, d: 1, r: "Stabilité un peu meilleure que l'ester." }],
        chlore: [
          { j: 1, d: 1, r: "Par chance, le chlore améliore aussi l'effet antibiotique sur Haemophilus influenzae, utile en ORL." },
          { j: 3, d: 3, r: "Le chlore électroattracteur élargit la zone de résonance : la stabilité en milieu acide gastrique est considérablement augmentée." },
          { j: 4, d: 2, r: "C'est ce raisonnement qui a donné le céfaclor, utilisable par VO." }],
        carbamate: [
          { j: 1, d: 2, r: "R3 hydrophile et électroattracteur : augmente l'activité sur les germes Gram −." },
          { j: 3, d: 1, r: "Substituant électroattracteur : stabilité à l'hydrolyse acide." }],
        hetero: [
          { j: 1, d: 3, r: "Nouveaux hétérocycles hydrophiles en position 3 : davantage de puissance sur les germes Gram −." },
          { j: 3, d: 1, r: "Hétérocycle électroattracteur : stabilité renforcée." }],
        ammonium: [
          { j: 1, d: 4, r: "L'ammonium quaternaire, chargé positivement en permanence, est très hydrophile : il améliore l'activité sur les Gram − réputés difficiles, résistants aux C3G." },
          { j: 4, d: -2, r: "Le cation permanent ne peut pas perdre sa charge quel que soit le pH : les C4G sont uniquement injectables." }],
        thiadiazoleC5: [
          { j: 0, d: 2, r: "Le cycle thiadiazole inhibe les PBP2a du staphylocoque : activité sur les SARM." },
          { j: 4, d: -2, r: "Les « C5G » ceftaroline et ceftobiprole sont utilisées par voie parentérale." }] } }],
    molecules: {
      "h|acyl|ester": { nom: "Céfalotine, céfapirine", gen: "C1G — 1960", voie: "Injectable", det: "Première céphalosporine, 1962. Bonne activité Gram +, détruite par les céphalosporinases." },
      "h|amine|chlore": { nom: "Céfaclor", gen: "C1G orale", voie: "VO", det: "Chaîne α-aminée pour le transport actif, chlore en 3 pour la stabilité acide." },
      "h|amineOH|hetero": { nom: "Céfatrizine", gen: "C1G orale", voie: "VO", det: "L'OH en para du cycle benzénique renforce l'analogie avec la tyrosine." },
      "ocH3|acyl|carbamate": { nom: "Céfoxitine", gen: "C2G — céphamycine", voie: "Injectable", det: "Inspirée du lead naturel, la céphamycine C : méthoxy en 7α et carbamate en 3." },
      "h|oxime|carbamate": { nom: "Céfuroxime (ZINNAT®, ZINACEF®)", gen: "C2G — 1970", voie: "VO", det: "Angines streptococciques, bronchites, otites, sinusites. Le Z du nom commercial rappelle le diastéréoisomère Z." },
      "h|oxiAmino|hetero": { nom: "Céfotaxime, ceftriaxone", gen: "C3G — 1980", voie: "Injectable (céfotaxime aussi VO)", det: "Attention à l'incompatibilité physico-chimique de la ceftriaxone avec les sels de calcium." },
      "h|oxiAmino|ammonium": { nom: "Céfépime, cefpirome", gen: "C4G — 1994 · DCI en cefpi-", voie: "Injectable uniquement", det: "Spectre étendu aux Gram − résistants aux C3G. logP calculé du céfépime : −0,37." },
      "h|sulfo|ester": { nom: "Cefsulodine", gen: "C3G à spectre étroit", voie: "IV", det: "Antipyocyanique : dirigée presque exclusivement contre Pseudomonas aeruginosa." },
      "h|oxiAmino|thiadiazoleC5": { nom: "Ceftaroline (ZINFORO®), ceftobiprole (MABELIO®)", gen: "« C5G » — 2010", voie: "VP", det: "Actives sur les SARM par inhibition des PBP2a." } },
  },
  quinolones: {
    nom: "Quinolones", titre: "Quinolones — noyau 4-quinolone (benzopyridinone)",
    sub: "Le COOH en 3, en β du C=O en 4, est indispensable : il fixe le Mg²⁺ au site actif des topo-isomérases. Les positions 3 et 4 doivent rester libres. La pharmacomodulation porte sur 1, 6, 7 et 8.",
    core: quinolone, nums: qnums,
    verrou: "Positions 3 et 4 verrouillées. Le carboxylate en 3 et le carbonyle en 4 sont indispensables à la fixation au site actif des topo-isomérases, par participation du Mg²⁺.",
    jauges: ["Activité antibactérienne (ADN gyrase)", "Pseudomonas et S. aureus", "Activité sur les anaérobies", "Demi-vie (blocage métabolique)", "Absorption orale (FVO)"],
    base: [1, 0, 0, 1, 1],
    baseR: [
      { j: 0, d: 1, r: "L'acide nalidixique est actif sur les Gram −, surtout les entérobactéries : usage limité à la sphère urinaire." },
      { j: 3, d: 1, r: "Sans blocage métabolique en 8 ni sur la pipérazine, la demi-vie n'est pas allongée." },
      { j: 4, d: 1, r: "Composé relativement hydrophile à cause du CO₂H." }],
    positions: [
      { cle: "c6", titre: "Position 6", opts: Q6, effets: {
        h: [],
        f: [{ j: 0, d: 2, r: "F en C6 : augmentation de l'inhibition de l'ADN gyrase, donc de l'activité. C'est lui qui définit les fluoroquinolones." }] } },
      { cle: "c7", titre: "Position 7 (hétérocycle azoté)", opts: Q7, effets: {
        h: [],
        piperazine: [
          { j: 1, d: 3, r: "Pipérazine en C7 : augmentation de l'activité, notamment sur Pseudomonas et Staphylococcus aureus." },
          { j: 0, d: 1, r: "Un azote basique sur l'hétérocycle en 7 est indispensable à l'activité." }],
        pipMethyl: [
          { j: 1, d: 3, r: "La pipérazine apporte l'activité sur Pseudomonas et S. aureus." },
          { j: 3, d: 2, r: "Méthyle sur l'azote de la pipérazine : blocage métabolique, la glucuronoconjugaison inactivante du N–H n'est plus possible. La demi-vie augmente." },
          { j: 4, d: 1, r: "Le méthyle augmente la lipophilie, donc la biodisponibilité orale." }],
        bicycle: [
          { j: 1, d: 1, r: "L'hétérocycle azoté de la moxifloxacine est différent de la classique pipérazine des Q2G et Q3G." },
          { j: 4, d: 2, r: "Ses nombreux chaînons hydrocarbonés saturés apportent beaucoup de lipophilie : logP expérimental de +2,9 contre +0,28 pour la ciprofloxacine." }] } },
      { cle: "c1", titre: "Position 1", opts: Q1, effets: {
        ethyle: [],
        cyclopropyle: [
          { j: 0, d: 1, r: "Le substituant en 1 gouverne l'activité antibactérienne globale." },
          { j: 4, d: 1, r: "Le cyclopropyle rend la ciprofloxacine plus lipophile que les autres Q2G : logP +0,28, absorption rapide et importante." }] } },
      { cle: "c8", titre: "Position 8", opts: Q8, effets: {
        h: [],
        f: [
          { j: 3, d: 2, r: "Deuxième fluor en C8 : blocage métabolique, il empêche l'hydroxylation en C8 qui est inactivante. La demi-vie augmente." },
          { j: 4, d: 1, r: "Amélioration de l'absorption par voie orale." }],
        methoxy: [
          { j: 2, d: 3, r: "Méthoxy en C8 : augmentation de l'activité sur les anaérobies." },
          { j: 0, d: 1, r: "Augmentation de l'activité surtout sur les souches résistantes, ce qui définit les Q4G." },
          { j: 4, d: 1, r: "Amélioration de l'absorption par voie orale." }] } }],
    molecules: {
      "h|h|ethyle|h": { nom: "Acide nalidixique", gen: "Q1G — non fluorée", voie: "VO, antibactérien urinaire", det: "Première quinolone commercialisée, 1965. Effets indésirables : pro-convulsivant et photosensibilisant." },
      "f|piperazine|ethyle|h": { nom: "Norfloxacine", gen: "Q2G — fluoroquinolone", voie: "VO, FVO 35 à 40 %", det: "logP expérimental de −1,03 : composé hydrophile." },
      "f|piperazine|cyclopropyle|h": { nom: "Ciprofloxacine", gen: "Q2G — fluoroquinolone", voie: "VO, absorption rapide et importante", det: "Célèbre pour son action sur l'anthrax. logP +0,28 grâce au cyclopropyle." },
      "f|pipMethyl|ethyle|h": { nom: "Péfloxacine", gen: "Q2G — fluoroquinolone", voie: "VO, FVO de l'ordre de 100 %", det: "Le méthyle sur la pipérazine bloque la glucuronoconjugaison inactivante." },
      "f|pipMethyl|ethyle|f": { nom: "Loméfloxacine", gen: "Q2G — difluorée", voie: "VO, FVO > 98 %", det: "Deuxième fluor en C8 : blocage métabolique, demi-vie allongée." },
      "f|bicycle|cyclopropyle|methoxy": { nom: "Moxifloxacine (IZILOX®)", gen: "Q4G — substitution en 8", voie: "VO, FVO 91 %, logP +2,9", det: "2 à 3 fois plus active que la ciprofloxacine. Restrictions d'indications depuis 2008 : allongement de l'espace QT et troubles hépatiques." } },
  },
};

export const DEFAUTS: Record<string, Record<string, string>> = {
  penicillines: { r6: "benzyle", assoc: "seule" },
  cephalosporines: { r7a: "h", r7: "acyl", r3: "ester" },
  quinolones: { c6: "h", c7: "h", c1: "ethyle", c8: "h" },
};

/* ---------- jeu « Quelle famille ? » ---------- */
export interface QuizItem { build: (m: Mol) => void; bonne: string; indice: string }
export const SOUS_FAMILLES = [
  "Pénicilline naturelle", "Pénicilline du groupe M", "Aminopénicilline (groupe A)", "Carboxypénicilline",
  "Uréidopénicilline", "Amidinopénicilline", "Inhibiteur de β-lactamases", "Céphalosporine C1G",
  "Céphalosporine C2G", "Céphalosporine C4G", "Quinolone non fluorée (Q1G)", "Fluoroquinolone Q2G", "Fluoroquinolone Q4G"];
const peni = (k: string) => (m: Mol) => { pename(m, "S"); PEN6[k].add(m); };
export const QUIZ: QuizItem[] = [
  { build: peni("benzyle"), bonne: "Pénicilline naturelle",
    indice: "Noyau péname et chaîne benzyle en 6 : pénicilline G. Le benzyle électrodonneur la rend instable en milieu acide, d'où la voie parentérale." },
  { build: peni("isoxazolyle"), bonne: "Pénicilline du groupe M",
    indice: "L'isoxazolyle encombré en 6 fait le bouclier stérique contre les pénicillinases : isoxazolylpénicilline, DCI en « -oxa- »." },
  { build: peni("hydroxyamino"), bonne: "Aminopénicilline (groupe A)",
    indice: "Chaîne α-aminée plus phénol en para : amoxicilline. L'amine hydrophile élargit le spectre aux Gram − par les porines." },
  { build: peni("carboxy"), bonne: "Carboxypénicilline",
    indice: "Un COOH en α du C=O latéral : ticarcilline, DCI en « -car- », active sur Pseudomonas aeruginosa." },
  { build: peni("ureide"), bonne: "Uréidopénicilline",
    indice: "Le motif uréide dérivé de l'urée : pipéracilline. Spectre Gram − encore plus étendu que les carboxypénicillines." },
  { build: (m) => { pename(m, "S", "sansH"); PEN6.amidine.add(m); }, bonne: "Amidinopénicilline",
    indice: "L'amide latéral est remplacé par une amidine bioisostère, le =O devenant =CH : mécillinam, suffixe « -cillinam »." },
  { build: (m) => { pename(m, "O", "sans"); m.gr("cv", "C2", -30, undefined, "", undefined, 2); m.gr("cw", "cv", 30); m.gr("cx", "cw", 330, "CH₂OH", "chem-o"); },
    bonne: "Inhibiteur de β-lactamases",
    indice: "Noyau oxapéname, un oxygène à la place du soufre, et surtout aucune chaîne acylaminée en 6 : acide clavulanique, d'où sa très faible activité antibiotique propre." },
  { build: (m) => { cepheme(m); CEF7A.h.add(m); CEF7.acyl.add(m); CEF3.ester.add(m); }, bonne: "Céphalosporine C1G",
    indice: "Noyau céphème, chaîne acyle simple en 7 et ester acétoxyméthyle en 3 : céfalotine. Fortement hydrolysée par les céphalosporinases." },
  { build: (m) => { cepheme(m); CEF7A.h.add(m); CEF7.oxime.add(m); CEF3.carbamate.add(m); }, bonne: "Céphalosporine C2G",
    indice: "L'éther d'oxime en 7 fait le bouclier stérique contre les céphalosporinases et le carbamate hydrophile en 3 améliore l'activité Gram − : céfuroxime." },
  { build: (m) => { cepheme(m); CEF7A.h.add(m); CEF7.oxiAmino.add(m); CEF3.ammonium.add(m); }, bonne: "Céphalosporine C4G",
    indice: "L'ammonium quaternaire en 3, chargé positivement en permanence, signe les C4G : céfépime. Uniquement injectable." },
  { build: (m) => { quinolone(m); Q1.ethyle.add(m); }, bonne: "Quinolone non fluorée (Q1G)",
    indice: "Benzopyridinone sans fluor : acide nalidixique, antibactérien urinaire à spectre étroit." },
  { build: (m) => { quinolone(m); Q6.f.add(m); Q7.piperazine.add(m); Q1.cyclopropyle.add(m); }, bonne: "Fluoroquinolone Q2G",
    indice: "Fluor en 6 et pipérazine en 7 : ciprofloxacine. Le fluor augmente l'inhibition de l'ADN gyrase, la pipérazine l'activité sur Pseudomonas." },
  { build: (m) => { quinolone(m); Q6.f.add(m); Q7.bicycle.add(m); Q1.cyclopropyle.add(m); Q8.methoxy.add(m); }, bonne: "Fluoroquinolone Q4G",
    indice: "La substitution en 8 par un méthoxy n'existe pas dans les autres générations : moxifloxacine, active sur les anaérobies." },
];
