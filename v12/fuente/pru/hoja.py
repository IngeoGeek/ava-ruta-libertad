import sys,os
from PIL import Image
o=sys.argv[1]; L=[n for n in sys.argv[2:] if os.path.exists(f'/tmp/f_{n}.png')]; I=[Image.open(f'/tmp/f_{n}.png').convert('RGB') for n in L]; e=float(os.environ.get('E','1'))
if not I: sys.exit('sin capturas')
c=int(os.environ.get('C',str(len(I)))); f=-(-len(I)//c); w=max(i.width for i in I); h=max(i.height for i in I); H=Image.new('RGB',(w*min(c,len(I)),h*f))
for k,i in enumerate(I): H.paste(i,((k%c)*w,(k//c)*h))
H=H.resize((int(H.width*e),int(H.height*e)),Image.LANCZOS); m=max(H.size)
if m>2500: H=H.resize((int(H.width*2500/m),int(H.height*2500/m)),Image.LANCZOS)
H.save(o); print(H.size,len(I))
