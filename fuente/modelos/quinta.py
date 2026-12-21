from lib import *
def armar():
    limpiar(); p = Pieza(); h = Hojas(); ocre = enlucido('ocre', '#d9a441', '#8a6430', 0.4, 0.3); cal = enlucido('cal', '#f0ebdd', '#968c78', 0.3, 0.3); tej = teja(); mad = madera('mad', '#5f4229', '#3b291a'); vt = tablas('puerta', '#6b4527', '#46301d', 0.2); osc = liso('osc', '#1c1712', 0.1); pas = pasto(); sen = suelo('sendero', [(0.3, '#a58a63'), (0.5, '#bfa67d'), (0.7, '#d2bc95')], 0.9, 9, 0.4); bald = sillar('baldosa', ['#a85f3f', '#94523a', '#b8714e'], 0.4, 0.4, '#6d4a38', 0.4); lad = sillar('ladrillo', ['#96553c', '#a96a4b', '#7d4431'], 0.3, 0.14, '#7c6a58', 0.5, 0.6); tierra = suelo('tierra', [(0.3, '#5b4631'), (0.7, '#94784f')])
    cam = lambda x, y: abs(x + 1.0 - 0.6*math.sin(y*0.4)) < 1.25 and y < -3.4 or (abs(y + 6.6 - 0.4*math.sin(x*0.3)) < 0.95)
    p.terreno(-15, -11, 15, 11, 60, 44, lambda x, y: 0.09*math.sin(x*0.6)*math.cos(y*0.5) if abs(x) > 9.5 or abs(y) > 6 else 0, zonal('jardin', PASTO, [(0.3, '#a58a63'), (0.5, '#bfa67d'), (0.7, '#d2bc95')]), (tierra, -0.9), zona=lambda x, y: max(1.7 - abs(x + 1.0 - 0.6*math.sin(y*0.4)) if y < -3.4 else 0, 1.4 - abs(y + 6.6 - 0.4*math.sin(x*0.3))))
    # casa principal: un piso, muros ocre, galería al frente
    X, Y, W, D, H = -1.0, 0.8, 14.5, 6.2, 3.7; p.caja(X, Y - 0.9, 0, W + 1.4, D + 3.4, 0.34, lad, tapa=bald); p.caja(X, Y, 0.34, W, D, H - 0.34, ocre); p.caja(X, Y, 0.34, W + 0.08, D + 0.08, 0.5, cal)
    p.techo4(X, Y - 0.55, H, W, D + 1.6, 2.7, tej, 0.95, mad)
    yg = Y - D/2 - 1.55
    for i in range(8):
        x = X - W/2 + 0.25 + (W - 0.5)*i/7; p.caja(x, yg, 0.34, 0.42, 0.42, H - 0.5, cal); p.caja(x, yg, 0.34, 0.56, 0.56, 0.4, cal); p.caja(x, yg, H - 0.42, 0.56, 0.56, 0.16, cal)
        if i < 7:
            x2 = X - W/2 + 0.25 + (W - 0.5)*(i+1)/7
            if i != 3: n = 9; [p.caja(x + (x2-x)*(k+1)/(n+1), yg, 0.34, 0.06, 0.06, 0.85, mad) for k in range(n)]; p.caja((x+x2)/2, yg, 1.16, x2 - x, 0.12, 0.09, mad, abajo=True)
    p.caja(X, yg, H - 0.27, W + 0.2, 0.3, 0.27, mad, abajo=True)
    for i in range(24): p.caja(X - W/2 + W*i/23, Y - D/2 - 0.9, H - 0.16, 0.11, 2.4, 0.14, mad, abajo=True)
    for x, t in ((-6.9, 'v'), (-4.9, 'p'), (-2.9, 'v'), (-1.0, 'P'), (0.9, 'v'), (2.9, 'p'), (4.9, 'v')):
        y = Y - D/2 - 0.05; w, z, hh = (1.15, 0.36, 2.35) if t == 'p' else (1.6, 0.36, 2.6) if t == 'P' else (1.05, 1.15, 1.5); p.caja(x, y, z - (0.1 if t == 'v' else 0), w + 0.34, 0.12, hh + (0.27 if t == 'v' else 0.17), cal); p.caja(x, y - 0.05, z, w, 0.08, hh, vt)
        if t == 'v': [p.caja(x - w/2 + w*(k+.5)/5, y - 0.13, z, 0.045, 0.05, hh, mad) for k in range(5)]
    for y in (-0.6, 2.2):
        for sx in (-1, 1): p.caja(X + sx*(W/2 + 0.04), y, 1.15, 0.1, 1.35, 1.75, cal); p.caja(X + sx*(W/2 + 0.09), y, 1.25, 0.06, 1.0, 1.5, vt)
    p.caja(X, yg - 0.95, 0, 2.4, 0.5, 0.17, lad)
    # trapiche con chimenea
    p.caja(10.6, 4.4, 0, 6.2, 4.6, 3.0, ocre); p.techo2(10.6, 4.4, 3.0, 6.2, 4.6, 1.7, tej, 0.5, ocre, alero=mad); p.caja(10.6, 2.06, 0, 1.8, 0.1, 2.3, osc); [p.caja(10.6 + s*1.02, 2.0, 0, 0.24, 0.16, 2.45, cal) for s in (-1, 1)]; p.caja(10.6, 2.0, 2.35, 2.3, 0.16, 0.22, cal)
    p.caja(13.0, 8.0, 0, 1.9, 1.9, 1.3, lad); p.cil(13.0, 8.0, 1.3, 0.72, 6.2, lad, 12, 0.46); p.cil(13.0, 8.0, 7.5, 0.56, 0.24, lad, 12)
    # pila del patio y murete
    p.cil(-10.8, -6.4, 0, 1.45, 0.62, cal, 20, tapa=agua('ag', '#2f5a5a', '#3f7473', '#8fb0a8', 1.6)); p.cil(-10.8, -6.4, 0.62, 0.22, 0.9, cal, 10); p.torno(-10.8, -6.4, 1.5, [(0.2, 0), (0.75, 0.24), (0.8, 0.3), (0.1, 0.3)], cal, 16)
    for x in (-13.5, -12, 6.5, 8, 9.5, 11, 12.5): p.caja(x, -10.2, 0, 1.52, 0.35, 0.85, cal)
    # árboles: samán y tamarindos, palmas
    h.arbol(-11.6, 3.6, 0, 9.0, 4.0, 900, 0.30, ('#35481f', '#536a2c', '#7b8a3c')); h.arbol(6.6, -8.2, 0, 6.0, 2.6, 560, 0.26); h.arbol(4.4, 8.6, 0, 7.2, 3.0, 600, 0.28, ('#2c421f', '#456029', '#66793a')); h.arbol(-7.2, 8.8, 0, 6.4, 2.6, 480, 0.27)
    for x, y, a in ((-13.6, -3.0, 7.2), (12.6, -5.8, 7.8), (9.2, -4.6, 6.2), (-7.0, -9.2, 5.8), (14.0, 1.2, 6.6)): h.palma(x, y, 0, a, 2.5)
    for _ in range(60): x = R.uniform(-8.2, 6.4); h.copa((x, -4.75 + R.uniform(-.1, .1), 0.22), 0.36, 0.26, 0.26, 12, 0.13, ('#3b5a26', '#5c7a34', R.choice(('#b83a3f', '#d8a53a', '#7a9040', '#c86a8a')))) if abs(x + 1) > 1.7 else None
    for _ in range(240):
        x, y = R.uniform(-14.6, 14.6), R.uniform(-10.6, 10.6)
        if not cam(x, y) and not (-9.2 < x < 7.2 and -4.5 < y < 4.4) and not (7.2 < x < 14 and 1.8 < y < 9.2): h.mata(x, y, 0, R.uniform(0.16, 0.36), 4)
    return [p], h
if __name__ == '__main__':
    P, h = armar(); luces((47, 0, 30), color=(1.0, 0.92, 0.78)); hornear(P, h, 'quinta', int(os.environ.get('TAM', 1536)), int(os.environ.get('SPP', 32)), cam=((11, -29, 13), (0.6, 0, 2.3), 44))
