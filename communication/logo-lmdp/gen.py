# Logos LMDP : polices libres (OFL) Kaushan Script, Sedgwick Ave Display, Permanent Marker (paquets @fontsource dans f/). python3 gen.py puis node shot.cjs
import sys, glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

def text_path(fontname, text, size=200, track=0):
    f = TTFont(glob.glob(f'f/*/package/files/{fontname}-latin-400-normal.woff2')[0])
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    sc = size / upm; x = 0; pen = SVGPathPen(gs)
    for ch in text:
        g = cmap[ord(ch)]
        tp = TransformPen(pen, (sc, 0, 0, -sc, x, 0))
        gs[g].draw(tp)
        x += gs[g].width * sc + track
    return pen.getCommands(), x

def svg(fontname, text, swash, sub=None, fg='#fff', bg=None, size=200, track=0, rot=-8, skew=-6, w=1000, h=520):
    d, tw = text_path(fontname, text, size, track)
    bgr = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    subt = (f'<text x="{w/2}" y="{h-40}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" '
            f'font-size="26" letter-spacing="9" fill="{fg}">{sub}</text>') if sub else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{bgr}'
            f'<g transform="translate({w/2},{h/2+40}) rotate({rot}) skewX({skew}) translate({-tw/2},0)" fill="{fg}">'
            f'<path d="{d}"/>{swash(tw)}</g>{subt}</svg>')

def swash_under(tw):
    # trait de pinceau effilé sous les lettres, qui remonte vers la droite
    x0, x1 = -10, tw + 30
    return (f'<path d="M{x0},38 C{tw*0.30},62 {tw*0.62},56 {x1},18 '
            f'C{tw*0.64},44 {tw*0.32},48 {x0+6},30 Z"/>')

def none(tw): return ''

V = {
 'A_kaushan': ('kaushan-script', 'Lmdp.', swash_under, None, 230, 0),
 'B_sedgwick': ('sedgwick-ave-display', 'LMDP.', swash_under, None, 250, 4),
 'C_marker': ('permanent-marker', 'LMDP.', none, 'LA MÉDECINE DU PEUPLE', 190, 6),
 'D_kaushan_sub': ('kaushan-script', 'Lmdp.', swash_under, 'LA MÉDECINE DU PEUPLE', 230, 0),
}
for k, (fn, t, sw, sub, size, tr) in V.items():
    for mode, fg, bg in (('noir', '#ffffff', '#0b0b0b'), ('blanc', '#0b0b0b', '#ffffff'), ('canard', '#ffffff', '#0f766e'), ('transparent', '#ffffff', None)):
        open(f'out/{k}_{mode}.svg', 'w').write(svg(fn, t, sw, sub, fg, bg, size, tr))
print('ok')
