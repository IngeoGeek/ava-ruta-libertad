# Arma los efectos del juego con grabaciones reales (CC0): capas, variaciones y un solo archivo con su índice. También los ambientes
import glob,json,os,subprocess,sys,numpy as np,soundfile as sf,soxr
from scipy.signal import butter,sosfiltfilt
from banco import golpe,lee as leew,cola,g1,B,I,O,inicio,MEL,P as PER
SR=48000; G='npm/x_game-sound-effects-0.2.6/package/public/sounds/'; FM='npm/x_fastmotion-sfx-0.7.0/'; MC='npm/x_media-cut-workbench-sounds-sfx-0.1.0/'
def busca(n):
    for p in (G+n+'.mp3',): 
        if os.path.exists(p): return p
    r=sorted(glob.glob(FM+'**/'+n+'.flac',recursive=True)+glob.glob(MC+'**/'+n+'.wav',recursive=True)+glob.glob(n)); assert r,n; return r[0]
def L(n,a=0,b=None,vel=1,lo=0,hi=0,g=1,ent=0,sal=None,inv=False):
    """Trae un sonido: lo recorta entre a y b segundos, cambia su altura (vel), lo filtra y le pone entrada y salida suaves"""
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',busca(n),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    if a==0: x=x[inicio(x,.04):]
    x=x[int(a*SR):None if b is None else int(b*SR)]
    if vel!=1: x=np.interp(np.arange(0,len(x)-1,vel),np.arange(len(x)),x)
    if lo: x=sosfiltfilt(butter(2,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfiltfilt(butter(2,hi,'low',fs=SR,output='sos'),x)
    x=x/max(1e-6,np.abs(x).max())*g
    if ent: n_=int(ent*SR); x[:n_]*=np.linspace(0,1,n_)**2
    n_=int((sal if sal is not None else min(.12,len(x)/SR*.3))*SR); x[-n_:]*=np.cos(np.linspace(0,np.pi/2,n_))**2; return x
def capa(*C):
    """Junta capas: (segundo en que entra, sonido)"""
    n=max(int(t*SR)+len(x) for t,x in C); y=np.zeros(n)
    for t,x in C: i=int(t*SR); y[i:i+len(x)]+=x
    return y
def nota(i,m,seg,g=1,cae=None,ben=0):
    """Una nota del banco de instrumentos. ben: cuánto baja al final, en semitonos"""
    D=MEL[i]; k=min(D,key=lambda q:abs(q-m)); y,a,b=D[k]; n=int(seg*SR); r=np.full(n,2**((m-k)/12)); 
    if ben: r*=2**(-ben/12*np.linspace(0,1,n)**2)
    p=np.cumsum(r); 
    if a: A,Z=int(a*SR),int(b*SR); p=np.where(p>=Z-1,A+(p-A)%(Z-1-A),p)
    else: p=np.minimum(p,len(y)-2)
    x=np.interp(p,np.arange(len(y)),y); c=int((cae or .06)*SR); x[-c:]*=np.linspace(1,0,c); return x*g
E={}
def fx(k,*V,lufs=None): E[k]=[v for v in V]
op=lambda k,*a,**q: L(k,*a,**q)
fx('toque',op('interface-sounds/select_001',g=.5),op('interface-sounds/select_002',g=.5)) if os.path.exists(G+'interface-sounds/select_001.mp3') else fx('toque',op('pop-small-in',g=.5),op('pop-small-bubble',g=.5))
fx('abre',capa((0,op('pop-medium-out',g=.5)),(0,op('swish-soft',g=.5)))); fx('cierra',capa((0,op('pop-medium-in',g=.5)),(0,op('swipe-fast-soft',g=.4))))
fx('hoja',op('opengameart/page_turn-1'),op('opengameart/page_turn-3'),op('opengameart/page_turn-4'))
fx('brinco',*[capa((0,op('whoosh-fast-soft',vel=v,g=.7,b=.4)),(0,op('opengameart/pop-4',vel=v*.8,g=.35))) for v in (1,1.1,.92)])
fx('lanza',op('whoosh-fast-medium',vel=1),op('whoosh-fast-medium',vel=.9)); fx('panza',*[capa((0,op(f'impact-sounds/impactSoft_heavy_00{k}',vel=1.15)),(.01,op(f'rpg-audio/cloth{k+1}',g=.5,b=.3))) for k in (0,1)])
fx('pasoM',*[op(f'impact-sounds/footstep_wood_00{k}') for k in range(4)]); fx('pasoP',*[op(f'impact-sounds/footstep_concrete_00{k}') for k in range(4)])
fx('golpe',*[capa((0,op(f'impact-sounds/impactPunch_medium_00{k}')),(0,op(f'0{98+(k%2)}-bonk' if k%2==0 else '099-bonk',g=.45))) for k in (0,2,3)])
fx('boing',op('opengameart/spring-1',b=.6),op('opengameart/spring-5',b=.6),op('087-boing'),op('089-boing'))
fx('caer',*[op(f'impact-sounds/impactSoft_heavy_00{k}',vel=.95) for k in (1,3,4)])
fx('chapuz',capa((0,op('opengameart/splash-2')),(.12,op('opengameart/bubbles-2',g=.4))),capa((0,op('opengameart/splash-5')),(.16,op('opengameart/bubbles-5',g=.4))),capa((0,op('opengameart/splash-3',b=1.0,sal=.4)),(0,op('opengameart/splash-4',g=.6))),capa((0,op('opengameart/splash-2',vel=.86)),(.1,op('opengameart/bubbles-3',g=.5))))
fx('puerta',capa((0,op('rpg-audio/doorOpen_1',g=.8)),(.05,op('impact-sounds/impactPlank_medium_000',g=.6)))); fx('muro',capa((0,op('impact-sounds/impactWood_heavy_003')),(0,op('impact-sounds/impactPlank_medium_004',g=.7)),(.02,op('opengameart/ground_slam-1',g=.5))))
fx('grieta',*[capa((0,op(f'opengameart/ice-{a}',b=.55,sal=.25,g=.8)),(0,op(f'impact-sounds/impactGlass_light_00{k}',g=.7))) for a,k in ((3,0),(4,1),(1,2))])
fx('vidrio',capa((0,op('031-glass-break')),(0,op('impact-sounds/impactGlass_heavy_000',g=.7))),capa((0,op('032-glass-break')),(0,op('impact-sounds/impactGlass_heavy_003',g=.7))),capa((0,op('freesound/porcelain-2',g=.8)),(0,op('impact-sounds/impactGlass_heavy_001',g=.8)),(.05,op('031-glass-break',vel=1.15,g=.5))))
fx('derrumbe',capa((0,op('sci-fi-sounds/explosionCrunch_000',vel=.7,g=.8,hi=2500)),(0,op('opengameart/ground_slam-1',vel=.7)),(.18,op('opengameart/ground_slam-4',vel=.75,g=.8)),(.4,op('opengameart/ground_slam-3',vel=.7,g=.7)),(.55,op('opengameart/wood_chop-1',b=1,vel=.8,g=.5)),(.7,op('opengameart/ground_slam-5',vel=.7,g=.6)),(.15,op('032-glass-break',vel=.85,g=.5)),(.6,op('031-glass-break',vel=.9,g=.4)),(1.0,op('opengameart/ground_slam-2',vel=.65,g=.5)),(0,op('opengameart/thunder-1',b=2.2,g=.6,sal=1.2))))
fx('tambalea',capa((0,op('rpg-audio/creak2',vel=.8)),(.1,op('opengameart/thunder-1',b=.8,g=.4,sal=.4))),capa((0,op('rpg-audio/creak1',vel=.75)),(.3,op('rpg-audio/creak3',vel=.8,g=.8)))); fx('tiembla',capa(*[(i*.07,op('impact-sounds/impactPlank_medium_001',vel=1.2+i*.04,g=.6-i*.06,b=.08)) for i in range(5)]))
fx('loseta',capa((0,op('impact-sounds/impactPlank_medium_002',vel=.8)),(.04,op('opengameart/whoosh-2',vel=.8,g=.5))),capa((0,op('impact-sounds/impactPlank_medium_003',vel=.8)),(.04,op('opengameart/whoosh-5',vel=.8,g=.5))))
fx('susto',op('freesound/gasp-1'),op('freesound/gasp-2')); fx('huye',capa((0,op('091-slide-whistle',g=.7)),(0,op('whoosh-medium-soft',g=.6))),capa((0,op('093-slide-whistle',g=.7)),(0,op('whoosh-medium-soft',vel=.9,g=.6))))
fx('rie',capa((0,nota('tb',58,.2,.9)),(.22,nota('tb',57,.2,.9)),(.44,nota('tb',56,.55,1,.2,2.2)))); fx('puf',capa((0,op('pop-large-out')),(0,op('whoosh-medium-soft',g=.5,b=.5))))
fx('coco',op('opengameart/wood_chop-3',vel=.9),op('opengameart/wood_chop-5',vel=.9),op('impact-sounds/impactWood_heavy_001')); fx('ola',op('opengameart/ocean_wave-2',sal=.8),op('opengameart/ocean_wave-3',sal=.8))
fx('ala',op('opengameart/wing_flap-2'),op('opengameart/wing_flap-2',vel=.86),op('opengameart/wing_flap-2',vel=1.12)); fx('pluma',op('shimmer-medium-soft',b=1,sal=.5)); fx('brillo',op('shimmer-short-sparkle'),op('shimmer-short-bright'),op('shimmer-short-soft'))
fx('sello',capa((0,op('029-stamp')),(.16,op('opengameart/chime-2',g=.5)))); fx('fecha',op('opengameart/chime-3',b=.8),op('opengameart/chime-4',b=.8)); fx('mecha',capa((0,op('182-party-popper')),(.05,op('shimmer-medium-sparkle',g=.5,b=1.1,sal=.5))),capa((0,op('183-party-popper')),(.05,op('shimmer-medium-bright',g=.4,b=1.1,sal=.5))))
fx('cohete',op('freesound/firework-1',sal=.6),op('185-fireworks',b=2.4,sal=.8)); fx('trueno',op('opengameart/thunder-1',sal=1)); fx('tambor',op('opengameart/drumroll-1')); fx('conteo',op('tone-step-1') if glob.glob(FM+'**/tone-step-1.flac',recursive=True) else op('pop-small-out'))
fx('burbuja',op('opengameart/bubbles-2'),op('opengameart/bubbles-5'),op('opengameart/bubbles-3')); fx('gaviota',op('opengameart/seagull-2'),op('opengameart/seagull-3'),op('opengameart/seagull-4'),op('opengameart/seagull-5'),op('opengameart/seagull-1',b=2.6,sal=.5)); fx('pajaro',op('opengameart/bird-4'),op('opengameart/bird-5',b=1.6,sal=.3))
# el público de verdad: vítores al llegar, un «¡oh!» al caer y un murmullo de fondo
C0=L('opengameart/crowd-1'); AP=L('opengameart/applause-1')
def saca(x,a,b,ent=.06,sal=.6): y=x[int(a*SR):int(b*SR)].copy(); n=int(ent*SR); y[:n]*=np.linspace(0,1,n); n=int(sal*SR); y[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2; return y
def emp(x): return x/np.abs(x).max()
fx('vitor',capa((0,emp(saca(C0,1,3.6,.12,1.2))),(.1,emp(saca(AP,2,4.4,.2,1.2))*.5)),capa((0,emp(saca(C0,9.6,12.2,.12,1.2))),(.1,emp(saca(AP,7,9.4,.2,1.2))*.5)))
fx('aplauso',saca(AP,1.5,4.1,.15,1.4),saca(AP,8,10.6,.15,1.4))
# fuerza de cada efecto (ponderación K): los del corredor por encima de la música, los de fondo por debajo
DB=dict(toque=-31,abre=-30,cierra=-31,hoja=-28,brinco=-27,lanza=-26,panza=-23,pasoM=-36,pasoP=-37,golpe=-20,boing=-22,caer=-25,chapuz=-20,puerta=-20,muro=-18,grieta=-22,vidrio=-17.5,derrumbe=-15.5,tambalea=-21,tiembla=-27,loseta=-23,susto=-24,huye=-25,rie=-22,puf=-24,coco=-22,ola=-22,ala=-26,pluma=-28,brillo=-29,sello=-21,fecha=-25,mecha=-21,cohete=-22,trueno=-20,tambor=-23,conteo=-25,burbuja=-27,gaviota=-30,pajaro=-32,vitor=-21,aplauso=-24)
from calibra_f import db as fuerza
def bucla(x,seg,fun=1.2):
    n=int(seg*SR); f=int(fun*SR); y=x[:n+f].copy(); t=np.linspace(0,np.pi/2,f); y[:f]=y[:f]*np.sin(t)+y[n:n+f]*np.cos(t); return y[:n]
def parejo(x,ms=1500):
    n=int(ms*SR/1000); e=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same')+1e-9); return x*(np.median(e)/e)**.7
def mar():
    n=int(17*SR); y=np.zeros(n); r=np.random.default_rng(3); b=r.normal(size=n); b=sosfiltfilt(butter(1,[90,900],'band',fs=SR,output='sos'),b); b/=np.abs(b).max(); t=np.arange(n)/SR; y+=b*.16*(1+.35*np.sin(2*np.pi*t/8.5))
    for k,(a,w,v) in enumerate(((0,1,1),(3.1,2,.9),(5.6,3,.95),(8.4,4,1),(11.5,1,.92),(13.8,3,.88))):
        x=L(f'opengameart/ocean_wave-{w}',vel=v*.9,ent=.5,sal=1.2,hi=7000); i=int(a*SR); m=min(len(x),n-i); y[i:i+m]+=x[:m]*.7
    return y
def noche():
    y=L('opengameart/crickets-1',ent=.01,sal=.01); return np.tile(y,int(np.ceil(13*SR/len(y))))
AMB={'mar':(mar,14,-27),'rio':(lambda:parejo(L('opengameart/water_flow-2',ent=.01,sal=.01)),7,-29),'viento':(lambda:parejo(L('opengameart/wind-4',ent=.01,sal=.01)),12,-31),'publico':(lambda:parejo(C0),12,-31),'noche':(noche,9,-34),'lluvia':(lambda:parejo(np.tile(L('opengameart/rain-1',ent=.01,sal=.01),3)),7,-28)}
def pega(D,sal,kb,rep=.06):
    S=[np.zeros(int(.05*SR))]; p=len(S[0]); IX={}
    for k,V in D.items():
        IX[k]=[]
        for y in V: S.append(y); IX[k].append([round(p/SR,5),round(len(y)/SR,4)]); p+=len(y); z=np.zeros(int(rep*SR)); S.append(z); p+=len(z)
    x=np.concatenate(S); sf.write(f'pack/{sal}.wav',x,SR,subtype='PCM_24'); subprocess.run(['ffmpeg','-v','error','-y','-i',f'pack/{sal}.wav','-c:a','libopus','-b:a',f'{kb}k','-vbr','on','-application','audio','-map_metadata','-1',f'pack/{sal}.ogg'],check=True); json.dump(IX,open(f'pack/{sal}.json','w'),separators=(',',':')); print(sal,round(len(x)/SR,1),'s',os.path.getsize(f'pack/{sal}.ogg')//1024,'KB · pico',round(float(np.abs(x).max()),2)); return IX
if __name__=='__main__':
    Q={}
    for k,V in E.items():
        Q[k]=[]
        for y in V:
            y=y*10**((DB.get(k,-24)-fuerza(y))/20); m=np.abs(y).max()
            if m>.95: y=np.tanh(y/.95*1.0)*.95 if m<1.6 else np.tanh(y/m*1.6)*.95
            Q[k].append(y)
    pega(Q,'fx',int(sys.argv[1]) if len(sys.argv)>1 else 48); A={}
    for k,(f,seg,d) in AMB.items(): y=bucla(f(),seg); A[k]=[y*10**((d-fuerza(y,3000))/20)]
    pega(A,'amb',32,.3)
