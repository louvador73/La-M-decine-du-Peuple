import json, uuid, sys
sys.path.insert(0, '.')
from data import DIG_SQI1, DIG_MDP2, DIG_MDP2_INTRO
NS = uuid.UUID('6f1c3e2a-1b5d-4c2e-9a7e-2b8c3d4e5f60')
BANK='3cca24cb-07a1-485a-aa1b-238ff6da9339'
SRC='Annales des profs · P2 Appareil digestif 2022-2023'
TAGS=['4d4a58a6-e951-4970-bf36-65b514ab37aa','68fcf164-e4a4-4750-aab1-f911a6dfebb9','e42214d0-2c2e-456d-811d-887a48282e86','e6a7149b-d511-4a8b-96e6-05ca3e0b1da7']
def q(s): return "'"+s.replace("'","''")+"'"
def opts(o): return json.dumps([{'key':'ABCDE'[i],'text':t,'correct':c,'explanation':e} for i,(t,c,e) in enumerate(o)], ensure_ascii=False)
case=str(uuid.uuid5(NS,'dig2022-mdp2'))
rows=[]
for n,(stem,typ,o) in enumerate(DIG_SQI1[15:24]):
    rows.append((str(uuid.uuid5(NS,f'dig2022-sqi-{n+16}')),typ,stem,None,o,25+n,None,None))
for n,(stem,typ,o,img) in enumerate(DIG_MDP2):
    url=f'/annales-uness/dig-2022-dp2-q{n+1}.jpg' if img else None
    rows.append((str(uuid.uuid5(NS,f'dig2022-mdp2-{n+1}')),typ,stem,url,o,34+n,case,n+1))
out=['begin;',
 f"insert into case_files(id,bank_id,title,intro,source) values ('{case}','{BANK}',{q('Dig 2022-23 · Ictère chez une patiente de 87 ans (imagerie)')},{q(DIG_MDP2_INTRO)},{q(SRC)}) on conflict (id) do nothing;"]
for id_,typ,stem,url,o,pos,cid,step in rows:
    out.append(f"insert into questions(id,bank_id,type,stem,image_url,options,accepted_answers,source,position,case_id,case_step) values ('{id_}','{BANK}','{typ}',{q(stem)},{q(url) if url else 'null'},{q(opts(o))}::jsonb,'{{}}',{q(SRC)},{pos},{('%s'%q(cid)) if cid else 'null'},{step if step else 'null'}) on conflict (id) do nothing;")
    for t in TAGS: out.append(f"insert into question_tags values ('{id_}','{t}') on conflict do nothing;")
out.append('commit;')
open('import.sql','w').write('\n'.join(out)); print(len('\n'.join(out)), len(rows))
