import re
from PIL import Image, ImageDraw, ImageFont
s=open('gui/index.js').read()
W,H,SC=762,384,2
img=Image.new('RGB',(W*SC,H*SC),(10,10,10)); d=ImageDraw.Draw(img)
def F(sz,bold=False):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',sz*SC)
    except: return ImageFont.load_default()
red=(224,32,32)
d.rectangle([0,0,W*SC-1,H*SC-1],outline=red,width=3)
# top bar
d.rectangle([0,0,W*SC,24*SC],fill=(18,18,18),outline=red,width=2)
d.text((10*SC,6*SC),'FIN-DSP PRO-54',font=F(11,True),fill=(255,255,255))
t='GPLv3 Cmajor port - not affiliated'; tw=d.textlength(t,font=F(9))
d.text(((W*SC-tw)/2,8*SC),t,font=F(9),fill=(255,255,255))
# skin dropdown right edge
d.text(((W-210)*SC,8*SC),'SKIN',font=F(9),fill=(255,255,255))
d.rectangle([(W-180)*SC,3*SC,(W-10)*SC,21*SC],outline=red,width=2)
d.text(((W-174)*SC,7*SC),'fin-dsp',font=F(10),fill=(255,255,255))
d.text(((W-24)*SC,7*SC),'v',font=F(10),fill=(255,255,255))
# sections
for m in re.finditer(r'class="section" style="left:(\d+)px;top: ?(\d+)px;width:(\d+)px;height:(\d+)px"',s):
    x,y,w,h=map(int,m.groups()); d.rectangle([x*SC,y*SC,(x+w)*SC,(y+h)*SC],outline=red,width=2)
for m in re.finditer(r'class="section-title" style="left:(\d+)px;top: ?(\d+)px">([^<]+)<',s):
    d.text((int(m.group(1))*SC,int(m.group(2))*SC),m.group(3),font=F(8,True),fill=(255,255,255))
# controls from CSS id positions
knobs=set(re.findall(r'pro54-black-knob\s+id="(\w+)"',s)); btns=set(re.findall(r'pro54-black-button\s+id="(\w+)"',s))
for m in re.finditer(r'#(\w+)\s*\{ left: (\d+)px; top: (\d+)px; \}',s):
    name,x,y=m.group(1),int(m.group(2)),int(m.group(3))
    if name in knobs:
        d.ellipse([x*SC,y*SC,(x+20)*SC,(y+20)*SC],fill=(200,204,210),outline=red,width=3)
        d.line([(x+10)*SC,(y+10)*SC,(x+5)*SC,(y+3)*SC],fill=(0,0,0),width=3)
    elif name in btns:
        d.rectangle([x*SC,y*SC,(x+12)*SC,(y+18)*SC],outline=red,width=2)
# keyboard approx bottom
ky=384-90
for i in range(36):
    x=90+i*18.4; d.rectangle([x*SC,ky*SC,(x+17)*SC,(384-8)*SC],fill=(245,245,245),outline=(0,0,0))
for i in range(35):
    if i%7 in (2,6): continue
    x=90+i*18.4+12; d.rectangle([x*SC,ky*SC,(x+11)*SC,(ky+55)*SC],fill=(0,0,0))
img.save('docs/docs-render-fin-dsp.png')
print('rendered',img.size)
