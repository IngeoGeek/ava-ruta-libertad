# Oye los archivos que descarga el juego, frase por frase, y los compara con el texto. Uso: python3 verifica.py [--pide] [--desde 11]   (11 a 15 son los videos)
# Con --pide deja en pide.json las que no se entendieron: tomas.py --pide, repasa.py, elige.py y empaca.py
import json, re, sys, os, time
from pathlib import Path
import numpy as np
from acabado import abre, lufs, SR; from tomas import firma, hablado, GUION, AQUI, EST
from empaca import clave
if __name__ == '__main__':
    from estudio import diferencia; from motores import Oido; from texto import normalizar
    D = int(sys.argv[sys.argv.index('--desde') + 1]) if '--desde' in sys.argv else 0
    J = AQUI.parent / 'juego'; I = json.loads(re.search(r'VOCES = (\{.*?\});', (J / 'contenido/voces.js').read_text('utf-8'), re.S).group(1)); A = {}; oido = Oido(timbre=False); R = []; t0 = time.time(); V = []
    for num, (ar, q, t, v) in enumerate([x for x in GUION if x[0] >= D], 1):
        n, a, l, s = I[clave(q, t)]; b = A.setdefault(n, (J / f'voces/v{n}.ogg').read_bytes())[a:a + l]; y = abre(b); V.append(lufs(y)); o = oido.transcribir(y, SR); e = diferencia(normalizar(hablado(v)), o); R.append((round(float(e), 3), q, t, o, v))
        if num % 200 == 0: print(num, round(time.time() - t0), 's', flush=True)
    R.sort(reverse=True); print(len(R), 'frases · iguales', sum(r[0] <= .03 for r in R), '· con alguna diferencia', sum(r[0] > .03 for r in R), '· volumen', round(float(np.mean(V)), 1), 'LUFS, entre', round(min(V), 1), 'y', round(max(V), 1))
    for r in R:
        if r[0] > .03: print('  ?', *r[:4])
    if '--pide' in sys.argv: (AQUI / 'pide.json').write_text(json.dumps([firma(r[1], hablado(r[4])) for r in R if r[0] > .03]))
