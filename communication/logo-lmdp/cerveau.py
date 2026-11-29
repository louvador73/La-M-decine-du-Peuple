# Symbole LMDP : cerveau-constellation original (dessin vectoriel). python3 cerveau.py (écrit dans out/)
import random, math
random.seed(7)
OUT = "M78,190 C60,150 70,95 118,72 C150,52 200,42 245,48 C295,52 340,72 358,110 C372,138 372,170 356,192 C350,205 338,214 322,218 C300,222 282,214 262,216 C240,232 200,240 165,232 C140,226 120,214 108,204 C96,206 84,200 78,190 Z"
CEREB = "M266,217 C276,244 312,254 338,238 C352,229 354,213 344,204 M276,228 C298,238 320,236 339,224 M284,239 C302,246 322,243 336,233"
STEM = "M240,228 C244,252 248,272 244,296 M262,223 C264,250 266,270 262,296"
GYRI = ["M110,190 C140,172 180,162 225,160 C250,158 268,150 282,140",
        "M232,50 C220,80 236,104 222,132 C216,146 226,154 228,160",
        "M200,47 C188,80 204,102 192,132 C188,146 196,156 196,164",
        "M150,62 C168,80 150,96 168,110 C178,118 168,132 182,142",
        "M104,110 C126,112 138,98 158,106",
        "M92,150 C114,142 136,154 158,140",
        "M268,57 C258,84 276,100 266,122 C262,134 272,140 280,146",
        "M302,70 C292,98 314,110 302,134 C298,148 314,156 324,170",
        "M342,110 C326,124 336,140 354,146",
        "M128,204 C158,194 190,206 220,194 C240,188 256,198 272,192"]
NODES = [(100,162),(126,112),(170,82),(208,118),(244,86),(284,80),(324,108),(346,150),(318,190),(280,170),(238,196),(192,186),(150,212),(116,186),(252,132),(298,140),(162,148),(206,218)]
EDGES = [(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,7),(7,8),(8,9),(9,10),(10,11),(11,12),(12,13),(13,0),(3,14),(14,15),(15,6),(14,9),(1,16),(16,3),(16,11),(12,17),(17,10)]

def star(x, y, r, col):
    return (f'<path d="M{x},{y-r*2.6} L{x+r*.5},{y-r*.5} L{x+r*2.6},{y} L{x+r*.5},{y+r*.5} L{x},{y+r*2.6} L{x-r*.5},{y+r*.5} '
            f'L{x-r*2.6},{y} L{x-r*.5},{y-r*.5}Z" fill="{col}"/>')

def brain(line='#cfe0ff', star_col='#ffffff', glow=True, dust=True, lw=2.2):
    o = []
    if glow:
        o.append('<defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/>'
                 '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>')
    g = 'filter="url(#gl)"' if glow else ''
    o.append(f'<g {g} fill="none" stroke="{line}" stroke-linecap="round" stroke-linejoin="round">')
    o.append(f'<path d="{OUT}" stroke-width="{lw*1.25}"/><path d="{CEREB}" stroke-width="{lw}"/><path d="{STEM}" stroke-width="{lw}"/>')
    for d in GYRI: o.append(f'<path d="{d}" stroke-width="{lw*.6}" stroke-opacity=".55"/>')
    for a, b in EDGES:
        (x1, y1), (x2, y2) = NODES[a], NODES[b]
        o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke-width="{lw*.55}" stroke-opacity=".8"/>')
    o.append('</g>')
    o.append(f'<g {g}>')
    for i, (x, y) in enumerate(NODES):
        o.append(f'<circle cx="{x}" cy="{y}" r="{2.6 if i % 3 else 3.4}" fill="{star_col}"/>')
        if i in (2, 6, 9, 14): o.append(star(x, y, 1.9, star_col))
    if dust:
        for _ in range(46):  # étoiles qui s'élèvent au-dessus du cerveau
            x = random.uniform(115, 335); y = random.uniform(-36, 38) + abs(x - 225) * .22
            r = random.choice((.8, 1, 1.2, 1.6))
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{star_col}" opacity="{random.uniform(.35,1):.2f}"/>')
        for x, y in ((182, 6), (268, 14), (228, -22)): o.append(star(x, y, 1.5, star_col))
    o.append('</g>')
    return ''.join(o)

def page(bg, inner, w=520, h=440, vb="0 -60 440 400"):
    rect = f'<rect x="-100" y="-200" width="800" height="800" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}">{rect}{inner}</svg>'

V = {
 'cerveau_nuit': page('#0f1a2e', brain()),
 'cerveau_canard': page('#0f766e', brain('#e0f2ef', '#ffffff')),
 'cerveau_blanc': page('#ffffff', brain('#13233f', '#13233f', glow=False)),
 'cerveau_transparent': page(None, brain()),
 # icône simplifiée (petites tailles : photo de profil, favicon) : pas de poussière d'étoiles, traits plus épais
 'icone_nuit': page('#0f1a2e', brain(dust=False, lw=4), 400, 400, "45 30 350 290"),
 'icone_canard': page('#0f766e', brain('#ffffff', '#ffffff', glow=False, dust=False, lw=4), 400, 400, "45 30 350 290"),
}
for k, v in V.items(): open(f'out/{k}.svg', 'w').write(v)
print('ok')
