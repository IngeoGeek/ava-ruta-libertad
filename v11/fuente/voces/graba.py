# Graba las frases del juego con las voces del reparto. Solo graba lo que falta o lo que cambió: lo demás sale de la caja (caja/)
# o de los archivos que ya están en el juego, según el registro hechas.json.
# Cada pedazo se transcribe y se compara con el texto; si no coincide, se repite con otra semilla.
# Uso: node guion.mjs && python3 graba.py [parte/partes] [--solo kuntur,rosa] [--n 20]   ·   después: python3 empaca.py && python3 verifica.py
# Con --dudas repite las frases que verifica.py no entendió del todo y escoge la toma que mejor se entiende ya con su efecto y comprimida.
import sys, os, re, json, time, hashlib, argparse
from pathlib import Path
A = argparse.ArgumentParser(); A.add_argument('parte', nargs='?', default='1/1'); A.add_argument('--solo', default=''); A.add_argument('--n', type=int, default=0); A.add_argument('--hilos', default='1'); A.add_argument('--dudas', action='store_true'); A.add_argument('--reves', action='store_true'); O = A.parse_args()
os.environ['ESTUDIO_HILOS'] = O.hilos
AQUI = Path(__file__).resolve().parent; EST = Path(os.environ.get('ESTUDIO') or next((str(p / 'estudio-de-voces/scripts') for p in (*AQUI.parents, Path.home()) if (p / 'estudio-de-voces/scripts').exists()), '')); sys.path.insert(0, str(EST))  # estudio de voces ya instalado
JUEGO = AQUI.parent / 'juego' if (AQUI.parent / 'juego').exists() else AQUI.parent
import numpy as np, soundfile as sf
from estudio import Voz, diferencia, recortar; from motores import Oido; from texto import normalizar
REP = json.loads((AQUI / 'reparto.json').read_text('utf-8')); GUION = json.loads((AQUI / 'guion.json').read_text('utf-8')); G = [[n, q2, t, v2] for n, q, t, v in GUION for q2, v2 in (v if isinstance(v, list) else [[q, v]])]  # una línea puede tener dos voces
CAJA = AQUI / 'caja'; CAJA.mkdir(exist_ok=True)
DIC = json.loads((AQUI / 'pronuncia.json').read_text('utf-8')) if (AQUI / 'pronuncia.json').exists() else {}
def hablado(t):
    """Texto para la voz: sin apodo, con los cambios de pronunciación del diccionario"""
    t = re.sub(r',?\s*\{yo\}', ', cronista', t); t = re.sub(r'^, c', 'C', t); t = re.sub(r'(¡)\s*, ', r'\1', t)
    for a, b in DIC.items(): t = t.replace(a, b)
    return t
def pedazos(t, largo=210, corto=34):
    """Frases completas; las muy cortas se unen a la vecina para que no suenen sueltas. Devuelve [(texto, pausa)]"""
    F = [x.strip() for x in re.findall(r'.+?(?:[.!?…]+[»”")]*(?=\s|$)|$)', t) if x.strip()]; L = []
    for f in F:
        if L and (len(L[-1]) < corto or len(f) < corto) and len(L[-1]) + len(f) < largo: L[-1] += ' ' + f
        else: L.append(f)
    P = {'?': .42, '!': .34, '…': .5}; return [(x, P.get(x.rstrip('»”")')[-1:], .38)) for x in L]
HE = json.loads((AQUI / 'hechas.json').read_text('utf-8')) if (AQUI / 'hechas.json').exists() else {'forma': '', 'voces': {}, 'frases': {}}; HV = {}; VERS = 5
def donde(v): return next((p for p in (AQUI / v, EST.parent / 'voces' / Path(v).name) if p.exists()), None)  # en el taller o en la carpeta de voces del estudio
def cual(v):
    """Huella de la voz: si cambia la voz de un personaje, sus frases se vuelven a grabar solas"""
    if v not in HV: p = donde(v); z = np.load(p, allow_pickle=False) if p else None; HV[v] = hashlib.sha1(z['estilo'].tobytes() + str(z['velocidad']).encode() if 'estilo' in z.files else b''.join(z[k].tobytes() for k in sorted(z.files))).hexdigest()[:10] if z is not None else HE['voces'].get(v, v)
    return HV[v]
def firma(q, t): v = REP[q]; return hashlib.sha1(json.dumps([cual(v['voz']), v.get('vel', 1), v.get('pasos', 12), t], ensure_ascii=False).encode()).hexdigest()[:16]
def puesta(q, t): return hashlib.sha1((firma(q, t) + json.dumps({a: b for a, b in REP[q].items() if a not in ('voz', 'vel', 'pasos', 'nota')}, sort_keys=True) + str(VERS)).encode()).hexdigest()[:16]
def partes(x): return x[3] if isinstance(x[3], list) else [[x[1], x[3]]]
def sello(x): return '+'.join(puesta(a, hablado(b)) for a, b in partes(x))
def t16(s): b = s.encode('utf-16-le'); return [b[i] | b[i + 1] << 8 for i in range(0, len(b), 2)]
def clave(q, t):  # la misma cuenta que hace el juego
    h = 2166136261
    for c in t16(q + '|' + t): h = ((h ^ c) * 16777619) & 0xffffffff
    return np.base_repr(h, 36).lower()
def puestas(forma=None):
    """Frases que ya están en el juego y siguen iguales: {clave: [pedazo de mp3, segundos]}"""
    f = JUEGO / 'contenido/voces.js'; D = next((d for d in (JUEGO / 'voces', JUEGO.parent.parent / 'voces') if d.exists() and list(d.glob('v*.mp3'))), None)
    if not f.exists() or not D or not HE['frases'] or (forma and HE['forma'] != forma): return {}
    I = json.loads(re.search(r'VOCES = (\{.*\});', f.read_text('utf-8')).group(1)); A = {int(re.match(r'v(\d+)', p.name).group(1)): p.read_bytes() for p in D.glob('v*.mp3')}; R = {}
    for x in GUION:
        k = clave(x[1], x[2]); i = I.get(k)
        if i and i[0] in A and HE['frases'].get(k) == sello(x): R[k] = [A[i[0]][i[1]:i[1] + i[2]], i[3]]
    return R
def repasa(i, n):
    """Vuelve a grabar las frases dudosas con otras semillas y se queda con la que mejor se entiende en el resultado final"""
    sys.argv = sys.argv[:1]; import empaca as E
    D = [r for f in sorted(AQUI.glob('verifica_*.json')) for r in json.loads(f.read_text('utf-8')) if r['e'] > 0.03]; L = [x for x in GUION if any(r['q'] == x[1] and r['t'] == x[2] for r in D) and not isinstance(x[3], list)][i - 1::n]; o = Oido(timbre=False); V = {}; t0 = time.time(); antes = despues = 0
    for x in L:
        q, tx = x[1], hablado(x[3]); w = CAJA / f'{firma(q, tx)}.wav'; p = E.PR / f'{puesta(q, tx)}.npy'; pide = normalizar(tx); v = V.setdefault(q, Voz(str(donde(REP[q]['voz']) or REP[q]['voz']))); v0 = REP[q].get('vel', 1); fijo = v.m.nombre == 'kokoro'
        nota = lambda y: float(diferencia(pide, o.transcribir(E.oye_final(y), 16000)))
        y = E.pone(q, tx); mejor = (nota(y), 0, None, y); antes += mejor[0]
        for s in range(2, 9):
            if mejor[0] == 0: break
            P = []; sr = 0
            for a, pausa in pedazos(tx):
                z, sr = v.decir(normalizar(a), semilla=s, pasos=REP[q].get('pasos', 12), velocidad=v0 * ((1, .97, 1.03, .94, 1.05, .91, 1.0, .98, 1.02)[s] if fijo else (1, 1, 1, .97, 1, .95, 1, .97, .93)[s])); P += [recortar(z, sr), np.zeros(int(pausa * sr), np.float32)]
            z = np.concatenate(P[:-1]); y = E.efecto(q, z, sr); e = nota(y)
            if e < mejor[0] - 1e-6: mejor = (e, s, (z, sr), y)
        despues += mejor[0]
        if mejor[2]: sf.write(w, *mejor[2], subtype='PCM_16'); np.save(p, mejor[3]); w.with_suffix('.json').write_text(json.dumps(dict(q=q, t=x[2], voz=tx, seg=round(len(mejor[2][0]) / mejor[2][1], 2), error=round(mejor[0], 3), semilla=mejor[1]), ensure_ascii=False), 'utf-8')
        print(f'{mejor[0]:.2f} s{mejor[1]} {q} · {tx[:80]}', flush=True)
    print(f'LISTO {len(L)} frases en {time.time() - t0:.0f} s · error total {antes:.2f} → {despues:.2f}')
def main():
    i, n = map(int, O.parte.split('/'))
    if O.dudas: return repasa(i, n)
    L = [x for x in G if not O.solo or x[1] in O.solo.split(',')]; Q = sorted({x[1] for x in L}, key=lambda q: -sum(len(x[2]) for x in L if x[1] == q)); carga = [0] * n; mio = set()
    for q in Q: k = min(range(n), key=lambda j: carga[j]); carga[k] += sum(len(x[2]) for x in L if x[1] == q); mio |= {q} if k == i - 1 else set()
    L = [x for x in L if x[1] in mio]; L.sort(key=lambda x: x[1]); L = L[::-1] if O.reves else L; L = L[:O.n] if O.n else L; V = {}; P = puestas(); listas = {(a, hablado(b)) for x in GUION if clave(x[1], x[2]) in P for a, b in partes(x)}; oido = None; t0 = time.time(); hechas = seg = 0; malas = []
    for num, (ar, q, t, voz) in enumerate(L, 1):
        tx = hablado(voz); w = CAJA / f'{firma(q, tx)}.wav'
        if w.exists() or (q, tx) in listas: continue
        if q not in V: V = {q: Voz(str(donde(REP[q]['voz']) or REP[q]['voz']))}
        oido = oido or Oido(timbre=False); v = V[q]; v0 = REP[q].get('vel', 1); piezas = []; inf = []
        for p, pausa in pedazos(tx):
            tts = normalizar(p); mejor = None
            for s in range(1, 6):
                fijo = v.m.nombre == 'kokoro'; x, sr = v.decir(tts, semilla=s, pasos=REP[q].get('pasos', 12), velocidad=v0 * ((1, .96, 1.04, .92, 1.07)[s - 1] if fijo else 1))
                if not len(x): continue
                x = recortar(x, sr); oyo = oido.transcribir(x, sr); e = diferencia(tts, oyo); r = len(tts) / (len(x) / sr); raro = r > 26 or r < 5.5
                if mejor is None or (e + raro, ) < (mejor[0], ): mejor = (e + raro, x, oyo, s)
                if e == 0 and not raro: break
            piezas += [mejor[1], np.zeros(int(pausa * sr), np.float32)]; inf.append([round(float(mejor[0]), 3), p, mejor[2], mejor[3]])
        y = np.concatenate(piezas[:-1]); sf.write(w, y, sr, subtype='PCM_16'); peor = max(x[0] for x in inf); w.with_suffix('.json').write_text(json.dumps(dict(q=q, t=t, voz=tx, seg=round(len(y) / sr, 2), error=peor, partes=inf), ensure_ascii=False), 'utf-8'); hechas += 1; seg += len(y) / sr
        if peor > 0: malas.append((q, inf))
        if hechas % 20 == 0: print(f'{num}/{len(L)} · {seg:.0f} s de audio en {time.time() - t0:.0f} s · con dudas {len(malas)}', flush=True)
    print(f'LISTO parte {O.parte}: {hechas} nuevas de {len(L)} · {seg:.0f} s de audio en {time.time() - t0:.0f} s'); [print('  ?', q, [x for x in inf if x[0] > 0]) for q, inf in malas]
if __name__ == '__main__': main()
