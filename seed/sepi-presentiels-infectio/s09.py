NUM = 9
TITLE = "Hépatites virales"
SUB = "Retrans 2026-2027 (9 sp 1, 9 sp-2). Cas cliniques sur les sérologies et la prévention des hépatites B, C, A et E. Les chiffres ne sont pas à retenir, sauf les 90 % de chronicité de l'hépatite B du nouveau-né."
SECTIONS = [
 dict(title="Généralités", items=[
  "Hépatite = inflammation du foie (élévation des transaminases) ; 5 virus hépatotropes (A, B, C, D, E) ; les virus herpès peuvent aussi en donner.",
  "Tous donnent des hépatites aiguës (lésions surtout immunologiques), parfois **fulminantes** (surtout B) ; tous **sauf A** peuvent devenir **chroniques** (cirrhose, cancer).",
  ("Marqueurs de chronicité", "B : **Ag HBs > 6 mois** ; C et D : **ARN > 6 mois** ; E : ARN > 3-6 mois chez l'immunodéprimé"),
  ("VHD", "virus **défectif** : n'existe qu'avec l'Ag HBs ; co-infection avec le VHB ou surinfection d'une hépatite B chronique (plus grave)"),
 ]),
 dict(title="Transmission", items=[
  ("VHA", "oro-fécale ; aussi sexuelle chez les HSH ; vaccin (voyage)"),
  ("VHB", "sexuelle, sanguine, **materno-fœtale**, intrafamiliale ; chronicité **90 % chez le nouveau-né**, 25-30 % chez l'enfant, 5 % chez l'adulte"),
  ("VHC", "en France surtout **usage de drogues** (seringues, **pailles** de cocaïne) ; rarement sexuelle ou materno-fœtale ; autrefois transfusionnelle ; dépistage génomique des dons de sang ; **pas de vaccin**"),
  ("VHE", "**zoonose** : porc, sanglier mal cuits en France ; eau contaminée en zone d'endémie ; dépisté chez les donneurs de sang ; manifestations extra-hépatiques (neurologiques) possibles, comme pour le VHC"),
 ]),
 dict(title="Diagnostic et sérologies", kind="dx", items=[
  ("Bilan de 1re intention (hors don de sang)", "sérologies VHB, VHC, VIH (± VHA, VHE)"),
  ("VHB", "anti-HBs seuls = **vaccination** ; anti-HBs + anti-HBc = **infection ancienne guérie** ; anti-HBc isolés = à explorer (ancienne ou occulte) ; Ag HBs + et anti-HBs − = **infection en cours** ; PCR (ADN) ; **recherche du delta chez tout Ag HBs +**"),
  ("VHC", "sérologie anti-VHC (TROD possible), puis **PCR** pour savoir si l'infection est active ; sérologie + et PCR − = infection guérie"),
  ("VHA, VHE", "IgM = infection récente ; IgG seules = contact ancien ; PCR du VHE chez l'immunodéprimé"),
 ]),
 dict(title="Traitement et prévention", items=[
  ("VHB", "ne s'élimine pas (ADN dans le foie) : risque de **réactivation sous immunosuppression** (greffe, chimiothérapie) → surveillance PCR ou prophylaxie ; antiviraux inhibant la réplication (**ténofovir**, actif aussi sur le VIH : ne pas l'arrêter chez un co-infecté) ; on traite surtout en cas d'atteinte hépatique"),
  ("VHC", "**guérison** après quelques semaines de traitement ; réinfection possible"),
  ("VHE", "ribavirine dans certaines situations"),
  ("Grossesse et VHB", "charge virale élevée → antiviral en fin de grossesse ; nouveau-né : **vaccin + immunoglobulines anti-HBs** ; allaitement possible si l'enfant est vacciné"),
  ("Dépistage", "gratuit en laboratoire pour VHB, VHC, VIH ; dépister les porteurs asymptomatiques pour les traiter et éviter la transmission"),
 ]),
]
RETENIR = [
 "Chroniques : B, C, D (et E chez l'immunodéprimé) ; A jamais.",
 "VHB : 90 % de chronicité chez le nouveau-né → sérovaccination ; delta chez tout Ag HBs + ; réactivation sous immunosuppression.",
 "Anti-HBs seuls = vaccin ; anti-HBs + anti-HBc = guérison. VHC guérissable ; VHE = porc et sanglier.",
]
