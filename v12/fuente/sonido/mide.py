import sys,subprocess,numpy as np,soundfile as sf,re,glob,os
def lufs(f):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True).stderr.decode(); s=r[r.rfind('Summary'):]; g=lambda k:float((re.findall(k+r':\s+(-?[\d.]+|-inf)',s) or ['-99'])[0].replace('-inf','-99')); return g('I'),g('LRA'),g('Peak')
def banda(f):
    x,sr=sf.read(f); m=x.mean(1); S=np.abs(np.fft.rfft(m))**2; fr=np.fft.rfftfreq(len(m),1/sr); t=S.sum(); return [round(10*np.log10(S[(fr>=a)&(fr<b)].sum()/t+1e-9)) for a,b in ((20,120),(120,400),(400,1200),(1200,3500),(3500,9000),(9000,20000))]
if __name__=='__main__':
    for f in sys.argv[1:]: print(os.path.basename(f)[:-4].ljust(18),'LUFS %.1f LRA %.1f pico %.1f'%lufs(f),'bandas',banda(f))
