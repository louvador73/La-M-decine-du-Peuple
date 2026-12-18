import sys,re,json
from collections import defaultdict
from datetime import datetime,timezone
from zoneinfo import ZoneInfo
P=ZoneInfo('Europe/Paris')
raw=open(sys.argv[1],encoding='utf-8').read().replace('\r\n','\n').replace('\n ','')
evs=[]
for b in raw.split('BEGIN:VEVENT')[1:]:
    d={}
    for line in b.split('\n'):
        if ':' in line:
            k,v=line.split(':',1); d[k.split(';')[0]]=v
    f=lambda s: datetime.strptime(s,'%Y%m%dT%H%M%SZ').replace(tzinfo=timezone.utc).astimezone(P)
    clean=lambda x: x.replace('\\,',',').replace('\\n','\n').strip()
    evs.append(dict(s=f(d['DTSTART']),e=f(d['DTEND']),t=clean(d['SUMMARY']),loc=clean(d.get('LOCATION','')).rstrip(','),desc=clean(d.get('DESCRIPTION',''))))
out=[]
def add(s,e,title,kind,note=None):
    out.append(dict(day=s.strftime('%Y-%m-%d'),st=s.strftime('%H:%M'),et=e.strftime('%H:%M'),title=title,kind=kind,note=note))
def lieu(l): return l.replace('Santé-JRoget-','Jean-Roget, ').replace('Santé-','').replace('-',' ') if l else None
app=defaultdict(list)
for ev in evs:
    t=ev['t']
    m=re.match(r'APP (Thrombose|Obstruction bronchique) Gpe (\d+) séance (\d)',t)
    if m:
        app[(m.group(1),m.group(3),ev['s'].date())].append((ev['s'],ev['e'],int(m.group(2)))); continue
    if t.startswith('SEPI'):
        ue=re.search(r'UE \d+ [^\n]+',ev['desc']); add(ev['s'],ev['e'],t,'sepi','; '.join(x for x in [ue.group(0) if ue else None, lieu(ev['loc'])] if x))
    elif t.startswith('Examen UE') or t=='Examen Hygiène':
        add(ev['s'],ev['e'],t,'partiel',lieu(ev['loc']))
    elif t.startswith('Examen FIHU'):
        add(ev['s'],ev['e'],t,'examen','Examen de FIHU des étudiants de ce pôle. '+(lieu(ev['loc']) or ''))
    elif t.startswith('Debriefing'):
        add(ev['s'],ev['e'],t,'autre',lieu(ev['loc']))
    elif t=='Pass externat':
        add(ev['s'],ev['e'],t,'autre','Salles de l\'IFPS')
    elif t.startswith('Séance plénière pack immersion'):
        add(ev['s'],ev['e'],'Séance plénière du pack immersion','autre',lieu(ev['loc']))
for (topic,seance,day),rows in sorted(app.items()):
    rows.sort(key=lambda r:(r[0],r[2]))
    slots=defaultdict(list)
    hh=lambda x: f"{x.hour} h" + (f" {x.minute:02d}" if x.minute else "")
    for s,e,g in rows: slots[(hh(s),hh(e))].append(g)
    note='Selon ton groupe : '+' ; '.join(f"{a} – {b} : groupe{'s' if len(gs)>1 else ''} {', '.join(map(str,sorted(gs)))}" for (a,b),gs in slots.items())
    noted=' (notée)' if any('notée' in ev['t'] and ev['s'].date()==day and topic.split()[0] in ev['t'] for ev in evs) else ''
    add(min(r[0] for r in rows),max(r[1] for r in rows),f"APP {topic} · séance {seance}{noted}",'td',note)
q=lambda x: 'null' if x is None else "'"+x.replace("'","''")+"'"
promo=sys.argv[2]
vals=',\n'.join(f"('{promo}','{o['day']}','{o['st']}','{o['et']}',{q(o['title'])},'{o['kind']}',{q(o['note'])})" for o in sorted(out,key=lambda o:(o['day'],o['st'])))
print(f"insert into public.agenda_events (promo_id, starts_on, start_time, end_time, title, kind, note) values\n{vals};")
for o in sorted(out,key=lambda o:(o['day'],o['st'])): print('--',o['day'],o['st'],o['et'],o['kind'],o['title'],'|',(o['note'] or '')[:100],file=sys.stderr)
