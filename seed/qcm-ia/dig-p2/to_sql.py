# QCM de cours d'Amine (PDF « QCM - <cours> » de son Drive) -> un fichier SQL par chapitre, à passer à execute_sql.
# Usage : python3 to_sql.py qcm.json "Appareil digestif" Dig dossier_sortie [--matiere]
# qcm.json vient de parse_amine.py (pdftotext -layout des PDF, voir l'en-tête de ce script).
import json, os, sys

data, ue, pre, outdir = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3], sys.argv[4]
with_mat = '--matiere' in sys.argv
MAT = {'SEPI 1': 'Histologie', 'SEPI 2': 'Anatomie pathologique', 'SEPI 3': 'Physiologie', 'SEPI 4': 'Sémiologie chirurgicale', 'SEPI 5': 'Imagerie'}
Q = lambda s: "'" + s.replace("'", "''") + "'"
os.makedirs(outdir, exist_ok=True)
chaps = list(dict.fromkeys(q['chap'] for q in data))
for i, ch in enumerate(chaps):
    qs = [q for q in data if q['chap'] == ch]
    src = f"{ue} · {ch}"
    tags = [('UE', ue), ('SEPI', f"{pre} · {qs[0]['sepi']}"), ('Chapitre', ch), ('Source', 'Claude'), ('Difficulté', 'Moyen')]
    if with_mat:
        tags.append(('Matière', MAT[qs[0]['sepi']]))
    cond = ' or '.join(f"(category={Q(c)} and name={Q(n)})" for c, n in tags)
    out = ["begin;", f"do $$ begin if exists (select 1 from questions where source={Q(src)}) then raise exception 'déjà importé'; end if; end $$;"]
    for c, n in tags[1:]:
        out.append(f"insert into tags(category,name) select {Q(c)},{Q(n)} where not exists (select 1 from tags where category={Q(c)} and name={Q(n)});")
    out.append("create temp table imp(pos int, stem text, o text[]) on commit drop;")
    rows = [f"({q['pos']},{Q(q['stem'])},array[" + ','.join(Q(('1' if x['correct'] else '0') + '§' + x['text'] + '§' + x['explanation']) for x in q['opts']) + "]::text[])" for q in qs]
    out.append("insert into imp values\n" + ",\n".join(rows) + ";")
    out.append(f"""create temp table ins(id uuid) on commit drop;
with q as (insert into questions(bank_id,type,stem,options,accepted_answers,explanation,source,position)
 select null,'multiple',imp.stem,(select jsonb_agg(jsonb_build_object('key',chr(64+i::int),'text',split_part(x,'§',2),'correct',split_part(x,'§',1)='1','explanation',split_part(x,'§',3)) order by i) from unnest(imp.o) with ordinality u(x,i)),
 '{{}}',null,{Q(src)},imp.pos from imp returning id)
insert into ins select id from q;
do $$ begin if (select count(*) from tags where {cond}) <> {len(tags)} then raise exception 'tag manquant'; end if; end $$;
insert into question_tags(question_id,tag_id) select ins.id,t.id from ins cross join (select id from tags where {cond}) t;
commit;""")
    f = os.path.join(outdir, f"{pre.lower()}-{i:02d}.sql")
    open(f, 'w').write("\n".join(out))
    print(f, len(qs), ch)
