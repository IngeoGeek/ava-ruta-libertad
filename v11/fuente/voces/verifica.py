# Revisión final: toma cada frase del archivo que descarga el juego (con efectos y comprimida), la transcribe y la compara con el texto.
# Uso: python3 verifica.py [parte/partes]   →   verifica_1.json …
import sys, json, re, subprocess, time
sys.argv = [sys.argv[0]] + (sys.argv[1:] or ['1/1'])
import numpy as np
from graba import AQUI, JUEGO as J, clave, hablado, normalizar, Oido, diferencia
P = sys.argv[1]; i, n = map(int, P.split('/')); sys.argv = sys.argv[:1]; from empaca import abre
IDX = json.loads(re.search(r'VOCES = (\{.*\});', (J / 'contenido/voces.js').read_text('utf-8')).group(1)); G = json.loads((AQUI / 'guion.json').read_text('utf-8')); A = {}
o = Oido(timbre=False); t0 = time.time(); R = []; seg = 0
for k, (ar, q, t, v) in enumerate(G):
    if k % n != i - 1: continue
    a, ini, tam, s = IDX[clave(q, t)]; assert a == ar; b = A.setdefault(a, next(p for d in (J / 'voces', J.parent.parent / 'voces') for p in (*d.glob(f'v{a}.mp3'), *d.glob(f'v{a}-*.mp3'))).read_bytes())[ini:ini + tam]
    x = abre(b); d = len(x) / 16000; seg += d
    pide = ' '.join(normalizar(hablado(y)) for y in ([z[1] for z in v] if isinstance(v, list) else [v])); oyo = o.transcribir(x, 16000) if d < 28 else ' '.join(o.transcribir(z, 16000) for z in np.array_split(x, 1)); R.append(dict(q=q, t=t, e=round(float(diferencia(pide, oyo)), 3), oyo=oyo, seg=s, real=round(d, 2)))
(AQUI / f'verifica_{i}.json').write_text(json.dumps(R, ensure_ascii=False, indent=0), 'utf-8'); print(f'{len(R)} frases · {seg / 60:.1f} min en {time.time() - t0:.0f} s · sin diferencia {sum(r["e"] == 0 for r in R)} · con más de 10 %: {sum(r["e"] > .1 for r in R)} · duración distinta {sum(abs(r["real"] - r["seg"]) > .25 for r in R)}')
