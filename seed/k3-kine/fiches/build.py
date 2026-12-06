# Fiches de cours K3 kiné 2026-2027 (espace K3 de La Médecine du Peuple, 06/12), d'après les cours du Drive « K3 - 26/27 ».
# Un module Python par chapitre (nsm_*.py, msk_*.py) : FILE, UE, TITLE, SUB, DEF, SECTIONS, TRAPS, RETENIR.
#   SECTIONS : liste de (titre, contenu) ; contenu = liste d'éléments (texte ou (clé, texte)),
#              ou ("table", [en-têtes], [[cellules]…]).  **gras**, //italique//.
# Usage : python3 build.py [modules…]  → HTML ici ; puis node render.cjs <dossier de sortie> [fichiers.html…]
import glob, html, importlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))

def esc(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    return re.sub(r"//(.+?)//", r"<i>\1</i>", s)

def items(lst):
    out = []
    for x in lst:
        out.append(f'<li><span class="key">{esc(x[0])}</span> : {esc(x[1])}</li>' if isinstance(x, tuple) else f"<li>{esc(x)}</li>")
    return "<ul>" + "".join(out) + "</ul>"

def content(c):
    if isinstance(c, tuple) and c and c[0] == "table":
        _, head, rows = c
        h = "".join(f"<th>{esc(x)}</th>" for x in head)
        r = "".join("<tr>" + "".join(f"<td>{esc(x)}</td>" for x in row) + "</tr>" for row in rows)
        return f"<table><tr>{h}</tr>{r}</table>"
    return items(c)

def page(m):
    secs = []
    for title, c in m.SECTIONS:
        wide = isinstance(c, tuple) or len(c) > 9
        secs.append(f'<div class="box{" wide" if wide else ""}"><h2>{esc(title)}</h2>{content(c)}</div>')
    traps = "".join(f'<div class="trap">{esc(t)}</div>' for t in getattr(m, "TRAPS", []))
    ret = items(m.RETENIR)
    return f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><title>{esc(m.TITLE)}</title></head><body>
<header><span class="tag">{esc(m.UE)} · K3 kiné 2026-2027</span><h1>{esc(m.TITLE)}</h1><p>{esc(m.SUB)}</p></header>
<div class="def"><b>L'essentiel</b> — {esc(m.DEF)}</div>
<div class="flow">{"".join(secs)}</div>
{traps}
<div class="box retenir"><h2>À retenir</h2>{ret}</div>
<p class="src">Fiche rédigée d'après les cours de l'UE {esc(m.UE)} (Drive K3 2026-2027) : {esc(m.SRC)}.</p>
</body></html>'''

if __name__ == "__main__":
    sys.path.insert(0, HERE)
    mods = sys.argv[1:] or sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(HERE, "[nm]s[mk]_*.py")))
    for mod in mods:
        m = importlib.import_module(mod)
        open(os.path.join(HERE, m.FILE), "w").write(page(m))
        print(m.FILE)
