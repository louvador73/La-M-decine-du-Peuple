# Génère poly-pneumologie.html : cours en cartes aux couleurs de La Médecine du Peuple,
# notions tombées au partiel en gras, surlignées, suivies d'étoiles ✪.
# python3 seed/poly-pneumo/build.py && node seed/poly-pneumo/render.cjs <dossier de sortie>
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from contenu import DOC

H = os.path.dirname(os.path.abspath(__file__))

out = ['<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Poly de pneumologie</title>'
       '<link rel="stylesheet" href="style.css"></head><body>'
       '<div class="wm">La Médecine du Peuple</div>']
sec_open = False
n_sec = 0


def close():
    global sec_open
    if sec_open:
        out.append('</section>')
        sec_open = False


for kind, *a in DOC:
    if kind == 'raw':
        close(); out.append(a[0])
    elif kind == 'ch':
        close(); n_sec = 0
        out.append(f'<h1 class="ch{" brk" if len(a) > 1 and a[1] else ""}">{a[0]}</h1>')
    elif kind == 'sec':
        close(); n_sec += 1
        out.append(f'<section><h2 class="sec"><span class="num">{n_sec}</span>{re.sub(r"^[IVX]+- *", "", a[0])}</h2>'); sec_open = True
    elif kind == 'sub':
        out.append(f'<h3 class="sub">{a[0]}</h3>')
    elif kind == 'row':
        label, body = a[0], a[1]
        img = a[2] if len(a) > 2 else None
        fig = f'<img class="fig" src="img/{img}.jpg">' if img else ''
        out.append(f'<div class="card"><div class="lab">{label}</div><div class="body">{body}{fig}</div></div>')
    elif kind == 'full':
        out.append(f'<div class="card"><div class="body">{a[0]}</div></div>')
close()
out.append('</body></html>')
open(os.path.join(H, 'poly-pneumologie.html'), 'w').write('\n'.join(out))
print('ok')
