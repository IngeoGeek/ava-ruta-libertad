"""Convierte la malla y las luces horneadas en los datos del juego: mundo.bin (deflate) + imágenes WebP."""
import json, pickle, sys, zlib, os
import numpy as np, cv2
from PIL import Image
import mundo as W
from kit import mez
SAL = W.SAL; DES = os.environ.get('DES', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'datos')); os.makedirs(DES, exist_ok=True)
D = pickle.load(open(SAL + '/malla.pkl', 'rb')); m, UVj, bl, uvter, idm = (D[k] for k in ('m', 'UVj', 'bl', 'uvter', 'idm')); b = m.b
BASES = ['cielo', 'alba', 'mediodia', 'manana', 'ocaso', 'faroles']; LMAX = dict(cielo=1.0, alba=1.35, mediodia=1.35, manana=1.35, ocaso=1.35, faroles=0.8)
bloques = []; cab = {}
def pon(nombre, a): a = np.ascontiguousarray(a); cab[nombre] = [sum(len(x) for x in bloques), int(a.size), a.dtype.str[1:]]; r = a.tobytes(); r += b'\0' * (-len(r) % 4); bloques.append(r)

# ---------------------------------------------------------------- luz
def limpia_luz(a, idm, vueltas=2, sig=1.0):
    """Rellena huecos y suaviza el ruido solo entre texeles de la misma carta."""
    ok = a >= 0; v = np.where(ok, a, 0).astype(np.float32); w = ok.astype(np.float32) * (idm > 0)
    off = [(dy, dx, float(np.exp(-(dx * dx + dy * dy) / (2 * sig * sig)))) for dy in (-2, -1, 0, 1, 2) for dx in (-2, -1, 0, 1, 2)]
    for it in range(vueltas):
        S = np.zeros_like(v); Q = np.zeros_like(v)
        for dy, dx, k in off:
            y0, y1, x0, x1 = max(0, dy), min(v.shape[0], v.shape[0] + dy), max(0, dx), min(v.shape[1], v.shape[1] + dx); d = (slice(y0, y1), slice(x0, x1)); s = (slice(y0 - dy, y1 - dy), slice(x0 - dx, x1 - dx))
            ig = (idm[d] == idm[s]) * w[s] * k; S[d] += v[s] * ig; Q[d] += ig
        v = np.where(Q > 1e-6, S / np.maximum(Q, 1e-6), v); w = (Q > 1e-6).astype(np.float32)
    # lo que siga vacío toma el promedio de su carta
    n = int(idm.max()) + 1; f = idm.ravel(); su = np.bincount(f, (v * w).ravel(), n); ca = np.bincount(f, w.ravel(), n); pr = (su / np.maximum(ca, 1)).astype(np.float32); return np.where(w > 0, v, pr[idm])
if 'geo' not in sys.argv:
    for n in BASES:
        p = f'{SAL}/base_{n}.npy'
        if not os.path.exists(p): print('falta', n); continue
        a = np.load(p).astype(np.float32); cub = a[..., 0] >= 0; L = np.where(cub, a @ np.array([0.30, 0.55, 0.15], np.float32), -1); L = limpia_luz(L, idm, 1 if n in ('mediodia', 'manana', 'alba', 'ocaso') else 2)
        q = np.sqrt(np.clip(L / LMAX[n], 0, 1)); im = (q * 255 + 0.5).astype(np.uint8)[::-1]   # fila 0 arriba
        Image.fromarray(im, 'L').save(f'{DES}/luz_{n}.webp', quality=int(os.environ.get('QL', '72')), method=5); print(n, 'media', L.mean().round(3), 'máx', L.max().round(2), 'p99.9', np.quantile(L[::4, ::4], .999).round(2), 'KB', os.path.getsize(f'{DES}/luz_{n}.webp') // 1024, 'cubierto', cub.mean().round(3))
S = []
for n in BASES:
    p = f'{SAL}/base_sonda_{n}.npy'; a = np.load(p).astype(np.float32) if os.path.exists(p) else np.zeros((78, 112, 3), np.float32); L = np.clip(a, 0, None) @ np.array([0.30, 0.55, 0.15], np.float32); L = cv2.GaussianBlur(L, (3, 3), 0.7); S.append(np.clip(np.sqrt(L / LMAX[n]) * 255 + .5, 0, 255).astype(np.uint8))
pon('sonda', np.stack(S))

# ---------------------------------------------------------------- malla estática
V = np.array(b.v, np.float32); K = []; T1 = []; T2 = []; mapa = {}
def esquina(v, c, col, fl):
    k = (v, c, int(col[0] * 255 + .5), int(col[1] * 255 + .5), int(col[2] * 255 + .5), int(fl[0]), int(fl[1])); i = mapa.get(k)
    if i is None: i = mapa[k] = len(K); K.append(k)
    return i
CU = np.array([0xDD, 0xBB, 0x82]) / 255; ncu = [0]
def cuerda_plaza(f, cs, fs):
    """Marca las cuerdas de los banderines de la plaza para que no tapen la cámara cuando pasa cerca."""
    p = V[list(f)].mean(0)
    if abs(p[0]) < 16.2 and -9.2 < p[1] < 19.2 and 2.7 < p[2] < 4.05 and np.abs(np.array(cs[0][:3]) - CU).max() < 0.16 and int(fs[0][0]) == 0: fs[:] = [(4, int(q[1])) for q in fs]; ncu[0] += 1
for f, col, c, fl, db in zip(b.f, b.col, b.carta, b.flag, b.dob):
    cs = col if isinstance(col, list) else [col] * len(f); fs = fl if isinstance(fl, list) else [fl] * len(f); cuerda_plaza(f, cs, fs); I = [esquina(v, c, cs[i], fs[i]) for i, v in enumerate(f)]
    for t in range(1, len(I) - 1): (T2 if db else T1).append((I[0], I[t], I[t + 1]))
KA = np.array([k[0] for k in K]); pos = V[KA]; uv = np.array([UVj[(k[1], k[0])] for k in K], np.float64); col = np.array([k[2:5] for k in K], np.uint8); flg = np.array([k[5:7] for k in K], np.uint8); T1 = np.array(T1, np.int64); T2 = np.array(T2, np.int64) if T2 else np.zeros((0, 3), np.int64)
print('cuerdas marcadas', ncu[0]); print('esquinas', len(K), 'tri', len(T1), 'follaje', len(T2))
CX, CY = 34.0, 34.0; trozos = []; Pq = []; Uq = []; Cq = []; Gq = []; Iq = []
def celda(t): c = pos[t].mean(1); return np.floor((c[:, 0] - W.X0) / CX).astype(int) * 100 + np.floor((c[:, 1] - W.Y0) / CY).astype(int)
c1, c2 = celda(T1), celda(T2); base = 0; ib = 0
for ce in sorted(set(c1) | set(c2)):
    a, e = T1[c1 == ce], T2[c2 == ce]; t = np.concatenate([a, e]); u, inv = np.unique(t.ravel(), return_inverse=True)
    # reordenar vértices por primer uso para que el índice comprima mejor
    prim = np.full(len(u), len(inv) + 1); np.minimum.at(prim, inv, np.arange(len(inv))); o = np.argsort(prim); r = np.empty_like(o); r[o] = np.arange(len(o)); u = u[o]; ix = r[inv]
    p = pos[u]; lo, hi = p.min(0), p.max(0); ce_, es = (lo + hi) / 2, np.maximum((hi - lo) / 2, 1e-3); assert len(u) < 65536, len(u)
    trozos.append(dict(v=[base, len(u)], i=[ib, len(ix)], n1=len(a) * 3, c=[round(float(q), 5) for q in ce_], e=[round(float(q), 5) for q in es])); Pq.append(np.round((p - ce_) / es * 32767).astype(np.int16)); Uq.append(np.round(uv[u] * 65535).astype(np.uint16)); Cq.append(col[u]); Gq.append(flg[u]); Iq.append(ix.astype(np.uint16)); base += len(u); ib += len(ix)
P_, U_, C_, G_, I_ = (np.concatenate(q) for q in (Pq, Uq, Cq, Gq, Iq))
def delta(a): d = a.astype(np.int64); d[1:] = d[1:] - a[:-1].astype(np.int64); return d.astype(a.dtype)
for i, n in enumerate('xyz'): pon('p' + n, delta(P_[:, i]))
for i, n in enumerate('uv'): pon('u' + n, delta(U_[:, i]))
for i, n in enumerate('rgb'): pon('c' + n, C_[:, i])
pon('ga', G_[:, 0]); pon('gb', G_[:, 1]); pon('idx', delta(I_)); print('trozos', len(trozos), 'máx vértices', max(t['v'][1] for t in trozos))

# ---------------------------------------------------------------- terreno
xs, ys, zs = m.tx, m.ty, m.tz; tv = []; tu = []; ti = []
for k, (i0, j0, i2, j2) in enumerate(bl):
    o = len(tv); nj = j2 - j0 + 1
    for i in range(i0, i2 + 1):
        for j in range(j0, j2 + 1): tv.append((xs[i], ys[j], zs[i, j])); tu.append(uvter[(k, i, j)])
    for i in range(i2 - i0):
        for j in range(j2 - j0):
            a = o + i * nj + j; q = [(xs[i0 + i + dx], ys[j0 + j + dy]) for dx, dy in ((0, 0), (1, 0), (1, 1), (0, 1))]
            if zs[i0 + i:i0 + i + 2, j0 + j:j0 + j + 2].max() < -3.2: continue
            ti += [(a, a + nj, a + nj + 1), (a, a + nj + 1, a + 1)]
tv = np.array(tv, np.float32); pon('tp', tv.astype('<f4')); pon('tu', np.round(np.array(tu) * 65535).astype(np.uint16)); pon('ti', delta(np.array(ti, np.uint16).ravel())); print('terreno', len(tv), len(ti))

# ---------------------------------------------------------------- lejanía, rejillas y listas
T, C = W.lejania(); pon('lp', np.round(T / 340 * 32767).astype(np.int16)); pon('lc', np.round(C * 255).astype(np.uint8))
A, Dd, libre = W.rejilla(m); pon('alt', delta(np.round(A * 100).astype(np.int16).ravel())); pon('dis', np.clip(np.round(Dd / 0.0625), -127, 127).astype(np.int8))
# altura máxima de lo sólido (para que la cámara no atraviese casas): celdas de 0,5 m, unidades de 0,1 m
nx, ny = A.shape; te = np.full(nx * ny, -50.0, np.float32); solid = T1[(flg[T1][:, :, 0].max(1) == 0)]; q = pos[solid]
for g in range(0, len(q), 20000):
    s = q[g:g + 20000]; n = 7
    for a in range(n + 1):
        for c in range(n + 1 - a): w = np.array([a, c, n - a - c], np.float32) / n; p = np.tensordot(w, s, (0, 1)); i = np.clip(np.round((p[:, 0] - W.X0) / 0.5).astype(int), 0, nx - 1) * ny + np.clip(np.round((p[:, 1] - W.Y0) / 0.5).astype(int), 0, ny - 1); np.maximum.at(te, i, p[:, 2])
pon('tec', np.clip(np.round(te.reshape(nx, ny) * 10), 0, 255).astype(np.uint8))
gx = np.linspace(W.X0, W.X1, 445); gy = np.linspace(W.Y0, W.Y1, 309); XX, YY = np.meshgrid(gx, gy); pon('mar', np.clip((W.H(XX, YY) + 4) / 5.5 * 255, 0, 255).astype(np.uint8))
z = zlib.compressobj(9, zlib.DEFLATED, -15, 9); bruto = b''.join(bloques); comp = z.compress(bruto) + z.flush()
info = dict(b=cab, trozos=trozos, luces=[[round(float(q), 2) for q in l] for l in m.luces], sitios=m.sitios, humo=[[round(float(q), 2) for q in h] for h in m.humo], ext=[W.X0, W.X1, W.Y0, W.Y1], plaza=[W.PX0, W.PX1, W.PY0, W.PY1], ga=[nx, ny, 0.5], gd=[*Dd.shape, 0.25], gm=[445, 309], gs=[112, 78], lmax=[LMAX[n] for n in BASES], bases=BASES, puenteA=[round(float(q), 3) for q in m.puenteA], puenteB=[round(float(q), 3) for q in m.puenteB], bruto=len(bruto))
j = json.dumps(info, separators=(',', ':')).encode(); open(DES + '/mundo.bin', 'wb').write(len(j).to_bytes(4, 'little') + j + b' ' * (-len(j) % 4) + comp); print('mundo.bin KB', os.path.getsize(DES + '/mundo.bin') // 1024, 'bruto KB', len(bruto) // 1024)
for n, qq in (('suelo', 80), ('plaza', 84)):
    a = np.load(f'{SAL}/{n}.npy'); a = a if a.dtype == np.uint8 else (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8); Image.fromarray(a).save(f'{DES}/{n}.webp', quality=qq, method=6); print(n, a.shape, 'KB', os.path.getsize(f'{DES}/{n}.webp') // 1024)
