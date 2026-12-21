from lib import *
from mathutils import noise
def armar():
    limpiar(); p = Pieza(); h = Hojas(); cal = enlucido('cal', '#efe8d6', '#9a8f79', 0.3, 0.2); cal2 = enlucido('cal2', '#e2cfa4', '#93805c', 0.3, 0.2); cal3 = enlucido('cal3', '#dfe3dc', '#8d9285', 0.3, 0.2); tej = teja(w=0.34, l=0.5); paja = madera('paja', '#a88c55', '#6d5630', 2.0); mad = madera('mad', '#6d5134', '#44301e'); osc = liso('osc', '#2b221a', 0.1); pied = sillar('piedra', ['#a99a7d', '#948568', '#bcae90'], 0.5, 0.3, '#5f5644', 0.6, 0.6); roca = suelo('roca', [(0.3, '#4d4031'), (0.5, '#78644a'), (0.68, '#9c8763')], 0.7, 6, 1.0)
    costa = lambda y: -2.2 + 5.2*(y/14.0)**2 + 0.35*math.sin(y*0.9)   # x de la orilla (media luna)
    def fz(x, y):
        d = x - costa(y); z = max(-0.9, min(0.42, d*0.30)) if d < 1.5 else 0.42 + 0.015*(d - 1.5)
        if d > 5.5: q = d - 5.5; r = abs(noise.noise(Vector((x*0.16, y*0.16, 1.3)))) ; z += min(1, q/9)**1.55 * (3.4 + 7.5*(0.55 - r) + 1.6*noise.noise(Vector((x*0.45, y*0.45, 5)))) * (0.7 + 0.3*math.cos(y*0.16))
        cab = math.exp(-((y - 13.2)/2.6)**2) * max(0, min(1, (d + 4.5)/4)); z = max(z, cab*2.3 + 0.3*noise.noise(Vector((x*0.6, y*0.6, 2))) - 0.2 if cab > 0.12 else z)
        return z
    # suelo por altura: arena, llano, monte seco, selva, páramo y nieve
    m, nt, bs, uv, pos = __import__('lib')._mat('tierrafirme'); k = N(nt); z = k.sep(pos)[2]; r = k.noise(pos, 0.8, 6, 0.65); r2 = k.noise(pos, 5, 4, 0.7); t = k.mat('DIVIDE', k.mat('ADD', k.mat('ADD', z, k.mat('MULTIPLY', k.mat('SUBTRACT', r, 0.5), 1.1)), 0.4), 8.6)
    col = k.ramp(t, [(0.0, '#d9c494'), (0.085, '#dcc998'), (0.12, '#a59a5a'), (0.22, '#7f8a43'), (0.42, '#4b6a35'), (0.60, '#5e6b45'), (0.72, '#8b8067'), (0.80, '#b5ada0'), (0.86, '#f3f5f7')]); col = k.mix(k.mat('MULTIPLY', r2, 0.35), col, '#3a3a22'); k.lk(col, bs.inputs[0]); k.bump(r2, 0.6, 0.12, bs); MATS['tierrafirme'] = m
    p.terreno(-6, -14, 18, 14, 72, 80, fz, m, (suelo('corte', [(0.3, '#6a5138'), (0.7, '#a08358')]), -1.6))
    # mar con color por profundidad
    ma, nt, bs, uv, pos = __import__('lib')._mat('mar'); k = N(nt); at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Zona'; zz = k.sep(at.outputs[0])[0]; r = k.noise(pos, 0.9, 6, 0.6, (1, 1.8, 1)); q = k.mat('ADD', zz, k.mat('MULTIPLY', k.mat('SUBTRACT', r, 0.5), 0.35)); col = k.ramp(q, [(0.0, '#1d5672'), (0.35, '#2b7f94'), (0.62, '#4fb0ac'), (0.82, '#9ed6c4'), (0.93, '#f0f4ea'), (1, '#f0f4ea')]); k.lk(col, bs.inputs[0]); k.bump(r, 0.5, 0.15, bs)
    mx, my = -11.2, 3.4
    def zmar(x, y): d = costa(y) - x; a = 1 - max(0, min(1, d/6.5)); rr = math.hypot((x-mx)/2.6, (y-my)/2.0); return max(0, min(1, max(a**1.5, 1.05 - 0.75*max(0, rr - 0.95)*2.0 if rr < 1.7 else 0)))
    p.terreno(-18, -14, 5.5, 14, 80, 84, lambda x, y: 0.02, ma, zona=zmar)
    p.prisma([(-18, -14, -1.6), (-5.9, -14, -1.6), (-5.9, 14, -1.6), (-18, 14, -1.6)], 0, liso('fondo', '#1d4a60', 0.2), arriba=[(-18, -14, 0.0), (-5.9, -14, 0.0), (-5.9, 14, 0.0), (-18, 14, 0.0)])
    # El Morro
    def zm(x, y): r = math.hypot((x-mx)/2.5, (y-my)/1.8); return -0.4 + 2.7*max(0, 1 - r**1.5)*(0.85 + 0.5*noise.noise(Vector((x*0.9, y*0.9, 7)))) + 0.25*noise.noise(Vector((x*2.2, y*2.2, 3)))
    p.terreno(mx-3, my-2.4, mx+3, my+2.4, 34, 28, zm, roca); zt = zm(mx+0.2, my) - 0.25; p.caja(mx+0.2, my, zt, 1.5, 1.1, 0.75, pied); [p.caja(mx + 0.2 + dx, my + dy, zt + 0.75, 0.22, 0.22, 0.17, pied) for dx in (-.62, -.2, .2, .62) for dy in (-.42, .42)]; p.cil(mx - 0.42, my - 0.42, zt + 0.5, 0.17, 0.62, pied, 8); p.cil(mx - 0.42, my - 0.42, zt + 1.12, 0.21, 0.2, pied, 8, 0.02)
    # pueblo: manzanas alrededor de la plaza
    def casa(x, y, w, d, a, tipo):
        z = fz(x, y) - 0.12; hh = 0.72 if tipo != 'paja' else 0.5
        if tipo == 'paja': p.caja(x, y, z, w, d, hh, cal2, rot=a); p.techo4(x, y, z + hh, w, d, 0.62, paja, 0.14, None, a, cumbre=w*0.22)
        else:
            if R.random() < 0.28: hh = 1.12
            p.caja(x, y, z, w, d, hh, R.choice((cal, cal, cal2, cal3)), rot=a); p.techo2(x, y, z + hh, w, d, 0.34, tej, 0.09, cal, a, cumb=0.07)
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z')
        for s in (-1, 1):
            for t in (-0.25, 0.25): p.caja(t*w, s*(d/2 + 0.006), 0.12 if t < 0 else 0.26, 0.13, 0.02, 0.36 if t < 0 else 0.2, osc, T=M)
    px, py = 2.6, 0.0
    for i in range(-3, 4):
        for j in range(-5, 6):
            x, y = px + i*1.75 + 0.15*math.sin(j*2.1), py + j*1.72 + 0.12*math.cos(i*3); d = x - costa(y)
            if d < 2.1 or d > 7.6 or (abs(i) < 1 and abs(j) < 1) or (i == 1 and abs(j) < 1): continue
            borde = abs(j) >= 4 or i >= 2 and R.random() < 0.4
            for s in (-1, 1): casa(x + R.uniform(-.05, .05), y + s*0.40, R.uniform(1.1, 1.38), 0.60, 0, 'paja' if borde else 'teja')
    # catedral blanca frente a la plaza
    X, Y, Z = px + 2.0, py, fz(px + 2.0, py) - 0.1; p.caja(X, Y, Z, 2.7, 1.15, 1.35, cal); p.techo2(X, Y, Z + 1.35, 2.7, 1.15, 0.42, tej, 0.06, cal, cumb=0.09); [p.caja(X + 0.1, Y + s*0.82, Z, 2.3, 0.5, 0.78, cal) for s in (-1, 1)]; [p.caja(X + 0.1, Y + s*0.84, Z + 0.78, 2.36, 0.58, 0.06, tej) for s in (-1, 1)]
    p.caja(X - 1.40, Y, Z, 0.22, 1.75, 1.45, cal); p.prisma([(X-1.51, Y-0.75, Z+1.45), (X-1.29, Y-0.75, Z+1.45), (X-1.29, Y+0.75, Z+1.45), (X-1.51, Y+0.75, Z+1.45)], 0, cal, arriba=[(X-1.51, Y-0.08, Z+2.05), (X-1.29, Y-0.08, Z+2.05), (X-1.29, Y+0.08, Z+2.05), (X-1.51, Y+0.08, Z+2.05)]); p.caja(X - 1.52, Y, Z, 0.04, 0.36, 0.72, osc); p.cil(0, 0, 0, 0.14, 0.03, osc, 12, T=Matrix.Translation((X - 1.51, Y, Z + 1.25)) @ Matrix.Rotation(-math.pi/2, 4, 'Y'))
    p.caja(X - 1.2, Y - 1.0, Z, 0.72, 0.72, 1.9, cal); [p.caja(X - 1.2 + dx, Y - 1.0 + dy, Z + 1.55, 0.2 if dx == 0 else 0.03, 0.2 if dy == 0 else 0.03, 0.3, osc) for dx, dy in ((-.35, 0), (.35, 0), (0, -.35), (0, .35))]; p.caja(X - 1.2, Y - 1.0, Z + 1.9, 0.84, 0.84, 0.07, cal); p.torno(X - 1.2, Y - 1.0, Z + 1.97, [(0.36, 0), (0.34, 0.16), (0.22, 0.34), (0.05, 0.42), (0.03, 0.62)], cal, 12); p.torno(X + 0.7, Y, Z + 1.5, [(0.5, 0), (0.5, 0.26), (0.44, 0.44), (0.26, 0.62), (0.05, 0.7), (0.03, 0.9)], cal, 14)
    p.cara([(px-0.85, py-0.9, 0.52), (px+0.72, py-0.9, 0.52), (px+0.72, py+0.9, 0.52), (px-0.85, py+0.9, 0.52)], adoquin('plaza', ('#c0ac84', '#a8956f', '#d0be97'), 5)); p.cil(px, py, 0.5, 0.22, 0.13, pied, 12); p.cil(px, py, 0.6, 0.06, 0.28, pied, 8)
    # muelle, botes y goleta
    yM = -1.9; xM = costa(yM); p.caja(xM - 1.6, yM, 0.20, 3.9, 0.42, 0.08, tablas('muelle', '#8a6d4a', '#5d462d', 0.12), abajo=True); [p.cil(xM - 3.4 + 0.45*i, yM + s*0.17, -0.4, 0.035, 0.75, mad, 6) for i in range(8) for s in (-1, 1)]; [p.caja(xM - 3.1 + 0.3*i, yM + 0.08*(-1)**i, 0.28, 0.17, 0.15, 0.15, mad) for i in range(3)]
    def bote(x, y, a, vela=None, L=1.0):
        T = Matrix.Translation((x, y, 0.02)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(L, 4); n = 8; sec = [(-0.5 + i/n, 0.17*math.sin(math.pi*min(1, 0.15 + 0.85*i/n)) ** 0.6 if i < n else 0.0) for i in range(n+1)]
        for (x0, w0), (x1, w1) in zip(sec, sec[1:]):
            for s in (-1, 1): q = [T @ Vector((x0, s*w0*0.6, -0.05)), T @ Vector((x1, s*w1*0.6, -0.05)), T @ Vector((x1, s*w1, 0.16)), T @ Vector((x0, s*w0, 0.16))]; p.cara(q if s < 0 else q[::-1], mad)
            p.cara([T @ Vector((x0, -w0*.9, 0.10)), T @ Vector((x1, -w1*.9, 0.10)), T @ Vector((x1, w1*.9, 0.10)), T @ Vector((x0, w0*.9, 0.10))], paja)
        if vela: p.viga(T @ Vector((0, 0, 0.1)), T @ Vector((0, 0, 1.15)), 0.03, 0.03, mad); q = [T @ Vector((-0.42, 0.10, 0.26)), T @ Vector((0.03, 0.0, 0.26)), T @ Vector((0.03, 0, 1.12))]; p.cara(q, vela); p.cara(q[::-1], vela); q = [T @ Vector((0.05, 0, 0.3)), T @ Vector((0.46, 0.05, 0.24)), T @ Vector((0.05, 0, 0.98))]; p.cara(q, vela); p.cara(q[::-1], vela)
    vela = liso('vela', '#efe6cf', 0.12)
    for x, y, a, v, L in ((-6.6, -4.6, 0.5, vela, 1.7), (-8.4, -8.6, 2.6, vela, 1.3), (-5.2, 1.4, 1.2, None, 0.9), (-4.6, -5.4, 0.3, None, 0.8), (-6.4, 6.6, 0.2, vela, 1.2), (-4.2, 2.6, 2.0, None, 0.75)): bote(x, y, a, v, L)
    for _ in range(46):
        y = R.uniform(-12, 10.5); x = costa(y) + R.uniform(1.0, 1.9); h.palma(x, y, fz(x, y), R.uniform(0.9, 1.5), 0.62, 9)
    for _ in range(90):
        x, y = R.uniform(3, 12), R.uniform(-13, 12.6); d = x - costa(y); lib = not (abs(y) < 9 and 1.9 < d < 7.8)
        if d > 2.2 and lib and fz(x, y) < 3.4: h.copa((x, y, fz(x, y) + 0.16), 0.36, 0.36, 0.28, 20, 0.12)
    return [p], h
if __name__ == '__main__':
    P, h = armar(); luces((54, 0, -52), color=(1.0, 0.90, 0.74)); hornear(P, h, 'santamarta', int(os.environ.get('TAM', 2048)), int(os.environ.get('SPP', 32)), cam=((-26, -17, 15), (0.5, 0.2, 0.8), 40))
