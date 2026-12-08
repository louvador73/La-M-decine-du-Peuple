from PIL import Image, ImageOps, ImageDraw, ImageFont
import sys
d='/tmp/claude-0/s/657085302862/scratchpad/dl/'
im=Image.open(d+'vhi-02.png').convert('RGB'); s=250/110
px=im.load(); W,H=im.size
for y in range(int(560*s),int(1160*s)):
    for x in range(W):
        r,g,b=px[x,y]
        if (b-r>35 and b-g>15) or (r>150 and g>150 and b<110): px[x,y]=(255,255,255)
def crop(box): return im.crop(tuple(int(v*s) for v in box))
f1=ImageOps.autocontrast(crop((40,566,820,868)),cutoff=1); f2=ImageOps.autocontrast(crop((40,868,820,1150)),cutoff=1)
# axe des ordonnées de la figure 1 : on efface le cercle au stylo et on réécrit le libellé
dr=ImageDraw.Draw(f1); dr.rectangle((438,140,492,425),fill='white')
# reste du cercle entre le libellé et les graduations : pixels grisés isolés
p=f1.load()
for y in range(262,330):
    for x in range(492,500):
        p[x,y]=(255,255,255)
src=f1.crop((490,382-11,506,382+11))
for yc in (282,307,332): f1.paste(src,(490,yc-11))
ImageDraw.Draw(f1).rectangle((482,262,489,335),fill='white')
f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',15)
txt='Proportion of deaths among live born'; w=int(dr.textlength(txt,font=f))+6
t=Image.new('RGB',(w,22),'white'); ImageDraw.Draw(t).text((3,2),txt,font=f,fill='black'); t=t.rotate(90,expand=True)
f1.paste(t,(468,int(285-w/2)))
out='/home/user/la-m-decine-du-peuple/public/annales-epidemio/'
f1.save(out+'zika-figure-1.jpg',quality=88,optimize=True); f2.save(out+'zika-figure-2.jpg',quality=88,optimize=True)
both=Image.new('RGB',(max(f1.width,f2.width),f1.height+f2.height+10),'white'); both.paste(f1,(0,0)); both.paste(f2,(0,f1.height+10))
both.save(out+'zika-figures.jpg',quality=88,optimize=True)
f1.crop((420,120,700,450)).resize((420,495)).save('/tmp/claude-0/s/657085302862/scratchpad/zoom.png')
