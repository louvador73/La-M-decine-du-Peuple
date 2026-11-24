# SQL compact d'un chapitre, à passer à execute_sql (connecteur Supabase) quand le jeton de qcm-import n'est pas disponible.
# Usage : python3 import_qcm_ia.py fichier.txt UE Matière SEPI Chapitre --json > c.json ; python3 compact_sql.py c.json > c.sql
# Propositions envoyées en « 1/0§texte§explication » puis reconstruites en JSON par Postgres (même résultat que qcm-import).
import json, sys
p = json.load(open(sys.argv[1]))
Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
src = f"{p['ue']} · {p['chapitre']}"
out = ["begin;", f"do $$ begin if exists (select 1 from questions where source={Q(src)}) then raise exception 'déjà importé'; end if; end $$;"]
SOURCE = p.get('source', 'Claude')
for cat, name in (('Matière', p['matiere']), ('SEPI', p['sepi']), ('Chapitre', p['chapitre']), ('Source', SOURCE)):
    out.append(f"insert into tags(category,name) select {Q(cat)},{Q(name)} where not exists (select 1 from tags where category={Q(cat)} and name={Q(name)});")
out.append("create temp table imp(k text, step int, pos int, type text, stem text, o text[], acc text[], expl text, lvl text) on commit drop;")
out.append("create temp table cs(k text, id uuid default gen_random_uuid(), title text, intro text) on commit drop;")
if p['cases']: out.append("insert into cs(k,title,intro) values " + ",".join(f"({Q(c['key'])},{Q(c['title'])},{Q(c['intro'])})" for c in p['cases']) + ";")
rows = []
for q in p['questions']:
    o = 'array[' + ','.join(Q(('1' if x['correct'] else '0') + '§' + x['text'] + '§' + x['explanation']) for x in q['options']) + ']::text[]' if q['options'] else "'{}'"
    acc = 'array[' + ','.join(Q(a) for a in q['accepted_answers']) + ']::text[]' if q['accepted_answers'] else "'{}'"
    rows.append(f"({Q(q['case_key'])},{q['step'] or 'null'},{q['position']},{Q(q['type'])},{Q(q['stem'])},{o},{acc},{Q(q['explanation'])},{Q(q['difficulty'])})")
out.append("insert into imp values\n" + ",\n".join(rows) + ";")
out.append(f"""insert into case_files(id,bank_id,title,intro,source) select id,null,title,intro,{Q(src)} from cs;
create temp table ins(id uuid, pos int) on commit drop;
with q as (insert into questions(bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step)
 select null,imp.type,imp.stem,coalesce((select jsonb_agg(jsonb_build_object('key',chr(64+i::int),'text',split_part(x,'§',2),'correct',split_part(x,'§',1)='1','explanation',split_part(x,'§',3)) order by i) from unnest(imp.o) with ordinality u(x,i)),'[]'::jsonb),
 imp.acc,imp.expl,{Q(src)},imp.pos,cs.id,imp.step from imp left join cs on cs.k=imp.k returning id, position)
insert into ins select id, position from q;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins cross join (select id from tags where (category='UE' and name={Q(p['ue'])})
 or (category='Matière' and name={Q(p['matiere'])}) or (category='SEPI' and name={Q(p['sepi'])}) or (category='Chapitre' and name={Q(p['chapitre'])}) or (category='Source' and name={Q(SOURCE)})) t;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins join imp on imp.pos=ins.pos join tags t on t.category='Difficulté' and t.name=imp.lvl;
commit;""")
print("\n".join(out))
