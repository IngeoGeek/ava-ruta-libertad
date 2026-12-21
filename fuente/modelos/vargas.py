from lib import *
def caballo(p, x, y, z, a, pel, crin, fase=0.0, jinete=None, lanza=True, cor=None):
    """Caballo al galope de volúmenes suaves, con jinete llanero."""
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-0.10 + 0.05*math.sin(fase*7), 4, 'Y')
    def tubo(pts, rs, m, n=9, T=M):
        an = []
        for i, q in enumerate(pts):
            q = Vector(q); d = (Vector(pts[min(i+1, len(pts)-1)]) - Vector(pts[max(0, i-1)])).normalized(); r = d.to_track_quat('Z', 'Y').to_matrix(); rx, ry = rs[i] if isinstance(rs[i], tuple) else (rs[i], rs[i]); an.append([T @ (q + r @ Vector((rx*math.cos(2*math.pi*k/n), ry*math.sin(2*math.pi*k/n), 0))) for k in range(n)])
        for u, v in zip(an, an[1:]):
            for k in range(n): p.cara([u[k], u[(k+1) % n], v[(k+1) % n], v[k]], m, True)
        p.cara(an[-1], m, True); p.cara(an[0][::-1], m, True)
    tubo([(-0.95, 0, 1.38), (-0.72, 0, 1.42), (-0.3, 0, 1.36), (0.25, 0, 1.38), (0.66, 0, 1.46), (0.85, 0, 1.55)], [(0.14, 0.14), (0.31, 0.30), (0.32, 0.30), (0.33, 0.30), (0.29, 0.26), (0.18, 0.18)], pel)
    tubo([(0.62, 0, 1.52), (0.92, 0, 1.86), (1.18, 0, 2.12)], [(0.24, 0.16), (0.18, 0.12), (0.13, 0.10)], pel); tubo([(1.08, 0, 2.18), (1.36, 0, 2.05), (1.60, 0, 1.90)], [(0.15, 0.11), (0.12, 0.09), (0.08, 0.07)], pel, 8)
    [p.cil(1.12, s*0.07, 2.26, 0.035, 0.13, pel, 5, 0.0, T=M) for s in (-1, 1)]; tubo([(0.62, 0, 1.80), (0.9, 0, 2.08), (1.10, 0, 2.30)], [(0.09, 0.03), (0.10, 0.03), (0.06, 0.03)], crin, 6); tubo([(-0.98, 0, 1.45), (-1.25, 0, 1.36), (-1.52, 0, 1.12)], [0.06, 0.08, 0.03], crin, 6)
    c = math.cos(fase*6.28); s_ = math.sin(fase*6.28)
    for sx, sy, k in ((0.58, 0.16, c), (0.58, -0.16, s_), (-0.68, 0.17, -s_), (-0.68, -0.17, -c)):
        kn = (sx + 0.34*k, sy, 0.86); ft = (sx + 0.34*k + (0.30*k if sx > 0 else 0.30*k - 0.12), sy, 0.36 - 0.2*abs(k) + 0.02); tubo([(sx, sy, 1.24), kn, ft], [0.13, 0.075, 0.05], pel, 7); p.cil(ft[0], ft[1], ft[2] - 0.10, 0.075, 0.11, crin, 6, 0.055, T=M)
    if jinete:
        camisa, piel, pant, som = jinete; tubo([(-0.02, 0, 1.62), (0.05, 0, 1.95), (0.12, 0, 2.26)], [(0.16, 0.20), (0.16, 0.20), (0.10, 0.13)], camisa, 8); tubo([(0.14, 0, 2.28), (0.17, 0, 2.42), (0.18, 0, 2.55)], [0.07, 0.115, 0.07], piel, 8)
        p.cil(0.18, 0, 2.52, 0.30, 0.025, som, 12, T=M); p.cil(0.18, 0, 2.54, 0.13, 0.13, som, 10, 0.10, T=M)
        for s in (-1, 1): tubo([(0.0, s*0.14, 1.66), (0.30, s*0.33, 1.42), (0.16, s*0.36, 1.02)], [0.09, 0.08, 0.05], pant, 7)
        tubo([(0.10, 0.18, 2.18), (0.34, 0.27, 1.98), (0.58, 0.10, 1.96)], [0.055, 0.05, 0.04], camisa, 6); tubo([(0.10, -0.18, 2.18), (0.08, -0.36, 1.98), (0.38, -0.34, 1.94)], [0.055, 0.05, 0.04], camisa, 6)
        if lanza: a_, b_ = M @ Vector((-1.0, -0.38, 1.72)), M @ Vector((2.7, -0.30, 2.14)); p.viga(a_, b_, 0.045, 0.045, cor[0]); d = (b_ - a_).normalized(); p.viga(b_, b_ + d*0.32, 0.07, 0.02, cor[1]); u = b_ - d*0.18; w = Vector((0, 0, -0.26)); q = [u, u - d*0.55, u - d*0.42 + w*0.5, u - d*0.55 + w, u + w]; p.cara(q, cor[2]); p.cara(q[::-1], cor[2])
def infante(p, x, y, z, a, casaca, pant, piel, chaco, arma):
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'); [p.cil(0.0, s*0.09, 0, 0.065, 0.8, pant, 6, 0.09, T=T) for s in (-1, 1)]; p.cil(0, 0, 0.76, 0.17, 0.66, casaca, 8, 0.19, T=T); p.cil(0, 0, 1.42, 0.12, 0.05, casaca, 8, 0.07, T=T); p.cil(0, 0, 1.46, 0.10, 0.22, piel, 8, 0.10, T=T); p.cil(0, 0, 1.64, 0.125, 0.26, chaco, 8, 0.145, T=T)
    for s in (-1, 1): p.viga(T @ Vector((0.0, s*0.21, 1.34)), T @ Vector((0.34, s*0.08, 1.16)), 0.08, 0.08, casaca)
    p.viga(T @ Vector((-0.05, -0.05, 1.08)), T @ Vector((1.05, 0.02, 1.52)), 0.05, 0.05, arma)
def armar():
    limpiar(); p = Pieza(); h = Hojas(); pas = pasto(); humedo = suelo('humedo', [(0.3, '#3f4526'), (0.5, '#5b5c33'), (0.7, '#7a7344')], 0.7, 9); tr = suelo('trillado', [(0.3, '#6a5a3a'), (0.5, '#857349'), (0.7, '#9c8a5c')], 0.8, 9); ag = agua('agua', '#33473f', '#4d655a', '#9db3a6', 0.8); tierra = suelo('tierra', [(0.3, '#4f3f2b'), (0.7, '#87704b')])
    ch = [(-3.5, -3.6, 3.4, 1.5), (3.6, -5.2, 3.0, 1.3), (8.6, 1.6, 2.6, 1.6), (-9.6, -5.6, 2.4, 1.2), (1.0, 2.6, 1.9, 0.8)]
    def dch(x, y): return min(((x-a)/c)**2 + ((y-b)/d)**2 for a, b, c, d in ch)
    def fz(x, y):
        z = 4.6*math.exp(-((x+7.5)/5.2)**2 - ((y-7.5)/4.2)**2) + 3.0*math.exp(-((x-3)/7)**2 - ((y-11)/3.6)**2) + 0.12*math.sin(x*0.9)*math.cos(y*0.8); d = dch(x, y); return z - 0.34*max(0, min(1, 1.25 - d)) + 0.10
    p.terreno(-14, -10, 14, 10, 70, 50, fz, zonal('campo', PASTO, [(0.3, '#554a30'), (0.5, '#77683f'), (0.7, '#93824f')]), (tierra, -1.0), zona=lambda x, y: max(2.0 - dch(x, y), 1.9 - abs(y - (-0.6 + 0.12*x)) if x < 7.5 else 0)); p.cara([(-14, -10, -0.02), (14, -10, -0.02), (14, 5.2, -0.02), (-14, 5.2, -0.02)], ag)
    pel = [liso('p%d' % i, c, 0.3) for i, c in enumerate(('#6b3f22', '#3a261a', '#8f6a45', '#50301d', '#b59a78'))]; cr = liso('crin', '#1d1511', 0.2); piel = [liso('piel%d' % i, c, 0.15) for i, c in enumerate(('#8a5a3c', '#6b4128', '#a9744e'))]; cam = [liso('cam%d' % i, c, 0.25) for i, c in enumerate(('#e8e0cf', '#c9b48c', '#a33a30', '#d9d2c0'))]; pt = liso('pt', '#d8ccb2', 0.2); som = liso('som', '#a5824f', 0.2); cor = (liso('asta', '#5a3f26', 0.2), liso('hierro', '#8d9096', 0.2), liso('gal', '#a8242a', 0.1))
    pos = [(3.6, -0.2, 0.05), (1.9, 0.9, 0.0), (2.3, -1.4, 0.12), (-0.2, -0.3, 0.05), (0.2, 1.7, -0.08), (-1.6, 0.8, 0.0), (-2.2, -1.2, 0.1), (-3.9, 0.1, 0.05), (-4.6, 1.5, -0.1), (-5.7, -0.9, 0.08), (-6.6, 0.8, 0.0), (-8.2, 1.6, -0.12)]
    for i, (x, y, a) in enumerate(pos): caballo(p, x, y, fz(x, y) - 0.02, a, pel[i % 5], cr, (i*0.37) % 1, (cam[i % 4], piel[i % 3], pt, som), True, cor)
    cas = liso('casaca', '#2c3d63', 0.2); pb = liso('pb', '#d9d5c8', 0.2); chk = liso('chaco', '#191a1f', 0.1); arma = liso('arma', '#3d2b1d', 0.1)
    for i in range(9):
        for j in range(2): x, y = 9.4 + j*0.95 + R.uniform(-.1, .1) - 0.12*abs(i-4), -4.4 + i*0.95; infante(p, x, y, max(fz(x, y), 0.0), math.pi + R.uniform(-.08, .08), cas, pb, piel[2], chk, arma)
    fx, fy = 11.6, -0.6; p.cil(fx, fy, 0, 0.045, 3.6, cor[0], 6); q = [(fx, fy, 3.5), (fx, fy, 2.4), (fx + 0.5, fy + 1.3, 2.42), (fx + 0.45, fy + 1.3, 3.45)]; cr_ = liso('cruz', '#efe9da', 0.08); p.cara(q, cr_); p.cara(q[::-1], cr_)
    # aspas de Borgoña en la bandera realista
    for s in (1, -1):
        for off in (-0.02, 0.02): a_, b_ = Vector((fx + 0.02 + off, fy + 0.1, 2.5 if s > 0 else 3.4)), Vector((fx + 0.46 + off, fy + 1.2, 3.38 if s > 0 else 2.5)); p.viga(a_, b_, 0.02, 0.1, cor[2])
    for x, y in ((-11.8, -2.0), (-12.6, 3.6), (12.6, 6.4), (6.6, 7.6), (-2.0, 8.4)): h.arbol(x, y, fz(x, y) - 0.1, R.uniform(2.6, 3.8), R.uniform(1.1, 1.5), 230, 0.2, ('#31421f', '#4b5c2b', '#6c7638'))
    for _ in range(1000):
        x, y = R.uniform(-13.7, 13.7), R.uniform(-9.7, 7); d = dch(x, y)
        if 0.55 < d < 2.1 and R.random() < 0.85: h.mata(x, y, max(-0.05, fz(x, y) - 0.05), R.uniform(0.35, 0.95), 5, ('#5b5f2c', '#a89c55'))
        elif d >= 2.1 and abs(y - (-0.6 + 0.12*x)) > 1.6 and R.random() < 0.35: h.mata(x, y, fz(x, y) - 0.03, R.uniform(0.15, 0.35), 4)
    return [p], h
if __name__ == '__main__':
    P, h = armar(); luces((55, 0, 40), color=(1.0, 0.91, 0.76)); hornear(P, h, 'vargas', int(os.environ.get('TAM', 1536)), int(os.environ.get('SPP', 32)), cam=((9, -22, 9), (0.5, 0, 1.2), 42))
