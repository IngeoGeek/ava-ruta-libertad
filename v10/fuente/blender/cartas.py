"""Reparte la malla en cartas y las acomoda en un mapa de luz sin separación: el horneado usa el rectángulo completo
y el juego muestrea de centro a centro de texel, así no se mezclan vecinas."""
import numpy as np, math
def preparar(b):
    V = np.array(b.v); F = b.f; grupos = {}
    for i, c in enumerate(b.carta): grupos.setdefault(c, []).append(i)
    R = []
    for c, fs in grupos.items():
        n = np.zeros(3)
        for f in fs:
            p = V[list(F[f])]
            for k in range(1, len(p) - 1): n += np.cross(p[k] - p[0], p[k + 1] - p[0])
        l = np.linalg.norm(n); n = n / l if l > 1e-12 else np.array([0, 0, 1.0]); p = V[list(F[fs[0]])]; e = np.roll(p, -1, 0) - p; q = e[np.argmax(np.linalg.norm(e, axis=1))]; q = q - n * (q @ n); lq = np.linalg.norm(q)
        if lq < 1e-9: q = np.cross(n, [1, 0, 0]) if abs(n[0]) < 0.9 else np.cross(n, [0, 1, 0]); lq = np.linalg.norm(q)
        u = q / lq; v = np.cross(n, u); idx = sorted({k for f in fs for k in F[f]}); P = V[idx]; a = np.stack([P @ u, P @ v], 1); m = a.min(0); s = a.max(0) - m; d = max(b.den[f] for f in fs); R.append((c, fs, dict(zip(idx, a - m)), s, d))
    return R
def empacar(rects, W):
    """rects: lista (id, w, h) en texeles; estantes por altura."""
    o = sorted(range(len(rects)), key=lambda i: (-rects[i][2], -rects[i][1])); x = y = h = 0; pos = {}
    for i in o:
        _, w, a = rects[i]
        if x + w > W: x = 0; y += h; h = 0
        if h == 0: h = a
        pos[i] = (x, y); x += w
    return pos, y + h
