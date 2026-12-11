import json,sys
from PIL import Image,ImageDraw,ImageChops
exec(open('fix.py').read())
REPO='/home/user/la-m-decine-du-peuple'
data=json.load(open(REPO+'/src/data/histoDig.json'))
final=json.load(open('ocr/final.json'))
def inside(b,e,frac=.5):
    x0,y0,x1,y1=max(b[0],e[0]),max(b[1],e[1]),min(b[2],e[2]),min(b[3],e[3])
    if x1<=x0 or y1<=y0: return False
    return (x1-x0)*(y1-y0) >= frac*(b[2]-b[0])*(b[3]-b[1])
def contains(b,p): return b[0]<=p[0]<=b[2] and b[1]<=p[1]<=b[3]
ids=[f['id'] for f in data['figs']]+[p['id'] for p in data['points'] if p['id'] not in {f['id'] for f in data['figs']}]
res={}
for i in ids:
    im=Image.open('site/img/%s.jpg'%i).convert('RGB'); W,H=im.size
    fx=FIX.get(i,{})
    E=fx.get('E',[])
    if 'R' in fx: lab=[list(b) for b in fx['R']]
    else:
        lab=[[b[0]/W*100,b[1]/H*100,b[2]/W*100,b[3]/H*100] for b in final.get(i,[])]
        lab=[b for b in lab if not any(inside(b,e) for e in E) and not any(contains(b,d) for d in fx.get('D',[]))]
        lab+= [list(b) for b in fx.get('A',[])]
    d=ImageDraw.Draw(im)
    for e in E: d.rectangle([e[0]*W/100,e[1]*H/100,e[2]*W/100,e[3]*H/100],fill=(255,255,255))
    diff=ImageChops.difference(im,Image.new('RGB',im.size,(255,255,255))).convert('L').point(lambda v:255 if v>14 else 0)
    bb=diff.getbbox() or (0,0,W,H)
    m=4; cx0,cy0,cx1,cy1=max(0,bb[0]-m),max(0,bb[1]-m),min(W,bb[2]+m),min(H,bb[3]+m)
    im=im.crop((cx0,cy0,cx1,cy1)); cw,chh=cx1-cx0,cy1-cy0
    def rx(x): return (x*W/100-cx0)/cw*100
    def ry(y): return (y*H/100-cy0)/chh*100
    def rb(b,pad=.6):
        b=[rx(b[0])-pad,ry(b[1])-pad,rx(b[2])+pad,ry(b[3])+pad]
        b=[max(0,min(100,v)) for v in b]
        return [round(v,1) for v in b]
    lab=[rb(b) for b in lab]; lab=[b for b in lab if b[2]-b[0]>.5 and b[3]-b[1]>.5]
    im.thumbnail((1280,1280))
    im.save(REPO+'/public/histo-dig/%s.jpg'%i,quality=76,optimize=True)
    res[i]=dict(w=im.width,h=im.height,labels=lab,rx=rx,ry=ry,rb=rb)
for f in data['figs']:
    r=res[f['id']]; f['w'],f['h']=r['w'],r['h']; f['labels']=r['labels']
for p in data['points']:
    r=res[p['id']]; p['w'],p['h']=r['w'],r['h']
    p['pts']=[dict(q,x=round(r['rx'](q['x']),1),y=round(r['ry'](q['y']),1)) for q in p['pts']]
    p['masks']=r['labels']+[r['rb'](b,0) for b in p['masks']]
    bad=[q for q in p['pts'] if not(0<=q['x']<=100 and 0<=q['y']<=100)]
    if bad: print('OUT',p['id'],bad)
json.dump(data,open(REPO+'/src/data/histoDig.json','w'),ensure_ascii=False,separators=(',',':'))
print('ok',len(res),sum(len(r['labels']) for r in res.values()))
