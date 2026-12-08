"""Figures de l'examen d'épidémiologie du 19/12/2019 (photos de pages du Drive du tutorat).
Usage : python3 figures.py <dossier des images extraites par pdfimages (d-001.ppm…)> <dossier de sortie>
Recadre chaque figure, redresse légèrement, aplatit l'ombre de la photo (division par un flou) et blanchit le fond."""
import sys
from PIL import Image, ImageFilter, ImageOps

src, out = sys.argv[1], sys.argv[2]
# (page, nom, boîte, angle de redressement en degrés)
FIGS = [
    (1, "diabete-figure-1", (96, 428, 632, 1096), 0.3),
    (1, "diabete-figure-2", (58, 1168, 600, 1536), 0.0),
    (5, "retino-flow", (226, 1030, 920, 1750), 0.0),
    (6, "retino-forest", (84, 600, 892, 872), 0.4),
    (7, "retino-sousgroupes", (158, 392, 982, 540), 1.2),
    (7, "retino-funnel", (262, 740, 780, 1000), 0.6),
    (9, "champs-tableau-1", (100, 1150, 820, 1365), 0.0),
    (10, "champs-tableau-2", (105, 434, 775, 630), 0.0),
]
for page, name, box, angle in FIGS:
    im = Image.open(f"{src}/d-{page:03d}.ppm").convert("L")
    im = im.crop(box)
    if angle:
        im = im.rotate(-angle, resample=Image.BICUBIC, expand=False, fillcolor=255)
    bg = im.filter(ImageFilter.GaussianBlur(25))
    flat = Image.eval(Image.merge("L", [im]), lambda v: v)
    px, pb = flat.load(), bg.load()
    for y in range(flat.height):
        for x in range(flat.width):
            b = max(pb[x, y], 1)
            px[x, y] = min(255, int(px[x, y] * 255 / b))
    flat = ImageOps.autocontrast(flat, cutoff=(1, 0))
    flat = flat.point(lambda v: 255 if v > 225 else v)
    w = 1400
    flat = flat.resize((w, round(flat.height * w / flat.width)), Image.LANCZOS)
    if name == "retino-sousgroupes":  # reste de la phrase d'introduction au-dessus du tableau
        from PIL import ImageDraw
        ImageDraw.Draw(flat).rectangle((0, 0, 760, 16), fill=255)
    flat.save(f"{out}/{name}.jpg", quality=90)
    print(name, flat.size)
