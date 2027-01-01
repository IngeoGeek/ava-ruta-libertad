# Volumen de cada instrumento: mide su fuerza (ponderación K, 150 ms más fuertes) y calcula la ganancia para quedar en el lugar que le toca
import json,re,numpy as np,soundfile as sf
from scipy.signal import lfilter
SR=48000; x,_=sf.read('pack/banda.wav'); IX=json.load(open('pack/banda.json'))
def K(y): y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],y); return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y)
def db(y,ms=150): y=K(y); n=int(ms*SR/1000); y=np.pad(y,(0,max(0,n-len(y)))); e=np.convolve(y**2,np.ones(n)/n,'valid'); return 10*np.log10(e.max()+1e-12)
def t(o,d): return x[int(o*SR):int((o+d)*SR)]
NOTA=dict(aco=-20,ga=-20.5,cl=-20,tp=-20,tb=-22.5,fl=-23,ba=-20,gu=-22.5,el=-19,ma=-19.5,gl=-25,ch=-24)
GOL=dict(tam=-17,bom=-16.5,pal=-25,alA=-19.5,alB=-19.5,alS=-21.5,lla=-20.5,caA=-20,caM=-21,red=-19.5,reS=-26,reR=-22,pla=-24,plC=-27,hhC=-30,hhA=-29,guL=-27,guC=-30,maA=-28,maB=-31,shk=-31,cen=-27,clv=-28,mad=-26,plm=-22,kB=-16.5,kC=-20,kP=-21,kT=-19.5,tim=-21)
R={}
for k,v in NOTA.items(): L=IX['n']['ac' if k=='aco' else k]; m=np.median([db(t(q[1],min(.5,q[2]))) for q in L]); R[k]=10**((v-m)/20)
for k,v in GOL.items(): m=np.mean([db(t(*q)) for q in IX['p'][k]]); R[k]=10**((v-m)/20)
f='../juego/src/banda.js'; s=open(f).read()
def sub(m):
    k=m.group(1); return f"{k}: [{R[k]:.3g}," if k in R else m.group(0)
i=s.index('const MEZ = {'); j=s.index('};',i); s=s[:i]+re.sub(r"\b(\w+): \[([\d.]+),",sub,s[i:j])+s[j:]; open(f,'w').write(s); print({k:float(f'{v:.3g}') for k,v in R.items()})
