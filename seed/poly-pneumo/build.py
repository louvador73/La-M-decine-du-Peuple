# Génère poly-pneumologie.html (fiche en tableaux, notions tombées au partiel en gras avec étoiles).
# python3 seed/poly-pneumo/build.py && node seed/poly-pneumo/render.cjs <dossier de sortie>
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from contenu import DOC

H = os.path.dirname(os.path.abspath(__file__))

out = ['<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Poly de pneumologie</title>'
       '<link rel="stylesheet" href="style.css"></head><body>']
table_open = False


def close():
    global table_open
    if table_open:
        out.append('</table>')
        table_open = False


for kind, *a in DOC:
    if kind == 'raw':
        close(); out.append(a[0])
    elif kind == 'ch':
        close(); out.append(f'<h1 class="ch{" brk" if len(a) > 1 and a[1] else ""}">{a[0]}</h1>')
    elif kind == 'sec':
        close(); out.append(f'<table class="t"><tr><th colspan="2" class="sec">{a[0]}</th></tr>'); table_open = True
    elif kind == 'sub':
        if not table_open:
            out.append('<table class="t">'); table_open = True
        out.append(f'<tr><th colspan="2" class="sub">{a[0]}</th></tr>')
    elif kind == 'row':
        if not table_open:
            out.append('<table class="t">'); table_open = True
        label, body = a[0], a[1]
        img = a[2] if len(a) > 2 else None
        fig = f'<img class="fig" src="img/{img}.jpg">' if img else ''
        out.append(f'<tr><td class="lab">{label}</td><td>{body}{fig}</td></tr>')
    elif kind == 'full':
        if not table_open:
            out.append('<table class="t">'); table_open = True
        out.append(f'<tr><td colspan="2">{a[0]}</td></tr>')
close()
out.append('</body></html>')
open(os.path.join(H, 'poly-pneumologie.html'), 'w').write('\n'.join(out))
print('ok')
