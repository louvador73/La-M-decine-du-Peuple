# Génère poly-hemato-sepi1.html : cours rédigé + tableaux comparatifs, notions tombées au partiel en gras suivies d'étoiles ✪ noires.
# python3 seed/poly-hemato/build.py && node seed/poly-pneumo/render.cjs <dossier de sortie>
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from contenu import DOC

H = os.path.dirname(os.path.abspath(__file__))
out = ['<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Poly SEPI 1 d’Hémato-Cancéro</title>'
       '<link rel="stylesheet" href="style.css"></head><body><div class="wm">La Médecine du Peuple</div>']

for item in DOC:
    k = item[0]
    if k == 'raw':
        out.append(item[1])
    elif k == 'part':
        out.append(f'<h1 class="part{" brk" if len(item) > 2 and item[2] else ""}">{item[1]}</h1>')
    elif k == 'h2':
        out.append(f'<h2>{item[1]}</h2>')
    elif k == 'h3':
        out.append(f'<h3>{item[1]}</h3>')
    elif k == 'p':
        out.append(f'<p>{item[1]}</p>')
    elif k == 'ul':
        out.append('<ul>' + ''.join(f'<li>{x}</li>' for x in item[1]) + '</ul>')
    elif k == 'tab':
        _, title, head, rows = item[:4]
        cls = item[4] if len(item) > 4 else ''
        h = ''.join(f'<th>{c}</th>' for c in head)
        b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
        cap = f'<caption>{title}</caption>' if title else ''
        out.append(f'<table class="cmp {cls}">{cap}<thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>')
    elif k == 'img':
        out.append(f'<figure><img src="img/{item[1]}.jpg"><figcaption>{item[2] if len(item) > 2 else ""}</figcaption></figure>')
    elif k == 'box':
        out.append(f'<div class="box {item[1]}"><b class="bt">{item[2]}</b> {item[3]}</div>')
out.append('</body></html>')
open(os.path.join(H, 'poly-hemato-sepi1.html'), 'w').write('\n'.join(out))
print('ok')
