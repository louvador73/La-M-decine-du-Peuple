import sys,glob,json
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
import os
os.makedirs(out+'/quiz',exist_ok=True)
fs=sorted(glob.glob(src+'/*.jpg'))
sizes={}
for i,f in enumerate(fs,1):
    im=Image.open(f).convert('RGB')
    im.thumbnail((1200,1200))
    im.save(f'{out}/fig-{i:02d}.jpg',quality=80,optimize=True,progressive=True)
    sizes[i]=im.size
Q={"6":[0.04,0.06,0.92,0.78],"15":[0.0,0.1,0.45,0.98],"21":[0.0,0.03,0.48,0.97],"22":[0,0,1,1],"23":[0.47,0.2,0.96,0.92],
"25":[0.05,0.17,0.95,0.92],"17":[0.48,0.05,0.71,0.72],"19":[0,0,1,0.86],"20a":[0.0,0.05,0.38,0.74],"20b":[0.47,0.47,0.95,0.95],
"31a":[0.03,0.08,0.46,0.75],"31b":[0.5,0.08,0.97,0.75],"32":[0.12,0.24,0.64,0.9],"27a":[0.0,0.07,0.48,0.62],"27b":[0.5,0.07,0.98,0.62],
"28a":[0.0,0.07,0.48,0.62],"28b":[0.5,0.07,0.98,0.62],"29":[0.41,0.09,0.715,0.47],"35":[0.04,0.05,0.96,0.86],"36":[0.0,0.03,0.55,0.47],
"40":[0.05,0.0,0.97,0.8],"41":[0,0,1,0.86],"42":[0.05,0.12,0.42,0.98]}
qs={}
for k,(a,b,c,d) in Q.items():
    n=int(''.join(ch for ch in k if ch.isdigit()))
    im=Image.open(fs[n-1]).convert('RGB');W,H=im.size
    cr=im.crop((int(a*W),int(b*H),int(c*W),int(d*H)));cr.thumbnail((1200,1200))
    cr.save(f'{out}/quiz/q-{k}.jpg',quality=80,optimize=True,progressive=True);qs[k]=cr.size
json.dump({"fig":sizes,"quiz":qs},open('sizes.json','w'))
