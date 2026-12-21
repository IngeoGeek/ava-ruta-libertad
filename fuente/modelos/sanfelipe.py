from lib import *
def armar():
    limpiar(); p = Pieza(); h = Hojas(); muro = enlucido('muro', '#bdb198', '#47433b', 0.95, 0.0, '#8f7657'); pied = sillar('piedra', ['#9c8a6a', '#86755a', '#b19e7b', '#6e6049'], 0.62, 0.36, '#4d4436', 0.8, 1.0); piso = suelo('piso', [(0.3, '#8c8069'), (0.5, '#a89a7e'), (0.7, '#beb096')], 0.8, 7, 0.4); seco = pasto('seco', 1); rojo = tablas('rojo', '#a3261d', '#6d1712', 0.2); hierro = liso('hierro', '#26262a', 0.2); mad = madera('mad', '#6a4a2c', '#42301f'); osc = liso('osc', '#1b1814', 0.1); tierra = suelo('tierra', [(0.3, '#6a5338'), (0.7, '#a58c66')])
    p.terreno(-15, -11, 15, 11, 60, 44, lambda x, y: max(0, 1.0 - 0.02*0) * 0 + 1.9 * max(0, min(1, (1.0 - math.hypot(x/13.2, y/9.2)) * 3.2)) + 0.05*math.sin(x*1.7)*math.cos(y*1.3), lambda x, y, z: seco, (tierra, -0.9))
    # muro de contención al pie
    n = 40
    for i in range(n):
        a0, a1 = 2*math.pi*i/n, 2*math.pi*(i+1)/n
        if 4.55 < (a0 + a1)/2 < 4.9: continue
        f = lambda a, r, z: (13.4*r*math.cos(a), 9.4*r*math.sin(a), z); p.cara([f(a0, 1.0, -0.1), f(a1, 1.0, -0.1), f(a1, 0.985, 1.15), f(a0, 0.985, 1.15)], pied); p.cara([f(a0, 0.985, 1.15), f(a1, 0.985, 1.15), f(a1, 0.95, 1.15), f(a0, 0.95, 1.15)], pied)
    def bateria(pol, z0, alto, talud, m, merl=True, hm=0.62, saltos=()):
        """Volumen de muros inclinados con parapeto y troneras. pol antihorario."""
        c = sum((Vector((x, y, 0)) for x, y in pol), Vector()) / len(pol); n = len(pol); nrm = []
        for i in range(n): a, b = Vector((*pol[i], 0)), Vector((*pol[(i+1) % n], 0)); e = (b - a).normalized(); nrm.append(Vector((e.y, -e.x, 0)))
        def ins(d):
            o = []
            for i in range(n):
                n0, n1 = nrm[i-1], nrm[i]; b = (n0 + n1); b = b / max(0.4, b.length_squared) * 2; o.append(Vector((*pol[i], 0)) - b * d)
            return o
        sup = ins(talud); base = [(x, y, z0) for x, y in pol]; T = [(v.x, v.y, z0 + alto) for v in sup]; p.prisma(base, alto, m, arriba=T, tapa=piso)
        inn = ins(talud + 0.55); cord = ins(talud - 0.07); cord2 = ins(talud + 0.02)
        for i in range(n):  # cordón
            j = (i+1) % n; z = z0 + alto - 0.16; p.cara([(cord[i].x, cord[i].y, z), (cord[j].x, cord[j].y, z), (cord[j].x, cord[j].y, z + .14), (cord[i].x, cord[i].y, z + .14)], pied); p.cara([(cord[i].x, cord[i].y, z + .14), (cord[j].x, cord[j].y, z + .14), (cord2[j].x, cord2[j].y, z + .16), (cord2[i].x, cord2[i].y, z + .16)], pied); p.cara([(cord[j].x, cord[j].y, z), (cord[i].x, cord[i].y, z), (cord2[i].x, cord2[i].y, z - .04), (cord2[j].x, cord2[j].y, z - .04)], pied)
            if i in saltos: continue
            a, b = sup[i], sup[j]; L = (b - a).length; k = max(1, int(L / 1.5)) if merl else 1; e = (b - a) / L; nn = nrm[i]; ang = math.atan2(e.y, e.x); zt = z0 + alto
            p.viga((a.x - nn.x*.27, a.y - nn.y*.27, zt + 0.30), (b.x - nn.x*.27, b.y - nn.y*.27, zt + 0.30), 0.54, 0.34, m)
            if merl:
                for q in range(k): t = (q + 0.5)/k; w = L/k*0.66; c_ = a + (b - a)*t - nn*0.27; p.caja(c_.x, c_.y, zt + 0.28, w, 0.54, hm, m, rot=ang, tapa=pied)
        for i in range(n): v = sup[i]; c_ = v - (nrm[i-1] + nrm[i]).normalized()*0.34; p.cil(c_.x, c_.y, z0 + alto - 0.05, 0.44, 0.98 if merl else 0.4, m, 8, tapa=pied, suave=False)
        return sup
    def garita(x, y, z, r=0.42):
        p.cil(x, y, z - 0.7, 0.05, 0.7, pied, 10, r); p.cil(x, y, z, r, 1.25, muro, 12); [p.caja(x + math.cos(a)*r*0.98, y + math.sin(a)*r*0.98, z + 0.55, 0.05, 0.13, 0.36, osc, rot=a) for a in (0.2, 1.8, 3.4, 5.0)]; p.cil(x, y, z + 1.25, r*1.18, 0.09, pied, 12); p.torno(x, y, z + 1.34, [(r*1.05, 0), (r*0.92, 0.22), (r*0.5, 0.42), (0.03, 0.5), (0.02, 0.74)], muro, 12)
    def canon(x, y, z, a):
        T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'); p.caja(-0.1, 0, 0.14, 1.0, 0.42, 0.2, mad, T=T); [p.cil(0, 0, 0, 0.15, 0.07, mad, 10, T=T @ Matrix.Translation((dx, dy, 0.15)) @ Matrix.Rotation(math.pi/2, 4, 'X')) for dx in (-0.4, 0.25) for dy in (-0.21, 0.28)]; Q = T @ Matrix.Translation((-0.55, 0, 0.45)) @ Matrix.Rotation(math.pi/2 - 0.06, 4, 'Y'); p.cil(0, 0, 0, 0.16, 1.5, hierro, 10, 0.10, T=Q, abajo=True); p.cil(0, 0, 1.46, 0.13, 0.08, hierro, 10, T=Q); p.cil(0, 0, 1.545, 0.06, 0.002, osc, 8, T=Q)
    A = bateria([(-10.6, -5.2), (-4.2, -6.9), (4.6, -6.4), (10.8, -4.0), (10.0, 4.4), (2.0, 6.6), (-7.0, 5.6)], 1.2, 2.5, 0.55, muro)
    B = bateria([(-6.6, -3.0), (-1.5, -4.3), (5.0, -3.6), (6.8, -0.6), (5.4, 3.6), (-2.0, 4.4), (-6.0, 2.4)], 3.7, 2.7, 0.55, muro)
    C = bateria([(-3.6, -1.9), (0.6, -2.5), (3.4, -1.6), (3.2, 1.9), (-1.0, 2.6), (-3.4, 1.6)], 6.4, 2.3, 0.42, muro)
    for v in (A[0], A[3], A[5]): garita(v.x, v.y, 3.75, 0.5)
    for v in (B[1], B[4]): garita(v.x, v.y, 6.45, 0.44)
    garita(C[1].x, C[1].y, 8.75, 0.40)
    p.caja(1.0, 0.6, 8.7, 2.4, 1.9, 1.25, muro); p.techo2(1.0, 0.6, 9.95, 2.4, 1.9, 0.62, teja('teja'), 0.18, muro); p.caja(1.0, -0.37, 8.7, 0.6, 0.06, 0.95, rojo)
    # rampa de acceso y puerta roja
    P = [(-0.9, -10.3), (0.9, -10.3), (0.9, -6.2), (-0.9, -6.2)]; p.prisma([(x, y, -0.2) for x, y in P], 0, pied, arriba=[(P[0][0], P[0][1], 0.12), (P[1][0], P[1][1], 0.12), (P[2][0], P[2][1], 1.75), (P[3][0], P[3][1], 1.75)], tapa=piso)
    [p.viga((s*1.02, -10.3, 0.5), (s*1.02, -6.2, 2.15), 0.24, 0.5, muro) for s in (-1, 1)]
    T = Matrix.Translation((0, -6.98, 1.72)) @ Matrix.Rotation(-0.21, 4, 'X') @ Matrix.Rotation(0.03, 4, 'Z'); p.caja(0, 0.12, 0, 1.0, 0.12, 1.45, rojo, T=T); [p.caja(s*0.66, 0.08, 0, 0.3, 0.34, 1.6, pied, T=T) for s in (-1, 1)]; p.caja(0, 0.08, 1.55, 1.9, 0.42, 0.16, pied, T=T); n = 8
    for i in range(n): a0, a1 = math.pi*i/n, math.pi*(i+1)/n; p.cara([T @ Vector((0.62*math.cos(a), -0.12, 1.7 + 0.36*math.sin(a))) for a in (a0, a1)] + [T @ Vector((0, -0.12, 1.7))], muro)
    for x, y, a in ((-6.6, -4.75, -1.8), (-2.2, -5.6, -1.62), (2.8, -5.35, -1.5), (7.6, -4.0, -1.2), (9.0, 0.4, 0.05)): canon(x, y, 3.72, a)
    for x, y, a in ((-3.6, -2.75, -1.8), (2.6, -3.1, -1.45), (5.3, 0.6, 0.1)): canon(x, y, 6.42, a)
    # bandera cuadrilonga de Cartagena independiente
    fx, fy = -1.7, 0.2; p.cil(fx, fy, 8.7, 0.05, 3.9, mad, 8); t = 12.5
    for i, (c, w0, w1) in enumerate((('#b3262b', 0.0, 1.0), ('#e3b32f', 0.18, 0.82), ('#2d7a44', 0.36, 0.64))):
        for s in (-1, 1):
            q = [(fx + 0.06 + 1.9*w0, fy + s*(0.012 + 0.008*i), t - 1.25*w1), (fx + 0.06 + 1.9*w1, fy + s*(0.012 + 0.008*i), t - 1.25*w1), (fx + 0.06 + 1.9*w1, fy + s*(0.012 + 0.008*i), t - 1.25*w0), (fx + 0.06 + 1.9*w0, fy + s*(0.012 + 0.008*i), t - 1.25*w0)]; p.cara(q if s < 0 else q[::-1], liso('b' + c, c, 0.08))
    for s in (-1, 1): pts = [(fx + 1.01 + (0.13 if k % 2 == 0 else 0.055)*math.cos(math.pi*k/8), fy + s*0.04, t - 0.625 + (0.13 if k % 2 == 0 else 0.055)*math.sin(math.pi*k/8)) for k in range(16)]; p.cara(pts if s < 0 else pts[::-1], liso('estrella', '#f4f0e4', 0.02))
    for x, y, a in ((-13.3, -8.6, 5.4), (-12.6, 7.6, 6.2), (13.2, -7.6, 5.0), (12.4, 8.4, 5.6), (4.6, -9.9, 4.4)): h.palma(x, y, 0.0, a, 2.1)
    for _ in range(260):
        a, r = R.uniform(0, 6.28), R.uniform(0.80, 1.09); x, y = 13.4*r*math.cos(a), 9.4*r*math.sin(a)
        if abs(x) < 14.6 and abs(y) < 10.6 and not (abs(x) < 1.6 and y < 0): h.mata(x, y, 1.15 if r < 0.96 else 0.0, R.uniform(0.18, 0.42), 4, ('#6b6a34', '#b3a765'))
    return [p], h
if __name__ == '__main__':
    P, h = armar(); luces((48, 0, 30), color=(1.0, 0.93, 0.82)); hornear(P, h, 'sanfelipe', int(os.environ.get('TAM', 1536)), int(os.environ.get('SPP', 32)), cam=((13, -30, 17), (0, 0, 3.8), 44))
