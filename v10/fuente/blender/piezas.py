"""Piezas del puerto: casas, cabildo, catedral, muelle, bohíos, plantas y utilería.
En cada pieza el frente mira hacia -y local. Las recreaciones son didácticas, no levantamientos históricos."""
import math, random
import numpy as np
from kit import P, hx, mez, osc, ss

EM = (0, 255)            # bandera: se enciende de noche
def vv(*w): return [(int(255 * k), 0) for k in w]   # vaivén por esquina

# ------------------------------------------------------------------ techos
def tejas(b, poly, c0=None, paso=0.46, alto=0.11, tapa=True):
    """Pinta un faldón (polígono plano, primer lado = alero) con canales de teja."""
    Q = [np.array(p, float) for p in poly]; e = Q[1] - Q[0]; L = np.linalg.norm(e); ex = e / L
    n = np.cross(e, Q[2] - Q[0]); n /= np.linalg.norm(n); ey = np.cross(n, ex)
    loc = [((p - Q[0]) @ ex, (p - Q[0]) @ ey) for p in Q]
    b.poli(Q, osc(c0 or P['teja2'], 0.86), den=5)
    m = max(2, int(L / paso)); w = 0.15
    for i in range(m):
        x = (i + 0.5) * L / m; ys = []
        for k in range(len(loc)):
            (x1, y1), (x2, y2) = loc[k], loc[(k + 1) % len(loc)]
            if (x1 - x) * (x2 - x) < 0: ys.append(y1 + (y2 - y1) * (x - x1) / (x2 - x1))
            elif abs(x1 - x) < 1e-9: ys.append(y1)
        if len(ys) < 2: continue
        a, c = min(ys), max(ys)
        if c - a < 0.35: continue
        col = b._c(b.rnd.choice([P['teja'], P['teja'], P['teja3'], c0 or P['teja2']]), 0.06)
        f = lambda dx, y, h: Q[0] + ex * (x + dx) + ey * y + n * h
        A, B, C = f(-w, a - 0.05, 0), f(w, a - 0.05, 0), f(0, a - 0.05, alto + 0.05); A2, B2, C2 = f(-w, c, 0), f(w, c, 0), f(0, c, alto + 0.05)
        b.poli([A, C, C2, A2][::-1], col, var=0, den=3.2); b.poli([C, B, B2, C2][::-1], osc(col, 0.93), var=0, den=3.2)
        if tapa: b.poli([A, B, C], osc(col, 0.8), var=0, den=3)

def techo2(b, w, d, z, r, al=0.7, ax=0.45, c=None, muro=None):
    """Dos aguas, cumbrera a lo largo de x."""
    X = w / 2 + ax; Y = d / 2 + al; k = r / (d / 2); zb = z - al * k; t = 0.14
    tejas(b, [(-X, -Y, zb), (X, -Y, zb), (X, 0, z + r), (-X, 0, z + r)], c); tejas(b, [(X, Y, zb), (-X, Y, zb), (-X, 0, z + r), (X, 0, z + r)], c)
    m = P['madera2']
    b.poli([(-X, -Y, zb - t), (-X, 0, z + r - t), (X, 0, z + r - t), (X, -Y, zb - t)], m, den=3); b.poli([(X, Y, zb - t), (X, 0, z + r - t), (-X, 0, z + r - t), (-X, Y, zb - t)], m, den=3)
    for s in (-1, 1):
        q = [(s * X, -Y, zb - t), (s * X, -Y, zb), (s * X, 0, z + r), (s * X, Y, zb), (s * X, Y, zb - t), (s * X, 0, z + r - t)]
        for F in ([q[0], q[5], q[2], q[1]], [q[5], q[4], q[3], q[2]]): b.poli(F if s > 0 else F[::-1], P['tabla3'], den=3)
        if muro: g = [(s * w / 2, -d / 2, z), (s * w / 2, d / 2, z), (s * w / 2, 0, z + r)]; b.poli(g if s > 0 else g[::-1], muro)
    for s in (-1, 1): f = [(-s * X, s * Y, zb - t), (s * X, s * Y, zb - t), (s * X, s * Y, zb), (-s * X, s * Y, zb)]; b.poli(f[::-1], P['tabla3'], den=3)
    b.viga((-X, 0, z + r + 0.03), (X, 0, z + r + 0.03), 0.3, P['cumbrera'], g2=0.2, den=3)

def techo4(b, w, d, z, r, al=0.7, c=None, punta=None):
    """Cuatro aguas; si w == d termina en punta."""
    X, Y = w / 2 + al, d / 2 + al; k = r / (d / 2); zb = z - al * k; q = max(0.0, w / 2 - d / 2) if punta is None else punta; T = z + r; t = 0.14
    A, B, C, D = (-X, -Y, zb), (X, -Y, zb), (X, Y, zb), (-X, Y, zb); E, F = (-q, 0, T), (q, 0, T)
    if q > 0.05: tejas(b, [A, B, F, E], c); tejas(b, [C, D, E, F], c); tejas(b, [B, C, F], c); tejas(b, [D, A, E], c)
    else:
        for u, v in ((A, B), (B, C), (C, D), (D, A)): tejas(b, [u, v, (0, 0, T)], c)
    b.poli([(p[0], p[1], p[2] - t) for p in (D, C, B, A)], P['madera2'], den=3)
    for u, v in ((A, B), (B, C), (C, D), (D, A)): b.poli([(u[0], u[1], u[2] - t), (v[0], v[1], v[2] - t), v, u], P['tabla3'], den=3)
    if q > 0.05: b.viga((-q, 0, T + 0.03), (q, 0, T + 0.03), 0.3, P['cumbrera'], g2=0.2, den=3)
    for u, v in ((A, E), (D, E), (B, F), (C, F)): b.viga((u[0], u[1], u[2] + 0.05), (v[0], v[1], v[2] + 0.03), 0.24, P['cumbrera'], g2=0.16, sin='01b', den=3)

# ------------------------------------------------------------------ vanos
def puerta(b, w=1.3, h=2.3, c=None, marco=None, dos=False):
    c = c or P['madera']; marco = marco or P['piedra2']
    b.caja(0, -0.05, 0, w + 0.4, 0.2, h + 0.22, marco, sin='Yz'); b.caja(0, -0.1, 0, w, 0.16, h, c, sin='Yz')
    n = 4 if w > 1.1 else 3
    for i in range(1, n): b.caja(-w / 2 + w * i / n, -0.185, 0.06, 0.045, 0.02, h - 0.12, osc(c, 0.62), sin='YzZ', var=0, den=4)
    for z in (0.35, h - 0.5): b.caja(0, -0.19, z, w - 0.1, 0.03, 0.09, P['tinta2'], sin='Yz', den=4)
    b.caja(w * 0.3, -0.22, h * 0.45, 0.12, 0.06, 0.12, P['oro'], sin='Y', den=4)
    b.caja(0, -0.28, 0, w + 0.7, 0.5, 0.12, P['piedra'], sin='Yz')

def ventana(b, w=1.0, h=1.25, c=None, reja=True, post=None, alero=True, luz=True):
    c = c or P['zTeal']
    b.caja(0, -0.04, -0.08, w + 0.26, 0.16, h + 0.18, c, sin='Y')
    b.poli([(-w / 2, -0.125, 0), (w / 2, -0.125, 0), (w / 2, -0.125, h), (-w / 2, -0.125, h)], P['vidrio'], var=0, flag=EM if luz else (0, 0))
    if reja:
        for i in range(4): b.caja(-w / 2 + w * (i + 0.5) / 4, -0.2, 0, 0.055, 0.06, h, P['vela'], sin='YzZ', var=0, den=4)
        b.caja(0, -0.21, h * 0.52, w, 0.05, 0.06, P['vela'], sin='Y', var=0, den=4)
    b.caja(0, -0.16, -0.2, w + 0.44, 0.34, 0.12, P['piedra2'], sin='Y')
    if post:
        for s in (-1, 1):
            with b.en(s * (w / 2 + 0.36), -0.1, 0, rz=s * 14): b.caja(0, 0, 0, w * 0.52, 0.06, h, post, den=4); b.caja(0, -0.04, h * 0.5, w * 0.4, 0.03, 0.06, osc(post, 0.7), sin='Y', den=4)
    if alero:
        q = 0.52; z0, z1 = h + 0.16, h + 0.5; X = w / 2 + 0.34
        b.poli([(-X, -q, z0), (X, -q, z0), (X, 0, z1), (-X, 0, z1)], P['teja'], den=4); b.poli([(-X, 0, z0 - 0.05), (X, 0, z0 - 0.05), (X, -q, z0 - 0.05), (-X, -q, z0 - 0.05)][::1], P['madera2'], den=3)
        b.poli([(-X, -q, z0 - 0.07), (X, -q, z0 - 0.07), (X, -q, z0), (-X, -q, z0)], P['teja3'], den=3)
        for i in range(5): x = -X + 2 * X * (i + 0.5) / 5; b.viga((x, -q, z0 + 0.03), (x, 0, z1 + 0.03), 0.11, P['teja3'], g2=0.08, sin='1b', den=3)

def farolito(b, luces=None):
    """Farol de pared, sale hacia -y."""
    h = P['tinta']; b.viga((0, 0, 0), (0, -0.42, 0.12), 0.06, h, den=4); b.caja(0, -0.46, -0.42, 0.26, 0.26, 0.07, h, den=4)
    b.caja(0, -0.46, -0.35, 0.2, 0.2, 0.32, P['lampara'], sin='zZ', var=0, flag=EM, den=4); b.torno(0, -0.46, -0.03, [(0.22, 0), (0.0, 0.2)], 4, h, suave=False, giro=0.5, den=4)
    if luces is not None: luces.append((b.m[-1] @ np.array([0, -0.6, -0.2, 1]))[:3].tolist() + [0.7])

def farol(b, luces=None, alto=2.7, bandera=None):
    h = P['tinta']; b.torno(0, 0, 0, [(0.26, 0), (0.2, 0.22), (0.075, 0.34), (0.06, alto)], 7, h, den=5)
    z = alto; b.caja(0, 0, z, 0.4, 0.4, 0.07, h, den=4); b.caja(0, 0, z + 0.07, 0.3, 0.3, 0.46, P['lampara'], sin='zZ', var=0, flag=EM, den=4)
    for sx in (-1, 1):
        for sy in (-1, 1): b.caja(sx * 0.16, sy * 0.16, z + 0.07, 0.045, 0.045, 0.46, h, sin='zZ', den=4)
    b.torno(0, 0, z + 0.53, [(0.32, 0), (0.07, 0.24), (0.05, 0.4)], 4, h, suave=False, giro=0.5, den=4)
    if bandera:
        b.viga((0, 0, alto - 0.35), (0.62, 0, alto - 0.35), 0.05, P['madera2'], den=4); y = -0.02
        for s in (1, -1): q = [(0.1, y * s, alto - 1.35), (0.34, y * s, alto - 1.55), (0.58, y * s, alto - 1.35), (0.58, y * s, alto - 0.38), (0.1, y * s, alto - 0.38)]; b.poli(q if s > 0 else q[::-1], bandera, var=0, den=5)
    if luces is not None: luces.append((b.m[-1] @ np.array([0, 0, z + 0.3, 1]))[:3].tolist() + [1.0])

def rosa(b, r, c1=None, c2=None, fondo=None):
    """Rosa de los vientos de la V9 en un disco vertical que mira a -y."""
    n = 16; c1 = c1 or P['oro']; c2 = c2 or P['vela']; fondo = fondo or P['tinta']
    C = lambda q, y: [(q * math.cos(2 * math.pi * i / n), y, q * math.sin(2 * math.pi * i / n)) for i in range(n)]
    b.poli(C(r, -0.1), c1, var=0); b.poli(C(r * 0.84, -0.12), fondo, var=0); o = C(r, -0.1); u = C(r, 0)
    for i in range(n): j = (i + 1) % n; b.poli([o[i], u[i], u[j], o[j]], osc(c1, 0.8), var=0, den=3)
    for k in range(8):
        a = math.pi * k / 4; l = r * (0.76 if k % 2 == 0 else 0.5); g = r * (0.13 if k % 2 == 0 else 0.1); d = (math.cos(a), math.sin(a)); p = (-d[1], d[0])
        b.poli([(p[0] * -g, -0.135, p[1] * -g), (d[0] * l, -0.135, d[1] * l), (p[0] * g, -0.135, p[1] * g)], c1 if k % 2 == 0 else c2, var=0, den=5)

# ------------------------------------------------------------------ casas
def cuerpo(b, w, d, h, cal, zoc, hz=0.9):
    b.caja(0, 0, 0, w, d, h, cal, sin='zZ', var=0.015)
    b.caja(0, 0, -1.7, w + 0.1, d + 0.1, hz + 1.7, zoc, sin='z', var=0.02); b.caja(0, 0, h - 0.22, w + 0.12, d + 0.12, 0.16, mez(cal, P['ocre'], 0.45), sin='', var=0.02, den=5)

def canes(b, w, d, z, paso=1.05):
    n = int(w / paso)
    for s in (-1, 1):
        for i in range(n): b.caja(-w / 2 + w * (i + 0.5) / n, s * (d / 2 + 0.26), z, 0.13, 0.62, 0.15, P['madera2'], den=3, sin='Y' if s < 0 else 'y')

def casa(b, w=9, d=7, h=3.5, cal=None, zoc=None, vanos='v.p.v', lados='v', atras='v', techo=2, r=None, luces=None, puertac=None, vent=None, faro=True, c=None, post=None):
    """vanos: p puerta, v ventana, . vacío; se reparten en el frente."""
    cal = cal or P['cal']; zoc = zoc or P['zTeal']; vent = vent or zoc; r = r or d * 0.27
    cuerpo(b, w, d, h, cal, zoc)
    def pared(L, seq, y, rz, ox=0, oy=0):
        n = len(seq)
        for i, k in enumerate(seq):
            x = -L / 2 + L * (i + 0.5) / n
            if k == 'p':
                with b.en(ox, oy, 0, rz):
                    with b.en(x, y, 0): puerta(b, 1.35, min(2.35, h - 0.7), puertac)
            if k in 'vV':
                with b.en(ox, oy, 0, rz):
                    with b.en(x, y, 1.15): ventana(b, 1.0, min(1.25, h - 2.1), vent, post=post)
            if k == 'f' and luces is not None:
                with b.en(ox, oy, 0, rz):
                    with b.en(x, y, 2.45): farolito(b, luces)
    pared(w, vanos, -d / 2, 0); pared(w, atras, -d / 2, 180); pared(d, lados, -w / 2, 90); pared(d, lados, -w / 2, -90)
    canes(b, w, d, h - 0.16)
    (techo2(b, w, d, h, r, c=c, muro=cal) if techo == 2 else techo4(b, w, d, h, r, c=c))

def balcon(b, w, z, prof=1.15, c=None, n=None):
    """Balcón volado sobre el frente (y=0)."""
    c = c or P['zTeal']; b.caja(0, -prof / 2, z, w, prof, 0.14, P['tabla3'], sin='Y')
    k = n or max(3, int(w / 2.2))
    for i in range(k + 1): x = -w / 2 + 0.07 + (w - 0.14) * i / k; b.caja(x, -prof + 0.07, z + 0.14, 0.12, 0.12, 0.98, c, sin='z', den=4); b.viga((x, 0, z - 0.6), (x, -prof * 0.8, z), 0.1, P['madera2'], den=3)
    b.caja(0, -prof + 0.07, z + 1.08, w, 0.14, 0.1, c, den=4); b.caja(0, -prof + 0.07, z + 0.24, w, 0.08, 0.07, c, den=4)
    m = int(w / 0.3)
    for i in range(m): b.caja(-w / 2 + w * (i + 0.5) / m, -prof + 0.07, z + 0.3, 0.055, 0.055, 0.78, c, sin='zZ', var=0, den=3)
    for s in (-1, 1):
        b.caja(s * (w / 2 - 0.05), -prof / 2, z + 1.08, 0.1, prof, 0.1, c, den=4)
        for i in range(3): b.caja(s * (w / 2 - 0.05), -prof * (i + 0.7) / 3.4, z + 0.14, 0.055, 0.055, 0.94, c, sin='zZ', var=0, den=3)

def arcada(b, w, n, zi, zs, y0, y1, c, gp=0.7, f=0.62):
    """Pórtico de n arcos a lo ancho de x."""
    paso = w / n; q = 9
    for i in range(n + 1):
        x = -w / 2 + paso * i; b.caja(x, (y0 + y1) / 2, 0, gp, y1 - y0, zi, c, sin='z', var=0.015); b.caja(x, (y0 + y1) / 2, 0, gp + 0.16, y1 - y0 + 0.16, 0.5, P['piedra'], sin='z'); b.caja(x, (y0 + y1) / 2, zi - 0.2, gp + 0.18, y1 - y0 + 0.18, 0.2, P['piedra2'], sin='')
    for i in range(n):
        xc = -w / 2 + paso * (i + 0.5); R = (paso - gp) / 2; X = [-R * math.cos(math.pi * j / q) for j in range(q + 1)]; Z = [zi + R * f * math.sin(math.pi * j / q) * 1.25 for j in range(q + 1)]
        car = [b.nueva_carta(), b.nueva_carta()]
        for j in range(q):
            a, c2 = xc + X[j], xc + X[j + 1]; za, zc = Z[j], Z[j + 1]
            b.poli([(a, y0, za), (c2, y0, zc), (c2, y0, zs), (a, y0, zs)], c, var=0, carta=car[0]); b.poli([(c2, y1, zc), (a, y1, za), (a, y1, zs), (c2, y1, zs)], c, var=0, carta=car[1])
            b.poli([(a, y1, za), (c2, y1, zc), (c2, y0, zc), (a, y0, za)], osc(c, 0.95), var=0, den=4)
        for s in (-1, 1): x0 = xc + s * R; x1 = xc + s * paso / 2; l, r = min(x0, x1), max(x0, x1); b.poli([(l, y0, zi), (r, y0, zi), (r, y0, zs), (l, y0, zs)], c, var=0); b.poli([(r, y1, zi), (l, y1, zi), (l, y1, zs), (r, y1, zs)], c, var=0)
        with b.en(xc, y0, zi + R * f * 1.25 + 0.12): b.extruir([(-0.16, -0.14), (0.16, -0.14), (0.22, 0.3), (-0.22, 0.3)], -0.1, 0.02, P['piedra2'])

def cabildo(b, luces=None):
    """Cabildo de dos pisos con pórtico y balcón corrido (recreación)."""
    w, d, h1, h2 = 25, 9, 3.9, 3.5; cal, z = P['crema'], P['zTeal']
    b.caja(0, 1.6, 0, w, d - 3.2, h1 + h2, cal, sin='z', var=0.015); b.caja(0, 1.6, 0, w + 0.1, d - 3.1, 0.8, z, sin='z')
    b.caja(0, -d / 2 + 1.55, 0, w + 1.2, 4.3, 0.22, P['piedra2'], sin='z'); b.caja(0, -d / 2 - 0.95, 0, 9, 0.9, 0.12, P['piedra'], sin='z')
    with b.en(0, 0, 0.2): arcada(b, w - 0.6, 7, 2.35, h1 - 0.2, -d / 2, -d / 2 + 0.75, P['cal'])
    b.poli([(-w / 2, -d / 2 + 0.7, h1 - 0.02), (-w / 2, 0, h1 - 0.02), (w / 2, 0, h1 - 0.02), (w / 2, -d / 2 + 0.7, h1 - 0.02)], P['madera'], den=4)
    for i in range(12): b.caja(-w / 2 + 1 + i * 2.1, -d / 2 + 2.1, h1 - 0.24, 0.18, 2.8, 0.2, P['madera2'], sin='Z', den=3)
    b.caja(0, -d / 2 + 1.55, h1, w + 0.3, 3.5, 0.2, P['tabla3'], sin='', den=5)
    for i in range(7):
        x = -w / 2 + 0.3 + (w - 0.6) * (i + 0.5) / 7
        with b.en(x, -1.3, 0.2):
            if i == 3: puerta(b, 2.1, 2.7, P['madera'])
            elif i % 2 == 1: puerta(b, 1.3, 2.35, P['madera2'])
            else:
                with b.en(0, 0, 1.0): ventana(b, 1.15, 1.35, z, alero=False)
        with b.en(x, -1.3, h1 + 0.2): puerta(b, 1.25, 2.35, P['zTeal'] if i % 2 else P['zAzul'])
    with b.en(0, -d / 2 + 0.9, 0): balcon(b, w + 0.2, h1 + 0.06, 1.15, P['zTeal'], n=14)
    for i in range(8): x = -w / 2 + 0.25 + (w - 0.5) * i / 7; b.caja(x, -d / 2 + 0.6, h1 + 0.2, 0.2, 0.2, h2 - 0.35, P['madera'], sin='zZ', den=5); b.caja(x, -d / 2 + 0.6, h1 + h2 - 0.42, 0.62, 0.24, 0.18, P['madera2'], den=4)
    b.caja(0, -d / 2 + 0.6, h1 + h2 - 0.24, w + 0.2, 0.26, 0.24, P['madera2'], den=5)
    for s in (-1, 1):
        for zz in (1.2, h1 + 1.2):
            with b.en(0, 0, 0, s * 90):
                with b.en(s * 1.6, -w / 2, zz): ventana(b, 1.1, 1.3, z, alero=zz > 3)
    with b.en(0, 0.15, h1 + h2): techo4(b, w, d - 0.4, 0, 2.5, al=0.75)
    # frontón con la rosa y asta
    with b.en(0, -d / 2 + 0.2, h1 + h2 - 0.35):
        b.extruir([(-2.7, 0), (2.7, 0), (2.7, 0.75), (1.75, 0.95), (1.25, 1.9), (0, 2.45), (-1.25, 1.9), (-1.75, 0.95), (-2.7, 0.75)], 0, 0.75, P['cal'], cl=P['piedra2'])
        with b.en(0, 0, 1.05): rosa(b, 0.78)
        b.viga((0, 0.35, 2.4), (0, 0.35, 6.1), 0.11, P['madera2'], den=5); b.bola(0, 0.35, 6.18, 0.13, P['oro'], n=6, m=4, den=4)
        for s in (-1, 1): b.bola(s * 2.35, 0.35, 0.98, 0.24, P['piedra2'], n=7, m=5, den=4)
    for i in (1, 2, 5, 6):
        x = -w / 2 + 0.3 + (w - 0.6) * i / 7
        with b.en(x, -d / 2 - 0.05, 2.35): farolito(b, luces)
    for x in (-6.6, 6.6):   # pendones
        for s in (1, -1): q = [(x - 0.55, -d / 2 - 0.27 - 0.02 * s, 1.55), (x, -d / 2 - 0.27 - 0.02 * s, 1.2), (x + 0.55, -d / 2 - 0.27 - 0.02 * s, 1.55), (x + 0.55, -d / 2 - 0.27 - 0.02 * s, 3.85), (x - 0.55, -d / 2 - 0.27 - 0.02 * s, 3.85)]; b.poli(q if s > 0 else q[::-1], P['zVino'], var=0)
        with b.en(x, -d / 2 - 0.25, 2.75): rosa(b, 0.36, fondo=P['zVino'])

def catedral(b, luces=None):
    c = P['vela']; w, L, h = 11, 21, 7.2
    b.caja(0, 0, 0, w, L, h, c, sin='zZ', var=0.01); b.caja(0, 0, 0, w + 0.14, L + 0.14, 0.75, P['piedra'], sin='z')
    with b.en(0, 0, 0, 90): techo2(b, L, w, h, 2.5, al=0.45, ax=0.1, muro=c)
    for s in (-1, 1):
        for i in range(4):
            y = -L / 2 + 3.8 + i * 4.6; b.caja(s * (w / 2 + 0.45), y, 0, 0.95, 0.95, h * 0.72, c, sin='zZ', var=0.01); q = h * 0.72; x = s * (w / 2 + 0.45)
            b.poli([(x - 0.475, y - 0.475, q), (x + 0.475, y - 0.475, q), (x + 0.475, y + 0.475, q), (x - 0.475, y + 0.475, q)], P['piedra2'])
            if i < 3:
                with b.en(0, 0, 0, s * 90):
                    with b.en(s * (y + 2.3), -w / 2, 4.1): ventana(b, 0.95, 1.6, P['piedra2'], reja=False, alero=False)
    # fachada escalonada
    F = -L / 2
    with b.en(0, F, 0):
        b.extruir([(-6.1, 0), (6.1, 0), (6.1, 7.6), (4.6, 7.9), (3.9, 9.3), (2.3, 9.7), (1.5, 11.0), (0, 11.7), (-1.5, 11.0), (-2.3, 9.7), (-3.9, 9.3), (-4.6, 7.9), (-6.1, 7.6)], -0.8, 0.15, c, cl=P['piedra2'], var=0.01)
        for z, a in ((4.9, 12.5), (7.55, 9.6)): b.caja(0, -0.95, z, a, 0.35, 0.28, P['piedra2'], sin='Y')
        for x in (-5.3, -2.6, 2.6, 5.3): b.caja(x, -0.92, 0, 0.75, 0.3, 4.9, P['cal'], sin='Yz', var=0.01); b.caja(x, -0.98, 0, 0.95, 0.42, 0.6, P['piedra2'], sin='Yz'); b.caja(x, -0.98, 4.55, 0.95, 0.42, 0.35, P['piedra2'], sin='Y')
        with b.en(0, -0.8, 0.15):   # portal con arco
            n = 10; R = 1.35; A = [(R * math.cos(math.pi * i / n), 2.7 + R * math.sin(math.pi * i / n)) for i in range(n + 1)]; b.extruir([(-R, 0), (R, 0)] + A, -0.14, 0, P['madera'], cl=P['piedra2'])
            for i in range(n):
                a0, a1 = math.pi * i / n, math.pi * (i + 1) / n; q = 1.72; b.extruir([(R * math.cos(a0), 2.7 + R * math.sin(a0)), (q * math.cos(a0), 2.7 + q * math.sin(a0)), (q * math.cos(a1), 2.7 + q * math.sin(a1)), (R * math.cos(a1), 2.7 + R * math.sin(a1))], -0.3, 0, P['piedra2'], den=5)
            for s in (-1, 1): b.caja(s * 1.54, -0.15, 0, 0.38, 0.32, 2.7, P['piedra2'], sin='Yz')
            for x in (-0.68, 0, 0.68): b.caja(x, -0.17, 0, 0.06, 0.05, 3.7 if x == 0 else 3.4, osc(P['madera'], 0.6), sin='YzZ', var=0, den=4)
            for z in (0.7, 1.5, 2.3): b.caja(0, -0.18, z, 2.4, 0.05, 0.08, P['tinta2'], sin='Y', var=0, den=4)
        for i in range(3): b.caja(0, -1.7 + i * 0.32, i * 0.1, 7 - i, 1.7 - i * 0.5, 0.1, P['piedra2'], sin='z')
        with b.en(0, -0.82, 6.25):   # óculo
            n = 14
            for q, y, k in ((0.95, -0.1, P['piedra2']), (0.68, -0.14, P['vidrio'])): b.poli([(q * math.cos(2 * math.pi * i / n), y, q * math.sin(2 * math.pi * i / n)) for i in range(n)], k, var=0, flag=EM if q < 0.8 else (0, 0))
            for a in (0, 90): b.caja(0, -0.17, -0.03 if a == 0 else -0.66, 1.34 if a == 0 else 0.07, 0.05, 0.07 if a == 0 else 1.32, P['piedra2'], sin='Y', var=0, den=4)
        for x in (-4, 4): b.caja(x, -0.86, 5.5, 1.1, 0.16, 1.5, P['piedra2'], sin='Y'); b.poli([(x - 0.4, -0.96, 5.6), (x + 0.4, -0.96, 5.6), (x + 0.4, -0.96, 6.8), (x - 0.4, -0.96, 6.8)], osc(P['celeste'], 0.7), var=0)
        b.viga((0, -0.35, 11.6), (0, -0.35, 13.2), 0.14, P['tinta'], den=5); b.viga((-0.45, -0.35, 12.7), (0.45, -0.35, 12.7), 0.13, P['tinta'], den=5)
    # torre campanario
    with b.en(-7.7, F + 1.9, 0):
        b.caja(0, 0, 0, 4.6, 4.6, 10.6, c, sin='zZ', var=0.01); b.caja(0, 0, 0, 4.8, 4.8, 0.8, P['piedra'], sin='z')
        for z in (5, 10.4): b.caja(0, 0, z, 5.0, 5.0, 0.3, P['piedra2'])
        with b.en(0, -2.3, 1.0): ventana(b, 0.8, 1.3, P['piedra2'], alero=False)
        with b.en(0, -2.3, 6.4): ventana(b, 0.8, 1.6, P['piedra2'], alero=False)
        for rz in (0, 90, 180, 270):
            with b.en(0, 0, 10.7, rz): arcada1(b, 4.3, 1.9, 3.3, -2.15, -1.75, c)
        b.poli([(-1.8, -1.8, 10.72), (1.8, -1.8, 10.72), (1.8, 1.8, 10.72), (-1.8, 1.8, 10.72)], P['piedra'], den=4)
        b.torno(0, 0, 11.7, [(0.72, 0), (0.66, 0.18), (0.45, 0.8), (0.3, 1.1), (0.0, 1.2)], 9, P['oro2'], den=5); b.viga((-2, 0, 13.0), (2, 0, 13.0), 0.18, P['madera2'], den=4)
        b.caja(0, 0, 14.0, 4.9, 4.9, 0.3, P['piedra2']); b.torno(0, 0, 14.3, [(2.1, 0), (2.05, 0.7), (1.7, 1.5), (1.05, 2.15), (0.3, 2.45), (0.22, 2.9), (0, 3.0)], 12, P['teja'], den=6)
        for sx in (-1, 1):
            for sy in (-1, 1): b.torno(sx * 2.1, sy * 2.1, 14.3, [(0.3, 0), (0.24, 0.5), (0, 1.15)], 6, P['piedra2'], den=4)
        b.viga((0, 0, 17.2), (0, 0, 18.4), 0.11, P['tinta'], den=4); b.viga((-0.36, 0, 18.0), (0.36, 0, 18.0), 0.1, P['tinta'], den=4)
    with b.en(0, L / 2 - 4.6, h + 1.2): b.torno(0, 0, 0, [(3.5, 0), (3.5, 1.6)], 12, c, tapa=False, suave=False); b.torno(0, 0, 1.6, [(3.75, 0), (3.75, 0.25), (3.3, 0.35), (2.9, 1.4), (1.9, 2.35), (0.6, 2.85), (0.5, 3.5), (0, 3.7)], 14, P['teja'], den=6)
    for s in (-1, 1):
        with b.en(s * 3.95, F - 0.98, 2.7): farolito(b, luces)

def arcada1(b, w, zi, zs, y0, y1, c, gp=1.05):
    """Un solo arco (campanario)."""
    q = 8; R = (w - 2 * gp) / 2
    for s in (-1, 1): b.caja(s * (w / 2 - gp / 2), (y0 + y1) / 2, 0, gp, y1 - y0, zs, c, sin='zZ', var=0.01)
    for j in range(q):
        a0, a1 = math.pi * (1 - j / q), math.pi * (1 - (j + 1) / q); x0, x1 = R * math.cos(a0), R * math.cos(a1); z0, z1 = zi + R * math.sin(a0), zi + R * math.sin(a1)
        b.poli([(x0, y0, z0), (x1, y0, z1), (x1, y0, zs), (x0, y0, zs)], c, var=0, den=5); b.poli([(x1, y1, z1), (x0, y1, z0), (x0, y1, zs), (x1, y1, zs)], c, var=0, den=4); b.poli([(x0, y1, z0), (x1, y1, z1), (x1, y0, z1), (x0, y0, z0)], c, var=0, den=4)

def aduana(b, luces=None):
    """Casa de aduana con mirador (recreación)."""
    w, d, h = 13, 11, 6.6; cal, z = P['cal'], P['zAzul']
    cuerpo(b, w, d, h, cal, z, 1.0); b.caja(0, 0, 3.3, w + 0.14, d + 0.14, 0.18, P['piedra2'])
    for i, x in enumerate((-4.4, 0, 4.4)):
        with b.en(x, -d / 2, 0): puerta(b, 1.9 if i == 1 else 1.4, 2.6 if i == 1 else 2.3, P['madera'])
        with b.en(x, -d / 2, 3.65): puerta(b, 1.2, 2.2, z)
    with b.en(0, -d / 2, 0): balcon(b, 11.4, 3.5, 1.2, z)
    for s in (-1, 1):
        for y in (-2.8, 0.8, 3.6):
            for zz in (1.2, 4.4):
                with b.en(0, 0, 0, s * 90):
                    with b.en(s * y, -w / 2, zz): ventana(b, 1.0, 1.25, z, alero=zz > 3)
    with b.en(0, 0, h): techo4(b, w, d, 0, 2.2)
    with b.en(3.4, 1.6, h + 0.8):
        b.caja(0, 0, 0, 4, 4, 3.0, cal, sin='z', var=0.01); b.caja(0, 0, 2.8, 4.3, 4.3, 0.22, P['piedra2'])
        for rz in (0, 90, 180, 270):
            with b.en(0, 0, 0, rz):
                with b.en(0, -2, 1.15): ventana(b, 1.5, 1.2, z, reja=False, alero=False)
        with b.en(0, 0, 3.0): techo4(b, 4, 4, 0, 1.5, al=0.5)
    for x in (-2.3, 2.3):
        with b.en(x, -d / 2, 2.6): farolito(b, luces)

def torre_correo(b, luces=None):
    """Baluarte del Correo de la V9, rehecho con menos piezas."""
    pz = [P['piedra2'], P['piedra2'], P['cal'], P['piedra'], P['piedra3']]
    b.caja(0, 0, 0, 5.6, 5.6, 0.5, P['tinta2'], sin='z'); z = 0.5
    for f in range(8):
        n = 4
        for rz in (0, 90, 180, 270):
            with b.en(0, 0, 0, rz):
                ds = 0.32 if f % 2 else 0; A = -2.55; cortes = [A] + [A + 5.1 * (i + 0.5 + ds) / n for i in range(n - 1)] + [2.55]
                for i in range(n): u, v = cortes[i], cortes[i + 1]; q = 0.06 if b.rnd.random() < 0.35 else 0.0; b.caja((u + v) / 2, -2.5 - q / 2, z, v - u - 0.05, 0.16 + q, 0.56, b.rnd.choice(pz), sin='Y', den=6)
        z += 0.6
    b.caja(0, 0, 0.4, 4.95, 4.95, 5.0, P['piedra'], sin='zZ'); b.caja(0, 0, 5.3, 6.0, 6.0, 0.4, P['piedra2'])
    for sx in (-1, 1):
        for sy in (-1, 1): b.caja(sx * 2.55, sy * 2.55, 5.7, 0.95, 0.95, 0.8, P['piedra2'], sin='z'); b.bola(sx * 2.55, sy * 2.55, 6.68, 0.26, P['oro'], n=7, m=5, den=4)
    b.caja(0, 0, 5.7, 3.7, 3.7, 2.5, P['cal'], sin='zZ', var=0.01)
    for sx in (-1, 1):
        for sy in (-1, 1): b.caja(sx * 1.85, sy * 1.85, 5.7, 0.24, 0.24, 2.6, P['madera2'], sin='zZ', den=5)
    for rz in (0, 90, 180, 270):
        with b.en(0, 0, 0, rz):
            with b.en(0, -1.86, 6.35): ventana(b, 1.35, 1.35, P['tinta2'], alero=False)
    with b.en(0, 0, 8.3): techo4(b, 3.9, 3.9, 0, 2.5, al=1.0)
    with b.en(0, -2.6, 0.5):   # puerta con arco
        n = 9; R = 0.85; A = [(R * math.cos(math.pi * i / n), 1.75 + R * math.sin(math.pi * i / n)) for i in range(n + 1)]; b.extruir([(-R, 0), (R, 0)] + A, -0.16, 0, P['madera'])
        for i in range(n): a0, a1 = math.pi * i / n, math.pi * (i + 1) / n; q = 1.18; b.extruir([(R * math.cos(a0), 1.75 + R * math.sin(a0)), (q * math.cos(a0), 1.75 + q * math.sin(a0)), (q * math.cos(a1), 1.75 + q * math.sin(a1)), (R * math.cos(a1), 1.75 + R * math.sin(a1))], -0.28, 0, P['vela'], den=5)
        for s in (-1, 1): b.caja(s * 1.02, -0.14, 0, 0.34, 0.3, 1.75, P['vela'], sin='Yz')
        for zz in (0.5, 1.6): b.caja(0, -0.19, zz, 1.6, 0.06, 0.12, P['tinta'], sin='Y', den=4)
        with b.en(0, -0.16, 1.2): rosa(b, 0.24)
        for s in (-1, 1):
            with b.en(s * 1.62, -0.05, 2.25): farolito(b, luces)
    with b.en(0, -2.72, 0):
        for s in (1, -1): q = [(-0.75, -0.02 * s, 3.3), (0, -0.02 * s, 2.9), (0.75, -0.02 * s, 3.3), (0.75, -0.02 * s, 5.2), (-0.75, -0.02 * s, 5.2)]; b.poli(q if s > 0 else q[::-1], P['zAzul'], var=0)
        with b.en(0, 0.02, 4.3): rosa(b, 0.55)
    b.viga((0, 0, 10.6), (0, 0, 13.6), 0.11, P['madera2'], den=5); b.bola(0, 0, 13.7, 0.14, P['oro'], n=6, m=4, den=4)

# ------------------------------------------------------------------ Mamatoco y fuerte
def cono_paja(b, r, z, alto, n=18, capas=3, aplast=1.0):
    car = [b.nueva_carta() for _ in range(4)]
    for k in range(capas):
        r0 = r * (1 - k / capas) * 1.0 + 0.16; r1 = r * (1 - (k + 1) / capas); z0 = z + alto * k / capas - 0.12; z1 = z + alto * (k + 1) / capas + 0.1
        if k == capas - 1: r1 = 0
        A = [(r0 * (1 + b.rnd.uniform(-0.03, 0.05)) * math.cos(2 * math.pi * i / n), r0 * aplast * (1 + b.rnd.uniform(-0.03, 0.05)) * math.sin(2 * math.pi * i / n), z0 - b.rnd.uniform(0, 0.16)) for i in range(n)]
        B = [(r1 * math.cos(2 * math.pi * i / n), r1 * aplast * math.sin(2 * math.pi * i / n), z1) for i in range(n)]
        for i in range(n):
            j = (i + 1) % n; c = b._c(b.rnd.choice([P['paja'], P['paja'], P['paja3'], P['paja2']]), 0.05); cc = [osc(c, 0.82), osc(c, 0.82), c, c]
            b.poli([A[i], A[j], B[j], B[i]] if r1 > 0 else [A[i], A[j], B[i]], cc[:4 if r1 > 0 else 3], den=5); b.poli([A[j], A[i], (A[i][0] * 0.86, A[i][1] * 0.86, A[i][2] + 0.12), (A[j][0] * 0.86, A[j][1] * 0.86, A[j][2] + 0.12)], P['paja2'], den=2.5)
    b.torno(0, 0, z + alto - 0.05, [(0.34, 0), (0.2, 0.25), (0.24, 0.4), (0, 0.62)], 7, P['paja2'], den=4)

def bohio(b, r=2.7, h=2.0, alto=2.9, puerta_a=-90):
    n = 14; c = P['barro']; ang = [2 * math.pi * i / n for i in range(n)]
    ip = int(round((puerta_a % 360) / 360 * n)) % n
    for i in range(n):
        a0, a1 = 2 * math.pi * (i - 0.5) / n, 2 * math.pi * (i + 0.5) / n; p0, p1 = (r * math.cos(a0), r * math.sin(a0)), (r * math.cos(a1), r * math.sin(a1)); cc = b._c(c, 0.05)
        if i == ip: q = 0.9; b.poli([(p0[0] * q, p0[1] * q, 0), (p1[0] * q, p1[1] * q, 0), (p1[0] * q, p1[1] * q, h), (p0[0] * q, p0[1] * q, h)], P['vidrio'], var=0, flag=EM)
        else: b.poli([(p0[0], p0[1], -0.6), (p1[0], p1[1], -0.6), (p1[0], p1[1], h), (p0[0], p0[1], h)], [osc(cc, 0.74)] * 2 + [cc] * 2, den=6)
        b.viga((p0[0] * 1.02, p0[1] * 1.02, 0), (p0[0] * 1.02, p0[1] * 1.02, h + 0.1), 0.15, P['tronco2'], sin='01', den=4)
    cono_paja(b, r + 1.05, h - 0.15, alto)

def rancho(b, w=5, d=3.6, h=2.2):
    """Enramada abierta con techo de palma a cuatro aguas."""
    for x in (-w / 2, 0, w / 2):
        for y in (-d / 2, d / 2): b.viga((x, y, 0), (x * 0.98, y * 0.98, h + 0.1), 0.17, P['tronco2'], sin='01', den=4)
    X, Y, T = w / 2 + 0.7, d / 2 + 0.7, h + 1.7
    for k in range(3):
        a, c = k / 3, (k + 1) / 3; z0, z1 = h - 0.15 + 1.7 * a, h + 1.7 * c + 0.06; f = lambda t: (X * (1 - t) + (w / 2 - d / 2 + 0.3) * t, Y * (1 - t))
        (x0, y0), (x1, y1) = f(a * 0.96), f(c)
        for A, B, C, D in (((-x0, -y0), (x0, -y0), (x1, -y1), (-x1, -y1)), ((x0, y0), (-x0, y0), (-x1, y1), (x1, y1)), ((x0, -y0), (x0, y0), (x1, y1), (x1, -y1)), ((-x0, y0), (-x0, -y0), (-x1, -y1), (-x1, y1))):
            m = 7
            for i in range(m):
                t0, t1 = i / m, (i + 1) / m; L = lambda U, V, t: (U[0] + (V[0] - U[0]) * t, U[1] + (V[1] - U[1]) * t); c0 = b._c(b.rnd.choice([P['paja'], P['paja3'], P['paja2']]), 0.05); a0, a1, d0, d1 = L(A, B, t0), L(A, B, t1), L(D, C, t0), L(D, C, t1); j = b.rnd.uniform(0, 0.12)
                b.poli([(*a0, z0 - j), (*a1, z0 - j), (*d1, z1), (*d0, z1)], [osc(c0, 0.84)] * 2 + [c0] * 2, den=5)
    b.poli([(-X, -Y, h - 0.16), (-X, Y, h - 0.16), (X, Y, h - 0.16), (X, -Y, h - 0.16)], P['paja2'], den=3)

def capilla(b):
    b.caja(0, 0, 0, 4.4, 7, 3.2, P['vela'], sin='zZ', var=0.01); b.caja(0, 0, -1.4, 4.5, 7.1, 1.9, P['barro2'], sin='z')
    with b.en(0, 0, 0, 90): techo2(b, 7, 4.4, 3.2, 1.7, al=0.5, muro=P['vela'])
    with b.en(0, -3.5, 0):
        b.extruir([(-2.4, 0), (2.4, 0), (2.4, 3.7), (1.2, 4.4), (1.0, 6.3), (0, 7.0), (-1.0, 6.3), (-1.2, 4.4), (-2.4, 3.7)], -0.5, 0.1, P['vela'], cl=P['piedra2'], var=0.01)
        with b.en(0, -0.5, 0): puerta(b, 1.4, 2.4, P['zVino'])
        b.poli([(-0.42, -0.52, 4.6), (0.42, -0.52, 4.6), (0.42, -0.52, 5.7), (-0.42, -0.52, 5.7)], P['vidrio'], var=0); b.torno(0, -0.6, 4.75, [(0.32, 0), (0.26, 0.15), (0.16, 0.5), (0, 0.62)], 8, P['oro2'], den=4)
        b.viga((0, -0.2, 6.9), (0, -0.2, 7.9), 0.09, P['tinta'], den=4); b.viga((-0.28, -0.2, 7.55), (0.28, -0.2, 7.55), 0.08, P['tinta'], den=4)

def canon(b):
    with b.en(0, 0, 0.72, rx=90 - 6): b.torno(0, 0, -0.75, [(0.0, 0), (0.24, 0.05), (0.25, 0.5), (0.2, 1.3), (0.17, 1.95), (0.22, 2.02), (0.22, 2.15), (0.11, 2.15), (0.1, 1.9)], 9, P['hierro'], tapa=False, den=5)
    for s in (-1, 1): b.caja(s * 0.3, 0.15, 0.2, 0.1, 1.5, 0.42, P['madera'], den=5)
    for y in (-0.4, 0.6):
        for s in (-1, 1):
            with b.en(s * 0.46, y, 0.24, ry=90): b.cil(0, 0, -0.06, 0.24, 0.12, 9, P['madera2'], suave=False, fondo=True, den=4)

def garita(b):
    b.torno(0, 0, 0, [(0.95, 0), (1.05, 0.3), (0.95, 0.45), (0.95, 2.2), (1.15, 2.35), (1.1, 2.55), (0.85, 3.1), (0.35, 3.55), (0.12, 3.65), (0.12, 3.95), (0, 4.05)], 10, P['piedra2'], den=6)
    for a in (-90, 0, 180): r = math.radians(a); b.caja(0.95 * math.cos(r), 0.95 * math.sin(r), 1.1, 0.26, 0.26, 0.75, P['vidrio'], sin='zZ', den=4)

# ------------------------------------------------------------------ plantas
def palma(b, alto=6.5, inc=0.9, hojas=9, esc=1.0, coco=True):
    rz = b.rnd.uniform(0, 360)
    with b.en(0, 0, 0, rz, esc):
        n = 7; seg = 6; pr = []; cz = lambda t: (inc * t * t, 0.18 * math.sin(t * 3), alto * t)
        R = [(0.3 if t == 0 else 0.24 - 0.09 * t / seg) for t in range(seg + 1)]; car = [b.nueva_carta(), b.nueva_carta()]
        o = []
        for t in range(seg + 1): x, y, z = cz(t / seg); o.append(b.pts([(x + R[t] * math.cos(2 * math.pi * i / n), y + R[t] * math.sin(2 * math.pi * i / n), z) for i in range(n)]))
        for t in range(seg):
            c = P['tronco'] if t % 2 else mez(P['tronco'], P['tronco2'], 0.5); w0, w1 = 0.35 * (t / seg) ** 2, 0.35 * ((t + 1) / seg) ** 2
            for i in range(n): j = (i + 1) % n; b.cara((o[t] + i, o[t] + j, o[t + 1] + j, o[t + 1] + i), c, car[i * 2 // n], suave=True, den=5, flag=vv(w0, w0, w1, w1))
        X, Y, Z = cz(1); b.bola(X, Y, Z, 0.32, P['hoja3'], n=6, m=4, flag=(90, 0), den=3)
        for h in range(hojas):
            a = 2 * math.pi * (h + b.rnd.uniform(-0.2, 0.2)) / hojas; L = b.rnd.uniform(2.5, 3.2); caida = b.rnd.uniform(0.9, 1.9) if h % 3 else b.rnd.uniform(-0.1, 0.6); c = b.rnd.choice([P['hoja'], P['hoja3'], P['hoja2'], P['hoja']]); d = (math.cos(a), math.sin(a)); p = (-d[1], d[0]); S = 5; W = [0.16, 0.5, 0.62, 0.52, 0.3, 0.02]; eje = []
            for k in range(S + 1): t = k / S; eje.append((X + d[0] * L * t, Y + d[1] * L * t, Z + 0.16 + 0.75 * math.sin(t * 2.2) - caida * t * t))
            for k in range(S):
                (x0, y0, z0), (x1, y1, z1) = eje[k], eje[k + 1]; w0, w1 = W[k], W[k + 1]; f0, f1 = 0.35 + 0.65 * k / S, 0.35 + 0.65 * (k + 1) / S; cc = osc(c, 0.86 + 0.26 * k / S)
                for s in (1, -1):
                    q = [(x0, y0, z0), (x0 + p[0] * w0 * s, y0 + p[1] * w0 * s, z0 - w0 * 0.42), (x1 + p[0] * w1 * s, y1 + p[1] * w1 * s, z1 - w1 * 0.42), (x1, y1, z1)]
                    if s > 0: q = q[::-1]
                    b.poli(q, cc if s > 0 else osc(cc, 0.93), var=0.03, den=3.2, flag=vv(*( [f0, f0, f1, f1] if s < 0 else [f1, f1, f0, f0])), dob=True)
        if coco:
            for i in range(3): a = 2.1 * i + 0.4; b.bola(X + 0.3 * math.cos(a), Y + 0.3 * math.sin(a), Z - 0.2, 0.19, P['coco'], n=5, m=3, den=3, flag=(90, 0))

def arbol_lejos(b, alto=5, r=2.4):
    """Árbol barato para el piedemonte."""
    cs = [P['hoja'], P['hoja2'], P['hoja3']]; b.torno(0, 0, 0, [(0.34, 0), (0.22, alto * 0.75)], 5, P['tronco'], tapa=False, den=4); b.bola(0, 0, alto + r * 0.12, r * 0.74, cs[0], n=7, m=4, ruido=0.12, apl=0.72, den=3, flag=(30, 0))
    for i in range(3): a = 2.1 * i + b.rnd.uniform(-0.3, 0.3); q = r * 0.62; b.bola(q * math.cos(a), q * math.sin(a), alto * b.rnd.uniform(0.82, 0.98), r * b.rnd.uniform(0.46, 0.58), b.rnd.choice(cs), n=6, m=4, ruido=0.14, apl=0.72, den=3, flag=(30, 0))

def arbol(b, alto=5, r=2.4, c=None, tronco=0.34, n=7, flores=None):
    cs = c or [P['hoja'], P['hoja2'], P['hoja3']]; b.torno(0, 0, 0, [(tronco * 1.7, 0), (tronco * 1.1, 0.5), (tronco * 0.85, alto * 0.45), (tronco * 0.65, alto * 0.75)], 8, P['tronco'], tapa=False, den=5)
    for a in (20, 150, 265): q = math.radians(a + b.rnd.uniform(-20, 20)); b.viga((0, 0, alto * 0.45), (r * 0.6 * math.cos(q), r * 0.6 * math.sin(q), alto * 0.8), tronco * 0.6, P['tronco2'], sin='01', den=4)
    b.bola(0, 0, alto + r * 0.18, r * 0.72, cs[0], n=9, m=6, ruido=0.12, apl=0.72, den=4, flag=(36, 0))
    for i in range(n):
        a = 2 * math.pi * i / n + b.rnd.uniform(-0.25, 0.25); q = r * b.rnd.uniform(0.55, 0.72); z = alto * b.rnd.uniform(0.82, 1.0); rr = r * b.rnd.uniform(0.42, 0.56)
        b.bola(q * math.cos(a), q * math.sin(a), z, rr, b.rnd.choice(cs), n=8, m=5, ruido=0.14, apl=0.72, den=4, flag=(36, 0))
        if flores:
            for _ in range(3): u = b.rnd.uniform(0, 6.28); b.bola(q * math.cos(a) + rr * 0.8 * math.cos(u), q * math.sin(a) + rr * 0.8 * math.sin(u), z + rr * 0.4, 0.16, flores, n=5, m=3, den=2.5, suave=False, flag=(36, 0))

def arbusto(b, r=0.7, c=None, flor=None):
    for i in range(3): a = 2.1 * i + b.rnd.random(); q = r * 0.42; b.bola(q * math.cos(a), q * math.sin(a), r * b.rnd.uniform(0.35, 0.55), r * b.rnd.uniform(0.55, 0.78), c or b.rnd.choice([P['hoja'], P['hoja2'], P['hoja4'], P['hoja3']]), n=7, m=5, ruido=0.12, apl=0.85, den=4, flag=(20, 0))
    if flor:
        for i in range(7): a = b.rnd.uniform(0, 6.28); z = b.rnd.uniform(0.35, 0.95); q = r * 0.95 * math.sqrt(max(0.1, 1 - (z - 0.4) ** 2)); b.bola(q * math.cos(a), q * math.sin(a), r * z, 0.11, flor, n=5, m=3, suave=False, den=2.5, flag=(20, 0))

def matojo(b, r=0.5, n=6, c=None, alto=0.8, flor=None):
    """Mata de hojas en espada."""
    for i in range(n):
        a = 2 * math.pi * i / n + b.rnd.uniform(-0.3, 0.3); h = alto * b.rnd.uniform(0.7, 1.15); d = (math.cos(a), math.sin(a)); p = (-d[1], d[0]); w = 0.1; cc = c or b.rnd.choice([P['hoja'], P['hoja2'], P['hoja4'], P['hoja3']]); q = [(p[0] * w, p[1] * w, 0), (-p[0] * w, -p[1] * w, 0), (d[0] * r * 0.6 - p[0] * w * 0.9, d[1] * r * 0.6 - p[1] * w * 0.9, h * 0.75), (d[0] * r * 0.6 + p[0] * w * 0.9, d[1] * r * 0.6 + p[1] * w * 0.9, h * 0.75)]
        b.poli(q, [osc(cc, 0.75)] * 2 + [cc] * 2, den=3, flag=vv(0, 0, 0.3, 0.3), dob=True); b.poli([q[3], q[2], (d[0] * r, d[1] * r, h)], osc(cc, 1.08), den=3, flag=vv(0.3, 0.3, 0.5), dob=True)
    if flor: b.bola(0, 0, alto * 0.95, 0.15, flor, n=6, m=4, suave=False, den=3, flag=(60, 0)); b.viga((0, 0, 0), (0, 0, alto * 0.9), 0.04, P['hoja3'], sin='01', den=3)

def platano(b, alto=2.0):
    b.torno(0, 0, 0, [(0.17, 0), (0.13, alto)], 6, P['hoja4'], tapa=False, den=4)
    for i in range(7):
        a = 2 * math.pi * i / 7 + b.rnd.uniform(-0.2, 0.2); L = b.rnd.uniform(1.3, 1.9); d = (math.cos(a), math.sin(a)); p = (-d[1], d[0]); c = b.rnd.choice([P['hoja2'], P['hoja'], P['hoja4']]); W = [0.06, 0.32, 0.34, 0.05]; E = [(d[0] * L * t, d[1] * L * t, alto + 0.95 * math.sin(t * 2.5) - 0.5 * t * t) for t in (0, 0.35, 0.72, 1)]
        for k in range(3):
            for s in (1, -1):
                q = [E[k], tuple(E[k][j] + (p[j] * W[k] * s if j < 2 else -0.08) for j in range(3)), tuple(E[k + 1][j] + (p[j] * W[k + 1] * s if j < 2 else -0.08) for j in range(3)), E[k + 1]]; f0, f1 = 0.1 + 0.16 * k, 0.1 + 0.16 * (k + 1)
                b.poli(q if s < 0 else q[::-1], osc(c, 0.9 + 0.06 * k) if s > 0 else osc(c, 0.84 + 0.06 * k), den=3, flag=vv(*([f0, f0, f1, f1] if s < 0 else [f1, f1, f0, f0])), dob=True)

def maiz(b):
    h = b.rnd.uniform(1.5, 1.9); b.viga((0, 0, 0), (0, 0, h), 0.07, P['hoja4'], sin='01', den=3)
    for i in range(4): a = 1.6 * i + b.rnd.random(); z = 0.35 + 0.3 * i; d = (math.cos(a), math.sin(a)); p = (-d[1] * 0.07, d[0] * 0.07); b.poli([(p[0], p[1], z), (-p[0], -p[1], z), (d[0] * 0.55, d[1] * 0.55, z + 0.22)], P['hoja2'], den=3, flag=vv(0.1, 0.1, 0.35), dob=True)
    b.torno(0.08, 0, h * 0.55, [(0.05, 0), (0.09, 0.12), (0, 0.38)], 5, P['oro2'], den=3); b.torno(0, 0, h, [(0.06, 0), (0, 0.3)], 4, P['paja'], den=3)

def cardon(b, alto=3.2):
    for k, (x, y, h, r) in enumerate([(0, 0, alto, 0.22), (0.62, 0.1, alto * 0.7, 0.17), (-0.55, 0.2, alto * 0.62, 0.17), (0.1, -0.5, alto * 0.5, 0.15)]):
        z = 0 if k == 0 else alto * 0.18; b.torno(x, y, z, [(r * 0.9, 0), (r, 0.2), (r, h - z - 0.2), (r * 0.6, h - z), (0, h - z + 0.08)], 7, b.rnd.choice([P['cactus'], P['pasto3']]), den=4)
        if k: b.viga((0, 0, z + 0.1), (x, y, z + 0.12), 0.24, P['cactus'], sin='01', den=3)

def piedra(b, r=0.6, c=None): b.bola(0, 0, r * 0.25, (r, r * b.rnd.uniform(0.7, 1.0), r * b.rnd.uniform(0.55, 0.8)), c or b.rnd.choice([P['roca'], P['roca2'], P['roca3'], P['piedra']]), n=7, m=4, ruido=0.16, suave=False, den=4)

# ------------------------------------------------------------------ utilería
def barril(b, r=0.42, h=1.0):
    m, i = P['tabla3'], P['tinta2']; b.torno(0, 0, 0, [(r * 0.8, 0), (r * 0.94, h * 0.2), (r * 0.97, h * 0.3), (r * 1.04, h * 0.5), (r * 0.97, h * 0.7), (r * 0.94, h * 0.8), (r * 0.8, h)], 10, m, cols=[m, i, m, m, i, m, P['madera']], den=5)
def cajon(b, w=0.9, h=0.8, c=None):
    c = c or P['tabla']; b.caja(0, 0, 0.02, w * 0.94, w * 0.94, h - 0.04, c, sin='z', den=5); k = osc(c, 0.72)
    for sx in (-1, 1):
        for sy in (-1, 1): b.caja(sx * w * 0.46, sy * w * 0.46, 0, 0.1, 0.1, h, k, sin='z', den=4)
    for s in (-1, 1): b.caja(0, s * w * 0.48, h - 0.1, w * 0.84, 0.06, 0.1, k, den=4); b.caja(s * w * 0.48, 0, h - 0.1, 0.06, w * 0.84, 0.1, k, den=4); b.viga((-w * 0.42, s * w * 0.485, 0.06), (w * 0.42, s * w * 0.485, h - 0.1), 0.07, k, sin='01', den=3)
def saco(b, c=None): b.bola(0, 0, 0.36, (0.36, 0.3, 0.42), c or P['paja3'], n=8, m=5, ruido=0.05, den=4); b.torno(0, 0, 0.72, [(0.1, 0), (0.17, 0.14)], 7, P['paja'], den=3)
def canasta(b, frutas=None, r=0.4):
    b.torno(0, 0, 0, [(r * 0.72, 0), (r, 0.34), (r * 1.06, 0.38)], 9, P['paja2'], den=4)
    for i in range(6 if frutas else 0): a = 1.05 * i; q = r * 0.55 if i else 0; b.bola(q * math.cos(a), q * math.sin(a), 0.42, 0.17, b.rnd.choice(frutas), n=6, m=4, den=3)
def tinaja(b, r=0.36, c=None): b.torno(0, 0, 0, [(r * 0.5, 0), (r, r * 0.9), (r * 0.95, r * 1.5), (r * 0.5, r * 2.1), (r * 0.62, r * 2.35)], 9, c or P['barro2'], den=5)
def banco(b, w=1.7): b.caja(0, 0, 0.42, w, 0.42, 0.09, P['tabla'], den=5); [b.caja(s * w * 0.4, 0, 0, 0.1, 0.36, 0.42, P['madera2'], sin='zZ', den=4) for s in (-1, 1)]

def puesto(b, c1=None, c2=None, frutas=None, w=3.4, d=2.2):
    c1 = c1 or P['zAzul']; c2 = P['vela']
    for sx in (-1, 1):
        for sy, h in ((-1, 2.25), (1, 2.75)): b.viga((sx * w * 0.47, sy * d * 0.47, 0), (sx * w * 0.47, sy * d * 0.47, h), 0.11, P['madera'], sin='01', den=4)
    n = 8; X = w / 2 + 0.25
    for i in range(n):
        x0, x1 = -X + 2 * X * i / n, -X + 2 * X * (i + 1) / n; c = c1 if i % 2 == 0 else c2; A, B, C, D = (x0, -d / 2 - 0.4, 2.2), (x1, -d / 2 - 0.4, 2.2), (x1, d / 2 + 0.25, 2.85), (x0, d / 2 + 0.25, 2.85)
        b.poli([A, B, C, D], c, var=0.01, den=5); b.poli([D, C, B, A], osc(c, 0.85), var=0.01, den=3); b.poli([(x0, A[1], 1.92), ((x0 + x1) / 2, A[1], 1.82), (x1, A[1], 1.92), B, A], c, var=0.01, den=4, dob=True)
    b.caja(0, -0.35, 0, w - 0.3, 1.0, 0.86, P['tabla'], sin='z', den=5); b.caja(0, -0.35, 0.86, w - 0.1, 1.2, 0.08, P['tabla2'], den=5)
    fr = frutas or [P['rojo'], P['flor2'], P['oro'], P['hoja4']]
    for i in range(4):
        with b.en(-w * 0.36 + w * 0.24 * i, -0.35, 0.94): canasta(b, [fr[i % len(fr)], fr[i % len(fr)], fr[(i + 1) % len(fr)]], 0.33)

def carreta(b):
    b.caja(0, 0, 0.62, 1.5, 2.3, 0.1, P['tabla'], den=5)
    for s in (-1, 1): b.caja(s * 0.72, 0, 0.72, 0.07, 2.3, 0.42, P['tabla3'], den=5)
    b.caja(0, 1.12, 0.72, 1.5, 0.07, 0.42, P['tabla3'], den=5)
    for s in (-1, 1):
        b.viga((s * 0.45, -1.1, 0.62), (s * 0.4, -3.0, 0.3), 0.1, P['madera2'], den=4)
        with b.en(s * 0.9, 0.2, 0.55, ry=90):
            b.torno(0, 0, -0.06, [(0.42, 0), (0.55, 0), (0.55, 0.12), (0.42, 0.12), (0.42, 0)], 12, P['madera2'], tapa=False, suave=False, den=3); b.cil(0, 0, -0.1, 0.1, 0.2, 6, P['tinta2'], den=3)
            for a in range(4):
                with b.en(0, 0, 0, a * 45): b.caja(0, 0, 0, 0.9, 0.07, 0.05, P['madera'], base=False, den=3)

def cuerda(b, p, q, cae=0.35, n=5, g=0.055, c=None):
    p, q = np.array(p, float), np.array(q, float); A = [p + (q - p) * i / n - np.array([0, 0, cae * 4 * (i / n) * (1 - i / n)]) for i in range(n + 1)]
    for i in range(n): b.viga(A[i], A[i + 1], g, c or P['cuerda'], sin='01', den=3)
def banderines(b, p, q, cae=0.8, n=12, cols=None):
    cols = cols or [P['zVino'], P['oro'], P['zAzul'], P['vela'], P['zTeal']]; p, q = np.array(p, float), np.array(q, float); f = lambda t: p + (q - p) * t - np.array([0, 0, cae * 4 * t * (1 - t)]); cuerda(b, p, q, cae, 8, 0.035)
    d = (q - p) / np.linalg.norm(q - p)
    for i in range(n): t = (i + 0.5) / n; o = f(t); w = 0.17; b.poli([tuple(o - d * w), tuple(o + d * w), tuple(o + np.array([0, 0, -0.42]))][::-1], cols[i % len(cols)], var=0.02, den=5, flag=vv(0.5, 0.05, 0.05), dob=True)

def canoa(b, c=None, L=4.6, w=1.15):
    n = 7; c = c or P['zVino']; S = []
    for i in range(n + 1): t = i / n; k = math.sin(math.pi * min(1, max(0, 0.06 + 0.88 * t))) ** 0.55; y = -L / 2 + L * t; alz = 0.28 * (2 * t - 1) ** 4; S.append([(-w / 2 * k, y, 0.52 + alz), (-w * 0.3 * k, y, 0.08 + alz * 0.7), (w * 0.3 * k, y, 0.08 + alz * 0.7), (w / 2 * k, y, 0.52 + alz)])
    for i in range(n):
        for j, col in ((0, c), (1, P['madera2']), (2, c)): A, B, C, D = S[i][j], S[i][j + 1], S[i + 1][j + 1], S[i + 1][j]; b.poli([D, C, B, A], col, den=5, dob=True);
        A, D = S[i][1], S[i + 1][1]; B, C = S[i][2], S[i + 1][2]; z = 0.14; b.poli([(A[0], A[1], A[2] + z), (B[0], B[1], B[2] + z), (C[0], C[1], C[2] + z), (D[0], D[1], D[2] + z)], P['tabla'], den=5)
        for j in (0, 3): b.viga(S[i][j], S[i + 1][j], 0.09, P['tabla2'], sin='01', den=4)
    for y in (-0.9, 0.7): b.caja(0, y, 0.4, w * 0.86, 0.28, 0.06, P['tabla2'], den=4)

def prensa(b):
    """Prensa de imprenta de madera."""
    m, k = P['madera'], P['madera2']
    for s in (-1, 1): b.caja(s * 0.62, 0, 0, 0.2, 0.34, 2.3, m, sin='z', den=6)
    b.caja(0, 0, 2.15, 1.6, 0.42, 0.24, k, den=6); b.caja(0, 0, 1.5, 1.1, 0.34, 0.16, k, den=5); b.torno(0, 0, 1.05, [(0.1, 0), (0.1, 1.1)], 8, P['hierro'], den=4); b.caja(0, 0, 0.98, 0.8, 0.6, 0.12, P['hierro'], den=5)
    b.caja(0, 0.1, 0.72, 0.95, 2.4, 0.1, P['tabla'], den=6); [b.caja(sx * 0.38, 0.1 + sy, 0, 0.1, 0.1, 0.72, k, sin='zZ', den=4) for sx in (-1, 1) for sy in (-1.05, 1.05)]
    b.caja(0, 0.75, 0.82, 0.7, 0.6, 0.05, P['papel'], den=6); b.viga((0.05, -0.1, 1.42), (0.95, -0.7, 1.42), 0.08, P['madera2'], den=4)
