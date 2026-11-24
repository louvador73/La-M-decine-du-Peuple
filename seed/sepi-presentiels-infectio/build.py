# Synthèses des SEPI présentiels d'infectio-dermato (UE 3, D1), demande de Lounis du 24/11, d'après les retrans
# de la corpo (2026-2027, archives si manquant). Une fiche PDF par SEPI.
# Usage : python3 build.py [s01 …]  (écrit les HTML ici), puis node render.cjs <dossier> sepi-presentiel-*.html
import html, importlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))

def esc(s):
    # **gras**, //italique//, le reste échappé.
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    return re.sub(r"//(.+?)//", r"<i>\1</i>", s)

def items(lst):
    out = []
    for x in lst:
        out.append(f'<li><span class="key">{esc(x[0])}</span> : {esc(x[1])}</li>' if isinstance(x, tuple) else f"<li>{esc(x)}</li>")
    return "<ul>" + "".join(out) + "</ul>"

def figure(img):
    src, cap = img
    return f'<figure><img src="img/{src}" alt=""><figcaption>{esc(cap)}</figcaption></figure>'

def page(m):
    h = [f'<header><span class="tag">SEPI présentiel {m.NUM} · Infectio-Dermato · D1</span><h1>{esc(m.TITLE)}</h1><p>{esc(m.SUB)}</p></header>']
    for i, s in enumerate(m.SECTIONS):
        cls = "box" + (" " + s["kind"] if s.get("kind") else "")
        brk = ' style="break-before: page"' if s.get("newpage") else ""
        body = items(s["items"]) + "".join(figure(x) for x in s.get("img", []))
        h.append(f'<div class="{cls}"{brk}><h2>{esc(s["title"])}</h2>{body}</div>')
    if getattr(m, "QUIZ", None):
        h.append('<div class="box quiz"><h2>Questions posées pendant le SEPI</h2><ol>' +
                 "".join(f"<li><b>{esc(q)}</b><br>{esc(a)}</li>" for q, a in m.QUIZ) + "</ol></div>")
    h.append('<div class="tip"><b>À retenir</b>' + items(m.RETENIR) + "</div>")
    return f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="extra.css"><title>{esc(m.TITLE)}</title></head><body>
<section>{"".join(h)}</section>
</body></html>'''

if __name__ == "__main__":
    sys.path.insert(0, HERE)
    mods = sys.argv[1:] or sorted(f[:-3] for f in os.listdir(HERE) if re.fullmatch(r"s\d\d\.py", f))
    for name in mods:
        m = importlib.import_module(name)
        fn = f"sepi-presentiel-{m.NUM}.html"
        open(os.path.join(HERE, fn), "w").write(page(m))
        print(fn, len(m.SECTIONS), "sections", len(getattr(m, "QUIZ", [])), "questions")
