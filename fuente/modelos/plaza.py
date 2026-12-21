from lib import *
def armar():
    limpiar(); p = Pieza(); h = Hojas(); cal = enlucido('cal', '#ece5d3', '#92886f', 0.4, 0.2); cal2 = enlucido('cal2', '#dcc290', '#8a7449', 0.4, 0.2); tej = teja(); verde = madera('verde', '#3a5a46', '#263d30'); mad = madera('mad', '#5f452c', '#3c2b1b'); vt = tablas('vt', '#5a4129', '#38281a', 0.2); osc = liso('osc', '#1a1612', 0.1); pied = sillar('piedra', ['#a89573', '#93805f', '#bba888'], 0.6, 0.34, '#5d503d', 0.6, 0.6); ad = adoquin('ad', ('#a39577', '#877a5f', '#b8ab8d'), 2.6); tierra = suelo('tierra', [(0.3, '#5d4a35'), (0.7, '#97805c')])
    p.terreno(-13, -9, 13, 10, 26, 19, lambda x, y: 0.03*math.sin(x*0.7)*math.cos(y*0.6), ad, (tierra, -0.9))
    # iglesia al fondo
    p.caja(0, 8.2, 0, 7.4, 3.4, 6.2, cal); p.caja(0, 6.42, 0, 5.2, 0.24, 6.6, pied); p.prisma([(-2.6, 6.3, 6.6), (2.6, 6.3, 6.6), (2.6, 6.54, 6.6), (-2.6, 6.54, 6.6)], 0, pied, arriba=[(-0.5, 6.3, 8.1), (0.5, 6.3, 8.1), (0.5, 6.54, 8.1), (-0.5, 6.54, 8.1)]); p.techo2(0, 8.2, 6.2, 3.4, 7.4, 1.5, tej, 0.25, cal, rot=math.pi/2)
    p.caja(0, 6.27, 0, 1.7, 0.1, 3.0, vt); n = 8; [p.cara([(0.85*math.cos(a), 6.22, 3.0 + 0.85*math.sin(a)) for a in (math.pi*i/n, math.pi*(i+1)/n)] + [(0, 6.22, 3.0)], vt) for i in range(n)]; [p.caja(s*1.25, 6.22, 0, 0.42, 0.3, 4.1, pied) for s in (-1, 1)]; p.caja(0, 6.22, 4.1, 3.2, 0.36, 0.26, pied); p.cil(0, 0, 0, 0.55, 0.08, osc, 16, T=Matrix.Translation((0, 6.31, 5.4)) @ Matrix.Rotation(math.pi/2, 4, 'X'))
    for s in (-1, 1):
        x = s*3.6; p.caja(x, 7.1, 0, 2.0, 2.0, 7.4, cal); p.caja(x, 7.1, 7.4, 2.24, 2.24, 0.2, pied); p.caja(x, 7.1, 7.6, 1.7, 1.7, 1.7, cal)
        for dx, dy in ((0, -0.86), (0.86, 0), (-0.86, 0)): p.caja(x + dx, 7.1 + dy, 7.85, 0.62 if dx == 0 else 0.05, 0.62 if dy == 0 else 0.05, 1.1, osc)
        p.caja(x, 7.1, 9.3, 1.95, 1.95, 0.16, pied); p.cil(x, 7.1, 9.46, 1.2, 1.5, tej, 4, 0.05, suave=False); p.caja(x, 7.1, 10.9, 0.06, 0.06, 0.8, mad); p.caja(x, 7.1, 11.35, 0.4, 0.06, 0.06, mad)
    # cabildo con arcada a la izquierda
    X0 = -12.6; p.caja(-10.8, 1.2, 3.3, 3.6, 9.4, 3.1, cal); p.caja(-11.9, 1.2, 0, 1.4, 9.4, 3.4, cal); p.techo4(-10.8, 1.2, 6.4, 3.6, 9.4, 1.5, tej, 0.7, mad)
    for i in range(7): y = -3.2 + 8.8*i/6; p.cil(-9.2, y, 0.3, 0.2, 2.2, pied, 10); p.caja(-9.2, y, 0, 0.56, 0.56, 0.3, pied); p.caja(-9.2, y, 2.5, 0.52, 0.52, 0.2, pied)
    for i in range(6):
        y0, y1 = -3.2 + 8.8*i/6, -3.2 + 8.8*(i+1)/6; m = 8; c, r = (y0+y1)/2, (y1-y0)/2 - 0.12
        for k in range(m): a0, a1 = math.pi*k/m, math.pi*(k+1)/m; ya, yb = c + r*math.cos(a0), c + r*math.cos(a1); za, zb = 2.6 + r*0.72*math.sin(a0), 2.6 + r*0.72*math.sin(a1); p.cara([(-9.0, yb, zb), (-9.0, ya, za), (-9.0, ya, 3.42), (-9.0, yb, 3.42)], cal); p.cara([(-9.0, ya, za), (-9.0, yb, zb), (-9.45, yb, zb), (-9.45, ya, za)], pied)
    p.cara([(-9.05, -3.5, 3.31), (-12.6, -3.5, 3.31), (-12.6, 5.9, 3.31), (-9.05, 5.9, 3.31)], mad)
    p.caja(-8.55, 1.2, 3.42, 0.95, 5.2, 0.13, mad, abajo=True); [p.caja(-8.12, -1.4 + 5.2*i/26, 3.55, 0.05, 0.05, 0.8, verde) for i in range(27)]; p.caja(-8.12, 1.2, 4.33, 0.1, 5.2, 0.08, verde, abajo=True)
    for y in (-2.6, -0.4, 1.2, 2.8, 5.0): p.caja(-8.97, y, 3.5 if abs(y - 1.2) < 1.7 else 4.0, 0.08, 1.0, 2.2 if abs(y - 1.2) < 1.7 else 1.5, vt); p.caja(-8.95, y, 5.72 if abs(y - 1.2) < 1.7 else 5.52, 0.14, 1.25, 0.14, pied)
    # casas a la derecha
    for y, d, hh, m in ((-3.4, 4.4, 5.6, cal2), (1.1, 4.4, 3.4, cal), (5.3, 3.8, 5.4, cal)):
        p.caja(10.9, y, 0, 3.4, d, hh, m); p.caja(10.9, y, 0, 3.5, d + 0.02, 0.5, pied); p.techo2(10.9, y, hh, d, 3.4, 1.2, tej, 0.0, m, rot=math.pi/2, alero=mad); xs = 9.17
        p.cara([(9.2, y - d/2, hh), (8.65, y - d/2, hh - 0.32), (8.65, y + d/2, hh - 0.32), (9.2, y + d/2, hh)][::-1], tej); p.cara([(9.2, y - d/2, hh - 0.12), (9.2, y + d/2, hh - 0.12), (8.65, y + d/2, hh - 0.42), (8.65, y - d/2, hh - 0.42)][::-1], mad)
        p.caja(xs, y - 0.9, 0, 0.1, 1.1, 2.4, vt); p.caja(xs, y + 1.0, 1.0, 0.1, 0.95, 1.3, verde); [p.caja(xs - 0.1, y + 1.0 - 0.4 + 0.2*k, 1.0, 0.04, 0.05, 1.3, verde) for k in range(5)]
        if hh > 5: p.caja(8.75, y, 3.0, 0.9, d*0.8, 0.12, mad, abajo=True); [p.caja(8.34, y - d*0.4 + d*0.8*i/16, 3.1, 0.05, 0.05, 0.75, verde) for i in range(17)]; p.caja(8.34, y, 3.85, 0.09, d*0.8, 0.07, verde, abajo=True); [p.caja(xs, y + t, 3.1, 0.1, 0.9, 2.0, vt) for t in (-1.0, 1.0)]
    # pila en el centro
    p.cil(0, 0.4, 0, 1.9, 0.2, pied, 8, suave=False); p.cil(0, 0.4, 0.2, 1.5, 0.62, pied, 8, tapa=agua('ag', '#3c5b57', '#54776f', '#a9beb3', 1.4), suave=False); p.cil(0, 0.4, 0.8, 0.24, 1.1, pied, 10); p.torno(0, 0.4, 1.9, [(0.2, 0), (0.72, 0.26), (0.78, 0.34), (0.15, 0.3)], pied, 16); p.cil(0, 0.4, 2.2, 0.12, 0.6, pied, 8, 0.06)
    # toldos del mercado
    for x, y, c in ((-4.6, -4.2, '#c9b48c'), (-2.0, -5.6, '#b8705a'), (4.4, -4.6, '#d6c7a0'), (5.6, -1.6, '#8fa0a0')):
        t = liso('toldo' + c, c, 0.2); [p.cil(x + dx, y + dy, 0, 0.045, 1.9 if dy < 0 else 2.3, mad, 6) for dx in (-0.95, 0.95) for dy in (-0.7, 0.7)]; q = [(x - 1.15, y - 0.95, 1.82), (x + 1.15, y - 0.95, 1.82), (x + 1.15, y + 0.95, 2.38), (x - 1.15, y + 0.95, 2.38)]; p.cara(q, t); p.cara(q[::-1], t); p.caja(x, y, 0.7, 1.7, 0.9, 0.08, mad, abajo=True); [p.caja(x - 0.6 + 0.4*i, y, 0.78, 0.32, 0.6, 0.13, liso('fr%d' % i, ('#a8442e', '#c79a3a', '#6f8a3c', '#7a4a2c')[i], 0.4)) for i in range(4)]
    h.arbol(-6.4, 4.2, 0, 4.6, 1.8, 380, 0.24); h.arbol(6.2, 4.4, 0, 4.2, 1.6, 340, 0.24)
    return [p], h
if __name__ == '__main__':
    P, h = armar(); luces((50, 0, 36), color=(1.0, 0.91, 0.77)); hornear(P, h, 'plaza', int(os.environ.get('TAM', 1536)), int(os.environ.get('SPP', 32)), cam=((4, -25, 12), (0, 1, 2.6), 46))
