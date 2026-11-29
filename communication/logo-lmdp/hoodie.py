# Aperçu du hoodie streetwear LMDP (polices libres Archivo Black, Inter, Permanent Marker via @fontsource dans f/). python3 hoodie.py puis capture de hoodie.html
import math, base64
FA='f/fontsource-archivo-black-5.3.0/package/files/archivo-black-latin-400-normal.woff2'
FI='f/fontsource-inter-5.3.0/package/files/inter-latin-{}-normal.woff2'
FM='f/fontsource-permanent-marker-5.3.0/package/files/permanent-marker-latin-400-normal.woff2'

def ecg(x0,y0,x1,y1,beats=3,sg=1,k=1):
    # tracé ECG le long d'un segment : ligne de base + onde P, QRS, onde T
    L=math.hypot(x1-x0,y1-y0); ux,uy=(x1-x0)/L,(y1-y0)/L; nx,ny=-uy,ux
    shape=[(0,0),(.18,0),(.22,-4),(.26,0),(.34,0),(.36,5),(.40,-34),(.44,14),(.47,0),(.58,0),(.64,-8),(.70,0),(1,0)]
    pts=[]
    for b in range(beats):
        for t,a in shape:
            s=(b+t)/beats*L
            pts.append(f'{x0+ux*s+nx*a*sg*k:.1f},{y0+uy*s+ny*a*sg*k:.1f}')
    return ' '.join(pts)

BODY='M178,96 Q300,128 422,96 L505,122 Q562,142 576,205 L600,560 L540,566 L520,330 L512,610 L88,610 L80,330 L60,566 L0,560 L24,205 Q38,142 95,122 Z'
def hoodie(side, col, ink, ink2):
    sh=('<linearGradient id="g{s}" x1="0" x2="1"><stop offset="0" stop-opacity=".35"/><stop offset=".2" stop-opacity="0"/>'
        '<stop offset=".8" stop-opacity="0"/><stop offset="1" stop-opacity=".35"/></linearGradient>').format(s=side)
    dark='rgba(0,0,0,.28)'
    o=[f'<svg viewBox="0 0 600 700" width="560" height="653"><defs>{sh}<clipPath id="c{side}"><path d="{BODY}"/></clipPath></defs>']
    if side=='f':
        o.append(f'<path d="M160,128 Q148,8 300,2 Q452,8 440,128 Q380,70 300,150 Q220,70 160,128Z" fill="{col}"/>')
    o.append(f'<path d="{BODY}" fill="{col}"/><rect width="600" height="700" fill="url(#g{side})" clip-path="url(#c{side})"/>')
    # côtes : poignets et bas
    o.append(f'<path d="M0,560 L60,566 L58,640 L-2,634Z M600,560 L540,566 L542,640 L602,634Z" fill="{col}"/><path d="M0,560 L60,566 L58,640 L-2,634Z M600,560 L540,566 L542,640 L602,634Z" fill="{dark}"/>')
    o.append(f'<rect x="88" y="600" width="424" height="66" rx="8" fill="{col}"/><rect x="88" y="600" width="424" height="66" rx="8" fill="{dark}"/>')
    o.append('<g stroke="rgba(255,255,255,.05)" stroke-width="2">'+''.join(f'<line x1="{x}" y1="604" x2="{x}" y2="662"/>' for x in range(96,512,8))+'</g>')
    o.append(f'<path d="M80,330 Q76,250 96,150 M520,330 Q524,250 504,150" stroke="{dark}" stroke-width="3" fill="none"/>')
    if side=='f':
        o.append(f'<path d="M212,108 Q300,44 388,108 Q352,152 300,168 Q248,152 212,108Z" fill="rgba(0,0,0,.55)"/>')
        o.append(f'<path d="M196,420 L404,420 L440,540 L160,540Z" fill="none" stroke="{dark}" stroke-width="4"/>'
                 f'<path d="M196,420 L404,420" stroke="rgba(255,255,255,.06)" stroke-width="2"/>')
        o.append(f'<g stroke="{ink}" stroke-width="5" stroke-linecap="round"><line x1="276" y1="150" x2="270" y2="250"/><line x1="324" y1="150" x2="330" y2="250"/></g>')
        # logo poitrine : croix médicale fine + LMDP.
        o.append(f'<g fill="none" stroke="{ink}" stroke-width="3" stroke-linecap="round"><line x1="300" y1="262" x2="300" y2="292"/><line x1="285" y1="277" x2="315" y2="277"/></g>'
                 f'<text x="300" y="318" text-anchor="middle" font-family="Marker" font-size="22" fill="{ink}" transform="rotate(-4 300 312)">LMDP.</text>')
        # ECG sur les manches
        for (a,b,c,d,sg) in ((88,170,36,540,-1),(512,170,564,540,1)):
            o.append(f'<polyline points="{ecg(a,b,c,d,3,sg,.75)}" fill="none" stroke="{ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>')
    else:
        o.append(f'<path d="M176,98 Q300,70 424,98 L420,205 Q300,232 180,205Z" fill="{col}"/><path d="M176,98 Q300,70 424,98 L420,205 Q300,232 180,205Z" fill="rgba(0,0,0,.18)"/>'
                 f'<path d="M300,82 L300,222" stroke="rgba(0,0,0,.35)" stroke-width="2"/>')
        t=lambda x,y,s,w,txt,a='start': f'<text x="{x}" y="{y}" font-family="Inter" font-weight="{w}" font-size="{s}" fill="{ink}" text-anchor="{a}">{txt}</text>'
        o.append(f'<text x="300" y="318" text-anchor="middle" font-family="Archivo" font-size="74" fill="{ink}" letter-spacing="-2">LMDP.<tspan font-size="48" dy="-24">✱</tspan></text>')
        o.append(t(152,354,16,700,'La Médecine du Peuple')+t(448,354,16,700,'Study Club ®','end'))
        o.append(t(152,374,16,700,'All Notes Reserved')+t(448,374,16,700,'Est. 2026','end'))
        o.append(f'<polyline points="{ecg(152,410,448,410,2)}" fill="none" stroke="{ink2}" stroke-width="2.2" stroke-linejoin="round"/>')
        o.append(t(152,446,10.5,600,'Révise. Ancre. Valide.')+t(152,460,10.5,600,'QCM · Dossiers · Classement')+
                 t(448,446,10.5,600,'@la.medecine.du.peuple','end')+t(448,460,10.5,600,'Made by students','end'))
    o.append('</svg>')
    return ''.join(o)

css=(f"@font-face{{font-family:Archivo;src:url('{FA}')}}@font-face{{font-family:Marker;src:url('{FM}')}}"
     + ''.join(f"@font-face{{font-family:Inter;font-weight:{w};src:url('{FI.format(w)}')}}" for w in (600,700)))
rows=''
for name,col,ink,ink2 in (('Bleu nuit · lilas','#141f3a','#e6b9f0','#e6b9f0'),('Noir · blanc','#111214','#f4f4f5','#9ca3af')):
    rows+=(f'<div class="row"><div class="side">{hoodie("f",col,ink,ink2)}<p>DEVANT</p></div>'
           f'<div class="side">{hoodie("b",col,ink,ink2)}<p>DOS</p></div><div class="lab">{name}</div></div>')
html=(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}'
      'body{margin:0;background:#e9ebef;font-family:Inter,sans-serif}.row{display:flex;gap:20px;justify-content:center;padding:26px 30px 6px;position:relative}'
      '.side{text-align:center}.side p{margin:4px 0 0;font-weight:700;letter-spacing:3px;color:#475569;font-size:14px}'
      'svg{filter:drop-shadow(0 16px 22px rgba(0,0,0,.25));overflow:visible}.lab{position:absolute;left:34px;top:22px;font-weight:700;color:#334155;font-size:15px}'
      f'</style></head><body>{rows}</body></html>')
open('hoodie.html','w').write(html)
