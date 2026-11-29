# Cerveau-constellation détaillé (style « photo ») : traits fins lumineux, champ d'étoiles, constellations, poussière qui s'élève.
import random, math, re
random.seed(11)
OUT = "M78,190 C60,150 70,95 118,72 C150,52 200,42 245,48 C295,52 340,72 358,110 C372,138 372,170 356,192 C350,205 338,214 322,218 C300,222 282,214 262,216 C240,232 200,240 165,232 C140,226 120,214 108,204 C96,206 84,200 78,190 Z"
CEREB_OUT = "M264,216 C272,246 312,258 340,240 C354,230 356,212 344,203 C332,208 318,214 300,214 C288,214 276,214 264,216 Z"
STEM = "M242,228 C246,246 252,260 254,276 C258,281 266,280 268,275 C266,258 264,242 262,222"
SULCI = [
 "M110,190 C140,172 180,162 225,160 C250,158 268,150 282,140",              # Sylvius
 "M232,50 C220,80 236,104 222,132 C216,146 226,154 228,160",                # central
 "M206,47 C194,80 210,102 198,132 C194,146 202,156 202,163",               # précentral
 "M258,54 C248,82 266,100 256,124 C252,136 262,142 270,148",               # postcentral
 "M150,62 C168,80 150,96 168,110 C178,118 168,132 182,142",
 "M122,74 C138,88 124,102 140,114",
 "M100,110 C124,114 136,98 158,106 C170,110 176,104 186,100",
 "M88,150 C112,142 134,156 158,140 C170,134 180,140 190,136",
 "M84,176 C100,170 112,176 124,168",
 "M300,66 C290,96 314,110 302,134 C298,148 314,156 326,172",
 "M330,86 C318,100 330,112 324,126",
 "M342,110 C326,124 336,140 356,146",
 "M350,170 C336,176 334,190 344,200",
 "M128,204 C158,194 190,206 220,194 C240,188 256,198 272,192",
 "M150,222 C172,214 196,224 222,214",
 "M282,170 C296,160 312,170 330,160",
 "M236,138 C252,130 262,140 276,132",
 "M170,180 C186,172 200,182 214,176",
]
FOLIA = ["M272,224 C292,236 320,236 342,222", "M278,233 C298,244 322,242 340,231", "M288,242 C304,250 322,248 334,240", "M300,214 C304,226 304,238 300,250"]

def bez(p0, p1, p2, p3, n=24):
    return [tuple((1-t)**3*p0[i] + 3*(1-t)**2*t*p1[i] + 3*(1-t)*t**2*p2[i] + t**3*p3[i] for i in (0, 1)) for t in [k/n for k in range(1, n+1)]]

def poly(d):
    toks = re.findall(r'[MCLZ]|-?\d+\.?\d*', d); pts = []; i = 0; cur = None
    while i < len(toks):
        t = toks[i]
        if t == 'M': cur = (float(toks[i+1]), float(toks[i+2])); pts.append(cur); i += 3
        elif t == 'C':
            a = (float(toks[i+1]), float(toks[i+2])); b = (float(toks[i+3]), float(toks[i+4])); c = (float(toks[i+5]), float(toks[i+6]))
            pts += bez(cur, a, b, c); cur = c; i += 7
        elif t == 'L': cur = (float(toks[i+1]), float(toks[i+2])); pts.append(cur); i += 3
        else: i += 1
    return pts

def inside(p, P):
    x, y = p; c = False
    for (x1, y1), (x2, y2) in zip(P, P[1:] + P[:1]):
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1) + x1: c = not c
    return c

PB, PC = poly(OUT), poly(CEREB_OUT)

def rnd_in(P, n, box):
    out = []
    while len(out) < n:
        p = (random.uniform(box[0], box[2]), random.uniform(box[1], box[3]))
        if inside(p, P): out.append(p)
    return out

def flare(x, y, r, col, op=1):
    return (f'<g opacity="{op}"><path d="M{x},{y-r*3.2} L{x+r*.35},{y-r*.35} L{x+r*3.2},{y} L{x+r*.35},{y+r*.35} L{x},{y+r*3.2} L{x-r*.35},{y+r*.35} '
            f'L{x-r*3.2},{y} L{x-r*.35},{y-r*.35}Z" fill="{col}"/><circle cx="{x}" cy="{y}" r="{r*.9}" fill="{col}"/></g>')

def bumpy(P, amp=2.6, period=19):
    # contour avec bosses de circonvolutions : déplacement le long de la normale
    n = len(P); L = 0; acc = [0]
    for i in range(1, n): L += math.dist(P[i-1], P[i]); acc.append(L)
    out = []
    for i in range(n):
        (x0, y0), (x1, y1) = P[i-1], P[(i+1) % n]
        tx, ty = x1-x0, y1-y0; m = math.hypot(tx, ty) or 1
        nx, ny = ty/m, -tx/m
        b = amp * abs(math.sin(math.pi * acc[i] / period))
        out.append((P[i][0] + nx*b, P[i][1] + ny*b))
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in out) + ' Z'

def meander(P, n=46):
    lines = []
    for _ in range(n):
        x, y = rnd_in(P, 1, (90, 60, 355, 220))[0]
        a = random.uniform(0, 2*math.pi); pts = [(x, y)]
        for _ in range(random.randint(10, 22)):
            a += random.uniform(-.9, .9)
            nx_, ny_ = x + 4*math.cos(a), y + 4*math.sin(a)
            if not inside((nx_, ny_), P): break
            x, y = nx_, ny_; pts.append((x, y))
        if len(pts) > 5:
            d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}' + ''.join(f' Q{pts[i][0]:.1f},{pts[i][1]:.1f} {(pts[i][0]+pts[i+1][0])/2:.1f},{(pts[i][1]+pts[i+1][1])/2:.1f}' for i in range(1, len(pts)-1))
            lines.append(d)
    return lines

def brain(line='#d7e3ff', star='#ffffff', glow=True):
    stars = rnd_in(PB, 230, (65, 40, 372, 240)) + rnd_in(PC, 25, (262, 200, 358, 258))
    nodes = rnd_in(PB, 44, (80, 55, 362, 225))
    # constellations : chaque nœud relié à ses 1 ou 2 plus proches voisins
    edges = set()
    for i, a in enumerate(nodes):
        d = sorted(((math.dist(a, b), j) for j, b in enumerate(nodes) if j != i))[:random.choice((1, 2, 2))]
        for _, j in d:
            if _ < 48: edges.add(tuple(sorted((i, j))))
    o = ['<defs><filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/>'
         '<feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
         '<filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>'
         f'<radialGradient id="halo"><stop offset="0" stop-color="{line}" stop-opacity=".16"/><stop offset="1" stop-color="{line}" stop-opacity="0"/></radialGradient></defs>']
    if glow: o.append('<ellipse cx="222" cy="150" rx="185" ry="130" fill="url(#halo)"/>')
    g = 'filter="url(#gl)"' if glow else ''
    o.append(f'<g {g} fill="none" stroke="{line}" stroke-linecap="round" stroke-linejoin="round">')
    BO = bumpy(PB); o.append(f'<path d="{BO}" stroke-width="1.5"/><path d="{BO}" stroke-width="0.55" transform="translate(222,150) scale(.975) translate(-222,-150)" stroke-opacity=".4"/>')
    o.append(f'<path d="{CEREB_OUT}" stroke-width="1.3"/><path d="{STEM}" stroke-width="1.2"/>')
    for d in SULCI[:3] + SULCI[13:14]: o.append(f'<path d="{d}" stroke-width="1" stroke-opacity=".75"/><path d="{d}" stroke-width=".5" stroke-opacity=".35" transform="translate(2.5,1.5)"/>')
    for d in meander(PB): o.append(f'<path d="{d}" stroke-width=".75" stroke-opacity=".55"/>')
    for d in FOLIA: o.append(f'<path d="{d}" stroke-width=".7" stroke-opacity=".6"/>')
    for i, j in edges:
        (x1, y1), (x2, y2) = nodes[i], nodes[j]
        o.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke-width=".7" stroke-opacity=".75"/>')
    o.append('</g>')
    o.append(f'<g {g}>')
    for x, y in stars: o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{random.choice((.45,.6,.8,1))}" fill="{star}" opacity="{random.uniform(.4,1):.2f}"/>')
    for k, (x, y) in enumerate(nodes):
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="1.5" fill="{star}"/>')
        if k % 6 == 0: o.append(flare(round(x, 1), round(y, 1), 1.5, star))
    # poussière d'étoiles qui s'élève et se raréfie vers le haut
    for _ in range(150):
        x = random.gauss(222, 62); top = 40 + abs(x - 222) * .35
        y = top - random.expovariate(1/38)
        if y < -95: continue
        op = max(.15, min(1, (y + 95) / 120))
        o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{random.choice((.5,.7,.9,1.2,1.5))}" fill="{star}" opacity="{op:.2f}"/>')
    for x, y in ((190, -8), (262, 6), (228, -42), (300, 26), (150, 24)): o.append(flare(x, y, 1.2, star, .9))
    o.append('</g>')
    return ''.join(o)

def page(bg, inner, w, h, vb):
    rect = f'<rect x="-300" y="-300" width="1200" height="1200" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}">{rect}{inner}</svg>'

B = brain()
open('out/cerveau-photo_nuit.svg', 'w').write(page('#101b33', B, 600, 900, "10 -130 420 630"))
open('out/cerveau-photo_carre_nuit.svg', 'w').write(page('#101b33', B, 800, 800, "20 -100 400 400"))
open('out/cerveau-photo_transparent.svg', 'w').write(page(None, B, 800, 800, "20 -100 400 400"))
random.seed(11); W = brain('#13233f', '#13233f', glow=False)
open('out/cerveau-photo_blanc.svg', 'w').write(page('#ffffff', W, 800, 800, "20 -100 400 400"))
print('ok')
