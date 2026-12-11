import json,os
from PIL import Image
figs=json.load(open('figs.json'))
CH={'oeso_estomac':'Œsophage & estomac','grele_colon':'Intestin grêle & côlon','foie':'Foie','glandes':'Glandes annexes'}
order=list(CH)
imgs=sorted(os.listdir('img'),key=lambda i:(order.index(i.split('-')[0]),i))
MO=set("""oeso_estomac-004-000 oeso_estomac-006-001 oeso_estomac-008-003 oeso_estomac-008-004 oeso_estomac-009-005 oeso_estomac-010-006 oeso_estomac-011-007 oeso_estomac-011-008 oeso_estomac-012-009 oeso_estomac-012-010 oeso_estomac-013-011 oeso_estomac-014-012 oeso_estomac-015-013 oeso_estomac-015-014 oeso_estomac-016-015 oeso_estomac-016-016 oeso_estomac-016-017 oeso_estomac-017-018 oeso_estomac-019-021 oeso_estomac-022-025 oeso_estomac-023-028 oeso_estomac-024-030 oeso_estomac-025-033 oeso_estomac-028-038 oeso_estomac-028-039 oeso_estomac-028-040 oeso_estomac-029-041 oeso_estomac-029-042 oeso_estomac-030-043 oeso_estomac-030-044 oeso_estomac-031-045 oeso_estomac-032-048 oeso_estomac-033-049 oeso_estomac-033-050 oeso_estomac-034-051 oeso_estomac-034-052 oeso_estomac-035-053
grele_colon-004-000 grele_colon-009-005 grele_colon-010-006 grele_colon-011-008 grele_colon-013-010 grele_colon-015-013 grele_colon-016-014 grele_colon-017-015 grele_colon-017-016 grele_colon-018-017 grele_colon-019-019 grele_colon-020-020 grele_colon-021-021 grele_colon-022-022 grele_colon-022-023 grele_colon-023-024 grele_colon-023-025 grele_colon-025-027 grele_colon-026-029 grele_colon-027-030
foie-005-001 foie-006-003 foie-007-004 foie-007-005 foie-008-006 foie-009-008 foie-013-014 foie-015-016 foie-016-017 foie-020-021 foie-025-028
glandes-006-002 glandes-006-003 glandes-007-004 glandes-008-005 glandes-009-006 glandes-009-007 glandes-010-008 glandes-014-012 glandes-015-013 glandes-016-014 glandes-020-017 glandes-021-018""".split())
ME=set("foie-018-018 foie-019-020 foie-021-022 foie-021-023 foie-022-024 foie-023-025 foie-024-026 foie-025-027 glandes-012-010 glandes-017-015 glandes-023-019 oeso_estomac-024-031 oeso_estomac-026-034 oeso_estomac-027-036 grele_colon-010-007".split())
ANAT=set("oeso_estomac-007-002 oeso_estomac-018-019 grele_colon-026-028 foie-003-000 glandes-003-000 glandes-013-011 glandes-019-016".split())
# organ answers for quiz 1
ORG={}
def s(o,l):
    for x in l.split(): ORG[x]=o
s('Œsophage',"oeso_estomac-008-003 oeso_estomac-008-004 oeso_estomac-009-005 oeso_estomac-010-006 oeso_estomac-011-007 oeso_estomac-011-008 oeso_estomac-012-009 oeso_estomac-012-010 oeso_estomac-013-011 oeso_estomac-015-013 oeso_estomac-016-015")
s('Jonction œso-gastrique (ligne Z)',"oeso_estomac-017-018")
s('Estomac — fundus',"oeso_estomac-019-021 oeso_estomac-022-025 oeso_estomac-023-028 oeso_estomac-025-033 oeso_estomac-028-038 oeso_estomac-028-039 oeso_estomac-029-042 oeso_estomac-030-044")
s('Estomac — pylore (antre)',"oeso_estomac-031-045 oeso_estomac-032-048 oeso_estomac-033-049 oeso_estomac-033-050 oeso_estomac-034-052")
s('Jonction gastro-duodénale',"oeso_estomac-035-053")
s('Duodénum',"grele_colon-019-019")
s('Intestin grêle (jéjunum / iléon)',"grele_colon-009-005 grele_colon-010-006 grele_colon-011-008 grele_colon-017-016 grele_colon-018-017")
s('Côlon',"grele_colon-021-021 grele_colon-022-022 grele_colon-022-023 grele_colon-023-024")
s('Jonction ano-rectale',"grele_colon-025-027 grele_colon-026-029")
s('Foie',"foie-007-004 foie-008-006 foie-009-008 foie-013-014 foie-025-028 foie-006-003")
s('Glande parotide',"glandes-006-002 glandes-006-003")
s('Glande sous-maxillaire',"glandes-008-005")
s('Glande sublinguale',"glandes-009-006 glandes-009-007")
s('Vésicule biliaire',"glandes-014-012 glandes-015-013 glandes-016-014")
s('Pancréas exocrine',"glandes-020-017 glandes-021-018")
out=[]
for f in order:
    ims=[i for i in imgs if i.startswith(f+'-')]
    for (p,n,c),i in zip(figs[f],ims):
        key=i[:-4]
        im=Image.open('img/'+i).convert('RGB')
        if max(im.size)>1800: im.thumbnail((1800,1800))
        im.save('site/img/'+key+'.jpg',quality=84,optimize=True)
        t='MO' if key in MO else 'ME' if key in ME else 'Anatomie' if key in ANAT else 'Schéma'
        d={'id':key,'ch':f,'n':int(n.split()[1]),'cap':c,'t':t,'w':im.width,'h':im.height}
        if key in ORG: d['org']=ORG[key]
        out.append(d)
# crop for 020-017 panel B
im=Image.open('img/glandes-020-017.jpg').convert('RGB'); W,H=im.size
im.crop((int(.64*W),int(.69*H),W,H)).save('site/img/glandes-020-017-B.jpg',quality=88)
json.dump(out,open('figs_out.json','w'),ensure_ascii=False)
print(len(out),sum(1 for d in out if 'org' in d))
