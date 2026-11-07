# Import d'une annale au format texte de seed/p2-* (voir l'en-tête de seed/p2-endocrino/2025-2026.txt).
# Le corrigé passé en argument est vérifié question par question avant tout envoi.
# Usage : python3 annale.py fichier.txt "Source" "UE" "level" "Tag annale" "Préfixe dossiers" "corrigé" [--go]
# corrigé : réponses dans l'ordre des questions, séparées par des espaces ; « R » pour une réponse courte.
import json, sys, subprocess
f, src, ue, level, annale, prefix, key = sys.argv[1:8]
go = '--go' in sys.argv
L = [l.rstrip('\n') for l in open(f) if l.strip() and not l.startswith('# Format') and not l.startswith('# «')]
blocks = []; cur = None; q = None
for l in L:
    if l.startswith('# '):
        t = l[2:].strip(); t = t[3:] if t.startswith('DP ') else t
        cur = {'title': None if t == 'SQI' else t, 'intro': None, 'qs': []}; blocks.append(cur)
    elif l.startswith('@ '): cur['intro'] = l[2:]
    elif l[:2] in ('Q ', 'Q*', 'R '):
        q = {'kind': l[0], 'single': l[1] == '*', 'stem': l[2:].strip(), 'opts': [], 'acc': [], 'expl': None, 'img': None}; cur['qs'].append(q)
    elif l[:2] in ('+ ', '- '):
        t, _, e = l[2:].partition(' | '); q['opts'].append((t.strip(), l[0] == '+', e.strip()))
    elif l.startswith('= '): q['acc'] = [a.strip() for a in l[2:].split(';') if a.strip()]
    elif l.startswith('! '): q['expl'] = l[2:]
    elif l.startswith('% '): q['img'] = l[2:].strip()
    else: sys.exit('ligne non reconnue : ' + l[:80])
allq = [x for b in blocks for x in b['qs']]
keys = key.split()
assert len(keys) == len(allq), (len(keys), len(allq))
for i, (x, k) in enumerate(zip(allq, keys)):
    if x['kind'] == 'R':
        assert k == 'R' and x['acc'], (i + 1, 'QROC'); continue
    got = ''.join('ABCDEF'[j] for j, o in enumerate(x['opts']) if o[1])
    assert got == k, (i + 1, got, k, x['stem'][:60])
    for o in x['opts']:
        assert o[2], (i + 1, 'explication manquante', o[0][:40])
        assert o[2].startswith('Vrai') == o[1] or 'corrigé' in o[2], (i + 1, o[0][:40], o[2][:40])
    if x['single']: assert len(got) == 1, (i + 1, 'QRU')
print(f'{len(allq)} questions, {sum(1 for b in blocks if b["title"])} dossiers : corrigé vérifié')
if not go: sys.exit()
# IMG_BASE : autre emplacement des images (ex. /annales-uness/ pour des images servies par le site depuis public/).
IMG = __import__('os').environ.get('IMG_BASE', 'https://hzkvshojykyidplzemsq.supabase.co/storage/v1/object/public/qcm-images/annales/')
Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
sql = ["begin;",
 f"insert into tags(category,name,level) select 'UE',{Q(ue)},{Q(level)} where not exists (select 1 from tags where category='UE' and name={Q(ue)});",
 f"insert into tags(category,name) select 'Annales',{Q(annale)} where not exists (select 1 from tags where category='Annales' and name={Q(annale)});",
 "create temp table cs(k int, title text, intro text) on commit drop;",
 "create temp table imp(k int, step int, pos int, type text, stem text, options jsonb, acc text[], expl text, img text) on commit drop;"]
cases = []; rows = []; pos = int(__import__("os").environ.get("POS0", "0"))
for bi, b in enumerate(blocks):
    if b['title']: cases.append(f"({bi},{Q(prefix + ' · ' + b['title'])},{Q(b['intro'] or '')})")
    for si, x in enumerate(b['qs'], 1):
        pos += 1
        typ = 'qroc' if x['kind'] == 'R' else ('single' if x['single'] else 'multiple')
        o = [] if typ == 'qroc' else [{'key': 'ABCDEF'[j], 'text': t, 'correct': c, 'explanation': e} for j, (t, c, e) in enumerate(x['opts'])]
        acc = 'array[' + ','.join(Q(a) for a in x['acc']) + ']::text[]' if x['acc'] else "'{}'"
        rows.append(f"({bi if b['title'] else 'null'},{si if b['title'] else 'null'},{pos},{Q(typ)},{Q(x['stem'])},{Q(json.dumps(o, ensure_ascii=False))}::jsonb,{acc},{Q(x['expl'])},{Q(IMG + x['img'] if x['img'] else None)})")
if cases: sql.append("insert into cs values " + ",".join(cases) + ";")
sql.append("insert into imp values " + ",\n".join(rows) + ";")
sql.append(f"""create temp table cmap on commit drop as select k, gen_random_uuid() id, title, intro from cs;
insert into case_files(id,bank_id,title,intro,source) select id,(select id from banks where name='Annales des profs'),title,intro,{Q(src)} from cmap;
with ins as (insert into questions(bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step,image_url)
 select (select id from banks where name='Annales des profs'),imp.type,imp.stem,imp.options,imp.acc,imp.expl,{Q(src)},imp.pos,cmap.id,imp.step,imp.img from imp left join cmap on cmap.k=imp.k returning id)
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins cross join (select id from tags where (category='UE' and name={Q(ue)}) or (category='Source' and name='Faculté') or (category='Annales' and name={Q(annale)})) t;
commit;""")
import os
if os.environ.get('SQL_OUT'):
    open(os.environ['SQL_OUT'], 'w').write("\n".join(sql)); print('SQL écrit dans', os.environ['SQL_OUT']); sys.exit()
body = json.dumps({'query': "\n".join(sql)})
r = subprocess.run(['curl', '-sS', '-X', 'POST', 'https://api.supabase.com/v1/projects/hzkvshojykyidplzemsq/database/query', '-H', 'Content-Type: application/json', '--data-binary', '@-'], input=body, capture_output=True, text=True)
print('import :', r.stdout[:300], r.stderr[:300])
