import sys
from PIL import Image, ImageDraw, ImageFont
F='public/tc/fonts/'
fb=ImageFont.truetype(F+'Poppins-SemiBold.ttf',22); fs=ImageFont.truetype(F+'Poppins-Regular.ttf',17); ft=ImageFont.truetype(F+'Poppins-ExtraBold.ttf',56); fm=ImageFont.truetype(F+'Poppins-Medium.ttf',24)
items=[l.split('|') for l in open('scripts/sb_items.txt').read().strip().split('\n')]
cols=8; tw,th=300,533; lab=78; pad=16
rows=(len(items)+cols-1)//cols
W=cols*(tw+pad)+pad; H=160+rows*(th+lab+pad)+pad
s=Image.new('RGB',(W,H),'#FCEEF2'); d=ImageDraw.Draw(s)
d.text((pad,24),'PETAL POP! Tutorial Challenge — storyboard',font=ft,fill='#8C1D43')
d.text((pad,104),sys.argv[1],font=fm,fill='#4A2A33')
for i,(t,sc,txt) in enumerate(items):
    x=pad+(i%cols)*(tw+pad); y=160+(i//cols)*(th+lab+pad)
    im=Image.open(f'out/st/f_{t}.png').convert('RGB').resize((tw,th),Image.LANCZOS); s.paste(im,(x,y))
    d.rectangle([x,y+th,x+tw,y+th+lab],fill='#FFFFFF')
    d.text((x+10,y+th+6),f'{float(t):.1f}s · {sc}',font=fb,fill='#8C1D43')
    d.text((x+10,y+th+38),txt,font=fs,fill='#4A2A33')
s.save(sys.argv[2],quality=88); print(s.size)
