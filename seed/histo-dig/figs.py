import re,json,subprocess
res={}
for f in ['oeso_estomac','grele_colon','foie','glandes']:
    lines=open(f'dl/{f}.txt').read().split('\n')
    page=1; i=0; figs=[]
    while i<len(lines):
        l=lines[i]
        if '\f' in l: page+=l.count('\f')
        m=re.match(r'\s*(Figure \d+) [—–] (.*)',l.replace('\f',''))
        if m:
            buf=[m.group(2).strip()]; j=i+1
            while j<len(lines) and lines[j].strip() and '\f' not in lines[j]:
                buf.append(lines[j].strip()); j+=1
            figs.append((page,m.group(1),' '.join(buf))); i=j; continue
        i+=1
    res[f]=figs
    for p,n,c in figs: print(f,p,n,'|',c)
json.dump(res,open('figs.json','w'),ensure_ascii=False)
