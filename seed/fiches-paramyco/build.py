# Fiches de synthèse de parasitologie-mycologie (demande de Lounis, 23/11), d'après le polycopié des profs
# DFGSM3 2026-2027 uniquement. Une fiche PDF par grand groupe, une maladie par page.
# Usage : python3 build.py  (écrit les HTML ici), puis node render.cjs <dossier> 1-*.html …
import html, importlib, sys

def esc(s):
    # Texte des données : **gras**, //italique//, le reste échappé.
    s = html.escape(s, quote=False)
    import re
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"//(.+?)//", r"<i>\1</i>", s)
    return s

def items(lst):
    out = []
    for x in lst:
        if isinstance(x, tuple):
            out.append(f'<li><span class="key">{esc(x[0])}</span> : {esc(x[1])}</li>')
        else:
            out.append(f"<li>{esc(x)}</li>")
    return "<ul>" + "".join(out) + "</ul>"

def disease(d, first):
    brk = "" if first else ' style="break-before: page"'
    h = [f'<section{brk}>', f'<header><span class="tag">{esc(d["tag"])}</span><h1>{esc(d["name"])}</h1><p>{esc(d["sub"])}</p></header>',
         f'<div class="def"><b>Définition</b> — {esc(d["def"])}</div>',
         '<div class="grid">',
         f'<div class="box"><h2>Agent et transmission</h2>{items(d["agent"])}</div>',
         f'<div class="box"><h2>Clinique</h2>{items(d["clin"])}</div>',
         '</div><div class="grid" style="margin-top:10px">',
         f'<div class="box dx"><h2>Diagnostic</h2>{items(d["dx"])}</div>',
         f'<div class="box tt"><h2>Traitement</h2>{items(d["tt"])}<h3>Prévention</h3>{items(d["prev"])}</div>',
         '</div>']
    if d.get("extra"):
        for title, lst in d["extra"]:
            h.append(f'<div class="box" style="margin-top:10px"><h2>{esc(title)}</h2>{items(lst)}</div>')
    h.append(f'<div class="tip">À retenir : {esc(d["retenir"])}</div></section>')
    return "\n".join(h)

def page(group):
    body = "\n".join(disease(d, i == 0) for i, d in enumerate(group.DISEASES))
    toc = " · ".join(esc(d["name"]) for d in group.DISEASES)
    return f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><title>{esc(group.TITLE)}</title></head><body>
{body}
</body></html>'''

if __name__ == "__main__":
    sys.path.insert(0, __import__("os").path.dirname(__file__))
    for mod in sys.argv[1:] or ["g1_ectoparasites", "g2_nematodes", "g3_plathelminthes", "g4_protozoaires_intestinaux", "g5_protozoaires_sanguins", "g6_champignons"]:
        g = importlib.import_module(mod)
        open(__import__("os").path.join(__import__("os").path.dirname(__file__), g.FILE), "w").write(page(g))
        print(g.FILE, len(g.DISEASES), "maladies")
