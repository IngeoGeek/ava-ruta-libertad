# Vuelve a oír, ya terminadas y comprimidas, todas las tomas de las frases dudosas (pide.json). Lo que oye queda anotado en cada toma (e2) y elige.py lo tiene en cuenta
import json, sys
import numpy as np, soundfile as sf
from acabado import acaba, opus, abre, SR; from tomas import T, AQUI, EST
if __name__ == '__main__':
    from estudio import diferencia; from motores import Oido; from texto import normalizar
    oido = Oido(timbre=False); P = json.loads((AQUI / 'pide.json').read_text())
    for k in P:
        w = T / f'{k}.json'; d = json.loads(w.read_text('utf-8'))
        for t in d['tomas']:
            if 'e2' in t: continue
            y, sr = sf.read(T / t['f'], dtype='float32'); o = oido.transcribir(abre(opus(acaba(y, sr, d['q']), 32)), SR); t['e2'] = round(float(diferencia(normalizar(d['voz']), o)), 3); t['oyo2'] = o
        w.write_text(json.dumps(d, ensure_ascii=False), 'utf-8'); print(d['t'][:60], '·', len(d['tomas']), 'tomas · bien', sum(t['e2'] <= .03 for t in d['tomas']), flush=True)
