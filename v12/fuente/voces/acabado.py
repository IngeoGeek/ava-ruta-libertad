# Acabado de cada frase: limpia, pareja y sin deformarla. Nada de cambiarle el tono a la fuerza: eso la volvía de robot
import numpy as np, subprocess, re
SR=48000
def ff(x,sr,af,sal=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',af,'-ar',str(sal),'-f','f32le','-'],input=np.asarray(x,np.float32).tobytes(),capture_output=True,check=True).stdout,np.float32).copy()
def lufs(y):
    z=np.tile(y,int(np.ceil(1.2*SR/len(y)))) if len(y)<1.2*SR else y
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','ebur128','-f','null','-'],input=z.astype(np.float32).tobytes(),capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
def limita(y,techo=.86):
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    n=int(SR*.004)|1; g=np.minimum(1,techo/np.maximum(np.abs(y),1e-9)); return y*uniform_filter1d(minimum_filter1d(g,2*n+1),n)
LIMPIA='highpass=f=70,afftdn=nr=8:nf=-45,lowpass=f=12500:p=2'
def acaba(x,sr,q='narra',meta=-17.5):
    y=ff(np.concatenate([np.zeros(int(.04*sr)),x,np.zeros(int(.1*sr))]),sr,LIMPIA)
    n=int(.01*SR); e=np.array([10*np.log10((y[i:i+n]**2).mean()+1e-12) for i in range(0,len(y)-n,n)]); I=np.where(e>max(-52,e.max()-46))[0]; y=y[max(0,I[0]*n-int(.02*SR)):min(len(y),(I[-1]+1)*n+int(.08*SR))].copy(); a=int(.006*SR); y[:a]*=np.linspace(0,1,a); a=int(.05*SR); y[-a:]*=np.linspace(1,0,a)
    for _ in range(2): y=limita(y*10**((meta-lufs(y))/20))
    return y.astype(np.float32)
def opus(y,kb=32): return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libopus','-b:a',f'{kb}k','-vbr','on','-application','audio','-frame_duration','40','-page_duration','20000000','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact','-f','ogg','-'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
def mp3(y,kb=32,sr=24000): return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar',str(sr),'-c:a','libmp3lame','-b:a',f'{kb}k','-f','mp3','-'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
def abre(b,f='ogg'): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f',f,'-i','-','-ar',str(SR),'-ac','1','-f','f32le','-'],input=b,capture_output=True,check=True).stdout,np.float32)
