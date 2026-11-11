import json, re, html, sys
D = sys.argv[1]
d = json.load(open(D + '/data.json'))
Q = lambda s: 'null' if s is None else "'" + s.replace("'", "''") + "'"
tx = lambda h: html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*/?>', '\n', h or ''))).strip()
pre = lambda v, x: x if re.match(r'(Vrai|Faux)\b', x) else ('Vrai. ' if v else 'Faux. ') + x
TITLE = "Article LCA EDN 2026 généré par Claude / Onur"
SRC = "LCA · Article LCA EDN 2026 (BEST-CLI)"
CHAP = "Article LCA EDN 2026"
intro = ("Partiel blanc au format des TD de LCA de l'UGA, rédigé par Onur GULER avec Claude, sur un article réel : "
         "« Surgery or Endovascular Therapy for Chronic Limb-Threatening Ischemia » (essai BEST-CLI, Farber et al., N Engl J Med 2022;387:2305-16). "
         "Ouvre l'article avec le bouton « Lire l'article » et garde-le à côté pour répondre. Les questions suivent l'ordre de l'article.")
sql = ["begin;",
 "insert into tags(category,name) select 'Source','QCM de Onur GULER' where not exists (select 1 from tags where category='Source' and name='QCM de Onur GULER');",
 f"insert into tags(category,name) select 'Chapitre',{Q(CHAP)} where not exists (select 1 from tags where category='Chapitre' and name={Q(CHAP)});",
 "create temp table cf on commit drop as select gen_random_uuid() id;",
 f"insert into case_files(id,bank_id,title,intro,source,article_path) select id,null,{Q(TITLE)},{Q(intro)},{Q(SRC)},'lca/edn-2026-best-cli.pdf' from cf;",
 "create temp table imp(pos int, type text, stem text, options jsonb, acc text[], expl text) on commit drop;"]
moved = []
for i, q in enumerate(d, 1):
    if q['type'] == 'qroc':
        acc = 'array[' + ','.join(Q(a) for a in q['ans']) + ']::text[]'
        expl = tx(q['x']) + ('\n' + tx(q['key']) if q.get('key') else '')
        sql.append(f"insert into imp values ({i},'qroc',{Q(tx(q['stem']))},'[]'::jsonb,{acc},{Q(expl)});")
        continue
    items = q['items']
    e = [it for it in items if it.get('e')]
    if e and items[-1] is not e[0]:
        moved.append(q['id'])
        items = [it for it in items if not it.get('e')] + e
    opts = [{'key': 'ABCDE'[j], 'text': tx(it['t']), 'correct': it['v'], 'explanation': pre(it['v'], tx(it['x']))} for j, it in enumerate(items)]
    typ = 'single' if q['type'] == 'qru' else 'multiple'
    stem = tx(q['stem']) + (f" ({q['n']} propositions attendues)" if q['type'] == 'qrp' and q['n'] else '')
    sql.append(f"insert into imp values ({i},{Q(typ)},{Q(stem)},{Q(json.dumps(opts, ensure_ascii=False))}::jsonb,'{{}}',{Q(tx(q['key']))});")
sql.append(f"""create temp table ins on commit drop as select gen_random_uuid() id, * from imp;
insert into questions(id,bank_id,type,stem,options,accepted_answers,explanation,source,position,case_id,case_step)
 select ins.id,null,type,stem,options,acc,expl,{Q(SRC)},pos,(select id from cf),pos from ins;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins join tags t on (t.category='UE' and t.name='LCA') or (t.category='Source' and t.name='QCM de Onur GULER') or (t.category='Chapitre' and t.name={Q(CHAP)});
commit;""")
open(D + '/import.sql', 'w').write('\n'.join(sql))
print('déplacées :', moved)
