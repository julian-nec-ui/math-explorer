import sys
from PIL import Image
o,H,*f=sys.argv[1:];H=int(H);a=[Image.open(x).convert('RGB') for x in f];a=[x.resize((round(x.width*H/x.height),H)) for x in a];rows=[[]];W=2400;w=0
for x in a:
    if w+x.width>W: rows.append([]);w=0
    rows[-1].append(x);w+=x.width+8
c=Image.new('RGB',(W,len(rows)*(H+8)),'#444')
for i,r in enumerate(rows):
    x=0
    for p in r: c.paste(p,(x,i*(H+8)));x+=p.width+8
c.save(o)
