"""Fabrique les images du quiz « Pointe l'anomalie » et src/data/imagerieCases.json,
puis celles du quiz « Quelle structure ? » et src/data/imagerieStructures.json (même dossier).
usage : python3 build.py <dossier des images extraites> <dossier public/imagerie> <fichier json> [planche.jpg]
Image du quiz = découpe où les flèches de couleur du prof sont effacées (inpainting) ;
image de réponse = découpe d'origine, avec les flèches."""
import sys, json, os
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cases import CASES, STRUCTS

src_dir, out_dir, json_path = sys.argv[1:4]
sheet = sys.argv[4] if len(sys.argv) > 4 else None
os.makedirs(out_dir, exist_ok=True)
MAXW = 900
out, previews = [], []


def clean_crop(c):
    im = cv2.imread(os.path.join(src_dir, c["src"] + ".jpg"))
    x0, y0, x1, y1 = c["crop"]
    crop = im[y0:y1, x0:x1].copy()
    hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
    mask = ((hsv[..., 1] > c.get("sat", 70)) & (hsv[..., 2] > 70)).astype(np.uint8) * 255
    for ex0, ey0, ex1, ey1 in c.get("erase", []):
        mask[ey0 - y0:ey1 - y0, ex0 - x0:ex1 - x0] = 255
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)
    clean = cv2.inpaint(crop, mask, 7, cv2.INPAINT_TELEA)
    h, w = crop.shape[:2]
    s = min(1.0, MAXW / w)
    size = (round(w * s), round(h * s))
    for img, name in ((clean, c["id"]), (crop, c["id"] + "-r")):
        cv2.imwrite(os.path.join(out_dir, name + ".jpg"), cv2.resize(img, size, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 86])
    return crop, clean, size, s, w, h


def preview(c, left, right, size):
    H = int(400 * size[1] / size[0])
    pair = np.hstack([cv2.resize(left, (400, H)), cv2.resize(right, (400, H))])
    cv2.putText(pair, c["id"], (5, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
    previews.append(pair)


for c in CASES:
    crop, clean, size, s, w, h = clean_crop(c)
    x0, y0 = c["crop"][:2]
    tg = [[round((cx - x0) / w, 4), round((cy - y0) / h, 4), round(rx / w, 4), round(ry / h, 4)] for cx, cy, rx, ry in c["targets"]]
    out.append({k: c[k] for k in ("id", "ue", "mod", "theme", "title", "prompt", "caption", "source")} | {"w": size[0], "h": size[1], "targets": tg})
    if sheet:
        p = cv2.resize(crop, size)
        for cx, cy, rx, ry in c["targets"]:
            cv2.ellipse(p, (int((cx - x0) * s), int((cy - y0) * s)), (int(rx * s), int(ry * s)), 0, 0, 360, (0, 255, 0), 2)
        preview(c, p, cv2.resize(clean, size), size)

structs = []
for c in STRUCTS:
    crop, clean, size, s, w, h = clean_crop(c)
    x0, y0 = c["crop"][:2]
    assert all(m[2] in c["choices"] for m in c["marks"]), c["id"]
    marks = [[round((x - x0) / w, 4), round((y - y0) / h, 4), a] for x, y, a in c["marks"]]
    structs.append({k: c[k] for k in ("id", "ue", "mod", "theme", "title", "caption", "source", "choices")} | {"w": size[0], "h": size[1], "marks": marks})
    if sheet:
        q = cv2.resize(clean, size)
        f = 400 / size[0]
        q = cv2.resize(q, (400, int(400 * size[1] / size[0])))
        for i, (x, y, a) in enumerate(c["marks"]):
            pt = (int((x - x0) * s * f), int((y - y0) * s * f))
            cv2.circle(q, pt, 4, (0, 0, 255), -1)
            cv2.putText(q, str(i + 1), (pt[0] + 5, pt[1] - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 2)
        preview(c, cv2.resize(crop, size), cv2.resize(q, size), size)
json.dump(structs, open(json_path.replace("imagerieCases", "imagerieStructures"), "w"), ensure_ascii=False, indent=1)
json.dump(out, open(json_path, "w"), ensure_ascii=False, indent=1)
if sheet:
    for i in range(0, len(previews), 6):
        chunk = previews[i:i + 6]
        H = max(x.shape[0] for x in chunk)
        chunk = [cv2.copyMakeBorder(x, 0, H - x.shape[0] + 4, 0, 4, cv2.BORDER_CONSTANT) for x in chunk]
        while len(chunk) % 2: chunk.append(np.zeros_like(chunk[0]))
        cv2.imwrite(sheet.replace(".jpg", f"-{i // 6}.jpg"), np.vstack([np.hstack(chunk[j:j + 2]) for j in range(0, len(chunk), 2)]))
print(len(out), "coupes,", len(structs), "planches de structures")
