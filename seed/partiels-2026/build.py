"""Convertit les sujets de partiels (fichiers .txt de ce dossier) en données pour le site.

Usage : python3 seed/partiels-2026/build.py [dossier des photos recadrées]
- écrit src/data/partiels2026.json
- si un dossier de photos est donné (photos NNN.jpg déjà recadrées sur l'écran),
  copie les photos citées dans public/partiels-2026/ et découpe les figures (FIG).

Format : EPREUVE id | titre | sous-titre ; STATS ; STATSIMG fichier (diapo des notes de la promo dans public/partiels-2026/) ; NOTE ; ARTICLE <case_id> ;
PART titre ; INTRO ; AUTHORS ; Q num TYPE [photos] énoncé ; NEUTRALISEE ;
FIG NNN x0,y0,x1,y1 ; TEXT ; TABLE a|b|c ; + / - / ? proposition | explication ;
= réponses de QROC séparées par « ; » ; ! commentaire ; % chiffres de la promo ;
THEME titre [photos] sujet | points.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ORDER = ["cardio", "infectio", "lca", "sante-publique", "medecine-legale"]
LETTERS = "ABCDEFGH"


def photos(s):
    s = s.strip()
    return [f"{int(x):03d}" for x in s.split(",") if x.strip()] if s else []


def parse(path):
    ep = {"parts": [], "questions": [], "themes": []}
    q = None
    for raw in open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        if not line.strip():
            continue
        tag, _, rest = line.partition(" ")
        rest = rest.strip()
        if tag == "EPREUVE":
            ep["id"], ep["title"], ep["subtitle"] = [x.strip() for x in rest.split("|")]
        elif tag in ("STATS", "NOTE"):
            ep[tag.lower()] = rest
        elif tag == "STATSIMG":
            ep["statsImg"] = rest
        elif tag == "ARTICLE":
            ep["article"] = rest
        elif tag == "PART":
            ep["parts"].append({"title": rest})
        elif tag == "INTRO":
            ep["parts"][-1]["intro"] = rest
        elif tag == "AUTHORS":
            ep["parts"][-1]["authors"] = rest
        elif tag == "THEME":
            m = re.match(r"(.+?) \[([\d,]*)\] (.+?) \| (.+)", rest)
            ep["themes"].append({"label": m[1], "photos": photos(m[2]), "title": m[3],
                                 "points": [p.strip() for p in m[4].split(";")]})
        elif tag == "Q":
            m = re.match(r"(\S+) (QRM|QRU|QRP2|QRP3|QROC) \[([\d,]*)\] (.+)", rest)
            assert m, line
            q = {"id": f"{ep['id']}-{len(ep['questions']) + 1}", "num": m[1], "part": len(ep["parts"]) - 1,
                 "type": m[2], "stem": m[4], "photos": photos(m[3]), "blocks": [], "options": []}
            ep["questions"].append(q)
        elif tag == "NEUTRALISEE":
            q["neutralized"] = True
        elif tag == "FIG":
            num, box = rest.split()
            q.setdefault("figs", []).append({"photo": f"{int(num):03d}", "box": [int(v) for v in box.split(",")]})
        elif tag == "TEXT":
            q["blocks"].append({"text": rest})
        elif tag == "TABLE":
            row = [c.strip() for c in rest.split("|")]
            if q["blocks"] and "table" in q["blocks"][-1]:
                q["blocks"][-1]["table"].append(row)
            else:
                q["blocks"].append({"table": [row]})
        elif tag in "+-?":
            text, _, expl = rest.partition(" | ")
            o = {"key": LETTERS[len(q["options"])], "text": text.strip(),
                 "correct": {"+": True, "-": False, "?": None}[tag]}
            if expl.strip():
                o["expl"] = expl.strip()
            q["options"].append(o)
        elif tag == "=":
            q["answers"] = [a.strip() for a in rest.split(";") if a.strip()]
        elif tag == "!":
            q.setdefault("comments", []).append(rest)
        elif tag == "%":
            q["promo"] = rest
        else:
            raise ValueError(f"{path}: ligne inconnue : {line}")
    for q in ep["questions"]:
        n = len(q["options"])
        if q["type"] == "QROC":
            assert q.get("answers") and n == 0, q["id"]
        else:
            assert n == 5, (q["id"], n)
            good = sum(1 for o in q["options"] if o["correct"])
            if q["type"] == "QRU":
                assert good == 1, q["id"]
            if q["type"].startswith("QRP"):
                assert good <= int(q["type"][3]), q["id"]
    return ep


def main():
    eps = [parse(os.path.join(HERE, f"{name}.txt")) for name in ORDER]
    out = os.path.join(ROOT, "src", "data", "partiels2026.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    # Espace insécable avant « % » et « : »… pour que « 93 % » ne soit jamais coupé en fin de ligne.
    text = json.dumps(eps, ensure_ascii=False, separators=(",", ":"))
    text = re.sub(r"(\d) %", "\\1\u00a0%", text)
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    total = sum(len(e["questions"]) for e in eps)
    print(f"{out} : {len(eps)} épreuves, {total} questions")
    if len(sys.argv) > 1:
        from PIL import Image
        src, dst = sys.argv[1], os.path.join(ROOT, "public", "partiels-2026")
        os.makedirs(dst, exist_ok=True)
        used = set()
        for e in eps:
            for q in e["questions"]:
                used.update(q["photos"])
                for fig in q.get("figs", []):
                    im = Image.open(os.path.join(src, fig["photo"] + ".jpg")).crop(fig["box"])
                    im.save(os.path.join(dst, f"fig-{fig['photo']}.jpg"), quality=80, optimize=True)
            for t in e["themes"]:
                used.update(t["photos"])
        for p in sorted(used):
            im = Image.open(os.path.join(src, p + ".jpg"))
            if p == "098":  # tête d'un étudiant en bas de la photo
                im = im.crop((0, 0, im.width, int(im.height * 0.62)))
            im.thumbnail((1200, 1200))
            im.save(os.path.join(dst, p + ".jpg"), quality=68, optimize=True, progressive=True)
        print(f"{len(used)} photos dans {dst}")


main()
