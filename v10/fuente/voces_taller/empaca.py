# Da carácter a cada voz, empareja el volumen y arma un archivo por página con su índice. Solo repite lo que cambió.
# Uso: python3 empaca.py [kbps]
import json, sys, subprocess, re, hashlib, os
from pathlib import Path; from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
sys.argv = [sys.argv[0], '1/1'] + sys.argv[1:]; KB = sys.argv[2] if len(sys.argv) > 2 else '32'; sys.argv = sys.argv[:2]
from graba import firma, hablado, puesta, sello, partes, clave, cual, puestas, CAJA, AQUI, JUEGO as J, REP, GUION as G, HE
PR = AQUI / 'puestas'; PR.mkdir(exist_ok=True); SR = 48000
ANTES = 0.2  # silencio antes de cada frase: el MP3 junta ahí los datos que necesita y la primera palabra queda nítida. El juego se lo salta
FORMA = f'{KB}k+{ANTES}'
def ff(x, sr, af): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', af, '-ar', str(SR), '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).copy()
def lufs(y):
    z = np.tile(y, int(np.ceil(1.2 * SR / len(y)))) if len(y) < 1.2 * SR else y
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=z.astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])
def sala(y, s=0.9, m=0.5, sem=5): r = np.random.default_rng(sem); n = int(s * SR); ir = r.normal(size=n) * np.exp(-np.linspace(0, 6.5, n)); ir = np.convolve(ir, np.ones(6) / 6, 'same'); ir /= np.sqrt((ir ** 2).sum()); z = np.concatenate([y, np.zeros(n)]); w = np.fft.irfft(np.fft.rfft(z, 2 * len(z)) * np.fft.rfft(ir, 2 * len(z)))[:len(z)]; return z + m * w
def filtro(c):
    st = lambda k: 2 ** (c.get(k, 0) / 12); f = [f"highpass=f={c.get('graves', 75)}"]
    if c.get('timbre'): f.append(f"rubberband=pitch={st('timbre'):.5f}")                    # sube tono y timbre juntos: talla del personaje
    if c.get('tono'): f.append(f"rubberband=pitch={st('tono'):.5f}:formant=preserved")      # solo el tono
    f += c.get('eq', []) + ['deesser=i=0.35:m=0.5:f=0.5', 'acompressor=threshold=-24dB:ratio=2.2:attack=6:release=140:makeup=1.6']; return ','.join(f)
def limita(y, techo=0.89):
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    n = int(SR * .004) | 1; g = np.minimum(1, techo / np.maximum(np.abs(y), 1e-9)); return y * uniform_filter1d(minimum_filter1d(g, 2 * n + 1), n)
def pone(q, tx):
    c = REP[q]; p = PR / f'{puesta(q, tx)}.npy'
    if p.exists(): return np.load(p)
    x, sr = sf.read(CAJA / f'{firma(q, tx)}.wav', dtype='float32'); y = efecto(q, x, sr); np.save(p, y); return y
def efecto(q, x, sr):
    c = REP[q]; y = ff(np.concatenate([np.zeros(int(.05 * sr), np.float32), x, np.zeros(int(.12 * sr), np.float32)]), sr, filtro(c))
    n = int(.01 * SR); e = np.array([10 * np.log10((y[i:i + n] ** 2).mean() + 1e-12) for i in range(0, len(y) - n, n)]); I = np.where(e > max(-50, e.max() - 44))[0]; y = y[max(0, I[0] * n - int(.03 * SR)):min(len(y), (I[-1] + 1) * n + int(.09 * SR))].copy(); a = int(.01 * SR); y[:a] *= np.linspace(0, 1, a); a = int(.05 * SR); y[-a:] *= np.linspace(1, 0, a)
    if c.get('susurro'):  # segunda capa más grave, apenas atrasada: la niebla dice lo mismo por debajo
        z = ff(y, SR, 'rubberband=pitch=0.84'); d = int(.055 * SR); m = max(len(y), len(z) + d); w = np.zeros(m, np.float32); w[d:d + len(z)] = z; y = np.pad(y, (0, m - len(y))) + c['susurro'] * w
    if c.get('sala'): y = sala(y, *c['sala']); 
    y = limita(y * 10 ** ((c.get('lufs', -18) - lufs(y)) / 20)); y = limita(y * 10 ** ((c.get('lufs', -18) - lufs(y)) / 20)).astype(np.float32); return y
def mp3(y): return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', KB + 'k', '-compression_level', '0', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], input=np.concatenate([np.zeros(int(ANTES * SR), np.float32), y]).astype(np.float32).tobytes(), capture_output=True, check=True).stdout
def abre(b): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], input=b, capture_output=True, check=True).stdout, np.float32)[int(ANTES * 16000):]
def oye_final(y): return abre(mp3(y))
def toma(x): return all((CAJA / f'{firma(a, hablado(b))}.wav').exists() for a, b in partes(x))  # la grabación de esta máquina manda sobre la publicada
def linea(x):
    n, q, t, v = x; k = clave(q, t)
    if k in VIEJAS and not toma(x): return n, k, *VIEJAS[k], q
    P = [pone(a, hablado(b)) for a, b in partes(x)]; y = P[0]
    for z in P[1:]: y = np.concatenate([y, np.zeros(int(.2 * SR), np.float32), z])
    return n, k, mp3(y), len(y) / SR, q
if __name__ == '__main__':
    VIEJAS = puestas(FORMA); faltan = [x for x in G if clave(x[1], x[2]) not in VIEJAS and not toma(x)]; print('sin grabar', len(faltan), '· se toman del juego', sum(clave(x[1], x[2]) in VIEJAS and not toma(x) for x in G)); G = [x for x in G if x not in faltan]
    with ThreadPoolExecutor(2) as T: R = list(T.map(linea, G))
    arch, idx, por = {}, {}, {}
    for n, k, b, s, q in R: assert k not in idx, k; r = arch.setdefault(n, bytearray()); idx[k] = [n, len(r), len(b), round(s, 2)]; r += b; por[q] = por.get(q, 0) + s
    (J / 'voces').mkdir(exist_ok=True); [f.unlink() for f in (J / 'voces').glob('*.mp3')]
    for n, r in arch.items(): (J / 'voces' / f'v{n}.mp3').write_bytes(r)
    (J / 'contenido/voces.js').write_text('// Archivo generado por voces/empaca.py. Clave de cada frase: [archivo, inicio, tamaño, segundos]\nexport const VOCES = ' + json.dumps(idx, separators=(',', ':')) + f';\n// silencio que trae cada pedazo antes de la voz, en segundos\nexport const ANTES = {ANTES};\n', 'utf-8')
    (AQUI / 'hechas.json').write_text(json.dumps({'forma': FORMA, 'voces': {c['voz']: cual(c['voz']) for c in REP.values()}, 'frases': {clave(x[1], x[2]): sello(x) for x in G}}, indent=0), 'utf-8')
    print(len(R), 'frases ·', round(sum(por.values()) / 60, 1), 'min ·', {n: round(len(r) / 1024) for n, r in sorted(arch.items())}, 'KB · total', round(sum(map(len, arch.values())) / 1e6, 2), 'MB')
