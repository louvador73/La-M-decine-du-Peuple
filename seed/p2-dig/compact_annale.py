# SQL compact d'une annale au format seed/p2-* (même résultat que seed/import_annale.py --go), à passer à execute_sql (connecteur Supabase).
# Usage : python3 compact_annale.py fichier.txt "Source" "UE" "level" "Tag annale" "Préfixe dossiers" "corrigé" [Difficulté] > annale.sql
# Le corrigé est vérifié par import_annale.py (appelé d'abord). Propositions envoyées en « 1/0§texte§explication », reconstruites en JSON par Postgres.
import subprocess, sys, os
here = os.path.dirname(os.path.abspath(__file__))
f, src, ue, level, annale, prefix, key = sys.argv[1:8]
lvl = sys.argv[8] if len(sys.argv) > 8 else 'Difficile'
r = subprocess.run([sys.executable, os.path.join(here, '..', 'import_annale.py'), *sys.argv[1:8]], capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr or r.stdout)
print('--', r.stdout.strip(), file=sys.stderr)
L = [l.rstrip('\n') for l in open(f) if l.strip() and not l.startswith('# Format') and not l.startswith('# «')]
blocks, cur, q = [], None, None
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
IMG = os.environ.get('IMG_BASE', 'https://hzkvshojykyidplzemsq.supabase.co/storage/v1/object/public/qcm-images/annales/')
Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
out = ["begin;", f"do $$ begin if exists (select 1 from questions where source={Q(src)}) then raise exception 'déjà importé'; end if; end $$;",
 f"insert into tags(category,name,level) select 'UE',{Q(ue)},{Q(level)} where not exists (select 1 from tags where category='UE' and name={Q(ue)});",
 f"insert into tags(category,name) select 'Annales',{Q(annale)} where not exists (select 1 from tags where category='Annales' and name={Q(annale)});",
 "create temp table cs(k int, id uuid default gen_random_uuid(), title text, intro text) on commit drop;",
 "create temp table imp(k int, step int, pos int, type text, stem text, o text[], acc text[], expl text, img text) on commit drop;"]
cases, rows, pos = [], [], 0
for bi, b in enumerate(blocks):
    if b['title']: cases.append(f"({bi},{Q(prefix + ' · ' + b['title'])},{Q(b['intro'] or '')})")
    for si, x in enumerate(b['qs'], 1):
        pos += 1
        typ = 'qroc' if x['kind'] == 'R' else ('single' if x['single'] else 'multiple')
        o = 'array[' + ','.join(Q(('1' if c else '0') + '§' + t + '§' + e) for t, c, e in x['opts']) + ']::text[]' if x['opts'] else "'{}'"
        acc = 'array[' + ','.join(Q(a) for a in x['acc']) + ']::text[]' if x['acc'] else "'{}'"
        rows.append(f"({bi if b['title'] else 'null'},{si if b['title'] else 'null'},{pos},{Q(typ)},{Q(x['stem'])},{o},{acc},{Q(x['expl'])},{Q(IMG + x['img'] if x['img'] else None)})")
if cases: out.append("insert into cs(k,title,intro) values " + ",".join(cases) + ";")
out.append("insert into imp values\n" + ",\n".join(rows) + ";")
out.append(f"""insert into case_files(id,bank_id,title,intro,source) select id,(select id from banks where name='Annales des profs'),title,intro,{Q(src)} from cs;
with ins as (insert into questions(bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step,image_url)
 select (select id from banks where name='Annales des profs'),imp.type,imp.stem,coalesce((select jsonb_agg(jsonb_build_object('key',chr(64+i::int),'text',split_part(x,'§',2),'correct',split_part(x,'§',1)='1','explanation',split_part(x,'§',3)) order by i) from unnest(imp.o) with ordinality u(x,i)),'[]'::jsonb),
 imp.acc,imp.expl,{Q(src)},imp.pos,cs.id,imp.step,imp.img from imp left join cs on cs.k=imp.k returning id)
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins cross join (select id from tags where (category='UE' and name={Q(ue)}) or (category='Source' and name='Faculté') or (category='Annales' and name={Q(annale)}) or (category='Difficulté' and name={Q(lvl)})) t;
commit;""")
print("\n".join(out))
