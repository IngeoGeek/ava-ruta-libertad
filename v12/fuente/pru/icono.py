# arma el icono: rayos de sol, vidrio que se quiebra y Kuntur recortado con borde de tinta
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from scipy.ndimage import distance_transform_edt
n=sys.argv[1]; N=1024; W=np.asarray(Image.open(f'/tmp/ic_{n}_w.png').convert('RGB').resize((N,N)),np.float32)/255; K=np.asarray(Image.open(f'/tmp/ic_{n}_k.png').convert('RGB').resize((N,N)),np.float32)/255
a=np.clip(1-(W-K).mean(2),0,1); rgb=np.where(a[...,None]>.02,np.clip(K/np.maximum(a[...,None],.02),0,1),0); ave=Image.fromarray((np.dstack([rgb,a])*255).astype(np.uint8),'RGBA')
def hx(c,al=255): return tuple(int(c[i:i+2],16) for i in (0,2,4))+(al,)
def fondo(escala=1.0):
    S=2; M=N*S; yy,xx=np.mgrid[0:M,0:M].astype(np.float32); cx,cy=M/2,M*.47; r=np.hypot(xx-cx,yy-cy)/(M*.72); c0,c1=np.array([150,240,248.]),np.array([22,168,200.]); g=c0+(c1-c0)*np.clip(r,0,1)[...,None]; an=(np.arctan2(yy-cy,xx-cx)/(2*np.pi)*22+.25)%1; ray=(an<.5)[...,None]; g=np.where(ray,g+(np.array([255,255,255])-g)*.2,g); im=Image.fromarray(np.clip(g,0,255).astype(np.uint8)).convert('RGBA')
    # placa de vidrio hexagonal que se quiebra detrás
    d=ImageDraw.Draw(im,'RGBA'); R=M*.415*escala; H=[(cx+R*math.cos(math.pi/6+i*math.pi/3),cy+M*.035+R*math.sin(math.pi/6+i*math.pi/3)) for i in range(6)]; so=[(x,y+M*.022) for x,y in H]; d.polygon(so,fill=hx('12183A',90)); d.polygon(H,fill=hx('FFC93C')); d.line(H+[H[0],H[1]],fill=hx('12183A'),width=int(M*.017),joint='curve'); h2=[(cx+(x-cx)*.9,cy+M*.035+(y-cy-M*.035)*.9) for x,y in H]; d.line(h2+[h2[0],h2[1]],fill=hx('FFE79A'),width=int(M*.012),joint='curve')
    rn=random.Random(5)
    for k in range(9):
        a0=k*2*math.pi/9+.2; L=[(cx,cy)]; 
        for j in range(1,6): L.append((cx+R*.155*j*math.cos(a0+rn.uniform(-.12,.12)),cy+M*.035+R*.155*j*math.sin(a0+rn.uniform(-.12,.12))*.93))
        d.line(L,fill=hx('FFFFFF'),width=int(M*.007),joint='curve')
    # esquirlas
    for x,y,s,gi,c in [(.13,.2,.075,.4,'FF7A5C'),(.87,.17,.085,2.2,'FFE27A'),(.09,.62,.06,1.1,'FFE27A'),(.92,.6,.065,3.6,'FF7A5C'),(.2,.88,.07,5.0,'8BD346'),(.82,.89,.075,2.9,'B79BFF')]:
        P=[(M*x+M*s*math.cos(gi+t)*q,M*y+M*s*math.sin(gi+t)*q) for t,q in ((0,1.15),(2.0,.8),(3.7,.95))]; d.polygon([(u,v+M*.012) for u,v in P],fill=hx('12183A',80)); d.polygon(P,fill=hx(c)); d.line(P+[P[0],P[1]],fill=hx('12183A'),width=int(M*.012),joint='curve'); d.line([P[0],((P[1][0]+P[2][0])/2,(P[1][1]+P[2][1])/2)],fill=hx('FFFFFF',190),width=int(M*.006))
    return im.resize((N,N),Image.LANCZOS)
def arma(e,dy,esc=1.0):
    im=fondo(esc); q=int(N*e); v=ave.resize((q,q),Image.LANCZOS); capa=Image.new('RGBA',(N,N),(0,0,0,0)); capa.paste(v,((N-q)//2,int((N-q)//2+dy*N)),v); al=np.asarray(capa.split()[3],np.float32)/255; D=distance_transform_edt(al<.5); b=np.clip(N*.0165-D+.5,0,1); so=Image.fromarray((np.pad(b,((int(N*.018),0),(0,0)))[:N]*95).astype(np.uint8)).filter(ImageFilter.GaussianBlur(N*.008)); im.paste(Image.new('RGBA',(N,N),hx('12183A')),(0,0),so); im.paste(Image.new('RGBA',(N,N),hx('12183A')),(0,0),Image.fromarray((b*255).astype(np.uint8))); return Image.alpha_composite(im,capa).convert('RGB')
A=arma(1.0,.03); B=arma(.84,.02,.9); A.save('/tmp/icono_1024.png'); B.save('/tmp/icono_mascara.png'); T=Image.new('RGB',(1540,520),(230,230,230)); T.paste(A.resize((512,512)),(4,4)); T.paste(B.resize((512,512)),(520,4)); T.paste(A.resize((192,192),Image.LANCZOS),(1040,4)); T.paste(A.resize((96,96),Image.LANCZOS),(1040,210)); T.paste(A.resize((48,48),Image.LANCZOS),(1150,210)); T.save('/tmp/h.png')
