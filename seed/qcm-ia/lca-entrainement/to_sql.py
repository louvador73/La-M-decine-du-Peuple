# Conversion des QCM d'entraînement LCA (fichiers HTML envoyés par un étudiant, 11/11) en SQL d'import.
import json, re, html, sys, collections
D = sys.argv[1]
d = json.load(open(D + '/all.json'))
SETS = [('emule', 'Essai émulé'), ('article', 'Article COLIS-F'), ('article2', 'Article PNEUMO-COURT'), ('annales', 'Format annales'), ('cours', 'Cours')]

def text(h):
    if not h: return ''
    h = re.sub(r'<table.*?</table>', lambda m: table(m.group(0)), h, flags=re.S)
    h = re.sub(r'<br\s*/?>', '\n', h)
    h = re.sub(r'<[^>]+>', '', h)
    return html.unescape(h).strip()

def table(t):
    rows = re.findall(r'<tr>(.*?)</tr>', t, re.S)
    out = []
    head = None
    for r in rows:
        cells = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<br\s*/?>', ' ', re.sub(r'<(?!br)[^>]+>', '', c)))).strip() for c in re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', r, re.S)]
        cells = [re.sub(r'<[^>]+>', '', c) for c in cells]
        if head is None: head = [re.sub(r'\s*n = [\d\s]+', '', h).strip() for h in cells]; continue
        out.append('• ' + cells[0] + ' : ' + ' ; '.join(f'{h} {c}' for h, c in zip(head[1:], cells[1:])))
    return '\n' + '\n'.join(out) + '\n'

SHORT = {'Arrêt versus': 'Essai émulé : arrêter les bêtabloquants après un infarctus ?', 'Colchicine': 'COLIS-F : colchicine après un AVC ischémique', 'Antibiothérapie de 5': 'PNEUMO-COURT : 5 ou 10 jours d\'antibiotiques dans la pneumonie', 'SEVEN': 'SEVEN : 7 ou 14 jours dans la bactériémie urinaire (abstract en anglais)', 'étude IPP': 'IPP-FRACTURE : IPP et fractures (cohorte SNDS)'}
def title_of(case):
    t0 = _title(case)
    return next((v for k, v in SHORT.items() if t0.startswith(k)), t0)
def _title(case):
    t = text(case).split('\n')[0]
    m = re.match(r'(TITRE\.|Fictional abstract —|Résumé fictif —)\s*(.*)', t)
    t = m.group(2) if m else t
    t = re.split(r'\s+(Methods\.|Méthodes\.)', t)[0]
    return t.strip().rstrip('.')

Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
pre = lambda v, x: x if re.match(r'(Vrai|Faux)\b', x) else ('Vrai. ' if v else 'Faux. ') + x
sql = ["begin;",
 "insert into tags(category,name) select 'Source','QCM de Onur GULER' where not exists (select 1 from tags where category='Source' and name='QCM de Onur GULER');"]
summary = []
for key, label in SETS:
    qs = d[key]
    src = f'LCA · Entraînement partiel ({label})'
    chap = f'Entraînement partiel LCA · {label}'
    sql.append(f"insert into tags(category,name) select 'Chapitre',{Q(chap)} where not exists (select 1 from tags where category='Chapitre' and name={Q(chap)});")
    # Dossiers : à partir d'une question dont l'énoncé commun est un article complet, tant que l'énoncé est non vide.
    groups = []; cur = None
    for q in qs:
        c = q['case'] or ''
        if re.search(r'TITRE\.|Fictional abstract|Résumé fictif', c[:80]): cur = {'title': title_of(c), 'intro': text(c), 'qs': [q]}; groups.append(cur)
        elif c and cur: cur['qs'].append(q)
        else: cur = None; groups.append({'title': None, 'qs': [q]})
    pos = 0
    for gi, g in enumerate(groups):
        cid = None
        if g['title']:
            cid = f"(select id from cf where k={gi} and s={Q(key)})"
            intro = g['intro'] + "\n\nArticle fictif construit pour l'entraînement au partiel (chiffres inventés)."
            sql.append(f"insert into cf(s,k,id) values ({Q(key)},{gi},gen_random_uuid());")
            sql.append(f"insert into case_files(id,bank_id,title,intro,source) select id,null,{Q('Entraînement · ' + g['title'])},{Q(intro)},{Q(src)} from cf where k={gi} and s={Q(key)};")
            mode = collections.Counter((q['case'] or '') for q in g['qs'][1:]).most_common(1)
            mode = mode[0][0] if mode else ''
            summary.append(f"{key}: dossier « {g['title']} » {len(g['qs'])} QCM")
        for step, q in enumerate(g['qs'], 1):
            pos += 1
            stem = q['stem']
            c = q['case'] or ''
            if g['title'] and step > 1 and c and c != mode and "Voir l'article" not in c:
                stem = text(c) + '\n\n' + stem
            elif not g['title'] and c:
                stem = text(c) + '\n\n' + stem
            if q['type'] == 'qrp' and q['n']: stem += f" ({q['n']} propositions attendues)"
            typ = 'single' if q['type'] == 'qru' else 'multiple'
            opts = [{'key': 'ABCDE'[i], 'text': text(it['t']), 'correct': it['v'], 'explanation': pre(it['v'], text(it['x']))} for i, it in enumerate(q['items'])]
            got = ''.join(o['key'] for o in opts if o['correct']); assert got == q['ref'], (key, q['id'])
            sql.append(f"insert into imp values ({Q(key)},{pos},{Q(typ)},{Q(stem)},{Q(json.dumps(opts, ensure_ascii=False))}::jsonb,{Q(text(q['key']))},{cid if cid else 'null'},{step if cid else 'null'},{Q(src)},{Q(chap)});")
    summary.append(f"{key}: {len(qs)} QCM")
sql.insert(2, "create temp table cf(s text, k int, id uuid) on commit drop;")
sql.insert(3, "create temp table imp(s text, pos int, type text, stem text, options jsonb, expl text, case_id uuid, step int, src text, chap text) on commit drop;")
sql.append("""create temp table ins on commit drop as select gen_random_uuid() id, * from imp;
insert into questions(id,bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step)
 select id,null,type,stem,options,'{}',expl,src,pos,case_id,step from ins;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins join tags t on (t.category='UE' and t.name='LCA') or (t.category='Source' and t.name='QCM de Onur GULER') or (t.category='Chapitre' and t.name=ins.chap);
commit;""")
open(D + '/import.sql', 'w').write('\n'.join(sql))
print('\n'.join(summary))
