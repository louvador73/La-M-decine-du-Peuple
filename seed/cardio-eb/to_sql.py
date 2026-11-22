# Épreuve blanche de cardio n° 1 → SQL : 3 dossiers (DP 1, DP 2, SQI), sans banque, Source « Claude »,
# tags UE « Cardiologie », Annales « Épreuve blanche cardio », Difficulté « Difficile ».
# Usage : python3 to_sql.py epreuve-blanche-1.txt sortie.sql "uuid1,uuid2" (bêta-testeurs, vide = aucun)
import json, sys
f, out, testers = sys.argv[1], sys.argv[2], [t for t in sys.argv[3].split(',') if t]
L = [l.rstrip('\n') for l in open(f) if l.strip() and not l.startswith('# Format') and not l.startswith('# «')]
blocks = []; q = None
for l in L:
    if l.startswith('# '):
        t = l[2:].strip(); blocks.append({'title': t[3:] if t.startswith('DP ') else t, 'intro': '', 'qs': []})
    elif l.startswith('@ '): blocks[-1]['intro'] = l[2:]
    elif l[:2] in ('Q ', 'Q*'):
        q = {'single': l[1] == '*', 'stem': l[2:].strip(), 'opts': [], 'expl': None, 'img': None}; blocks[-1]['qs'].append(q)
    elif l[:2] in ('+ ', '- '):
        t, _, e = l[2:].partition(' | '); q['opts'].append({'key': 'ABCDE'[len(q['opts'])], 'text': t.strip(), 'correct': l[0] == '+', 'explanation': e.strip()})
    elif l.startswith('! '): q['expl'] = l[2:]
    elif l.startswith('% '): q['img'] = '/annales-eb/' + l[2:].strip()
    else: sys.exit('ligne : ' + l[:60])
TIME = [15, 15, 30]
GEN = "Épreuve blanche de 1 heure en 3 parties à enchaîner : dossier 1 (7 questions, 15 min), dossier 2 (7 questions, 15 min), puis 16 questions isolées (30 min), comme au partiel. Rédigée par La Médecine du Peuple d'après le programme et les annales : signale-nous toute erreur. "
blocks[2]['title'] = 'Questions isolées'
blocks[2]['intro'] = "16 questions isolées, indépendantes les unes des autres, sur tout le programme de cardiologie. 30 minutes."
blocks[0]['intro'] = GEN + "\n\n" + blocks[0]['intro']
Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
arr = "array[" + ",".join(Q(t) + "::uuid" for t in testers) + "]::uuid[]" if testers else 'null'
src = 'Épreuve blanche · Cardiologie n° 1'
sql = ["begin;",
 "do $$ begin if exists (select 1 from case_files where source=" + Q(src) + ") then raise exception 'déjà importé'; end if; end $$;",
 "insert into tags(category,name) select 'Annales','Épreuve blanche cardio' where not exists (select 1 from tags where category='Annales' and name='Épreuve blanche cardio');",
 "create temp table cs(k int, id uuid default gen_random_uuid(), title text, intro text, lim int) on commit drop;",
 "create temp table imp(k int, step int, pos int, type text, stem text, options jsonb, expl text, img text) on commit drop;"]
cs = []; rows = []; pos = 0
for bi, b in enumerate(blocks):
    cs.append(f"({bi},default,{Q(f'Épreuve blanche cardio n° 1 · Partie {bi+1}/3 : ' + b['title'])},{Q(b['intro'])},{TIME[bi]})")
    for si, x in enumerate(b['qs'], 1):
        pos += 1
        rows.append(f"({bi},{si},{pos},{Q('single' if x['single'] else 'multiple')},{Q(x['stem'])},{Q(json.dumps(x['opts'], ensure_ascii=False))}::jsonb,{Q(x['expl'])},{Q(x['img'])})")
sql.append("insert into cs(k,id,title,intro,lim) values " + ",".join(cs) + ";")
sql.append("insert into imp values " + ",\n".join(rows) + ";")
sql.append(f"""insert into case_files(id,bank_id,title,intro,source,available_from,available_until,time_limit_min,beta_testers)
 select id,null,title,intro,{Q(src)},now() - interval '1 minute',now() + interval '7 days',lim,{arr} from cs;
create temp table ins(id uuid) on commit drop;
with q as (insert into questions(bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step,image_url)
 select null,imp.type,imp.stem,imp.options,'{{}}',imp.expl,{Q(src)},imp.pos,cs.id,imp.step,imp.img from imp join cs on cs.k=imp.k returning id) insert into ins select id from q;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins cross join (select id from tags where (category='UE' and name='Cardiologie')
 or (category='Source' and name='Claude') or (category='Annales' and name='Épreuve blanche cardio') or (category='Difficulté' and name='Difficile')) t;
select c.title, c.time_limit_min, count(q.*) from case_files c join questions q on q.case_id=c.id where c.source={Q(src)} group by 1,2 order by 1;
commit;""")
open(out, 'w').write("\n".join(sql)); print(pos, 'questions')
