# Mide en la grabación en qué segundo se dice cada palabra de los videos, para que los dibujos y los subtítulos entren con ella.
# Oye cada frase con el reconocedor, que da el tiempo de cada palabra, y lo empareja con el texto. Si no lo logra, usa las pausas.
# Uso: python3 marcas.py → juego/contenido/marcas.js. Se corre después de empaca.py
import json, re, sys, subprocess, unicodedata, difflib
from pathlib import Path
import numpy as np
from acabado import abre, SR; from tomas import GUION, AQUI
from empaca import clave
# el mismo peso por letra que usa el juego (contenido/videos.js): si se cambia allá, se cambia aquí
def reparto(t):
    P = [0.0]
    for i, x in enumerate(t):
        b = t[i + 1] if i + 1 < len(t) else None
        P.append(P[-1] + (5.4 if x.isdigit() else (6 if b is None or b in ' »' else .5) if x in '.?!…' else 5 if x in ':;' else 3 if x == ',' else .2 if x in '«»¿¡' else 1))
    z = P[-1] - 6 if t and t[-1] in '.?!…»' else P[-1]; return [min(1, p / z) for p in P]
def silencios(y):
    """tramos callados de más de 90 ms: [empieza, termina, hondura]"""
    n = int(.01 * SR); e = np.array([10 * np.log10((y[i:i + n] ** 2).mean() + 1e-12) for i in range(0, len(y) - n, n)]); u = np.percentile(e, 90) - 27; q = e < u; S = []; a = None
    for i, v in enumerate(list(q) + [False]):
        if v and a is None: a = i
        if not v and a is not None:
            if i - a >= 9: S.append([a * .01, i * .01])
            a = None
    return [s for s in S if s[0] > .12 and s[1] < len(y) / SR - .12]
def marca(t, y):
    d = len(y) / SR; R = reparto(t); S = silencios(y); C = []
    # las pausas del texto: después de punto, coma, dos puntos…
    for m in re.finditer(r'[.?!…:;,]+[»")]*\s', t): C.append((m.end(), 2 if t[m.start()] in '.?!…' else 1.4 if t[m.start()] in ':;' else 1))
    if not C: return [[0, 0], [1, round(d, 2)]]
    # se emparejan en orden: cada pausa del texto con un silencio, lo más cerca posible de donde se espera
    n, k = len(C), len(S); INF = 1e9; D = np.full((n + 1, k + 1), INF); D[0] = 0; B = {}
    def costo(i, j, prev): return 0
    esp = [R[p] * d for p, _ in C]
    for i in range(1, n + 1):
        for j in range(k + 1):
            a = D[i - 1][j] + .42 * C[i - 1][1]; D[i][j] = a; B[i, j] = (i - 1, j, None)  # sin silencio: la voz no paró
            if j:
                s = S[j - 1]; c = abs(s[1] - esp[i - 1]) - .5 * min(.5, s[1] - s[0]); b = D[i - 1][j - 1] + c
                if b < D[i][j]: D[i][j] = b; B[i, j] = (i - 1, j - 1, j - 1)
                if D[i][j - 1] < D[i][j]: D[i][j] = D[i][j - 1]; B[i, j] = (i, j - 1, None)
    i, j = n, k; A = []
    while i > 0:
        pi, pj, s = B[i, j]
        if s is not None: A.append([R[C[i - 1][0]], S[s][1]])
        i, j = pi, pj
    A = [[0, 0.02]] + A[::-1] + [[1, d - .06]]; L = [A[0]]
    for p, s in A[1:]:
        if p > L[-1][0] + .004 and s > L[-1][1] + .08: L.append([p, s])
    if L[-1][0] < 1: L.append([1, d])
    return [[round(p, 4), round(s, 2)] for p, s in L]
norma = lambda w: re.sub(r'[^a-z0-9]+', '', ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if unicodedata.category(c) != 'Mn'))
ADELANTO = .08  # el reconocedor marca cada palabra un poco antes de que se oiga
def simplifica(P, tol=.05):
    """deja solo los puntos que hacen falta para no equivocarse en más de tol segundos"""
    if len(P) < 3: return P
    (x0, y0), (x1, y1) = P[0], P[-1]; d, k = max((abs(y - (y0 + (y1 - y0) * (x - x0) / (x1 - x0))), i) for i, (x, y) in enumerate(P[1:-1], 1))
    return [P[0], P[-1]] if d <= tol else simplifica(P[:k + 1], tol)[:-1] + simplifica(P[k:], tol)
def marca_palabras(t, y, oido):
    d = len(y) / SR; R = reparto(t); A = [(norma(m.group()), m.start()) for m in re.finditer(r'\S+', t)]; A = [(w, i) for w, i in A if w]; B = [(norma(w), a) for w, a, _ in oido.palabras(oido.a16k(y, SR))]
    M = [(A[b.a + k][1], B[b.b + k][1]) for b in difflib.SequenceMatcher(None, [w for w, _ in A], [w for w, _ in B], autojunk=False).get_matching_blocks() for k in range(b.size)]
    if len(M) < .6 * len(A): return None, 0
    P = [[0, .02]]
    for i, s in M:
        i += len(re.match(r'[«¿¡("]*', t[i:]).group()); s += ADELANTO
        if R[i] > P[-1][0] + .004 and s > P[-1][1] + .03 and s < d - .08: P.append([R[i], s])
    if P[-1][0] < .996: P.append([1, d - .06])
    else: P[-1] = [1, d - .06]
    return [[round(p, 4), round(s, 2)] for p, s in simplifica(P)], len(M) / len(A)
def lee(A, p):
    i = 1
    while i < len(A) - 1 and A[i][0] < p: i += 1
    (x, a), (z, b) = A[i - 1], A[i]; return b if z == x else a + (b - a) * max(0, min(1, (p - x) / (z - x)))
if __name__ == '__main__':
    from motores import Oido; oido = Oido(timbre=False)
    J = AQUI.parent / 'juego'; I = json.loads(re.search(r'VOCES = (\{.*?\});', (J / 'contenido/voces.js').read_text('utf-8'), re.S).group(1)); X = {}; M = {}; dif = []; sin = []; par = []; pun = 0
    for ar, q, t, v in GUION:
        if ar < 11 or clave(q, t) not in I: continue
        n, a, l, s = I[clave(q, t)]; b = X.setdefault(n, (J / f'voces/v{n}.ogg').read_bytes())[a:a + l]; y = abre(b); d = len(y) / SR; m0 = marca(t, y); m, f = marca_palabras(t, y, oido); sin += [] if m else [t[:50]]; m = m or m0; M[clave(q, t)] = m; par.append(f); pun += len(m); R = reparto(t); dif += [(abs(lee(m0, R[i]) - lee(m, R[i])), abs(R[i] * d - lee(m, R[i])), t[:40]) for i in (x.start() for x in re.finditer(r'(?<= )\S', t))]
    (J / 'contenido/marcas.js').write_text('// Generado por voces/marcas.py: en qué segundo se dice cada parte de la frase, para que los dibujos entren con la palabra. Clave de la frase: [[parte de la frase, segundo], …]\nexport const MARCAS = ' + json.dumps(M, separators=(',', ':')) + ';\n', 'utf-8')
    print(len(M), 'frases · palabras emparejadas', round(100 * float(np.mean(par))), '% · por pausas', len(sin), sin[:4], '· puntos', pun, '· diferencia con las pausas: media', round(float(np.mean([x[0] for x in dif])), 2), 'máxima', round(max(dif)[0], 2), max(dif)[2], '· con el reparto parejo: media', round(float(np.mean([x[1] for x in dif])), 2), 'máxima', round(max(x[1] for x in dif), 2))
