# Graba varias tomas de cada frase y comprueba que se entiendan. Después elige.py se queda con la más natural.
# Uso: node guion.mjs && python3 tomas.py [--solo kuntur] [--n 20]   ·   luego: elige.py y empaca.py
import sys, os, re, json, time, hashlib, argparse
from pathlib import Path
A = argparse.ArgumentParser(); A.add_argument('--solo', default=''); A.add_argument('--n', type=int, default=0); A.add_argument('--hilos', default='2'); A.add_argument('--pide', action='store_true'); O = A.parse_known_args()[0]; os.environ['ESTUDIO_HILOS'] = O.hilos
AQUI = Path(__file__).resolve().parent; EST = Path(os.environ.get('ESTUDIO') or next((str(p / 'estudio-de-voces/scripts') for p in (*AQUI.parents, Path.home()) if (p / 'estudio-de-voces/scripts').exists()), '')); sys.path.insert(0, str(EST))
import numpy as np, soundfile as sf
REP = json.loads((AQUI / 'reparto.json').read_text('utf-8')); GUION = json.loads((AQUI / 'guion.json').read_text('utf-8')); DIC = json.loads((AQUI / 'pronuncia.json').read_text('utf-8')); T = AQUI / 'tomas'; T.mkdir(exist_ok=True)
def hablado(t):
    for a, b in DIC.items(): t = t.replace(a, b)
    return t
def firma(q, t): v = REP[q]; return hashlib.sha1((Path(AQUI / v['voz']).read_bytes().hex()[:400] + json.dumps([q, v['vel'], t], ensure_ascii=False)).encode()).hexdigest()[:16]
def trozos(t, largo=230):
    """La frase completa de una vez suena más natural; solo se parte si es muy larga, y siempre en un punto"""
    F = [x.strip() for x in re.findall(r'.+?(?:[.!?…]+[»”")]*(?=\s|$)|$)', t) if x.strip()]; L = []
    for f in F:
        if L and len(L[-1]) + len(f) < largo: L[-1] += ' ' + f
        else: L.append(f)
    return L
def main():
    from estudio import Voz, diferencia, recortar; from motores import Oido; from texto import normalizar
    L = [x for x in GUION if not O.solo or x[1] in O.solo.split(',')]; L.sort(key=lambda x: (x[1] != 'kuntur', x[0])); L = L[:O.n] if O.n else L; V = {}; oido = Oido(timbre=False); t0 = time.time(); seg = 0; nuevas = 0; malas = []
    for num, (ar, q, t, voz) in enumerate(L, 1):
        tx = hablado(voz); w = T / f'{firma(q, tx)}.json'; PI = PI if num > 1 else set(json.loads((AQUI / 'pide.json').read_text())) if O.pide else set()
        if w.exists() and w.stem not in PI: continue
        antes = json.loads(w.read_text('utf-8'))['tomas'] if w.exists() else []
        v = V.setdefault(q, Voz(str(AQUI / REP[q]['voz']))); v0 = REP[q]['vel']; N = REP[q]['tomas'] + (4 if antes else 0); P = [normalizar(x) for x in trozos(tx)]; B = antes; s0 = len(antes)
        for s in range(s0 + 1, s0 + 10):
            if sum(b['e'] <= .03 for b in B) >= N or (s > s0 + N + 3 and B and min(b['e'] for b in B) <= .08): break
            Y = []; oyo = []
            for p in P:
                x, sr = v.decir(p, semilla=s * 11, pasos=12, velocidad=v0 * (1, .98, 1.03, 1, .96, 1.05, .94, 1, 1)[(s - 1) % 9]); x = recortar(x, sr); Y += [x, np.zeros(int(.34 * sr), np.float32)]; oyo.append(oido.transcribir(x, sr))
            y = np.concatenate(Y[:-1]); e = float(max(diferencia(p, o) for p, o in zip(P, oyo))); r = len(' '.join(P)) / (len(y) / sr)
            f = T / f'{w.stem}_{s}.wav'; sf.write(f, y, sr, subtype='PCM_16'); B.append({'f': f.name, 'e': round(e, 3), 'r': round(r, 1), 's': round(len(y) / sr, 2), 'oyo': ' '.join(oyo)}); seg += len(y) / sr
        w.write_text(json.dumps({'q': q, 't': t, 'voz': tx, 'tomas': B}, ensure_ascii=False), 'utf-8'); nuevas += 1
        if min(b['e'] for b in B) > .03: malas.append((tx, min(B, key=lambda b: b['e'])['oyo']))
        if nuevas % 20 == 0: print(f'{num}/{len(L)} · {seg / 60:.1f} min de tomas en {(time.time() - t0) / 60:.1f} min · dudosas {len(malas)}', flush=True)
    print(f'LISTO {nuevas} frases · {seg / 60:.1f} min de tomas en {(time.time() - t0) / 60:.1f} min'); [print('  ?', a, '→', b) for a, b in malas]
if __name__ == '__main__': main()
