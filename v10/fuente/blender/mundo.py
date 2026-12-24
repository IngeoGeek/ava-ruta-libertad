"""Plano del puerto. Genera la malla estática, el suelo pintado, los mapas de altura y choque y la lista de sitios."""
import math, random, json, os, sys
import numpy as np
from scipy import ndimage as ndi
from kit import Malla, P, hx, mez, osc, ss
import piezas as Z

SAL = os.environ.get('SAL', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'salida')); os.makedirs(SAL, exist_ok=True)
X0, X1, Y0, Y1 = -96.0, 126.0, -62.0, 92.0        # extensión del terreno
PX0, PX1, PY0, PY1 = -17.0, 17.0, -10.0, 20.0     # plaza

# ------------------------------------------------------------------ relieve
def orilla(x): return -30 - 13 * ss(46, 72, -x) - 6 * ss(92, 116, x) + 1.1 * np.sin(x * 0.11 + 0.6) + 0.5 * np.sin(x * 0.29)
def rio(y): return 44.5 + 2.4 * np.sin(y * 0.075 + 0.8)
def rio_w(y): return 4.0 + 3.6 * ss(22, 34, -y)
TORRE = (-27.0, -41.0)
def H(x, y):
    x = np.asarray(x, float); y = np.asarray(y, float); d = y - orilla(x)
    h = np.interp(d, [-60, -26, -9, -2, 0, 2.5, 8, 13], [-5, -3.4, -1.5, -0.35, -0.02, 0.38, 0.95, 1.1])
    h = h + 17 * ss(47, 94, y) ** 1.2 * (1 + 0.28 * np.sin(x * 0.07 + 1) + 0.16 * np.sin(x * 0.19 + 2)) + 1.6 * ss(46, 58, y) * (np.sin(x * 0.33) * np.sin(y * 0.41) * 0.5)
    h = h + 10 * ss(99, 126, x) * ss(-34, -12, y); r = np.hypot(x + 64, (y - 4) / 1.05); h = h + 9.4 * (1 - ss(8.5, 26, r)) * ss(0, 11, d)
    rd = np.abs(x - rio(y)); w = rio_w(y); t = ss(w - 0.9, w + 2.3, rd) * 1.0; lecho = np.where(y > 46, h - 1.3, -0.95); lecho = -0.95 + (h - 1.4 + 0.95) * ss(48, 60, y); h = np.where(d > -14, lecho + (h - lecho) * t, h)
    q = np.hypot(x - TORRE[0], y - TORRE[1]); isla = np.interp(q, [0, 6.4, 7.6, 9.2, 14], [1.25, 1.22, 0.75, -0.9, -3]); return np.maximum(h, isla)

# ------------------------------------------------------------------ calles (polilíneas con ancho)
CALLES = [([(0, -27), (0, -9)], 7.5), ([(-52, -21), (-30, -22.5), (0, -23.5), (30, -22), (37, -20)], 5.5), ([(-17, 6), (-40, 5), (-49, 4), (-56, 3)], 4.6), ([(17, -4), (30, -3.5), (36, -4)], 4.6), ([(36.4, -24), (36, -8), (36.5, 8), (35, 22), (34, 36)], 4.8),
          ([(17, 14), (30, 14.2), (38, 14)], 4.8), ([(-17, 16), (-20, 34), (0, 35.5), (18, 35), (34, 34)], 4.4), ([(-38, 34), (-20, 34)], 4), ([(-39, -22), (-39, 5), (-38, 34)], 4.4), ([(51, 14), (60, 11), (70, 8), (84, 9), (90, 12)], 4.0), ([(51, -9), (60, -6), (70, 6)], 3.4), ([(70, 8), (73, -10), (70, -24)], 3.2), ([(-17, -8), (-17, -22)], 4), ([(17, -8), (17, -22)], 4)]
def d_calle(x, y):
    m = np.full(np.broadcast(x, y).shape, 99.0)
    for L, w in CALLES:
        for (a, b), (c, e) in zip(L, L[1:]):
            vx, vy = c - a, e - b; t = np.clip(((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy), 0, 1); m = np.minimum(m, np.hypot(x - a - t * vx, y - b - t * vy) - w / 2)
    return m

# ------------------------------------------------------------------ ruido suave
def ruido(n, m, esc, sem):
    g = np.random.default_rng(sem).random((int(n / esc) + 4, int(m / esc) + 4)); return ndi.zoom(g, esc, order=3)[:n, :m]

def pintar_suelo():
    W, HH = 1440, 1000; xs = X0 + (np.arange(W) + 0.5) * (X1 - X0) / W; ys = Y1 - (np.arange(HH) + 0.5) * (Y1 - Y0) / HH; X, Y = np.meshgrid(xs, ys)
    n1 = ruido(HH, W, 60, 1); n2 = ruido(HH, W, 18, 2); n3 = ruido(HH, W, 6, 3); n4 = np.random.default_rng(4).random((HH, W)); D = Y - orilla(X); h = H(X, Y)
    c = lambda k: np.array(P[k])[None, None, :]
    def mezcla(A, B, t): return A + (B - A) * np.clip(t, 0, 1)[..., None]
    pasto = mezcla(c('pasto'), c('pasto2'), ss(0.35, 0.75, n1 * 0.6 + n2 * 0.4)); pasto = mezcla(pasto, c('pasto3'), ss(0.62, 0.8, n2) * 0.55); seco = np.array(hx('C9BE6A'))[None, None, :]
    pasto = mezcla(pasto, seco, 0.62 * np.clip(1 - np.hypot(X + 64, Y - 4) / 30, 0, 1) ** 0.5 + 0.4 * ss(86, 112, X)); bosque = np.array(hx('5E9150'))[None, None, :]; pasto = mezcla(pasto, bosque, ss(50, 66, Y) * 0.75)
    arena = mezcla(c('arena2'), c('arena'), n2); img = mezcla(arena, pasto, ss(8.2, 9.6, D + (n2 - 0.5) * 5 + (n3 - 0.5) * 2.4)); rd = np.abs(X - rio(Y)) - rio_w(Y)
    img = mezcla(img, arena, (1 - ss(1.4, 2.5, rd + (n3 - 0.5) * 1.6)) * (Y < 50)); humeda = np.array(hx('C79E66'))[None, None, :]
    img = mezcla(img, humeda, (1 - ss(0.4, 2.2, D + (n2 - 0.5) * 1.6)) * 0.85); img = mezcla(img, humeda, (1 - ss(0.2, 1.1, rd + (n3 - 0.5))) * 0.8 * (Y < 50)); fondo = np.array(hx('9FB08A'))[None, None, :]
    img = mezcla(img, fondo, ss(0.3, 2.6, -h) * 0.8)
    # calles de tierra apisonada
    dc = d_calle(X, Y) + (n3 - 0.5) * 0.9 + (n2 - 0.5) * 0.7; tierra = mezcla(np.array(hx('EFD6A2'))[None, None, :], np.array(hx('E2BE84'))[None, None, :], n2 * 0.8 + n3 * 0.2); borde = np.array(hx('CFAE74'))[None, None, :]
    seca = h > 0.55; img = mezcla(img, borde, (1 - ss(0.1, 0.55, dc)) * seca * 0.8); img = mezcla(img, tierra, (1 - ss(-0.25, 0.1, dc)) * seca); hue = np.abs(np.sin(X * 1.9 + n2 * 9)) * np.abs(np.sin(Y * 2.1 + n1 * 9)); img = mezcla(img, borde, (hue > 0.93) * (dc < -0.4) * seca * 0.35)
    # islote de la torre
    q = np.hypot(X - TORRE[0], Y - TORRE[1]); img = mezcla(img, pasto, 1 - ss(6.0, 6.8, q + (n3 - 0.5) * 1.4));
    # parcelas de Mamatoco: surcos
    for (cx, cy, w, l, a) in ((83, -12, 15, 11, 0.0), (61, -19, 10, 9, 0.0)):
        m = (np.abs(X - cx) < w / 2) & (np.abs(Y - cy) < l / 2); s = 0.5 + 0.5 * np.sin((X - cx) * 2 * math.pi / 1.25); T = mezcla(np.array(hx('B98049'))[None, None, :], np.array(hx('8E5C33'))[None, None, :], ss(0.3, 0.7, s)); img = mezcla(img, T, m * 1.0)
    # patio de Mamatoco
    q = np.hypot(X - 70, (Y - 8) * 1.1); img = mezcla(img, tierra, 1 - ss(7.2, 8.0, q + (n3 - 0.5) * 2));
    img = img * (0.955 + 0.09 * n3[..., None]) * (0.985 + 0.03 * n4[..., None])
    # flores y hojas sueltas
    rg = np.random.default_rng(9)
    for _ in range(5200):
        x, y = rg.uniform(X0, X1), rg.uniform(Y0, Y1);
        if H(x, y) < 0.9 or d_calle(np.array(x), np.array(y)) < 0.5 or (PX0 - 1 < x < PX1 + 1 and PY0 - 1 < y < PY1 + 1) or y - orilla(x) < 9: continue
        i, j = int((Y1 - y) / (Y1 - Y0) * HH), int((x - X0) / (X1 - X0) * W); k = rg.random(); col = hx('F4F0C8') if k < 0.35 else hx('F2C84B') if k < 0.55 else hx('E88AA8') if k < 0.68 else tuple(np.clip(img[min(i, HH - 1), min(j, W - 1)] * (0.86 if k < 0.85 else 1.1), 0, 1))
        s = 1 if k < 0.68 else 2; img[max(0, i):i + s, max(0, j):j + s] = col
    return (np.clip(img, 0, 1) * 255).astype(np.uint8)

def pintar_plaza():
    W, HH = 1024, 904; xs = PX0 + (np.arange(W) + 0.5) * (PX1 - PX0) / W; ys = PY1 - (np.arange(HH) + 0.5) * (PY1 - PY0) / HH; X, Y = np.meshgrid(xs, ys); rg = np.random.default_rng(3)
    n2 = ruido(HH, W, 64, 12); n3 = ruido(HH, W, 12, 13); n4 = rg.random((HH, W)); t = 1.55; fila = np.floor((Y + 100) / t); U = (X + 100) / t + 0.5 * (fila % 2); col = np.floor(U); fu, fv = U - col, (Y + 100) / t - fila
    k = np.sin(fila * 127.1 + col * 311.7) * 43758.5453; k = k - np.floor(k); base = np.stack([np.interp(k, [0, .5, 1], [0.900, 0.948, 0.975]), np.interp(k, [0, .5, 1], [0.800, 0.862, 0.905]), np.interp(k, [0, .5, 1], [0.610, 0.700, 0.770])], -1)
    junta = np.minimum(np.minimum(fu, 1 - fu), np.minimum(fv, 1 - fv)) * t; base = base * (0.80 + 0.20 * ss(0.03, 0.085, junta + (n3 - 0.5) * 0.03))[..., None]
    def pon(m, c):
        nonlocal base; m = np.clip(m, 0, 1)[..., None]; base = base * (1 - m) + np.array(hx(c))[None, None, :] * m * (0.94 + 0.12 * n3[..., None])
    cx, cy = 0.0, 4.0; R = np.hypot(X - cx, Y - cy); A = np.arctan2(Y - cy, X - cx); al = 0.035
    pon((1 - ss(7.6, 7.6 + al * 2, R)), 'EAD3A0'); an = lambda a, b: ss(a - al, a + al, R) * (1 - ss(b - al, b + al, R)); pon(an(7.05, 7.6), '1F5560'); pon(an(6.75, 6.95), 'D98C36')
    for i in range(32): a = 2 * math.pi * i / 32; q = np.abs(np.angle(np.exp(1j * (A - a)))) * R; pon((1 - ss(0.11, 0.17, q)) * an(7.15, 7.5), 'F6D27A')
    for i in range(8):
        a = math.pi * i / 4 + math.pi / 2; L = 6.4 if i % 2 == 0 else 4.3; w0 = 0.92 if i % 2 == 0 else 0.62; dx, dy = math.cos(a), math.sin(a); u = (X - cx) * dx + (Y - cy) * dy; v = -(X - cx) * dy + (Y - cy) * dx; f = np.where(u < 1.15, u / 1.15, (L - u) / (L - 1.15)); lim = w0 * f; m = (u > 0) * (1 - ss(-al, al, np.abs(v) - lim)); pon(m * (v > 0), '1F5560' if i % 2 == 0 else 'B5532D'); pon(m * (v <= 0), 'E9A33B' if i % 2 == 0 else 'E8B26A')
    pon(1 - ss(0.62, 0.68, R), '1F5560'); pon(1 - ss(0.42, 0.48, R), 'F6D27A')
    bx = np.minimum(np.minimum(X - PX0, PX1 - X), np.minimum(Y - PY0, PY1 - Y)); pon(1 - ss(0.75, 0.82, bx), 'D7B27A'); pon((1 - ss(0.86, 0.92, bx)) * ss(0.75, 0.8, bx), 'A9794A')
    base = base * (0.95 + 0.1 * n2[..., None]) * (0.985 + 0.03 * n4[..., None]); return (np.clip(base, 0, 1) * 255).astype(np.uint8)

# ------------------------------------------------------------------ construcción
class Mundo:
    def __init__(s):
        s.b = Malla(11); s.luces = []; s.bloq = []; s.circ = []; s.sitios = {}; s.humo = []; s.rnd = random.Random(21); s.piso = []
    def pon(s, fn, x, y, rz=0, fw=None, fd=None, z=None, marg=0.12, r=None, **k):
        zz = float(H(x, y)) if z is None else z
        with s.b.en(x, y, zz, rz): fn(s.b, **k)
        if fw: s.bloq.append((x, y, fw / 2 + marg, fd / 2 + marg, rz))
        if r: s.circ.append((x, y, r))
    def bandera_punto(s, n, x, y, z=None, a=0): s.sitios[n] = [round(x, 2), round(y, 2), round(float(H(x, y)) if z is None else z, 2), a]

    def edificios(s):
        L = s.luces; pon = s.pon
        pon(Z.cabildo, 0, 27.2, 0, None, None, luces=L); s.bloq.append((0, 28.8, 12.6, 3.05, 0))
        for i in range(8): s.bloq.append((-12.2 + 24.4 * i / 7, 23.05, 0.42, 0.45, 0))
        s.piso.append((-13.1, 21.0, 13.1, 25.9, 1.32)); s.piso.append((-4.6, 20.7, 4.6, 21.2, 1.22))
        pon(Z.catedral, -29.5, 25.5, 0, 11.6, 21.4, luces=L); s.bloq += [(-29.5, 14.6, 6.2, 0.9, 0), (-37.2, 16.9, 2.4, 2.4, 0)]
        pon(Z.aduana, -28, -8.5, 90, 13, 11, luces=L)
        casa = lambda x, y, rz, w=9, d=7, **k: pon(lambda b, **q: Z.casa(b, w=w, d=d, **q), x, y, rz, w, d, luces=L, **k)
        # imprenta y archivo
        casa(27.5, 6.4, -90, 11, 8.5, h=3.9, cal=P['ocre'], zoc=P['zVerde'], vanos='vf.p.fv', puertac=P['zVerde'])
        casa(25.5, 25.5, 0, 13, 8, h=4.0, cal=P['celeste'], zoc=P['zAzul'], vanos='v.f.p.f.v', puertac=P['zAzul'], techo=4)
        # manzanas junto a la playa
        casa(-10.5, -15.6, 0, 9.5, 6.4, cal=P['cal'], zoc=P['zAzul'], vanos='v.p.v', post=P['zAzul']); casa(10.6, -15.8, 0, 9.5, 6.6, cal=P['rosa'], zoc=P['zVino'], vanos='vfp.v', post=P['zVino'])
        casa(26.5, -12.2, 180, 11, 7.2, h=5.9, cal=P['crema'], zoc=P['zTeal'], vanos='v.p.v', atras='vv', techo=2)
        # occidente
        casa(-47, 13.5, 90, 9, 7, cal=P['menta'], zoc=P['zVerde'], vanos='vfp.v'); casa(-46.5, -6.5, 90, 10, 7, cal=P['cal'], zoc=P['zVino'], vanos='v.pfv', post=P['zVino']); casa(-47, 27.5, 90, 9, 7, cal=P['crema'], zoc=P['zAzul'], vanos='v.p.v', h=3.7)
        casa(-46, -17.5, 60, 7, 6, cal=P['ocre'], zoc=P['zTeal'], vanos='vp', lados='.')
        # norte
        casa(-10, 41.5, 0, 10, 7, cal=P['cal'], zoc=P['zVerde'], vanos='v.p.v'); casa(4.5, 42.2, 0, 9, 7, cal=P['rosa'], zoc=P['zTeal'], vanos='vfp.v', h=3.8); casa(19, 41.2, 0, 10, 7, cal=P['menta'], zoc=P['zAzul'], vanos='v.pfv'); casa(-26.5, 42.5, 0, 10, 7, cal=P['crema'], zoc=P['zVino'], vanos='v.p.v')
        # torre del correo
        pon(Z.torre_correo, TORRE[0] - 1.6, TORRE[1] + 0.4, 90, 5.7, 5.7, z=1.2, luces=L)
        # Mamatoco
        for i, (x, y, r, a) in enumerate([(60.5, 17.5, 2.7, -50), (68, 21.5, 2.9, -90), (78.5, 18.5, 2.8, -130), (82.5, 4, 2.6, 175), (62, -1.5, 2.7, 40), (76.5, -3.8, 2.6, 120)]):
            with s.b.en(x, y, float(H(x, y))): Z.bohio(s.b, r, 2.0, 2.9, a)
            s.circ.append((x, y, r + 0.2));
            if i in (1, 4): s.humo.append([x, y, float(H(x, y)) + 5.4])
        pon(Z.rancho, 70.5, 14.2, 8); [s.circ.append((70.5 + dx, 14.2 + dy, 0.22)) for dx in (-2.5, 0, 2.5) for dy in (-1.8, 1.8)]
        pon(Z.capilla, 93, 15.5, -78, 4.6, 7.4)
        # fuerte en el cerro
        zf = float(H(-64, 4)); cx, cy = -64, 4; n = 10; R = 7.2
        for i in range(n):
            a0, a1 = 2 * math.pi * (i + 0.5) / n, 2 * math.pi * (i + 1.5) / n; p, q = (cx + R * math.cos(a0), cy + R * math.sin(a0)), (cx + R * math.cos(a1), cy + R * math.sin(a1)); am = math.degrees((a0 + a1) / 2) % 360
            if abs(((am + 180) % 360) - 180) < 20: continue      # entrada por el oriente
            m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); LL = math.hypot(q[0] - p[0], q[1] - p[1])
            with s.b.en(m[0], m[1], zf - 0.7, am - 90 + 180):
                s.b.caja(0, 0, 0, LL + 0.5, 0.95, 1.55, P['piedra'], sin='z', den=6); s.b.caja(0, 0, 1.55, LL + 0.62, 1.1, 0.16, P['piedra2'], den=5)
                for sx in (-1, 1): s.b.caja(sx * LL * 0.33, 0, 1.7, LL * 0.3, 0.9, 0.75, P['piedra2'], sin='z', den=5)
            s.bloq.append((m[0], m[1], LL / 2 + 0.2, 0.55, am - 90))
        for a in (150, 200, 250, 300): r = math.radians(a); pon(Z.canon, cx + 5.4 * math.cos(r), cy + 5.4 * math.sin(r), a + 90, z=zf - 0.05, r=0.75)
        pon(Z.garita, cx - 6.3, cy + 4.4, 0, z=zf + 0.75, r=1.1); s.b.viga((cx + 1, cy, zf - 0.2), (cx + 1, cy, zf + 7.6), 0.14, P['madera2']); s.circ.append((cx + 1, cy, 0.3)); s.bandera_punto('asta_fuerte', cx + 1, cy, zf + 7.4)
        for x, y in ((cx + 2.2, cy + 2.6), (cx + 2.7, cy + 1.9)): pon(Z.barril, x, y, 0, z=zf - 0.05, r=0.45)

    def muelle(s):
        b = s.b; z = 1.12; y = -25.2; rnd = s.rnd
        while y > -60.5:
            w = rnd.uniform(0.5, 0.64); b.caja(rnd.uniform(-0.06, 0.06), y - w / 2, z - 0.12, 5.2, w - 0.05, 0.12, rnd.choice([P['tabla'], P['tabla2'], P['tabla3'], P['tabla2']]), sin='z', den=6); y -= w
        b.poli([(-2.6, -25.2, z), (2.6, -25.2, z), (2.6, -22.7, 0.80), (-2.6, -22.7, 0.80)][::1], P['tabla2'], den=6); b.poli([(-2.6, -25.2, z), (-2.6, -22.7, 0.80), (-2.6, -22.7, 0.3), (-2.6, -25.2, 0.3)], P['madera2'], den=4); b.poli([(2.6, -25.2, z), (2.6, -25.2, 0.3), (2.6, -22.7, 0.3), (2.6, -22.7, 0.80)], P['madera2'], den=4)
        for i in range(5): b.caja(0, -24.9 + i * 0.5, 1.08 - 0.064 * i, 5.0, 0.07, 0.05, P['madera'], den=4)
        for x in (-2.0, 2.0): b.caja(x, -43, z - 0.42, 0.26, 35.4, 0.3, P['madera2'], sin='Z', den=3)
        for i in range(9):
            yy = -27.5 - i * 4.1
            for sx in (-1, 1):
                b.cil(sx * 2.62, yy, -2.6, 0.19, 3.72 + (0.62 if i % 2 == 0 else 0), 8, P['tronco2'], den=5)
                if i % 2 == 0: b.torno(sx * 2.62, yy, z + 0.42, [(0.23, 0), (0.25, 0.1), (0.21, 0.2)], 8, P['cuerda'], den=4); s.circ.append((sx * 2.62, yy, 0.2))
        for i in range(0, 8, 2):
            for sx in (-1, 1):
                if sx > 0 and 4 <= i <= 6: continue
                if sx < 0 and i in (2,): continue
                Z.cuerda(b, (sx * 2.62, -27.5 - i * 4.1, z + 0.5), (sx * 2.62, -27.5 - (i + 2) * 4.1, z + 0.5), 0.3, 6)
        for i in range(13): b.caja(2.6 + 0.32 + i * 0.32, -49, z - 0.12, 0.29, 8, 0.12, rnd.choice([P['tabla'], P['tabla2'], P['tabla3']]), sin='z', den=6)
        for x, yy in ((6.6, -45.2), (6.6, -52.8), (6.6, -49)): b.cil(x, yy, -2.8, 0.2, 4.2, 8, P['tronco2'], den=5); s.circ.append((x, yy, 0.25))
        s.piso += [(-2.7, -60.6, 2.7, -25, z), (2.6, -53, 6.8, -45, z)]
        # pasarela a la torre
        x = -2.7
        while x > -20.4:
            w = rnd.uniform(0.46, 0.58); b.caja(x - w / 2, -40.4, z - 0.1, w - 0.05, 2.5, 0.1, rnd.choice([P['tabla'], P['tabla2'], P['tabla3']]), sin='z', den=6); x -= w
        for i in range(5):
            xx = -4.5 - i * 3.7
            for sy in (-1, 1): b.cil(xx, -40.4 + sy * 1.32, -2.4, 0.15, 4.3, 7, P['tronco2'], den=4); s.circ.append((xx, -40.4 + sy * 1.32, 0.16))
            if i < 4:
                for sy in (-1, 1): Z.cuerda(b, (xx, -40.4 + sy * 1.32, 1.8), (xx - 3.7, -40.4 + sy * 1.32, 1.8), 0.22, 5)
        s.piso.append((-20.6, -41.7, -2.6, -39.1, z)); s.bandera_punto('amarre', 9.6, -49, 0)
        for x, y, f, k in ((1.6, -31.5, Z.cajon, {}), (1.7, -32.6, Z.barril, {}), (0.85, -32.4, Z.saco, {}), (-1.8, -46.5, Z.cajon, {}), (-1.75, -47.6, Z.cajon, dict(w=0.75, h=0.62)), (5.6, -46.2, Z.barril, {}), (5.8, -47.2, Z.barril, {}), (4.9, -46.2, Z.saco, {}), (-1.7, -58.6, Z.barril, {}), (1.8, -57.5, Z.cajon, {})): s.pon(f, x, y, rnd.uniform(-20, 20), z=z, r=0.5, **k)
        s.pon(Z.cajon, 1.6, -31.5, 12, z=z + 0.8, w=0.7, h=0.6)
        for x, y in ((-2.2, -35.4), (2.2, -43.2), (-2.2, -55.2), (6.2, -51.2)): s.pon(Z.farol, x, y, 0, z=z, r=0.22, luces=s.luces, alto=2.3)

    def puentes(s):
        b = s.b; rnd = s.rnd; y = 14.0; xc = float(rio(y)); LL = 7.0; f = lambda x: 1.12 + 1.05 * np.cos(np.clip((x - xc) / LL, -1, 1) * math.pi / 2) ** 1.2; x = xc - LL
        while x < xc + LL:
            w = 0.5; za, zc = float(f(x)), float(f(x + w)); b.viga((x + 0.02, y, za - 0.06), (x + w - 0.03, y, zc - 0.06), 3.0, rnd.choice([P['tabla'], P['tabla2'], P['tabla3']]), g2=0.12, den=6); x += w
        for sy in (-1, 1):
            for i in range(7):
                x = xc - LL + 0.25 + (2 * LL - 0.5) * i / 6; z = float(f(x)); b.caja(x, y + sy * 1.55, z - 0.5, 0.18, 0.18, 1.6, P['madera2'], sin='z', den=5); b.bola(x, y + sy * 1.55, z + 1.14, 0.14, P['piedra2'], n=6, m=4, den=3)
                if i < 6: x2 = xc - LL + 0.25 + (2 * LL - 0.5) * (i + 1) / 6; z2 = float(f(x2)); b.viga((x, y + sy * 1.55, z + 0.95), (x2, y + sy * 1.55, z2 + 0.95), 0.1, P['madera'], den=4); Z.cuerda(b, (x, y + sy * 1.55, z + 0.55), (x2, y + sy * 1.55, z2 + 0.55), 0.12, 4)
            for i in range(8): u, v = xc - LL + 2 * LL * i / 8, xc - LL + 2 * LL * (i + 1) / 8; b.viga((u, y + sy * 1.3, float(f(u)) - 0.3), (v, y + sy * 1.3, float(f(v)) - 0.3), 0.28, P['madera2'], den=4)
            s.bloq.append((xc, y + sy * 1.62, LL + 0.1, 0.12, 0))
        for sx in (-1, 1):
            b.caja(xc + sx * (LL + 0.35), y, -0.4, 1.5, 3.7, 1.54, P['roca2'], sin='z', den=5)
            for sy in (-1, 1): s.pon(Z.farol, xc + sx * (LL + 0.9), y + sy * 2.2, 0, r=0.22, luces=s.luces)
        s.puenteA = (xc, y, LL)
        # puente del tiempo: solo estribos y barandas; las tablas son del juego
        y = -9.0; xc = float(rio(y)); s.puenteB = (xc, y, 6.0)
        for sx in (-1, 1):
            b.caja(xc + sx * 6.7, y, 0.0, 2.4, 3.8, 1.12, P['roca2'], sin='z', den=6); b.caja(xc + sx * 6.7, y, 1.12, 2.5, 3.2, 0.08, P['tabla3'], den=6)
            for sy in (-1, 1): b.caja(xc + sx * 5.75, y + sy * 1.65, -1.6, 0.34, 0.34, 4.0, P['madera2'], den=6); b.bola(xc + sx * 5.75, y + sy * 1.65, 2.5, 0.24, P['oro'], n=7, m=5, den=4); s.circ.append((xc + sx * 5.75, y + sy * 1.65, 0.24))
        for sy in (-1, 1): Z.cuerda(b, (xc - 5.75, y + sy * 1.65, 2.2), (xc + 5.75, y + sy * 1.65, 2.2), 0.62, 12, 0.09); Z.cuerda(b, (xc - 5.75, y + sy * 1.65, 1.6), (xc + 5.75, y + sy * 1.65, 1.6), 0.55, 12, 0.06); b.viga((xc - 5.8, y + sy * 1.1, 0.92), (xc + 5.8, y + sy * 1.1, 0.92), 0.2, P['madera2'], den=5)
        s.piso += [(xc - 7.9, y - 1.6, xc - 5.45, y + 1.6, 1.2), (xc + 5.45, y - 1.6, xc + 7.9, y + 1.6, 1.2)]
        for i, (sx, yy) in enumerate(((-1, 2.6), (1, 2.6))):   # embarcaderos de la balsa
            xx = float(rio(yy)) + sx * 5.2
            for k in range(6): b.caja(xx - sx * (1.2 - k * 0.5), yy, 0.42 + 0.1 * k * 0, 0.46, 2.6, 0.1, rnd.choice([P['tabla'], P['tabla2']]), sin='z', den=6)
            for sy in (-1, 1): b.cil(xx - sx * 1.2, yy + sy * 1.25, -1.2, 0.14, 2.6, 7, P['tronco2'], den=4)
            s.piso.append((xx - 1.6, yy - 1.3, xx + 1.6, yy + 1.3, 0.52)); s.bandera_punto('balsa_oeste' if sx < 0 else 'balsa_este', xx, yy, 0.52)

    def utileria(s):
        pon = s.pon; r = s.rnd; L = s.luces; b = s.b
        fr = [[P['rojo'], P['flor2']], [P['hoja4'], P['oro']], [P['oro'], P['flor2']], [P['zVino'], P['hoja2']]]
        for i, (x, y, a, c) in enumerate(((-11.6, -5.2, 90, P['zAzul']), (-11.8, 0.6, 90, P['zVino']), (-11.4, 13.6, 90, P['zVerde']), (11.6, -5.6, -90, P['ocre']))): pon(Z.puesto, x, y, a, 3.4, 2.3, c1=c, frutas=fr[i])
        for x, y, a in ((-9.0, 16.8, 20), (9.4, 17.2, -20), (12.6, 9.6, -90), (-13.2, 7.8, 90), (4.8, -8.4, 180)): pon(Z.banco, x, y, a, 1.7, 0.45)
        for x, y in ((-7.4, -8.6), (7.4, -8.6), (-15.6, 4), (15.6, 4), (-7.2, 18.6), (7.2, 18.6)): pon(Z.farol, x, y, 0 if x > 0 else 180, r=0.22, luces=L, bandera=P['zVino'] if y > 10 else P['zAzul'] if y < 0 else P['zTeal'])
        for x, y in ((-20, -25), (20, -25), (-36, -20), (33.6, -19.5), (-34.6, 7.8), (-41.8, 1.6), (-50, 6.4), (33, 11.6), (33.2, 22), (38.6, -2), (-17.5, 31.8), (17, 32.4), (-36, 31.5), (57.5, 14.4), (66, 3), (75, 12.5), (87, 11.5), (-20, -33.6 + 20), (31, -6.4)): pon(Z.farol, x, y, r.uniform(0, 360), r=0.22, luces=L)
        for x, y in ((-24.2, -45.4), (-21.6, -37.4)): pon(Z.farol, x, y, 0, r=0.22, luces=L, alto=2.2)
        # montones de carga
        for x, y in ((6.5, -25.8), (-7, -26.2), (22, -26.5), (-21.2, -12.5), (20.8, 1.6), (33.4, 28.6), (-40.5, -13), (14, -11.4), (-3.4, 38.6), (57, 2.2), (-22, -43.4), (31.6, -17.2)):
            for k in range(r.choice([2, 3, 3])):
                f = r.choice([Z.barril, Z.cajon, Z.cajon, Z.saco, Z.tinaja]); dx, dy = r.uniform(-1.1, 1.1), r.uniform(-0.8, 0.8); pon(f, x + dx, y + dy, r.uniform(0, 90), r=0.5)
        pon(Z.carreta, 15.0, 11.8, 150, 1.8, 2.6); pon(Z.carreta, -22.6, 3.0, 20, 1.8, 2.6); pon(Z.carreta, 66, -10.5, -40, 1.8, 2.6)
        pon(Z.prensa, 21.6, 6.4, -90, 1.6, 2.6)
        # cuerdas con pliegos impresos
        for y in (2.2, 10.6):
            for x in (21.0,): s.b.viga((x, y, 1.1), (x, y, 3.3), 0.1, P['madera2'])
        Z.cuerda(b, (21.0, 2.2, 3.2), (21.0, 10.6, 3.2), 0.18, 8, 0.03)
        for i in range(9): y = 2.9 + i * 0.86; b.poli([(20.99, y - 0.27, 2.35), (20.99, y + 0.27, 2.35), (20.99, y + 0.27, 3.08), (20.99, y - 0.27, 3.08)][::-1], P['papel'], den=7, flag=Z.vv(0.3, 0.3, 0.02, 0.02), dob=True); [b.poli([(20.97, y - 0.2, 2.5 + 0.12 * k), (20.97, y + 0.2 - 0.1 * (k % 2), 2.5 + 0.12 * k), (20.97, y + 0.2 - 0.1 * (k % 2), 2.54 + 0.12 * k), (20.97, y - 0.2, 2.54 + 0.12 * k)][::-1], P['tinta2'], var=0, den=3, flag=Z.vv(0.2, 0.2, 0.2, 0.2), dob=True) for k in range(4)]
        # pozo de la plaza
        with b.en(11.6, 3.4, 1.1):
            b.torno(0, 0, 0, [(1.25, 0), (1.2, 0.85), (1.3, 0.95), (0.95, 0.95), (0.9, 0.3)], 12, P['piedra2'], tapa=False, suave=False); b.poli([(0.92 * math.cos(2 * math.pi * i / 10), 0.92 * math.sin(2 * math.pi * i / 10), 0.4) for i in range(10)], P['agua'])
            for sx in (-1, 1): b.caja(sx * 1.05, 0, 0.9, 0.16, 0.16, 1.7, P['madera2'], den=5)
            b.viga((-1.1, 0, 2.3), (1.1, 0, 2.3), 0.13, P['madera'], den=4); b.cil(0, 0, 1.5, 0.17, 0.3, 8, P['tabla3'], r2=0.21, den=4); b.viga((0, 0, 1.8), (0, 0, 2.3), 0.04, P['cuerda'], den=3)
            with b.en(0, 0, 2.55): Z.techo2(b, 2.5, 1.5, 0, 0.6, al=0.35, ax=0.25)
        s.circ.append((11.6, 3.4, 1.35))
        # banderines de la plaza
        for p, q in (((-7.4, -8.6, 3.9), (7.4, -8.6, 3.9)), ((-15.6, 4, 3.9), (-7.4, -8.6, 3.9)), ((15.6, 4, 3.9), (7.4, -8.6, 3.9)), ((-7.2, 18.6, 3.9), (-15.6, 4, 3.9)), ((7.2, 18.6, 3.9), (15.6, 4, 3.9))): Z.banderines(b, p, q, 0.9, 15)
        # plaza, Mamatoco y playa
        for x, y, c in ((-24, -28.6, P['zVino']), (-16.5, -30, P['zTeal']), (15.5, -30, P['zAzul']), (24.6, -30.8, P['zVino']), (61.5, -30.4, P['zVerde']), (71, -30.8, P['ocre'])): pon(Z.canoa, x, y, r.uniform(-28, 28), 1.4, 4.6, c=c)
        for x, y, w, l in ((83, -12, 14.4, 10.4),):
            for i in range(12):
                for j in range(8): b_x = x - w / 2 + 0.3 + i * 1.25; b_y = y - l / 2 + 0.5 + j * 1.3; pon(Z.maiz, b_x, b_y, r.uniform(0, 360))
        for i in range(8):
            for j in range(6): pon(Z.matojo, 56.4 + i * 1.25, -23 + j * 1.5, 0, n=5, c=P['hoja3'], alto=0.7)
        s.bloq += [(83, -12, 7.6, 5.6, 0), (61, -19, 5.2, 4.7, 0)]
        for i, (x, y) in enumerate(((54.5, -26), (63.5, -26.4), (72.5, -25.6), (81.5, -26), (91.4, -21), (92.4, -10), (93, 2))):   # mojones del lindero
            with b.en(x, y, float(H(x, y)) - 0.1, 8 * i): b.caja(0, 0, 0, 0.5, 0.42, 1.25, P['roca2'], sin='z', den=6); b.caja(0, 0, 1.25, 0.6, 0.52, 0.14, P['roca'], den=5); b.caja(0, -0.23, 0.7, 0.24, 0.04, 0.24, P['zVino'], den=5)
            s.circ.append((x, y, 0.4)); s.bandera_punto(f'mojon{i}', x, y)
        with b.en(70, 8, 1.1):    # fogón
            for i in range(9): a = 2 * math.pi * i / 9; b.bola(0.75 * math.cos(a), 0.75 * math.sin(a), 0.1, 0.24, P['roca3'], n=6, m=4, suave=False, den=4)
            for i in range(4): a = 1.57 * i + 0.3; b.viga((0.55 * math.cos(a), 0.55 * math.sin(a), 0.1), (-0.1 * math.cos(a), -0.1 * math.sin(a), 0.4), 0.14, P['tronco2'], den=4)
        s.circ.append((70, 8, 1.0)); s.luces.append([70, 8, 1.75, 1.6]); s.humo.append([70, 8, 1.7])
        for x, y, a in ((67.2, 6.4, 40), (72.8, 9.6, 210), (69, 11, 160)): pon(Z.banco, x, y, a, 1.5, 0.42)
        for x, y in ((66, 12.6), (73.6, 11.8), (58.6, 13.6), (80.5, 15.4), (84.2, 7.2), (64.4, 0.8)): pon(r.choice([Z.tinaja, Z.canasta, Z.tinaja]), x, y, 0, r=0.42)

    def plantas(s):
        r = s.rnd; pon = s.pon; lib = s.libre
        for x, y, h in ((-6.6, -25.4, 7), (7.2, -28, 6.2), (-14.8, -27, 6.6), (17.6, -26.6, 7.2), (31, -27.6, 6.4), (-30.5, -27.5, 6.8), (-37, -30, 6.2), (-44, -31.5, 7), (-52, -38, 6.4), (-60, -38.6, 6.8), (52.6, -28.4, 6.6), (58, -28.6, 7), (67, -29, 6.4), (77.6, -29.2, 7.1), (88, -30, 6.5), (97, -33, 6.6),
                        (-21.3, -38, 5.6), (-32.8, -43.2, 5.2), (-15.6, 20.2, 7.4), (15.8, 19.2, 7.0), (-14.9, -8.8, 6.2), (15.0, -8.9, 6.4), (37.8, 3.4, 6.6), (51.8, 3.8, 6.4), (38.4, -14.6, 6.2), (52.2, -14.8, 6.6), (37.2, 27.6, 7), (53, 24, 6.8), (-34.4, 2.0, 6.4), (-52.4, 0.2, 6), (-39.6, 21.5, 6.8), (31.6, 32, 6.6), (-3, 47, 7), (12.4, 46.8, 6.6), (-18.6, 44.6, 7), (88, 3.5, 6.4), (73.6, 25.6, 6.8), (58.6, 23.6, 6.2), (-8.6, -20.6, 6.2), (20.6, -20.4, 6.4), (-21.6, -21.4, 6.6), (-34, -24.8, 6.6), (40.6, -22.4, 6.4), (34.6, -29.6, 6.0), (10.8, -29.6, 5.8), (-10.6, -30.6, 5.8), (-20.6, 30.4, 6.8), (-15.4, 22.6, 6.6), (16.4, 24.2, 6.8), (33.6, 5.8, 6.4), (33.8, 17.0, 6.2), (-38.0, 9.6, 6.4), (-34.6, -15.6, 6.2), (55.2, -13.0, 6.2), (86.8, -21.6, 6.4), (96.4, 12.4, 6.2), (57, 30, 6.4), (80, 28, 6.6), (30.6, 45.6, 6.6), (-32, 48, 6.8)):
            if H(x, y) > 0.12 and s.sin_choque(x, y, 0.5): pon(Z.palma, x, y, 0, r=0.34, alto=h, inc=r.uniform(0.4, 1.4), hojas=r.choice([8, 9, 9]), esc=r.uniform(0.92, 1.08))
        for x, y, h, R, fl in ((57.4, 9.2, 5.6, 2.9, None), (75.4, 14.4, 4.8, 2.4, None), (-20.2, 10.4, 5.0, 2.4, P['flor']), (20.4, 16.6, 5.2, 2.5, P['flor2']), (33.6, -26.0, 4.4, 2.1, None), (-54, 16, 4.6, 2.3, P['flor']), (-54, -14, 4.6, 2.3, None), (90.5, 22, 5, 2.4, None), (28.5, 36.5, 4.8, 2.3, P['flor']), (-36.5, 41, 5, 2.4, None), (86, -3.2, 4.4, 2.1, P['flor2']), (-2.5, 50.5, 5, 2.5, None), (98, 4, 4.6, 2.3, None)):
            if lib(x, y, 0.7): s._arbol(x, y, h, R, fl)
        for x, y in ((64.8, 11.2), (80.8, 9.8), (59.6, 5.6), (72, 1.2), (88.6, 17.4), (56.6, 20), (84.2, 20.6)):
            if lib(x, y, 0.4): pon(Z.platano, x, y, 0, r=0.3)
        for _ in range(230):   # matas y arbustos
            x, y = r.uniform(-92, 118), r.uniform(-27, 70)
            if not lib(x, y, 0.7) or y - orilla(x) < 9.5: continue
            k = r.random(); hill = math.hypot(x + 64, y - 4) < 27 or x > 97
            if hill and k < 0.55:
                if k < 0.3: pon(Z.cardon, x, y, 0, r=0.45, alto=r.uniform(1.8, 3.6))
                else: s._piedra(x, y, r.uniform(0.35, 0.95))
            elif k < 0.42: s._arbusto(x, y, r.uniform(0.5, 0.95), r.choice([None, P['flor'], P['flor2'], P['flor3'], None]))
            else: pon(Z.matojo, x, y, 0, n=r.choice([5, 6, 7]), alto=r.uniform(0.5, 0.95), flor=r.choice([None, None, P['flor2'], P['flor'], P['flor3']]))
        for _ in range(170):   # monte seco del cerro del fuerte: cardones y piedras
            a, q = r.uniform(0, 6.283), r.uniform(9.5, 25); x, y = -64 + q * math.cos(a), 4 + q * math.sin(a)
            if y - orilla(x) < 7 or not s.sin_choque(x, y, 0.9) or d_calle(np.array(x), np.array(y)) < 0.8: continue
            k = r.random()
            if k < 0.26: pon(Z.cardon, x, y, r.uniform(0, 360), r=0.45, alto=r.uniform(1.8, 3.6))
            elif k < 0.6: s._piedra(x, y, r.uniform(0.3, 0.9))
            elif k < 0.8: s._arbusto(x, y, r.uniform(0.4, 0.75), r.choice([None, P['flor2'], None]))
            else: pon(Z.matojo, x, y, 0, n=6, alto=r.uniform(0.4, 0.8), c=P['pasto2'])
        for _ in range(150):   # bosque del piedemonte
            x, y = r.uniform(-94, 122), r.uniform(50, 88)
            if abs(x - float(rio(y))) < 7 or not lib(x, y, 1.2, True): continue
            s._lejano(x, y, r.uniform(3.6, 5.8), r.uniform(1.8, 2.9))
        for _ in range(70):    # escollera y piedras de playa
            x = r.uniform(-92, 122); y = float(orilla(x)) + r.uniform(-2.6, 0.6)
            if abs(x) < 6 or abs(x - 44.5) < 9 or abs(x + 27) < 9: continue
            s._piedra(x, y, r.uniform(0.35, 1.15) * (1.5 if x < -56 or x > 96 else 1))
        for i in range(26): a = 2 * math.pi * i / 26 + r.uniform(-0.08, 0.08); q = r.uniform(7.3, 8.9); x, y = TORRE[0] + q * math.cos(a), TORRE[1] + q * math.sin(a); (s._piedra(x, y, r.uniform(0.7, 1.35), P['roca2']) if not (x > -21.6 and -42.6 < y < -38) else None)
        for _ in range(60):    # orillas del río
            y = r.uniform(-24, 46); sx = r.choice([-1, 1]); x = float(rio(y)) + sx * (float(rio_w(y)) + r.uniform(0.6, 2.2))
            if abs(y - 14) < 3.4 or abs(y + 9) < 3 or abs(y - 2.6) < 2.4: continue
            s._piedra(x, y, r.uniform(0.25, 0.7)) if r.random() < 0.6 else pon(Z.matojo, x, y, 0, n=6, alto=r.uniform(0.6, 1.2), c=r.choice([P['hoja3'], P['hoja2']]))
        for x, y in ((-24.6, -46.2), (-31.8, -37.4), (-21.6, -44.2), (-33.4, -41.2)): s._arbusto(x, y, 0.6, P['flor'])
        for x, y, c in ((-4.4, 20.0, P['flor']), (4.4, 20.0, P['flor2']), (-5.6, 20.1, P['flor3']), (5.6, 20.1, P['flor']), (-24.6, 14.0, P['flor']), (-34.0, 13.4, P['flor2']), (20.9, 13.0, P['flor']), (18.6, 21.0, P['flor2'])):
            with s.b.en(x, y, float(H(x, y))): s.b.torno(0, 0, 0, [(0.32, 0), (0.46, 0.5), (0.52, 0.56), (0.42, 0.56)], 9, P['barro2'], tapa=False, den=5)
            with s.b.en(x, y, float(H(x, y)) + 0.45): Z.matojo(s.b, 0.42, 7, None, 0.85, c)
            s.circ.append((x, y, 0.5))
    def _arbol(s, x, y, h, R, fl, n=7, choque=True):
        with s.b.en(x, y, float(H(x, y)) - 0.1, s.rnd.uniform(0, 360)): Z.arbol(s.b, h, R, None, 0.3, n, fl)
        if choque: s.circ.append((x, y, 0.5))
    def _lejano(s, x, y, h, R):
        with s.b.en(x, y, float(H(x, y)) - 0.1, s.rnd.uniform(0, 360)): Z.arbol_lejos(s.b, h, R)
        if y < 58: s.circ.append((x, y, 0.45))
    def _arbusto(s, x, y, r, fl):
        with s.b.en(x, y, float(H(x, y)) - 0.05, s.rnd.uniform(0, 360)): Z.arbusto(s.b, r, None, fl)
        s.circ.append((x, y, r * 0.75))
    def _piedra(s, x, y, r, c=None):
        with s.b.en(x, y, float(H(x, y)) - r * 0.12, s.rnd.uniform(0, 360)): Z.piedra(s.b, r, c)
        if r > 0.4: s.circ.append((x, y, r * 0.8))
    def sin_choque(s, x, y, m):
        for (cx, cy, a, c, rz) in s.bloq:
            t = math.radians(rz); dx, dy = x - cx, y - cy; u, v = dx * math.cos(t) + dy * math.sin(t), -dx * math.sin(t) + dy * math.cos(t)
            if abs(u) < a + m and abs(v) < c + m: return False
        return all(math.hypot(x - a, y - c) > r + m for a, c, r in s.circ)
    def libre(s, x, y, m, lejos=False):
        if H(x, y) < 0.75 or d_calle(np.array(x), np.array(y)) < m or (PX0 - m < x < PX1 + m and PY0 - m < y < PY1 + m and m < 0.6) : return False
        if PX0 - 0.2 < x < PX1 + 0.2 and PY0 - 0.2 < y < PY1 + 0.2 and m >= 0.6: return False
        for (cx, cy, a, c, rz) in s.bloq:
            t = math.radians(rz); dx, dy = x - cx, y - cy; u, v = dx * math.cos(t) + dy * math.sin(t), -dx * math.sin(t) + dy * math.cos(t)
            if abs(u) < a + m + 0.5 and abs(v) < c + m + 0.5: return False
        return all(math.hypot(x - a, y - c) > r + m for a, c, r in s.circ)

    # ---------------------------------------------------------------- terreno
    def terreno(s):
        """Retícula irregular: fina en la villa y el río, gruesa lejos."""
        def lineas(a, b, paso, fijos):
            L = [a]
            while L[-1] < b - 1e-6: L.append(min(b, L[-1] + paso(L[-1])))
            for f in fijos: k = int(np.argmin([abs(q - f) for q in L])); L[k] = f
            return np.array(sorted(set(np.round(L, 4))))
        xs = lineas(X0, X1, lambda x: 1.15 if 35 < x < 55 else 2.3 if -40 < x < 95 else 3.0, [PX0, PX1]); ys = lineas(Y0, Y1, lambda y: 1.5 if -46 < y < -18 else 2.4 if y < 48 else 3.4, [PY0, PY1]); X, Y = np.meshgrid(xs, ys, indexing='ij'); s.tx, s.ty, s.tz = xs, ys, H(X, Y); return xs, ys, s.tz

def lejania():
    """Sierra Nevada, lomas de la costa y El Morro. Va aparte: se ilumina en el juego con el sol de cada momento."""
    T = []; C = []; rg = np.random.default_rng(5)
    def franja(a0, a1, n, r0, r1, alto, col, nieve=None, k=5, sem=0, rug=0.55, base=-2.0):
        g = np.random.default_rng(sem); az = np.radians(np.linspace(a0, a1, n)); f = sum(np.sin(az * w + g.uniform(0, 6.28)) * a for w, a in ((3, .32), (7, .28), (13, .2), (23, .16), (41, .12))); f = 0.55 + 0.5 * (f - f.min()) / (f.max() - f.min()); borde = ss(0, 0.13, np.linspace(0, 1, n)) * ss(0, 0.13, 1 - np.linspace(0, 1, n)); P0 = []
        for j in range(k + 1):
            t = j / k; r = r0 + (r1 - r0) * t; h = base + alto * f * borde * (t ** 0.85) * (1 + g.uniform(-rug, rug, n) * 0.42 * (0.25 + math.sin(math.pi * t))); rr = r * (1 + g.uniform(-0.018, 0.018, n)); P0.append(np.stack([rr * np.sin(az), rr * np.cos(az), h if j else np.full(n, base)], 1))
        for j in range(k):
            for i in range(n - 1):
                a, b, c, d = P0[j][i], P0[j][i + 1], P0[j + 1][i + 1], P0[j + 1][i]
                for q in ((a, b, c), (a, c, d)) if (i + j) % 2 else ((a, b, d), (b, c, d)):
                    z = np.mean([p[2] for p in q]); cc = mez(col, osc(col, 0.8), g.random()); 
                    if nieve and z > nieve * (0.9 + 0.2 * g.random()): cc = P['nieve']
                    T.append(q[::-1]); C.append(cc)
    franja(-78, 84, 66, 250, 330, 118, hx('6F93A6'), nieve=62, k=6, sem=3); franja(-86, 92, 60, 178, 232, 52, hx('5E8F7C'), k=5, sem=8); franja(-92, 98, 54, 116, 160, 27, hx('5F9A5B'), k=4, sem=12); franja(98, 128, 14, 150, 210, 20, hx('6C9A62'), k=4, sem=20); franja(-128, -92, 16, 130, 200, 24, hx('6F9560'), k=4, sem=31)
    # El Morro, frente a la bahía
    n = 13; cx, cy = -70, -150; A = [2 * math.pi * i / n for i in range(n)]; an = [(np.array([cx + r * (1 + rg.uniform(-.1, .1)) * math.cos(a), cy + r * 0.72 * (1 + rg.uniform(-.1, .1)) * math.sin(a), h * (1 + rg.uniform(-.12, .12))])) for r, h in ((23, -2), (17, 6), (9, 14), (4, 17)) for a in A]
    for j in range(3):
        for i in range(n): a, b, c, d = an[j * n + i], an[j * n + (i + 1) % n], an[(j + 1) * n + (i + 1) % n], an[(j + 1) * n + i]; col = hx('8C8A66') if j else hx('9B8B72'); T += [(a, b, c), (a, c, d)]; C += [osc(col, rg.uniform(.88, 1.08)), osc(col, rg.uniform(.88, 1.08))]
    for i in range(1, n - 1): T.append((an[3 * n], an[3 * n + i], an[3 * n + i + 1])); C.append(hx('8FA06A'))
    m = Malla(5); m.var = 0.02
    with m.en(cx, cy, 15.5): m.caja(0, 0, 0, 7, 5, 3, P['piedra2']); m.caja(-1.6, 0, 3, 2.4, 2.4, 2.6, P['piedra']); m.caja(1.8, 0, 3, 2.8, 4.2, 0.8, P['piedra2'])
    V = np.array(m.v)
    for f, c in zip(m.f, m.col):
        for k in range(1, len(f) - 1): T.append((V[f[0]], V[f[k]], V[f[k + 1]])); C.append(c)
    return np.array(T, float), np.array(C, float)

def rejilla(m):
    """Mapas para el juego: altura caminable (0,5 m) y distancia al obstáculo (0,25 m)."""
    q = 0.5; xs = np.arange(X0, X1 + 1e-6, q); ys = np.arange(Y0, Y1 + 1e-6, q); X, Y = np.meshgrid(xs, ys, indexing='ij'); A = H(X, Y)
    for (a, b, c, d, z) in m.piso: A = np.where((X >= a - 1e-6) & (X <= c + 1e-6) & (Y >= b - 1e-6) & (Y <= d + 1e-6), z, A)
    A = np.where((np.abs(X) <= 2.6) & (Y > -25.3) & (Y <= -22.5), np.interp(Y, [-25.2, -22.7], [1.12, 0.82]), A)
    xc, y, L = m.puenteA; t = 1.14 + 1.05 * np.cos(np.clip((X - xc) / L, -1, 1) * math.pi / 2) ** 1.2; A = np.where((np.abs(X - xc) <= L + 0.6) & (np.abs(Y - y) <= 1.75), np.maximum(t, 1.14), A)
    e = 0.25; xe = np.arange(X0, X1, e) + e / 2; ye = np.arange(Y0, Y1, e) + e / 2; XE, YE = np.meshgrid(xe, ye, indexing='ij'); h = H(XE, YE); libre = h > -0.42
    for (a, b, c, d, z) in m.piso: libre |= (XE >= a) & (XE <= c) & (YE >= b) & (YE <= d)
    libre |= (np.abs(XE - xc) <= L + 0.4) & (np.abs(YE - y) <= 1.5)
    # el muelle y las pasarelas tienen borde: fuera de las tablas no se camina en agua honda
    for (cx, cy, a, c, rz) in m.bloq: t = math.radians(rz); dx, dy = XE - cx, YE - cy; u, v = dx * math.cos(t) + dy * math.sin(t), -dx * math.sin(t) + dy * math.cos(t); libre &= ~((np.abs(u) < a) & (np.abs(v) < c))
    for (cx, cy, r) in m.circ: libre &= ~(np.hypot(XE - cx, YE - cy) < r)
    libre &= (XE > -88) & (XE < 108) & (YE < 56) & (YE > -61) & (h < 12.4); libre &= ~((YE > 47) & (np.abs(XE - rio(YE)) < rio_w(YE) + 1.5))
    lab, n = ndi.label(libre); g = lab[int((0 - X0) / e), int((4 - Y0) / e)]; ok = lab == g; ma = lab[int((70 - X0) / e), int((5 - Y0) / e)]; print('zona de la plaza', ok.mean().round(3), 'Mamatoco unido', ma == g); libre = ok
    D = (ndi.distance_transform_edt(libre) - ndi.distance_transform_edt(~libre)) * e; return A, D, libre

def construir():
    m = Mundo(); m.edificios(); m.muelle(); m.puentes(); m.utileria(); m.plantas(); m.terreno(); return m

if __name__ == '__main__':
    m = construir(); b = m.b; tri = sum(len(f) - 2 for f in b.f); print('caras', len(b.f), 'tri', tri, 'cartas', b._carta, 'luces', len(m.luces)); print('terreno', len(m.tx), len(m.ty), 2 * (len(m.tx) - 1) * (len(m.ty) - 1))
    A, D, libre = rejilla(m); print(A.shape, D.shape)
