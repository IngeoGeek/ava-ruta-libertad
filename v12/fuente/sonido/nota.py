import sys,glob,os,numpy as np,parselmouth
NN={n:i for i,n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
def f0(f,t0=.25,t1=1.2):
    s=parselmouth.Sound(f); s=s.convert_to_mono() if s.n_channels>1 else s; d=s.duration; a=min(t0,d*.25); b=min(t1,d*.9); p=s.extract_part(a,b).to_pitch_ac(time_step=.01,pitch_floor=30,pitch_ceiling=3000,very_accurate=False,silence_threshold=.01,voicing_threshold=.2).selected_array['frequency']; p=p[p>0]
    return float(np.median(p)) if len(p) else 0
if __name__=='__main__':
    for g in sys.argv[1:]:
        o=[]
        for f in sorted(glob.glob(g)):
            h=f0(f); m=69+12*np.log2(h/440) if h else 0; d=parselmouth.Sound(f).duration; o.append(f"{os.path.basename(f)[:-4].split('_')[-4:]}".replace("'",'')+f' {m:.2f} {d:.1f}s')
        print(g.split('/')[-2],'\n  '+'\n  '.join(o))
