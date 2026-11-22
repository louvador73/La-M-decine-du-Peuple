# Épreuve blanche de cardio n° 1 → SQL : un seul dossier en 3 parties (DP 1, DP 2, SQI ; case_files.parts), un chrono de 60 min, sans banque, Source « Claude »,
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
GEN = ("Épreuve blanche d'une heure, comme au partiel : dossier progressif 1 (questions 1 à 7), dossier progressif 2 (questions 8 à 14), "
       "puis 16 questions isolées (questions 15 à 30). Un seul chrono d'1 heure pour l'ensemble : gère ton temps (environ 15 min par dossier "
       "et 30 min pour les questions isolées). Rédigée par La Médecine du Peuple d'après le programme et les annales : signale-nous toute erreur.")
TITLES = ['Dossier 1 : douleur thoracique au petit matin', 'Dossier 2 : essoufflement et malaises chez une femme de 81 ans', 'Questions isolées']
blocks[2]['intro'] = "16 questions isolées, indépendantes les unes des autres, sur tout le programme de cardiologie."
Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
arr = "array[" + ",".join(Q(t) + "::uuid" for t in testers) + "]::uuid[]" if testers else 'null'
src = 'Épreuve blanche · Cardiologie n° 1'
sql = ["begin;",
 "do $$ begin if exists (select 1 from case_files where source=" + Q(src) + ") then raise exception 'déjà importé'; end if; end $$;",
 "insert into tags(category,name) select 'Annales','Épreuve blanche cardio' where not exists (select 1 from tags where category='Annales' and name='Épreuve blanche cardio');",
 "create temp table cs(k int, id uuid default gen_random_uuid(), title text, intro text, lim int) on commit drop;",
 "create temp table imp(k int, step int, pos int, type text, stem text, options jsonb, expl text, img text) on commit drop;"]
rows = []; pos = 0; parts = []
for bi, b in enumerate(blocks):
    parts.append({'from': pos + 1, 'title': TITLES[bi], 'intro': b['intro']})
    for x in b['qs']:
        pos += 1
        rows.append(f"(0,{pos},{pos},{Q('single' if x['single'] else 'multiple')},{Q(x['stem'])},{Q(json.dumps(x['opts'], ensure_ascii=False))}::jsonb,{Q(x['expl'])},{Q(x['img'])})")
sql.append(f"insert into cs(k,id,title,intro,lim) values (0,default,{Q('Épreuve blanche de cardiologie n° 1')},{Q(GEN)},60);")
sql.append("insert into imp values " + ",\n".join(rows) + ";")
sql.append(f"""insert into case_files(id,bank_id,title,intro,source,available_from,available_until,time_limit_min,beta_testers,parts)
 select id,null,title,intro,{Q(src)},now() - interval '1 minute',now() + interval '7 days',lim,{arr},{Q(json.dumps(parts, ensure_ascii=False))}::jsonb from cs;
create temp table ins(id uuid) on commit drop;
with q as (insert into questions(bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step,image_url)
 select null,imp.type,imp.stem,imp.options,'{{}}',imp.expl,{Q(src)},imp.pos,cs.id,imp.step,imp.img from imp join cs on cs.k=imp.k returning id) insert into ins select id from q;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins cross join (select id from tags where (category='UE' and name='Cardiologie')
 or (category='Source' and name='Claude') or (category='Annales' and name='Épreuve blanche cardio') or (category='Difficulté' and name='Difficile')) t;
commit;""")
open(out, 'w').write("\n".join(sql)); print(pos, 'questions')
