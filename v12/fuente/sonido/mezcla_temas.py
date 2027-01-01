# Equilibrio por tema: mide cada grupo por separado y calcula cuánto subirlo o bajarlo
import subprocess,sys,json,re
from mide import lufs
T='orilla fiesta torre tiempo colores balancin canoas mapa puertas puya porro'.split(); G=['A','B','C','ba','ar','me','ex']
META=dict(A=-25,B=-20.5,C=-25.5,ba=-22,ar=-24.5,me=-18.5,ex=-23.5); f='../juego/contenido/musica.js'
subprocess.run(['node','toca.mjs',','.join(T),'34','2','mus/%_&.wav',','.join(G)],env={**__import__('os').environ,'MUDO':'1'},check=True,capture_output=True)
s=open(f).read(); prev={t:dict(re.findall(r'(\w+): ([\d.]+)',m)) for t,m in re.findall(r"\n  (\w+): \{ bpm: \d+, mz: \{([^}]*)\}",s)}
for t in T:
    d={}
    for g in G:
        v=lufs(f'mus/{t}_{g}.wav')[0]; k=10**((META[g]-v)/20) if v>-60 else 1; k=min(6,max(.15,k))*float(prev.get(t,{}).get(g,1)); d[g]=round(k,2)
    s=re.sub(r"(\n  "+t+r": \{ bpm: \d+,)( mz: \{[^}]*\},)?",lambda m:m.group(1)+' mz: { '+', '.join(f'{a}: {b}' for a,b in d.items())+' },',s); print(t.ljust(9),d)
open(f,'w').write(s)
