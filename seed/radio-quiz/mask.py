# Images du quiz « Repérer une structure » sans leurs légendes : chaque sigle écrit sur l'image est effacé
# (pixels du texte repérés par contraste avec le fond de l'étiquette, puis comblés par inpainting ; une étiquette
# en encadré blanc est simplement vidée ; un sigle en rouge est repéré par sa seule couleur). Positions dans src/lib/radioLabels.json.
# Usage : python3 seed/radio-quiz/mask.py <dossier des images d'origine> (téléchargées depuis qcm-images/radio/)
import json, os, sys
import cv2
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
LABELS = json.load(open(os.path.join(ROOT, "src/lib/radioLabels.json")))
SRC = sys.argv[1]
OUT = os.path.join(ROOT, "public/radio-quiz")
PAD = 6

for iid, spec in LABELS.items():
    if iid.startswith("_"):
        continue
    name = f"chest2-{int(iid.split('-')[1]):02d}.jpg"
    im = cv2.imread(os.path.join(SRC, name))
    h, w = im.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    for lab in spec["labels"]:
        x, y, bw, bh = lab[1:5]
        x0, y0, x1, y1 = max(0, x - PAD), max(0, y - PAD), min(w, x + bw + PAD), min(h, y + bh + PAD)
        if len(lab) > 5 and lab[5] == "b":
            # Étiquette en encadré blanc : on garde le cadre, on efface le texte.
            im[y0 + 5:y1 - 5, x0 + 5:x1 - 5] = 255
            continue
        roi = im[y0:y1, x0:x1].astype(np.int16)
        border = np.concatenate([roi[0], roi[-1], roi[:, 0], roi[:, -1]])
        bg = np.median(border, axis=0)
        dist = np.abs(roi - bg).sum(axis=2)
        sat = roi.max(axis=2) - roi.min(axis=2)  # le scanner est en gris : un pixel coloré est du texte
        # « r » : texte coloré (rouge) posé sur le cœur : seule la couleur compte, sinon le myocarde clair serait effacé.
        red_only = len(lab) > 5 and lab[5] == "r"
        text = ((sat > 35) if red_only else ((dist > 60) | (sat > 35))).astype(np.uint8) * 255
        text = cv2.dilate(text, np.ones((7, 7), np.uint8))
        mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], text)
    out = cv2.inpaint(im, mask, 6, cv2.INPAINT_TELEA)
    cv2.imwrite(os.path.join(OUT, name), out, [cv2.IMWRITE_JPEG_QUALITY, 85])
    print(name)
