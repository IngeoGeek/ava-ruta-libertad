from lib import *
def armar():
    limpiar(); p = Pieza(); casco = tablas('casco', '#5a3d24', '#35231a', 0.3); fr = liso('franja', '#c9a45a', 0.15); cub = tablas('cubierta', '#a88a5e', '#7d6340', 0.22); mad = madera('mad', '#7a5a38', '#4d3823'); vela = suelo('vela', [(0.3, '#d8cba8'), (0.5, '#ece2c6'), (0.7, '#f5eed8')], 0.5, 3, 0.3); osc = liso('osc', '#1b1512', 0.1)
    n = 18; L = 9.0
    def sec(i):
        t = i/n; x = -L/2 + L*t; w = 1.25*(math.sin(math.pi*(0.16 + 0.84*t))**0.55 if t < 0.999 else 0.0); sh = 1.25 + 0.55*(2*t - 0.95)**2 + (0.45 if t < 0.2 else 0); return x, max(0.0, w), sh
    for i in range(n):
        x0, w0, s0 = sec(i); x1, w1, s1 = sec(i+1)
        for s in (-1, 1):
            niv = [(0.45, -0.7), (0.82, 0.0), (1.0, 0.75), (0.97, 1.0)]
            for (a, za), (b, zb) in zip(niv, niv[1:]):
                f = lambda x, w, sh, k, z: Vector((x + 0.35*(z if z > 0 else 0)*((x/L)**3)*4, s*w*k, z*sh if z > 0 else z)); q = [f(x0, w0, s0, a, za), f(x1, w1, s1, a, za), f(x1, w1, s1, b, zb), f(x0, w0, s0, b, zb)]; p.cara(q if s < 0 else q[::-1], fr if za == 0.75 else casco)
            q = [Vector((x0, s*w0*0.93, s0*0.97)), Vector((x1, s*w1*0.93, s1*0.97)), Vector((x1, s*w1*0.93, s1*0.72)), Vector((x0, s*w0*0.93, s0*0.72))]; p.cara(q if s < 0 else q[::-1], mad)
        p.cara([(x0, -w0*0.95, s0*0.74), (x1, -w1*0.95, s1*0.74), (x1, w1*0.95, s1*0.74), (x0, w0*0.95, s0*0.74)], cub)
    x0, w0, s0 = sec(0); p.cara([(x0, w0*0.45, -0.7), (x0, -w0*0.45, -0.7), (x0, -w0, s0*0.75), (x0, -w0*.97, s0), (x0, w0*.97, s0), (x0, w0, s0*0.75)], casco); [p.caja(x0 - 0.02, y, 0.75, 0.05, 0.3, 0.32, osc) for y in (-0.45, 0, 0.45)]
    [p.caja(-2.6 + 1.05*i, s*(sec(3 + 2*i)[1]*0.95), 0.62, 0.24, 0.12, 0.2, osc) for i in range(5) for s in (-1, 1)]
    for x, H in ((-1.5, 8.2), (1.9, 7.6)):
        p.cil(x, 0, 0.8, 0.11, H, mad, 8, 0.05)
        for z, w, h_ in ((2.3, 2.1, 2.25), (4.75, 1.65, 1.75), (6.65, 1.15, 1.1)):
            if z + h_ > H + 1.0: continue
            p.cil(0, 0, -w, 0.05, 2*w, mad, 6, T=Matrix.Translation((x + 0.12, 0, z + h_)) @ Matrix.Rotation(math.pi/2, 4, 'X')); a, b = 6, 4; g = [[Vector((x + 0.16 + 0.42*math.sin(math.pi*(0.1 + 0.9*j/b))*(1 - (2*i/a - 1)**2*0.6), (2*i/a - 1)*w*(1.06 - 0.10*j/b), z + h_*j/b)) for i in range(a+1)] for j in range(b+1)]
            for j in range(b):
                for i in range(a): q = [g[j][i], g[j][i+1], g[j+1][i+1], g[j+1][i]]; p.cara(q[::-1], vela, True)
        for s in (-1, 1): p.viga((x - 0.5, s*1.15, 1.2), (x, 0, H*0.72), 0.025, 0.025, osc); p.viga((x + 0.5, s*1.15, 1.2), (x, 0, H*0.72), 0.025, 0.025, osc)
    p.viga((3.9, 0, 1.5), (6.3, 0, 2.4), 0.12, 0.12, mad)
    for q in ([(6.2, 0, 2.4), (4.1, 0.1, 1.9), (2.0, 0, 6.6)], [(5.2, 0, 2.05), (3.0, 0.1, 1.9), (2.0, 0, 5.0)], [(-1.6, 0, 2.0), (-4.7, 0.18, 2.3), (-4.2, 0.15, 4.4), (-1.6, 0, 5.6)]): p.cara([Vector(v) for v in q], vela)
    p.caja(-3.3, 0, 1.15, 1.7, 1.6, 0.75, casco, tapa=cub); p.cil(-4.45, 0, 1.6, 0.04, 2.0, mad, 6)
    q = [(-4.45, 0, 3.5), (-4.45, 0, 2.8), (-5.5, 0.12, 2.75), (-5.5, 0.12, 3.45)]; b = liso('band', '#efe9da', 0.05); p.cara(q, b); p.cara(q[::-1], b); c = liso('cruz', '#a8242a', 0.05)
    for s in (-0.025, 0.025): p.viga((-4.5, s, 2.86), (-5.45, 0.12 + s, 3.38), 0.02, 0.09, c); p.viga((-4.5, s, 3.42), (-5.45, 0.12 + s, 2.82), 0.02, 0.09, c)
    return [p], None
if __name__ == '__main__':
    P, h = armar(); luces((50, 0, -40), color=(1.0, 0.92, 0.8)); hornear(P, h, 'barco', int(os.environ.get('TAM', 768)), int(os.environ.get('SPP', 32)), cam=((-9, -15, 6.5), (0.4, 0, 3.8), 44))
