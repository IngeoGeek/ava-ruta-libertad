"""Taller de piezas low-poly de la V10. Todo se genera con numpy; Blender solo hornea la luz.
Coordenadas de Blender: x al este, y al norte, z arriba. Unidades en metros."""
import math, random
import numpy as np

def hx(c):
    """Color sRGB #RRGGBB a tupla 0..1 (sRGB)."""
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))

def mez(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def osc(c, k): return tuple(max(0, min(1, x * k)) for x in c)
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Malla:
    """Acumula vértices y caras. Cada cara: índices, color (uno o por esquina), carta de luz, densidad y banderas."""
    def __init__(s, semilla=7):
        s.v = []; s.f = []; s.col = []; s.carta = []; s.den = []; s.flag = []; s.suave = []; s.dob = []
        s.m = [np.eye(4)]; s._carta = 0; s.rnd = random.Random(semilla)
        s.den_act = 8.0; s.var = 0.035; s.flag_act = (0, 0)
    # --- transformaciones
    def __enter__(s): return s
    def __exit__(s, *a): s.m.pop()
    def en(s, x=0, y=0, z=0, rz=0, esc=1, rx=0, ry=0):
        """Contexto con traslación, giro (grados) y escala."""
        a, b, c = [math.radians(k) for k in (rx, ry, rz)]
        X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
        Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
        Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
        E = np.diag(esc if hasattr(esc, '__len__') else (esc, esc, esc))
        M = np.eye(4); M[:3, :3] = Z @ Y @ X @ E; M[:3, 3] = (x, y, z)
        s.m.append(s.m[-1] @ M); return s
    # --- básicos
    def nueva_carta(s): s._carta += 1; return s._carta
    def _c(s, c, var=None):
        v = s.var if var is None else var
        if not v: return c
        k = 1 + s.rnd.uniform(-v, v); return osc(c, k)
    def pts(s, P):
        P = np.asarray(P, float); M = s.m[-1]
        Q = P @ M[:3, :3].T + M[:3, 3]; b = len(s.v); s.v.extend(Q.tolist()); return b
    def cara(s, idx, c, carta=None, den=None, suave=False, flag=None, dob=False):
        s.f.append(tuple(idx)); s.col.append(c); s.carta.append(carta if carta is not None else s.nueva_carta())
        s.den.append(s.den_act if den is None else den); s.flag.append(s.flag_act if flag is None else flag); s.suave.append(suave); s.dob.append(dob)
    def poli(s, P, c, var=None, **k):
        b = s.pts(P); cc = c if (isinstance(c, list)) else s._c(c, var); s.cara(range(b, b + len(P)), cc, **k)
    def caja(s, x, y, z, w, d, h, c, sin='', cs=None, var=None, base=True, **k):
        """Caja apoyada en z (base=True) o centrada. sin: caras que se omiten entre 'xXyYzZ' (mayúscula = lado positivo)."""
        z0 = z if base else z - h / 2; a, b = w / 2, d / 2
        V = [(x - a, y - b, z0), (x + a, y - b, z0), (x + a, y + b, z0), (x - a, y + b, z0), (x - a, y - b, z0 + h), (x + a, y - b, z0 + h), (x + a, y + b, z0 + h), (x - a, y + b, z0 + h)]
        o = s.pts(V); C = c if isinstance(c, dict) else None; cc = s._c(c if not C else C.get('*', (1, 1, 1)), var)
        for n, q in (('z', (0, 3, 2, 1)), ('Z', (4, 5, 6, 7)), ('y', (0, 1, 5, 4)), ('Y', (2, 3, 7, 6)), ('x', (3, 0, 4, 7)), ('X', (1, 2, 6, 5))):
            if n in sin: continue
            s.cara([o + i for i in q], (C.get(n, cc) if C else cc), **k)
    def viga(s, p, q, g, c, sin='', var=None, g2=None, **k):
        """Barra de sección g x g2 entre dos puntos."""
        p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d); d /= L
        up = np.array([0, 0, 1.0]) if abs(d[2]) < 0.95 else np.array([1.0, 0, 0])
        r = np.cross(d, up); r /= np.linalg.norm(r); u = np.cross(r, d); a = g / 2; b = (g2 or g) / 2
        V = [p - r * a - u * b, p + r * a - u * b, p + r * a + u * b, p - r * a + u * b]; V += [w + d * L for w in V]
        o = s.pts(V); cc = s._c(c, var)
        for n, f in (('0', (0, 1, 2, 3)), ('1', (7, 6, 5, 4)), ('b', (0, 4, 5, 1)), ('d', (1, 5, 6, 2)), ('t', (2, 6, 7, 3)), ('i', (3, 7, 4, 0))):
            if n in sin: continue
            s.cara([o + i for i in f], cc, **k)
    def torno(s, x, y, z, perfil, n, c, suave=True, tapa=True, fondo=False, giro=0, cols=None, var=None, elip=1.0, **k):
        """Sólido de revolución. perfil: lista (radio, altura) de abajo hacia arriba."""
        R = []; ang = [2 * math.pi * (i + giro) / n for i in range(n)]
        for r, h in perfil: R += [(x + r * math.cos(a), y + r * elip * math.sin(a), z + h) for a in ang]
        o = s.pts(R); cc = s._c(c, var); m = len(perfil)
        nc = max(2, round(n / 4)) if suave else n; cartas = {}
        for j in range(m - 1):
            if perfil[j][0] < 1e-6 and perfil[j + 1][0] < 1e-6: continue
            for i in range(n):
                i2 = (i + 1) % n; a, b, d, e = o + j * n + i, o + j * n + i2, o + (j + 1) * n + i2, o + (j + 1) * n + i
                kc = (i * nc // n, 0 if suave else j); cartas.setdefault(kc, None)
                if cartas[kc] is None: cartas[kc] = s.nueva_carta()
                col = cols[j] if cols else cc
                if perfil[j][0] < 1e-6: s.cara((a, d, e), col, cartas[kc], suave=suave, **k)
                elif perfil[j + 1][0] < 1e-6: s.cara((a, b, d), col, cartas[kc], suave=suave, **k)
                else: s.cara((a, b, d, e), col, cartas[kc], suave=suave, **k)
        if tapa and perfil[-1][0] > 1e-6: s.cara([o + (m - 1) * n + i for i in range(n)], cols[-1] if cols else cc, **k)
        if fondo and perfil[0][0] > 1e-6: s.cara([o + n - 1 - i for i in range(n)], cc, **k)
    def cil(s, x, y, z, r, h, n, c, r2=None, **k): s.torno(x, y, z, [(r, 0), (r2 if r2 is not None else r, h)], n, c, **k)
    def bola(s, x, y, z, r, c, n=8, m=5, ruido=0.0, apl=1.0, suave=True, var=None, sem=None, **k):
        """Esfera low-poly, con ruido para follaje y piedras."""
        rd = random.Random(sem if sem is not None else s.rnd.random()); P = []; rr = r if hasattr(r, '__len__') else (r, r, r)
        for j in range(m + 1):
            t = math.pi * j / m
            for i in range(n):
                a = 2 * math.pi * (i + 0.5 * (j % 2)) / n; q = 1 + rd.uniform(-ruido, ruido)
                if j in (0, m): q = 1 + (rd.uniform(-ruido, ruido) if i == 0 else 0); a = 0
                P.append((x + rr[0] * q * math.sin(t) * math.cos(a), y + rr[1] * q * math.sin(t) * math.sin(a), z - rr[2] * apl * q * math.cos(t)))
        for j in (0, m):
            for i in range(1, n): P[j * n + i] = P[j * n]
        o = s.pts(P); cc = s._c(c, var); car = [s.nueva_carta() for _ in range(6)]
        for j in range(m):
            for i in range(n):
                i2 = (i + 1) % n; a, b, d, e = o + j * n + i, o + j * n + i2, o + (j + 1) * n + i2, o + (j + 1) * n + i
                kc = car[(i * 3 // n) + (3 if j >= m / 2 else 0)]
                cq = cc if not suave else cc
                if j == 0: s.cara((a, d, e), cq, kc if suave else None, suave=suave, **k)
                elif j == m - 1: s.cara((a, b, e), cq, kc if suave else None, suave=suave, **k)
                else: s.cara((a, b, d, e), cq, kc if suave else None, suave=suave, **k)
    def extruir(s, P, y0, y1, c, lados=True, tapas=True, cl=None, var=None, **k):
        """Polígono en el plano xz (antihorario visto desde -y) extruido entre y0 y y1."""
        n = len(P); o = s.pts([(p[0], y0, p[1]) for p in P] + [(p[0], y1, p[1]) for p in P]); cc = s._c(c, var)
        if tapas: s.cara([o + i for i in range(n)], cc, **k); s.cara([o + n + n - 1 - i for i in range(n)], cc, **k)
        if lados:
            for i in range(n): j = (i + 1) % n; s.cara((o + i, o + n + i, o + n + j, o + j), cl or cc, **k)
    # --- salida
    def arreglos(s): return np.array(s.v, float)

# ------------------------------------------------------------------ paleta
P = {k: hx(v) for k, v in dict(
    teja='D9512A', teja2='C23F22', teja3='E8693A', cumbrera='F08A52', cal='FFF4DE', crema='F8DDA8', ocre='F0B760', rosa='EFA08B', celeste='A9D3DA', menta='B9D8B0',
    zTeal='1E7173', zAzul='2E6FA0', zVino='9A3F33', zVerde='56806E', madera='9A5429', madera2='7A3F22', tabla='CB8040', tabla2='E0A055', tabla3='B56B34', oscura='4A2A1C',
    piedra='D9C39A', piedra2='EBD5A9', piedra3='BFA67C', roca='B9A98C', roca2='D6C4A0', roca3='9B8B72', arena='EBCB8E', arena2='F5DDAA', pasto='8FBC55', pasto2='A9CB62', pasto3='6FA145',
    hoja='2F9B57', hoja2='5CB548', hoja3='1D7F4E', hoja4='94C83D', tronco='9C6B43', tronco2='7E5434', coco='7A4B2A', tinta='15293F', tinta2='1F3B57', oro='F6BC3A', oro2='FFD676',
    rojo='C23A34', azul='2B62A8', vela='FFF6E0', lona='F6E7C6', vidrio='16303F', lampara='FFC96B', flor='E8467C', flor2='F7A53B', flor3='FFFFFF', paja='D9B062', paja2='C2934A', paja3='E7C784', barro='C98A5B', barro2='B06F45',
    cuerda='DDBB82', hierro='39434D', cactus='5E9A5F', agua='2AA7B8', nieve='F2F7FA', monte='5F8F6A', monte2='7DA08A', monte3='8FB0B0', papel='FBF0D4').items()}
