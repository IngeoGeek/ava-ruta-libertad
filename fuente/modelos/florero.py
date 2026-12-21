from lib import *
def armar():
    limpiar(); p = Pieza(); cal = enlucido('cal', '#ebe5d6', '#8d8470', 0.4, 0.6); zoc = sillar('zocalo', ['#6f6656', '#837764', '#595144', '#94876f'], 0.42, 0.26, '#3f392f', 0.8); jam = sillar('jamba', ['#b59a6c', '#a3885c', '#c4aa7c'], 0.9, 0.42, '#7d6847'); verde = madera('verde', '#2f5140', '#1e362a'); vtab = tablas('vtab', '#335846', '#223c2f', 0.24); tej = teja(); ad = adoquin(); osc = liso('oscuro', '#191713', 0.1); mad = madera('mad', '#5a4028', '#38271a'); cer = liso('cer', '#efe9dc', 0.05); az = liso('azul', '#2c4f8f', 0.1); oro = liso('oro', '#c79a3b', 0.1); cor = liso('corona', '#7f7664', 0.3)
    p.terreno(-11, -8.5, 11, 8.5, 22, 17, lambda x, y: 0.02 * math.sin(x) * math.cos(y), ad, (suelo('tierra', [(0.3, '#4f4133'), (0.7, '#87705a')]), -0.8))
    X0, X1, Y0, Y1, Hh = -6.6, 7.0, -2.6, 6.4, 6.3; cx, cy = (X0+X1)/2, (Y0+Y1)/2
    p.caja(cx, -2.6 - 1.1, 0.0, X1-X0+2.4, 2.2, 0.14, jam)  # andén
    p.caja(cx, cy, 0.0, X1-X0+0.16, Y1-Y0+0.16, 0.75, zoc); p.caja(cx, cy, 0.6, X1-X0, Y1-Y0, Hh-0.6, cal)
    p.techo4(cx, cy, Hh, X1-X0, Y1-Y0, 2.5, tej, 0.95, mad)
    for i in range(30): x = X0 - 0.7 + (X1-X0+1.4)*i/29; p.caja(x, Y0 - 0.45, Hh - 0.26, 0.11, 0.85, 0.13, verde, abajo=True)
    for i in range(20): y = Y0 - 0.5 + (Y1-Y0+1.0)*i/19; p.caja(X1 + 0.45, y, Hh - 0.26, 0.85, 0.11, 0.13, verde, abajo=True)
    # puertas de piedra a la izquierda
    for x in (-5.5, -3.75, -2.0):
        p.caja(x, Y0 - 0.12, 0.1, 1.2, 0.12, 2.75, vtab); [p.caja(x + s*0.80, Y0 - 0.12, 0.1, 0.46, 0.34, 3.0, jam) for s in (-1, 1)]
    p.caja(-3.75, Y0 - 0.12, 2.9, 5.3, 0.36, 0.36, jam)
    p.caja(1.6, Y0 - 0.11, 0.1, 1.15, 0.12, 2.5, vtab); p.caja(1.6, Y0 - 0.11, 2.6, 1.4, 0.2, 0.14, verde)
    def ventana(x, y, z, w, h, eje):  # ventana de cajón con balaustres
        T = Matrix.Translation((x, y, z)) @ (Matrix.Rotation(math.pi/2, 4, 'Z') if eje == 'x' else Matrix.Identity(4)); d = 0.34
        p.caja(0, 0, 0, w, 0.06, h, osc, T=T); [p.caja(0, -d/2, k, w + 0.12, d, 0.09, verde, T=T, abajo=True) for k in (0, h*0.33, h*0.66, h)]; p.caja(0, -d/2 - 0.03, h + 0.09, w + 0.3, d + 0.16, 0.09, verde, T=T, abajo=True)
        [p.caja(s*(w/2 + 0.02), -d + 0.05, 0, 0.09, 0.09, h, verde, T=T) for s in (-1, 1)]; n = 6
        for i in range(n): p.caja(-w/2 + w*(i + 0.5)/n, -d + 0.05, 0.05, 0.045, 0.045, h - 0.05, verde, T=T)
    ventana(-5.0, Y0, 3.75, 1.0, 1.75, 'y'); ventana(-2.9, Y0, 3.75, 1.0, 1.75, 'y'); ventana(4.6, Y0, 1.0, 1.0, 1.7, 'y'); ventana(X1, 2.0, 1.0, 1.0, 1.7, 'x'); ventana(X1, 5.0, 3.75, 1.0, 1.7, 'x')
    # balcón que dobla la esquina
    zb, d = 3.35, 1.15; xa, yb = -1.4, 3.6
    p.caja((xa + X1 + d)/2, Y0 - d/2, zb, X1 + d - xa, d, 0.14, mad, abajo=True); p.caja(X1 + d/2, (Y0 + yb)/2, zb, d, yb - Y0, 0.14, mad, abajo=True)
    for i in range(22): x = xa + 0.1 + (X1 + d - xa - 0.2)*i/21; p.caja(x, Y0 - d/2 - 0.04, zb - 0.20, 0.12, d, 0.18, verde, abajo=True)
    for i in range(14): y = Y0 + 0.1 + (yb - Y0 - 0.2)*i/13; p.caja(X1 + d/2 + 0.04, y, zb - 0.20, d, 0.12, 0.18, verde, abajo=True)
    yf, xf = Y0 - d + 0.08, X1 + d - 0.08
    for z, hh, w in ((zb + 0.14, 0.42, 0.05), (zb + 1.02, 0.09, 0.12), (zb + 0.56, 0.07, 0.09)):
        p.caja((xa + xf)/2, yf, z, xf - xa, w, hh, vtab if hh > 0.3 else verde, abajo=True); p.caja(xf, (yf + yb)/2, z, w, yb - yf, hh, vtab if hh > 0.3 else verde, abajo=True)
    p.caja(xa, (yf + Y0)/2, zb + 0.14, 0.06, d, 0.95, vtab)
    for i in range(46): p.caja(xa + (xf - xa)*i/45, yf, zb + 0.62, 0.05, 0.05, 0.42, verde)
    for i in range(34): p.caja(xf, yf + (yb - yf)*i/33, zb + 0.62, 0.05, 0.05, 0.42, verde)
    for i in range(5): p.caja(xa + (xf - xa)*i/4, yf, zb + 0.14, 0.14, 0.14, Hh - zb - 0.2, verde)
    for i in range(1, 4): p.caja(xf, yf + (yb - yf)*i/3, zb + 0.14, 0.14, 0.14, Hh - zb - 0.2, verde)
    for x in (0.4, 3.0, 5.4): p.caja(x, Y0 - 0.03, zb + 0.14, 1.05, 0.08, 2.15, vtab); p.caja(x, Y0 - 0.05, zb + 2.3, 1.3, 0.12, 0.12, verde)
    for y in (-0.6, 2.4): p.caja(X1 + 0.03, y, zb + 0.14, 0.08, 1.05, 2.15, vtab)
    # el florero, ampliado, sobre un pedestal
    bx, by = -8.7, -5.6; p.caja(bx, by, 0, 1.7, 1.7, 0.22, jam); p.caja(bx, by, 0.22, 1.25, 1.25, 1.05, jam); p.caja(bx, by, 1.27, 1.55, 1.55, 0.16, jam)
    k = 1.25; pf = [(0.001, 0), (0.34, 0), (0.36, 0.06), (0.22, 0.14), (0.20, 0.24), (0.46, 0.52), (0.58, 0.86), (0.54, 1.16), (0.36, 1.42), (0.30, 1.60), (0.44, 1.76), (0.42, 1.78), (0.26, 1.62)]
    def mat_z(i): return oro if i in (1, 10, 11) else (az if i in (5, 6) else cer)
    for i in range(len(pf) - 1): p.torno(bx, by, 1.43, [(r*k, z*k) for r, z in pf[i:i+2]], mat_z(i), 20)
    h = Hojas(); cols = ['#a32a2a', '#d9a22e', '#e8e0d0', '#c4574a', '#8c3f73']
    for i in range(34):
        a, r = R.uniform(0, 6.28), R.uniform(0.05, 0.62); t = Vector((bx + math.cos(a)*r, by + math.sin(a)*r, 1.43 + 1.76*k + 0.75 - 0.7*r*r + R.uniform(-.12, .1))); h.tronco((bx, by, 1.43 + 1.6*k), t, 0.02, 0.012, '#5a7a34', 4); c = lin(cols[i % 5])
        for q in range(7): b = 6.28*q/7; u = Vector((math.cos(b), math.sin(b), 0.35)); v = Vector((-math.sin(b), math.cos(b), 0)); s = 0.13; g = R.uniform(0.75, 1.1); h.quad([t, t + u*s*0.8 - v*s*0.4, t + u*s*1.3, t + u*s*0.8 + v*s*0.4], [tuple(x*0.55*g for x in c)] + [tuple(x*g for x in c)]*3)
    h.copa((bx, by, 1.43 + 1.76*k + 0.18), 0.55, 0.55, 0.3, 120, 0.11, ('#3b5a26', '#55752f', '#76923f'))
    # detalle de plaza
    p.caja(-9.6, 4.8, 0, 2.6, 4.6, 3.4, cal); p.techo4(-9.6, 4.8, 3.4, 2.6, 4.6, 1.1, tej, 0.4, mad); p.caja(-9.6, 2.48, 0, 0.95, 0.08, 2.1, vtab)
    h.arbol(9.6, -6.4, 0, 3.6, 1.35, 260, 0.2)
    return [p], h
if __name__ == '__main__':
    P, h = armar(); luces((46, 0, 32)); hornear(P, h, 'florero', int(os.environ.get('TAM', 1536)), int(os.environ.get('SPP', 32)), cam=((15, -21, 9.5), (0.2, 0, 2.8), 42))
