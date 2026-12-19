# Décline le logo de La Pharma du Peuple (19/12, demande de Rayan, d'après son test des petites tailles).
# Source : public/logo-pharma-app.svg (le logo d'origine, avec son halo).
#   - public/logo-pharma.svg    : interface (26 à 48 px) — sans halo, dessin agrandi, traits épaissis.
#   - public/favicon-pharma.svg : onglet (16 à 32 px)  — en plus, une seule barre de platine, qui se collait à l'autre.
# Lancer : python3 seed/logo-pharma/build.py   (puis node seed/logo-pharma/icons.cjs pour les PNG de l'appli)
import re, pathlib

root = pathlib.Path(__file__).resolve().parents[2]
src = (root / "public/logo-pharma-app.svg").read_text()

def sans_halo(s): return s.replace(' filter="url(#glow-k1)"', '')
def cadrage(s, k): return s.replace("scale(0.8) translate(-150 -150)", f"scale({k}) translate(-150 -150)")
def traits(s, f): return re.sub(r'stroke-width="([\d.]+)"', lambda m: 'stroke-width="%.1f"' % (float(m.group(1)) * f), s)
def sans_details(s):  # l'aiguille et la barre haute du bras : illisibles sous 48 px
    return (s.replace('<line x1="187" y1="194" x2="187" y2="204"></line>', '')
             .replace('<line x1="206" y1="140" x2="250" y2="140"></line>', ''))
def une_barre(s):     # les deux barres de la platine se touchent sous 20 px
    return s.replace('<line x1="148" y1="228" x2="266" y2="228"></line>', '')

petit = traits(sans_details(cadrage(sans_halo(src), 0.94)), 1.7)
(root / "public/logo-pharma.svg").write_text(petit)
(root / "public/favicon-pharma.svg").write_text(une_barre(petit))
print("logo-pharma.svg et favicon-pharma.svg régénérés")
