# Arma el banco de instrumentos del juego: recorta, afina, empareja, hace los bucles y pega todo en un solo archivo con su índice
import glob,json,os,subprocess,sys,numpy as np,soundfile as sf,soxr
from nota import f0
SR=48000; V='VCSL/'; B=V+'Membranophones/Struck Membranophones/'; I=V+'Idiophones/Struck Idiophones/'; A=V+'Aerophones/Edge-blown Aerophones/'; O='VSCO-2-CE/'
def lee(f):
    x,sr=sf.read(f,dtype='float64'); x=x.mean(1) if x.ndim>1 else x; return soxr.resample(x,sr,SR,'VHQ') if sr!=SR else x
def env(x,ms=5): n=int(ms*SR/1000)|1; return np.sqrt(np.convolve(x**2,np.ones(n)/n,'same')+1e-12)
def inicio(x,u=.06): e=env(x[:int(2*SR)],3); return max(0,int(np.argmax(e>u*e.max()))-int(.0015*SR))
def filtra(x,lo=0,hi=0):
    from scipy.signal import butter,sosfiltfilt
    if lo: x=sosfiltfilt(butter(2,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfiltfilt(butter(2,hi,'low',fs=SR,output='sos'),x)
    return x
def campana_eq(x,f,db,q=.9):
    from scipy.signal import lfilter
    A=10**(db/40); w=2*np.pi*f/SR; al=np.sin(w)/(2*q); b=[1+al*A,-2*np.cos(w),1-al*A]; a=[1+al/A,-2*np.cos(w),1-al/A]; return lfilter(np.array(b)/a[0],np.array(a)/a[0],x)
def repisa(x,f,db):
    from scipy.signal import lfilter
    A=10**(db/40); w=2*np.pi*f/SR; c=np.cos(w); al=np.sin(w)/2*np.sqrt(2); k=2*np.sqrt(A)*al; b=[A*((A+1)+(A-1)*c+k),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-k)]; a=[(A+1)-(A-1)*c+k,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-k]; return lfilter(np.array(b)/a[0],np.array(a)/a[0],x)
# color de cada instrumento para que se entienda en el parlante de un celular: menos barro abajo y más presencia arriba
TONO=dict(ac=(-2,3),ga=(0,2),cl=(-1.5,5),tp=(-1,3),tb=(-3,5),fl=(0,2),ba=(-4,0),gu=(-3,6),el=(-3,4),ma=(-2,4),gl=(0,0),ch=(0,2),tam=(-3,5),bom=(-2,6),pal=(0,2),alA=(-2,5),alB=(-3,6),alS=(0,3),lla=(-2,4),caA=(0,4),caM=(0,4),red=(-2,3),reS=(-2,2),kB=(-2,3),kC=(0,2),kT=(-2,4),cen=(0,2),plm=(0,1))
def colorea(k,x):
    b,a=TONO.get(k,(0,0)); x=campana_eq(x,240,b,.8) if b else x; x=repisa(x,2600,a) if a else x
    if k=='ba': x=campana_eq(campana_eq(x,900,5,.7),85,1.5,1)   # el bajo necesita armónicos para oírse en un celular
    return x
def cola(x,ms): n=min(len(x),int(ms*SR/1000)); x=x.copy(); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2; return x
def bucle(x,a=.7,b=1.7,f=440.):
    """Busca dónde cerrar el bucle sin que se note: el mejor parecido entre dos puntos, y los funde"""
    w=int(.035*SR); best=None; per=SR/f
    for ls in np.linspace(a,a+.3,13):
        i=int(ls*SR); r=x[i-w:i+w]; nr=np.linalg.norm(r); lo=int((ls+.55)*SR); hi=min(len(x)-w-1,int(b*SR)); seg=x[lo-w:hi+w]
        c=np.correlate(seg,r,'valid'); en=np.sqrt(np.convolve(seg**2,np.ones(2*w),'valid'))+1e-9; q=c/(en*nr); k=int(q.argmax())
        if best is None or q[k]>best[0]: best=(float(q[k]),i,lo+k)
    q,i,j=best; n=int(.05*SR); t=np.linspace(0,1,n); y=x[:j].copy(); y[j-n:j]=x[j-n:j]*np.sqrt(1-t)+x[i-n:i]*np.sqrt(t) if q<.9 else x[j-n:j]*(1-t)+x[i-n:i]*t; return y,i,j,q
def rapido(x,ms=45):
    """Los vientos de estudio arrancan despacio: se entra un poco adelante para que la nota responda a tiempo"""
    e=env(x[:int(.9*SR)],12); m=np.median(e[int(.35*SR):]); k=int(np.argmax(e>.72*m)); t=int(ms*SR/1000)
    if k>t: x=x[k-t:].copy(); n=int(.012*SR); x[:n]*=np.linspace(0,1,n)**1.5
    return x
def sost(f,m,seg=1.75,lo=0,hi=0,mezcla=None,veloz=True,g=1):
    x=lee(f); x=x[inicio(x,.03):]
    if mezcla: z=lee(mezcla[0]); z=z[inicio(z,.03):]; n=min(len(x),len(z)); x=x[:n]+mezcla[1]*z[:n]
    x=filtra(x,lo,hi); x=x[:int((seg+1.2)*SR)]; h=f0(f); d=69+12*np.log2(h/440)-m; d=0 if abs(d)>.6 else d
    if abs(d)>.01: x=soxr.resample(x,SR,SR*2**(-d/12)) if False else np.interp(np.arange(0,len(x)-1,2**(-d/12)),np.arange(len(x)),x)
    if veloz: x=rapido(x)
    r=np.sqrt((x[int(.3*SR):int(1.2*SR)]**2).mean()); x=x*g*.16/r; y,i,j,q=bucle(x,b=min(seg,len(x)/SR-.06),f=440*2**((m-69)/12)); return y,i/SR,j/SR,q
def golpe(f,seg,lo=0,hi=0,vel=1.,m=None,g=1,pico=.8,ms=None):
    x=lee(f); x=x[inicio(x):]; x=filtra(x,lo,hi) if lo or hi else x
    if m is not None: d=69+12*np.log2(f0(f,.05,.8)/440)-m; vel=vel*(2**(-d/12) if abs(d)<.6 else 1)
    if vel!=1: x=np.interp(np.arange(0,len(x)-1,vel),np.arange(len(x)),x)
    x=cola(x[:int(seg*SR)],ms or min(220,seg*450)); return x*g*pico/np.abs(x).max()
def dos(*L):
    n=max(len(x) for x in L); y=np.zeros(n)
    for x in L: y[:len(x)]+=x
    return y
NN={n:i for i,n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
def g1(p): r=sorted(glob.glob(p)); assert r,p; return r[0]
MEL={}   # instrumento → {nota: (audio, bucle)}
def pon(i,m,y,a=None,b=None): y=colorea(i,np.asarray(y)); MEL.setdefault(i,{})[m]=(y*min(1,.92/np.abs(y).max()),a,b)
inf=[]
for m in (57,62,66,70,74,78,82,86,90): y,a,b,q=sost(f'rin/ac_{m}.wav',m,mezcla=(f'rin/ai_{m}.wav',.42),veloz=False,lo=120); pon('ac',m,y,a,b); inf.append(('ac',m,round(q,2)))
for n,m in (('C4',72),('F#4',78),('A#4',82),('D5',86),('G5',91)): y,a,b,q=sost(g1(A+f'Baroque Soprano Recorder/Sustain/SopRecorder_Sus_{n}_rr1*'),m,lo=300); pon('ga',m,y,a,b); inf.append(('ga',m,round(q,2)))
for n,m in (('D3',62),('F3',65),('A#3',70),('D4',74),('F4',77),('A#4',82)): y,a,b,q=sost(g1(O+f'Woodwinds/Clarinet/susLong/DCClar_susLong_{n}_v3*'),m,lo=110); pon('cl',m,y,a,b); inf.append(('cl',m,round(q,2)))
for n,m in (('C3',60),('G3',67),('A#3',70),('D4',74),('F4',77),('A4',81)): y,a,b,q=sost(g1(O+f'Brass/Trumpet/sus/Sum_SHTrumpet_sus_{n}_v3*'),m,lo=130); pon('tp',m,y,a,b); inf.append(('tp',m,round(q,2)))
for n,m in (('F1',41),('A#1',46),('D2',50),('F2',53),('C3',60),('F3',65)): y,a,b,q=sost(g1(O+f'Brass/Tenor Trombone/sus/tenortbn_sus_{n}_v3*'),m,lo=55); pon('tb',m,y,a,b); inf.append(('tb',m,round(q,2)))
for n,m in (('C4',72),('E4',76),('A4',81),('E5',88)): y,a,b,q=sost(g1(O+f'Woodwinds/Flute/susvib/LDFlute_susvib_{n}_v1_1*'),m,lo=200); pon('fl',m,y,a,b); inf.append(('fl',m,round(q,2)))
for m in (28,33,38,43,48,53): pon('ba',m,golpe(f'rin/ba_{m}.wav',1.15,lo=32,m=m))
for m in (40,45,50,55,60,65,70,76): pon('gu',m,golpe(f'rin/gu_{m}.wav',1.5 if m<66 else 1.1,lo=60,m=m))
for m in (57,62,67,72,77,82,87): pon('el',m,golpe(f'rin/el_{m}.wav',.95 if m<75 else .75,lo=110,m=m))
for n,m in (('C2',48),('G2',55),('F3',65),('C4',72),('G4',79),('B4',83),('F5',89),('C6',97)): pon('ma',m,golpe(g1(I+f'Marimba/Marimba_hit_Outrigger_{n}_med_01*'),1.1 if m<70 else .8,lo=70,m=m))
for n,m in (('C5',84),('G5',91),('C6',96)): pon('gl',m,golpe(g1(I+f'Glockenspiel/glock_medium_{n}_01*'),1.2,lo=300,m=m))
for n,m in (('C4',72),('F#4',78),('C5',84)): pon('ch',m,golpe(g1(I+f'Hand Chimes/*sus_{n}_r01*'),1.6,lo=200,m=m))
P={}
def per(k,*L): P[k]=[(lambda y: y*.85/np.abs(y).max())(colorea(k,x)) for x in L]
t=lambda f,**k: golpe(g1(f),**k)
per('tam',t(B+'Tom 1/Mallet/TomH_HitM_v4_rr1*',seg=.62,vel=.94),t(B+'Tom 1/Mallet/TomH_HitM_v4_rr2*',seg=.62,vel=.94))
per('bom',*[dos(t(B+f'Bass Drum 1/BDrumNew_hit_v5_rr{r}*',seg=.55,g=.9),t(B+f'Tom 1/Mallet/TomH_HitM_v3_rr{r}*',seg=.3,g=.3)) for r in (1,2)])
per('pal',t(B+'Tom 1/TomH_rimS_v4_rr1*',seg=.16),t(B+'Tom 1/TomH_rimS_v4_rr2*',seg=.16))
per('alA',t(B+'Conga/Conga_HitN_v3_rr1*',seg=.36,vel=1.12),t(B+'Conga/Conga_HitN_v3_rr2*',seg=.36,vel=1.12))
per('alB',t(B+'Conga/Conga_HitFM_v2_rr1*',seg=.3),t(B+'Conga/Conga_HitFM_v2_rr2*',seg=.3))
per('alS',t(B+'Darbuka/Darbuka_2_hit_vl2_rr1*',seg=.14),t(B+'Darbuka/Darbuka_2_hit_vl2_rr2*',seg=.14))
per('lla',t(B+'Bongos/BongoL_Hit1_v3_rr1*',seg=.26,vel=1.04),t(B+'Bongos/BongoL_Hit1_v3_rr2*',seg=.26,vel=1.04))
per('caA',t(B+'Bongos/BongoH_Hit1_v3_rr1*',seg=.24),t(B+'Bongos/BongoH_Hit1_v3_rr2*',seg=.24))
per('caM',t(B+'Bongos/BongoH_HitMuted1_v3_rr1*',seg=.13),t(B+'Bongos/BongoH_HitMuted1_v3_rr2*',seg=.13))
per('red',t(B+'Snare Drum, Modern 1/Snare2_HitSN_v7_rr1*',seg=.24),t(B+'Snare Drum, Modern 1/Snare2_HitSN_v7_rr2*',seg=.24))
per('reS',t(B+'Snare Drum, Modern 1/Snare2_HitSN_v3_rr1*',seg=.16),t(B+'Snare Drum, Modern 1/Snare2_HitSN_v3_rr2*',seg=.16))
per('reR',t(B+'Snare Drum, Modern 1/Snare2_rollSN_v5_rr2*',seg=1.3,ms=250))
per('pla',t(I+'Clash Cymbals 1/cymbal_crash1_mf1*',seg=1.7,ms=900))
per('plC',t(I+'Clash Cymbals 1/cymbal_crash1_short1*',seg=.34,ms=160))
per('hhC',t(I+'Hi-Hat Cymbal/HiHat_HitC_v3_rr1*',seg=.11),t(I+'Hi-Hat Cymbal/HiHat_HitC_v3_rr2*',seg=.11))
per('hhA',t(I+'Hi-Hat Cymbal/HiHat_HitOC_rr5*',seg=.34))
per('guL',t(I+'Guiro/Guiro_Fast_rr1*',seg=.24,lo=900,vel=1.35),t(I+'Guiro/Legacy/guiro_short5*',seg=.24,lo=900,vel=1.15))
per('guC',t(I+'Guiro/Guiro_Hit_rr1*',seg=.1,lo=900,vel=1.3),t(I+'Guiro/Guiro_Hit_rr2*',seg=.1,lo=900,vel=1.3))
per('maA',t(I+'Shaker, Large/LShaker_Hit_rr1*',seg=.17,lo=900),t(I+'Shaker, Large/LShaker_Hit_rr2*',seg=.17,lo=900))
per('maB',t(I+'Cabasa/Cabasa1_Hit_rr1*',seg=.09,lo=1500),t(I+'Cabasa/Cabasa1_Hit_rr2*',seg=.09,lo=1500))
per('shk',t(I+'Shaker, Small/Mid_ShakerHighFaster_Up_rr1*',seg=.12,lo=2000),t(I+'Shaker, Small/Mid_ShakerLowFaster_Up_rr2*',seg=.09,lo=2000))
per('cen',t(I+'Cowbells/Cowbell1_Normal_v3*',seg=.26),t(I+'Cowbells/Cowbell2_Normal_v3*',seg=.18))
per('clv',t(I+'Claves/Claves1_Hit_v3*',seg=.16)); per('mad',t(I+'Woodblock/wood_click_f_rr1*',seg=.14),t(I+'Woodblock/wood_click_f_rr2*',seg=.14))
per('plm',*[t(I+f'Claps/Clap_rr{r}.wav',seg=.17) for r in (1,2,4)])
per('kB',t('rin/k_bombo.wav',seg=.3)); per('kC',t('rin/k_caja.wav',seg=.2),t('rin/k_caja2.wav',seg=.2)); per('kP',t('rin/k_palma.wav',seg=.2)); per('kT',t('rin/k_tomA.wav',seg=.3),t('rin/k_tomB.wav',seg=.28),t('rin/k_tomC.wav',seg=.25))
per('tim',t('rin/t_alta.wav',seg=.35),t('rin/t_baja.wav',seg=.45))
if __name__=='__main__':
    hueco=np.zeros(int(.045*SR)); S=[np.zeros(int(.05*SR))]; p=len(S[0])/SR; IX={'n':{},'p':{}}
    def mete(y):
        global p
        y=y.astype(np.float32); S.append(y); a=p; p+=len(y)/SR; S.append(hueco); p+=len(hueco)/SR; return round(a,5),round(len(y)/SR,4)
    for i,D in MEL.items():
        IX['n'][i]=[]
        for m in sorted(D): y,a,b=D[m]; o,d=mete(y); IX['n'][i].append([m,o,d]+([round(a,5),round(b,5)] if a else []))
    for k,L in P.items(): IX['p'][k]=[list(mete(y)) for y in L]
    x=np.concatenate(S); os.makedirs('pack',exist_ok=True); sf.write('pack/banda.wav',x,SR,subtype='PCM_24'); json.dump(IX,open('pack/banda.json','w'),separators=(',',':'))
    K=sys.argv[1] if len(sys.argv)>1 else '56'; subprocess.run(['ffmpeg','-v','error','-y','-i','pack/banda.wav','-c:a','libopus','-b:a',K+'k','-vbr','on','-application','audio','-frame_duration','20','-map_metadata','-1','pack/banda.ogg'],check=True)
    print('segundos',round(len(x)/SR,1),'KB',os.path.getsize('pack/banda.ogg')//1024,'notas',sum(len(v) for v in IX['n'].values()),'golpes',sum(len(v) for v in IX['p'].values())); print('bucles flojos',[z for z in inf if z[2]<.9])
