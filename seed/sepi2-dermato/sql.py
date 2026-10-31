import json, sys, os
sys.path.insert(0, os.path.dirname(__file__)); from qcm import QCM
URL = "https://hzkvshojykyidplzemsq.supabase.co/storage/v1/object/public/qcm-images/dermato/sepi2-{}"
lit = lambda s: "'" + s.replace("'", "''") + "'"
chaps = sorted({q[0] for q in QCM})
tags = [('Matière','Dermatologie'),('SEPI','Infectio · SEPI 2')] + [('Chapitre',c) for c in chaps]
out = ["begin;",
 "insert into tags(category,name) select c,n from (values " + ",".join(f"({lit(c)},{lit(n)})" for c,n in tags) + ") v(c,n) where not exists (select 1 from tags t where t.category=v.c and t.name=v.n);",
 "create temp table imp(src text, pos int, type text, stem text, options jsonb, image text, tagnames text[]) on commit drop;"]
rows=[]
for i,(chap,img,stem,opts) in enumerate(QCM):
    assert len(opts)==5 and any(o[1] for o in opts), stem
    o=[{"key":"ABCDE"[k],"text":t,"correct":c,"explanation":e} for k,(t,c,e) in enumerate(opts)]
    src="Infectiologie · Dermatologie (SEPI 2)"
    image = lit(URL.format(img)) if img else "null"
    tn = ['Infectiologie','Dermatologie','Infectio · SEPI 2',chap,'Claude']
    rows.append(f"({lit(src)},{20001+i},'multiple',{lit(stem)},{lit(json.dumps(o,ensure_ascii=False))}::jsonb,{image},array[{','.join(lit(t) for t in tn)}])")
out.append("insert into imp values " + ",\n".join(rows) + ";")
out.append("""with ins as (insert into questions(type,stem,options,source,position,image_url) select type,stem,options,src,pos,image from imp order by pos returning id, source, position)
insert into question_tags(question_id,tag_id) select ins.id, t.id from ins join imp on imp.src=ins.source and imp.pos=ins.position
join tags t on t.name = any(imp.tagnames) and (t.category<>'Source' or t.name='Claude') and (t.category<>'UE' or t.name='Infectiologie') and (t.category<>'Matière' or t.name='Dermatologie') and (t.category<>'SEPI' or t.name='Infectio · SEPI 2');""")
out.append("commit;")
print(json.dumps({"query":"\n".join(out)}))
print(len(QCM), 'QCM', file=sys.stderr)
