from lib import *
def armar():
    limpiar(); p = Pieza(); h = Hojas(); blanco = enlucido('cal', '#efece2', '#8c8676', 0.35, 0.6); pied = sillar('estribo', ['#8b7a5e', '#6f614c', '#a08c6b', '#5d5243'], 0.55, 0.34, '#4a4236', 0.8, 0.8); lad = sillar('ladrillo', ['#8d4630', '#a5573c', '#6f3627'], 0.24, 0.5, '#5b4a3c', 0.4); pasto_ = pasto(); tierra = suelo('tierra', [(0.3, '#5a4632'), (0.5, '#7c6446'), (0.7, '#9a815c')], 0.9, 8); camino = suelo('camino', [(0.3, '#8a785c'), (0.5, '#a6916f'), (0.7, '#bda987')], 1.2, 10, 0.4); rio = agua('rio', '#4e3c22', '#6f5836', '#b9a98a', 1.1)
    Rr = 2.6; esp = 0.62; zc = 0.9; L = 9.2; an = 1.55; H = zc + Rr + esp + 0.62
    zcam = lambda x: 1.75 + (H - 1.75) * max(0, 1 - abs(x) / L)
    # terreno con el río cruzando en Y
    cauce = lambda x, y: x - 0.7 * math.sin(y * 0.22) * (1 if abs(y) > 2 else abs(y) / 2)
    def fz(x, y):
        d = abs(cauce(x, y)); b = 0.0 + min(1, max(0, (d - 2.35) / 1.5)) ** 0.8 * 1.25; b += 0.28 * math.sin(x * 0.5 + 1) * math.cos(y * 0.4) * min(1, max(0, d - 3) / 3)
        r = math.exp(-(y / 2.4) ** 2) * min(1, max(0, d - 3) / 2.5); z = b * (1 - r) + r * min(zcam(x) - 0.12, 1.85) if abs(x) > 3.2 else b; return z + (0.10 * max(0, y) if d > 4 else 0) + 0.04 * math.sin(x * 3.1) * math.cos(y * 2.7)
    def fm(x, y, z):
        d = abs(cauce(x, y));
        if d < 2.75: return tierra
        if abs(y) < 0.95 and abs(x) > 7.2: return camino
        return pasto_
    p.terreno(-11, -8, 11, 8, 66, 48, fz, fm, (tierra, -1.1)); p.cara([(-3.4, -8, 0.16), (3.4, -8, 0.16), (3.4, 8, 0.16), (-3.4, 8, 0.16)], rio)
    # tímpanos con arco: tiras verticales
    N_ = 56
    for sy in (-1, 1):
        y = sy * an
        for i in range(N_):
            x0, x1 = -L + 2*L*i/N_, -L + 2*L*(i+1)/N_; r2 = Rr + esp
            lo = lambda x: zc + math.sqrt(max(0, r2*r2 - x*x)) if abs(x) < r2 else 0.3
            a = [(x0, y, lo(x0)), (x1, y, lo(x1)), (x1, y, zcam(x1)), (x0, y, zcam(x0))]; p.cara(a if sy < 0 else a[::-1], blanco)
        # dovelas del arco
        n = 19
        for i in range(n):
            t0, t1 = math.pi * i / n + 0.004, math.pi * (i + 1) / n - 0.004; c = ['#a88d6a', '#8f6f55', '#b79f7b', '#9c7a62', '#85705a'][R.randrange(5)]; m = liso('dov' + c, c, 0.35); ye = y + sy * R.uniform(0.05, 0.09); f = lambda t, r, yy: (r*math.cos(t), yy, zc + r*math.sin(t)); re = Rr + esp + R.uniform(-0.03, 0.05)
            q = [f(t0, Rr, ye), f(t0, re, ye), f(t1, re, ye), f(t1, Rr, ye)]; p.cara(q if sy < 0 else q[::-1], m); g = [f(t0, re, ye), f(t0, re, y), f(t1, re, y), f(t1, re, ye)]; p.cara(g if sy < 0 else g[::-1], m)
        # remate de ladrillo del pretil
        yp = sy * (an - 0.16); m = 34
        for i in range(m):
            x0, x1 = -L + 2*L*i/m, -L + 2*L*(i+1)/m; p.viga((x0, yp, zcam(x0) + 0.62), (x1, yp, zcam(x1) + 0.62), 0.46, 0.13, lad)
            for yy, s2 in ((y, sy), (y - sy*0.32, -sy)): q = [(x0, yy, zcam(x0) - (0.02 if s2 == sy else 0.1)), (x1, yy, zcam(x1) - (0.02 if s2 == sy else 0.1)), (x1, yy, zcam(x1) + 0.56), (x0, yy, zcam(x0) + 0.56)]; p.cara(q if s2 < 0 else q[::-1], blanco)
        # pilastra central y pilares de los extremos
        p.caja(0, y + sy*0.02, H - 0.72, 0.82, 0.62, 1.75, blanco); p.caja(0, y + sy*0.02, H + 1.03, 1.02, 0.8, 0.16, pied); p.cil(0, y + sy*0.02, H + 1.19, 0.3, 0.26, blanco, 10, 0.12)
        for sx in (-1, 1): p.caja(sx*(L + 0.2), y - sy*0.05, 1.0, 0.62, 0.62, 1.75, sillar('pilar', ['#b9a88a', '#a39275', '#c8b89a'], 0.7, 0.4)); p.caja(sx*(L + 0.2), y - sy*0.05, 2.75, 0.8, 0.8, 0.14, pied)
    # intradós, calzada y estribos
    n = 22
    for i in range(n):
        t0, t1 = math.pi*i/n, math.pi*(i+1)/n; p.cara([(Rr*math.cos(t0), -an, zc + Rr*math.sin(t0)), (Rr*math.cos(t1), -an, zc + Rr*math.sin(t1)), (Rr*math.cos(t1), an, zc + Rr*math.sin(t1)), (Rr*math.cos(t0), an, zc + Rr*math.sin(t0))], pied)
    m = 34
    for i in range(m): x0, x1 = -L + 2*L*i/m, -L + 2*L*(i+1)/m; p.cara([(x0, -an, zcam(x0) - 0.05), (x1, -an, zcam(x1) - 0.05), (x1, an, zcam(x1) - 0.05), (x0, an, zcam(x0) - 0.05)], adoquin('calzada', ('#a59779', '#82765e', '#b9ab8d'), 3.0))
    for sx in (-1, 1):
        for sy in (-1, 1): p.caja(sx*(Rr + 0.75), sy*(an + 0.30), -0.6, 1.5, 0.9, 1.62, pied)
        p.caja(sx*(Rr + 0.3), 0, -0.6, 0.62, 2*an, 1.52, pied)
    for _ in range(26): x = R.choice((-1, 1)) * R.uniform(2.0, 3.0); y = R.uniform(-7.5, 7.5); r = R.uniform(0.12, 0.34); p.cil(x + 0.7*math.sin(y*0.22), y, 0.02, r, r*0.8, liso('roca', '#7a7060'), 6, r*0.55)
    # vegetación
    h.arbol(-8.6, 5.6, 1.6, 6.6, 2.5, 620, 0.26); h.arbol(7.4, 6.2, 1.7, 5.4, 2.1, 480, 0.25, ('#2b3f22', '#3e5a2c', '#587238')); h.arbol(-4.6, 6.9, 1.4, 4.4, 1.7, 360, 0.24, ('#3a4c22', '#5d6f30', '#7d8b40')); h.arbol(9.3, -5.8, 1.2, 3.4, 1.4, 260, 0.22)
    for _ in range(330):
        x, y = R.uniform(-10.6, 10.6), R.uniform(-7.7, 7.7); d = abs(cauce(x, y))
        if d > 2.9 and not (abs(y) < 2.0): h.mata(x, y, fz(x, y) - 0.03, R.uniform(0.16, 0.42), 4)
    return [p], h
if __name__ == '__main__':
    P, h = armar(); luces((50, 0, 28)); hornear(P, h, 'boyaca', int(os.environ.get('TAM', 1536)), int(os.environ.get('SPP', 32)), cam=((7, -19, 6.2), (0, 0, 2.3), 40))
