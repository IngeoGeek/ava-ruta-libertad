# Da el acabado a las tomas elegidas y arma un archivo por tema con su índice. Uso: python3 empaca.py [kbps]
import json, sys, re
from pathlib import Path; from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from acabado import acaba, opus, SR; from tomas import firma, hablado, REP, GUION, T, AQUI
KB = next((int(x) for x in sys.argv[1:] if x.isdigit()), 32); J = AQUI.parent / 'juego'; E = json.loads((AQUI / 'elegidas.json').read_text())
def clave(q, t):  # la misma cuenta que hace el juego
    h = 2166136261; b = (q + '|' + t).encode('utf-16-le')
    for i in range(0, len(b), 2): h = ((h ^ (b[i] | b[i + 1] << 8)) * 16777619) & 0xffffffff
    return np.base_repr(h, 36).lower()
def linea(x):
    n, q, t, v = x; f = E.get(firma(q, hablado(v)))
    if not f: return n, clave(q, t), None, 0, q, t
    y, sr = sf.read(T / f, dtype='float32'); y = acaba(y, sr, q); return n, clave(q, t), opus(y, KB), len(y) / SR, q, t
if __name__ == '__main__':
    with ThreadPoolExecutor(2) as X: R = list(X.map(linea, GUION))
    falta = [r for r in R if r[2] is None]; R = [r for r in R if r[2] is not None]; arch, idx, por = {}, {}, {}
    for n, k, b, s, q, t in R: assert k not in idx, k; r = arch.setdefault(n, bytearray()); idx[k] = [n, len(r), len(b), round(s, 2)]; r += b; por[q] = por.get(q, 0) + s
    for f in (J / 'voces').glob('v*.ogg'): f.unlink()
    for n, r in arch.items(): (J / 'voces' / f'v{n}.ogg').write_bytes(r)
    (J / 'contenido/voces.js').write_text('// Archivo generado por voces/empaca.py. Clave de cada frase: [archivo, inicio, tamaño, segundos]\nexport const VOCES = ' + json.dumps(idx, separators=(',', ':')) + ';\n// silencio que trae cada pedazo antes de la voz, en segundos\nexport const ANTES = 0;\n', 'utf-8')
    print(len(R), 'frases · faltan', len(falta), [x[5][:40] for x in falta[:5]], '·', round(sum(por.values()) / 60, 1), 'min ·', {n: round(len(r) / 1024) for n, r in sorted(arch.items())}, 'KB · total', round(sum(map(len, arch.values())) / 1e6, 2), 'MB')
