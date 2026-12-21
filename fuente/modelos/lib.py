"""Biblioteca de modelado y horneado (Blender 5.x como módulo de Python) para los lugares históricos."""
import bpy, bmesh, math, random, sys, os, time
from mathutils import Vector, Matrix
R = random.Random(7)
OUT = os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'))
MATS = {}

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); R.seed(7)

# ---------- materiales procedurales (coordenadas en metros en la capa UV «tex») ----------
def _mat(nombre):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; n.clear()
    out = n.new('ShaderNodeOutputMaterial'); bs = n.new('ShaderNodeBsdfDiffuse'); nt.links.new(bs.outputs[0], out.inputs[0])
    uv = n.new('ShaderNodeUVMap'); uv.uv_map = 'tex'; geo = n.new('ShaderNodeNewGeometry')
    return m, nt, bs, uv.outputs[0], geo.outputs['Position']
class N:
    """Atajos para armar nodos."""
    def __init__(s, nt): s.nt = nt; s.n = nt.nodes; s.l = nt.links
    def lk(s, a, b): s.l.new(a, b)
    def noise(s, vec, esc, det=4, rug=0.6, scale=None):
        if scale: vec = s.map(vec, scale)
        t = s.n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = esc; t.inputs['Detail'].default_value = det; t.inputs['Roughness'].default_value = rug; s.lk(vec, t.inputs['Vector']); return t.outputs[0]
    def map(s, vec, scale=(1, 1, 1), loc=(0, 0, 0), rot=(0, 0, 0)):
        t = s.n.new('ShaderNodeMapping'); t.inputs['Scale'].default_value = scale; t.inputs['Location'].default_value = loc; t.inputs['Rotation'].default_value = rot; s.lk(vec, t.inputs[0]); return t.outputs[0]
    def ramp(s, fac, stops):
        t = s.n.new('ShaderNodeValToRGB'); e = t.color_ramp.elements
        while len(e) < len(stops): e.new(0.5)
        for k, (p, c) in enumerate(stops): e[k].position = p; e[k].color = (*lin(c), 1)
        s.lk(fac, t.inputs[0]); return t.outputs[0]
    def mix(s, fac, a, b, modo='MIX'):
        t = s.n.new('ShaderNodeMixRGB'); t.blend_type = modo
        for sock, v in ((t.inputs[0], fac), (t.inputs[1], a), (t.inputs[2], b)):
            if hasattr(v, 'links') or hasattr(v, 'is_linked'): s.lk(v, sock)
            elif isinstance(v, (int, float)): sock.default_value = v
            else: sock.default_value = (*lin(v), 1)
        return t.outputs[0]
    def mat(s, op, a, b=0.0, c=0.0):
        t = s.n.new('ShaderNodeMath'); t.operation = op
        for i, v in enumerate((a, b, c)):
            if hasattr(v, 'is_linked'): s.lk(v, t.inputs[i])
            else: t.inputs[i].default_value = v
        return t.outputs[0]
    def sep(s, vec): t = s.n.new('ShaderNodeSeparateXYZ'); s.lk(vec, t.inputs[0]); return t.outputs
    def comb(s, x, y, z=0.0):
        t = s.n.new('ShaderNodeCombineXYZ')
        for i, v in enumerate((x, y, z)):
            if hasattr(v, 'is_linked'): s.lk(v, t.inputs[i])
            else: t.inputs[i].default_value = v
        return t.outputs[0]
    def white(s, vec): t = s.n.new('ShaderNodeTexWhiteNoise'); s.lk(vec, t.inputs[0]); return t.outputs[0]
    def voro(s, vec, esc, feat='F1', sal='Distance'):
        t = s.n.new('ShaderNodeTexVoronoi'); t.feature = feat; t.inputs['Scale'].default_value = esc; s.lk(vec, t.inputs['Vector']); return t.outputs[sal]
    def bump(s, h, fuerza, dist, bs):
        t = s.n.new('ShaderNodeBump'); t.inputs['Strength'].default_value = fuerza; t.inputs['Distance'].default_value = dist; s.lk(h, t.inputs['Height']); s.lk(t.outputs[0], bs.inputs['Normal'])
def lin(h):
    if not isinstance(h, str): return h
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def enlucido(nombre, color, sucio='#8a7f6c', edad=0.5, base=0.0, piedra=None):
    """Muro encalado con manchas, chorreaduras y zócalo sucio."""
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); c = lin(color)
    g = k.noise(uv, 1.3, 6, 0.65); col = k.mix(k.mat('MULTIPLY', g, 0.35), color, tuple(x * 0.72 for x in c))
    st = k.noise(uv, 1.0, 5, 0.6, (2.6, 0.28, 1)); st = k.mat('MULTIPLY', k.mat('SUBTRACT', st, 0.62 - 0.22 * edad), 3.2)
    st = k.mat('MINIMUM', k.mat('MAXIMUM', st, 0.0), 0.85 * min(1, edad + 0.2)); col = k.mix(st, col, sucio)
    z = k.sep(pos)[2]; low = k.mat('SUBTRACT', 1.0, k.mat('DIVIDE', k.mat('SUBTRACT', z, base), 0.7)); low = k.mat('MINIMUM', k.mat('MAXIMUM', k.mat('MULTIPLY', low, k.noise(uv, 3, 3)), 0.0), 0.7)
    col = k.mix(low, col, sucio)
    if piedra:  # desconchados que dejan ver la mampostería
        d = k.mat('GREATER_THAN', k.noise(uv, 0.9, 6, 0.7), 0.60); v = k.voro(uv, 3.2, 'F1', 'Color'); col = k.mix(k.mat('MULTIPLY', d, 0.8), col, k.mix(0.55, piedra, v, 'MULTIPLY'))
    k.lk(col, bs.inputs[0]); k.bump(k.noise(uv, 9, 5), 0.35, 0.03, bs); MATS[nombre] = m; return m
def teja(nombre='teja', c1='#9c5638', c2='#6e3d2a', c3='#b98563', w=0.30, l=0.46):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); u, v, _ = k.sep(uv)
    cu = k.mat('DIVIDE', u, w); cv = k.mat('DIVIDE', v, l); fu = k.mat('FRACT', cu); fv = k.mat('FRACT', cv)
    rn = k.white(k.comb(k.mat('FLOOR', cu), k.mat('FLOOR', cv))); col = k.ramp(rn, [(0, c2), (0.45, c1), (0.85, c1), (1, c3)])
    prof = k.mat('SINE', k.mat('MULTIPLY', fu, math.pi)); osc = k.mat('POWER', prof, 0.55); col = k.mix(k.mat('SUBTRACT', 1.0, osc), col, '#2b1510')
    bor = k.mat('GREATER_THAN', fv, 0.88); col = k.mix(k.mat('MULTIPLY', bor, 0.55), col, '#2b1510'); mus = k.mat('GREATER_THAN', k.noise(uv, 0.8, 6, 0.7), 0.60); col = k.mix(k.mat('MULTIPLY', mus, 0.30), col, '#5b5a3c')
    k.lk(col, bs.inputs[0]); k.bump(k.mat('ADD', prof, k.mat('MULTIPLY', fv, -0.4)), 0.9, 0.08, bs); MATS[nombre] = m; return m
def sillar(nombre, cols, w=0.6, h=0.32, junta='#6b6254', rug=0.6, musgo=0.0):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); u, v, _ = k.sep(uv); cv = k.mat('DIVIDE', v, h); fila = k.mat('FLOOR', cv)
    cu = k.mat('ADD', k.mat('DIVIDE', u, w), k.mat('MULTIPLY', k.mat('MODULO', fila, 2.0), 0.5)); fu = k.mat('FRACT', cu); fv = k.mat('FRACT', cv)
    rn = k.white(k.comb(k.mat('FLOOR', cu), fila)); n = len(cols); col = k.ramp(rn, [(i / max(1, n - 1), c) for i, c in enumerate(cols)])
    col = k.mix(k.mat('MULTIPLY', k.noise(uv, 5, 6, 0.7), 0.5), col, '#4a4238')
    jx = k.mat('MINIMUM', fu, k.mat('SUBTRACT', 1.0, fu)); jy = k.mat('MINIMUM', fv, k.mat('SUBTRACT', 1.0, fv)); j = k.mat('MINIMUM', k.mat('MULTIPLY', jx, w), k.mat('MULTIPLY', jy, h))
    jm = k.mat('LESS_THAN', j, 0.022); col = k.mix(jm, col, junta)
    if musgo: ms = k.mat('GREATER_THAN', k.noise(uv, 0.7, 7, 0.7), 0.62 - 0.1 * musgo); col = k.mix(k.mat('MULTIPLY', ms, 0.5), col, '#3f3d33')
    k.lk(col, bs.inputs[0]); k.bump(k.mat('ADD', k.mat('MINIMUM', k.mat('MULTIPLY', j, 12.0), 1.0), k.mat('MULTIPLY', k.noise(uv, 6, 5), rug)), 0.7, 0.05, bs); MATS[nombre] = m; return m
def madera(nombre, c1, c2, esc=1.0):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); g = k.noise(uv, 4 * esc, 5, 0.6, (5, 0.6, 1)); col = k.ramp(g, [(0.3, c2), (0.65, c1)]); k.lk(col, bs.inputs[0]); k.bump(g, 0.3, 0.03, bs); MATS[nombre] = m; return m
def tablas(nombre, c1, c2, w=0.22):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); u, v, _ = k.sep(uv); cu = k.mat('DIVIDE', u, w); fu = k.mat('FRACT', cu); rn = k.white(k.comb(k.mat('FLOOR', cu), 0.0)); col = k.ramp(rn, [(0, c2), (1, c1)])
    col = k.mix(k.mat('MULTIPLY', k.noise(uv, 3, 5, 0.6, (6, 0.7, 1)), 0.5), col, c2); col = k.mix(k.mat('LESS_THAN', fu, 0.09), col, '#15110d'); k.lk(col, bs.inputs[0]); MATS[nombre] = m; return m
def suelo(nombre, stops, esc=0.8, esc2=9, fuerza=0.6, manchas=None):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); a = k.noise(pos, esc, 5, 0.6); b = k.noise(pos, esc2, 4, 0.7); f = k.mat('ADD', k.mat('MULTIPLY', a, 0.55), k.mat('MULTIPLY', b, 0.45)); col = k.ramp(f, stops)
    if manchas: c, um = manchas; q = k.mat('MULTIPLY', k.mat('SUBTRACT', k.noise(pos, esc * 0.6, 4, 0.6, None), um), 6.0); col = k.mix(k.mat('MINIMUM', k.mat('MAXIMUM', q, 0.0), 1.0), col, c)
    k.lk(col, bs.inputs[0]); k.bump(b, fuerza, 0.12, bs); MATS[nombre] = m; return m
def pasto(nombre='pasto', seco=0.0):
    st = [(0.30, '#3a4a24'), (0.45, '#5a6c33'), (0.58, '#7b8845'), (0.72, '#a09f60')] if not seco else [(0.30, '#5a5a2a'), (0.45, '#7f7a3a'), (0.6, '#a3965a'), (0.75, '#c2b27a')]
    return suelo(nombre, st, 0.55, 11, 0.8)
def zonal(nombre, a, b, esc=0.6, borde=0.16):
    """Suelo que mezcla dos paletas según el atributo «Zona» (0 a 1), con borde irregular."""
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); n1 = k.noise(pos, esc, 5, 0.6); n2 = k.noise(pos, 10, 4, 0.7); f = k.mat('ADD', k.mat('MULTIPLY', n1, 0.55), k.mat('MULTIPLY', n2, 0.45)); at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Zona'; z = k.sep(at.outputs[0])[0]
    t = k.mat('ADD', k.mat('DIVIDE', k.mat('SUBTRACT', k.mat('ADD', z, k.mat('MULTIPLY', k.mat('SUBTRACT', k.noise(pos, 2.2, 5, 0.7), 0.5), 0.5)), 0.5), borde), 0.5); t = k.mat('MINIMUM', k.mat('MAXIMUM', t, 0.0), 1.0)
    k.lk(k.mix(t, k.ramp(f, a), k.ramp(f, b)), bs.inputs[0]); k.bump(n2, 0.7, 0.11, bs); MATS[nombre] = m; return m
PASTO = [(0.30, '#3a4a24'), (0.45, '#5a6c33'), (0.58, '#7b8845'), (0.72, '#a09f60')]
def adoquin(nombre='adoquin', c=('#8d8474', '#6f675a', '#a59b88'), esc=3.6):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); d = k.voro(pos, esc, 'DISTANCE_TO_EDGE'); cc = k.voro(pos, esc, 'F1', 'Color'); r = k.sep(cc)[0]; col = k.ramp(r, [(0, c[1]), (0.5, c[0]), (1, c[2])])
    col = k.mix(k.mat('LESS_THAN', d, 0.05), col, '#463f34'); col = k.mix(k.mat('MULTIPLY', k.noise(pos, 0.7, 5), 0.4), col, '#5d5546'); k.lk(col, bs.inputs[0]); k.bump(k.mat('MINIMUM', k.mat('MULTIPLY', d, 6.0), 1.0), 0.6, 0.05, bs); MATS[nombre] = m; return m
def agua(nombre, c1, c2, c3, esc=1.6):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); a = k.noise(pos, esc, 6, 0.6, (1, 2.4, 1)); col = k.ramp(a, [(0.32, c1), (0.55, c2), (0.68, c2), (0.80, c3)]); k.lk(col, bs.inputs[0]); k.bump(a, 0.5, 0.2, bs); MATS[nombre] = m; return m
def liso(nombre, color, var=0.25):
    if nombre in MATS: return MATS[nombre]
    m, nt, bs, uv, pos = _mat(nombre); k = N(nt); c = lin(color); col = k.mix(k.mat('MULTIPLY', k.noise(pos, 4, 4), var * 2), color, tuple(x * 0.55 for x in c)); k.lk(col, bs.inputs[0]); MATS[nombre] = m; return m

# ---------- geometría ----------
class Pieza:
    """Malla que acumula caras con su material."""
    def __init__(s): s.bm = bmesh.new(); s.mats = []; s.zl = s.bm.verts.layers.float_color.new('Zona')
    def mi(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def cara(s, pts, m, suave=False):
        vs = [s.bm.verts.new(p) for p in pts]
        try: f = s.bm.faces.new(vs)
        except ValueError: return None
        f.material_index = s.mi(m); f.smooth = suave; return f
    def prisma(s, base, h, m, arriba=None, tapa=None, abajo=False, T=None):
        """base: lista de (x, y) antihoraria con z0 en base[i][2] opcional; arriba: lista superior opcional."""
        b = [Vector((p[0], p[1], p[2] if len(p) > 2 else 0)) for p in base]; t = [Vector(p) for p in arriba] if arriba else [v + Vector((0, 0, h)) for v in b]
        if T: b = [T @ v for v in b]; t = [T @ v for v in t]
        n = len(b)
        for i in range(n): s.cara([b[i], b[(i + 1) % n], t[(i + 1) % n], t[i]], m)
        s.cara(t, tapa or m)
        if abajo: s.cara(b[::-1], m)
    def caja(s, x, y, z, w, d, h, m, rot=0, tapa=None, abajo=False, T=None):
        """Centro (x, y), base en z."""
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
        if T: M = T @ M
        s.prisma([(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)], h, m, tapa=tapa, abajo=abajo, T=M)
    def cil(s, x, y, z, r, h, m, n=12, r2=None, tapa=None, suave=True, T=None, abajo=False):
        r2 = r if r2 is None else r2; M = Matrix.Translation((x, y, z)); M = T @ M if T else M
        a = [M @ Vector((r * math.cos(2*math.pi*i/n), r * math.sin(2*math.pi*i/n), 0)) for i in range(n)]
        if r2 < 1e-4:
            p = M @ Vector((0, 0, h))
            for i in range(n): s.cara([a[i], a[(i+1) % n], p], m, suave)
        else:
            b = [M @ Vector((r2 * math.cos(2*math.pi*i/n), r2 * math.sin(2*math.pi*i/n), h)) for i in range(n)]
            for i in range(n): s.cara([a[i], a[(i+1) % n], b[(i+1) % n], b[i]], m, suave)
            s.cara(b, tapa or m)
        if abajo: s.cara(a[::-1], m)
    def torno(s, x, y, z, perfil, m, n=16, T=None):
        M = Matrix.Translation((x, y, z)); M = T @ M if T else M
        an = [[M @ Vector((r * math.cos(2*math.pi*i/n), r * math.sin(2*math.pi*i/n), h)) for i in range(n)] for r, h in perfil]
        for a, b in zip(an, an[1:]):
            for i in range(n): s.cara([a[i], a[(i+1) % n], b[(i+1) % n], b[i]], m, True)
    def viga(s, a, b, w, h, m):
        a, b = Vector(a), Vector(b); d = b - a; L = d.length; q = d.to_track_quat('X', 'Z').to_matrix().to_4x4(); s.caja(L/2, 0, -h/2, L, w, h, m, T=Matrix.Translation(a) @ q, abajo=True)
    def techo4(s, x, y, z, w, d, h, m, vuelo=0.5, alero=None, rot=0, cumbre=None):
        """Techo de cuatro aguas con alero."""
        W, D = w/2 + vuelo, d/2 + vuelo; c = cumbre if cumbre is not None else max(0.0, W - D); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
        P = lambda *p: M @ Vector(p); ej = W >= D
        if ej: a, b = P(-c, 0, h), P(c, 0, h)
        else: c = max(0.0, D - W); a, b = P(0, -c, h), P(0, c, h)
        q = [P(-W, -D, 0), P(W, -D, 0), P(W, D, 0), P(-W, D, 0)]
        if ej: cs = [[q[0], q[1], b, a], [q[1], q[2], b], [q[2], q[3], a, b], [q[3], q[0], a]]
        else: cs = [[q[0], q[1], a], [q[1], q[2], b, a], [q[2], q[3], b], [q[3], q[0], a, b]]
        for f in cs:
            g = []
            for p in f:
                if not g or (p - g[-1]).length > 1e-4: g.append(p)
            s.cara(g, m)
        if alero: s.cara([P(-W, -D, -0.12), P(-W, D, -0.12), P(W, D, -0.12), P(W, -D, -0.12)], alero); r = [P(-W, -D, -0.12), P(W, -D, -0.12), P(W, D, -0.12), P(-W, D, -0.12)]; [s.cara([r[i], r[(i+1) % 4], q[(i+1) % 4], q[i]], alero) for i in range(4)]
        # cumbrera
        s.viga(a + Vector((0, 0, 0.04)), b + Vector((0, 0, 0.04)), 0.26, 0.16, m) if (a - b).length > 0.7 else None
    def techo2(s, x, y, z, w, d, h, m, vuelo=0.4, muro=None, rot=0, alero=None, cumb=0.28):
        """Techo a dos aguas; la cumbrera va a lo largo de X (w)."""
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z'); W, D = w/2 + vuelo, d/2 + vuelo; e = h * vuelo / (d/2); P = lambda *p: M @ Vector(p)
        s.cara([P(-W, -D, -e), P(W, -D, -e), P(W, 0, h), P(-W, 0, h)], m); s.cara([P(W, D, -e), P(-W, D, -e), P(-W, 0, h), P(W, 0, h)], m)
        if alero: s.cara([P(-W, 0, h-0.12), P(W, 0, h-0.12), P(W, -D, -e-0.12), P(-W, -D, -e-0.12)], alero); s.cara([P(W, 0, h-0.12), P(-W, 0, h-0.12), P(-W, D, -e-0.12), P(W, D, -e-0.12)], alero)
        if muro:
            for sx in (-1, 1): f = [P(sx*w/2, -d/2, 0), P(sx*w/2, d/2, 0), P(sx*w/2, 0, h)]; s.cara(f if sx > 0 else f[::-1], muro)
        s.viga(P(-W, 0, h + 0.04), P(W, 0, h + 0.04), cumb, cumb*0.55, m) if cumb else None
    def terreno(s, x0, y0, x1, y1, nx, ny, fz, fm, faldon=None, zona=None):
        g = [[Vector((x0 + (x1-x0)*i/nx, y0 + (y1-y0)*j/ny, 0)) for i in range(nx+1)] for j in range(ny+1)]
        for r in g:
            for p in r: p.z = fz(p.x, p.y)
        vs = [[s.bm.verts.new(p) for p in r] for r in g]
        zl = s.zl
        for j in range(ny):
            for i in range(nx):
                q = [vs[j][i], vs[j][i+1], vs[j+1][i+1], vs[j+1][i]]; c = sum((v.co for v in q), Vector()) / 4; f = s.bm.faces.new(q); f.smooth = True; m = fm(c.x, c.y, c.z) if callable(fm) else fm; f.material_index = s.mi(m)
        if zona:
            for r in vs:
                for v in r: q = max(0.0, min(1.0, zona(v.co.x, v.co.y))); v[zl] = (q, q, q, 1)
        if faldon is not None:  # corte lateral de la maqueta
            m, z = faldon; b = [g[0][i] for i in range(nx+1)] + [g[j][nx] for j in range(1, ny+1)] + [g[ny][i] for i in range(nx-1, -1, -1)] + [g[j][0] for j in range(ny-1, 0, -1)]
            for a, c in zip(b, b[1:] + b[:1]): s.cara([Vector((a.x, a.y, z)), Vector((c.x, c.y, z)), c, a], m)
    def objeto(s, nombre):
        s.bm.verts.ensure_lookup_table(); lay = s.bm.loops.layers.uv.new('tex')
        s.bm.normal_update()
        for f in s.bm.faces:
            n = f.normal
            if abs(n.z) > 0.985: U, V = Vector((1, 0, 0)), Vector((0, 1, 0))
            else: U = Vector((0, 0, 1)).cross(n).normalized(); V = n.cross(U)
            for l in f.loops: l[lay].uv = (l.vert.co.dot(U), l.vert.co.dot(V))
        me = bpy.data.meshes.new(nombre); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(m)
        o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o); return o

class Hojas:
    """Vegetación con color por vértice (sin textura)."""
    def __init__(s): s.v = []; s.f = []; s.c = []
    def quad(s, pts, col):
        i = len(s.v); s.v += pts; s.f.append(tuple(range(i, i + len(pts)))); s.c += (col if isinstance(col, list) else [col] * len(pts))
    def tronco(s, a, b, r1, r2, col='#5b4733', n=7):
        a, b = Vector(a), Vector(b); q = (b - a).to_track_quat('Z', 'X').to_matrix(); c = lin(col)
        for i in range(n):
            t0, t1 = 2*math.pi*i/n, 2*math.pi*(i+1)/n; d = lambda t, r: q @ Vector((r*math.cos(t), r*math.sin(t), 0)); lz = 0.55 + 0.45 * max(0, (q @ Vector((math.cos(t0), math.sin(t0), 0))).dot(Vector((0.6, -0.5, 0.5))))
            s.quad([a + d(t0, r1), a + d(t1, r1), b + d(t1, r2), b + d(t0, r2)], [tuple(x * lz * k for x in c) for k in (0.7, 0.7, 1, 1)])
    def copa(s, c, rx, ry, rz, n, tam, cols=('#34491f', '#50692d', '#73863f'), sol=Vector((0.55, -0.45, 0.7)).normalized()):
        c = Vector(c); cs = [lin(x) for x in cols]
        for _ in range(n):
            d = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); k = R.uniform(0.62, 1.04); p = c + Vector((d.x*rx*k, d.y*ry*k, d.z*rz*k))
            if d.z < -0.55 and R.random() < 0.7: continue
            lz = 0.30 + 0.40 * max(0, d.dot(sol)) + 0.35 * (d.z * 0.5 + 0.5); lz *= 0.55 + 0.5 * (k - 0.62) / 0.42; base = cs[min(2, int(R.random() * 3))]; col = tuple(min(1, x * lz * R.uniform(0.95, 1.7)) for x in base)
            a = (d + Vector((R.uniform(-.7, .7), R.uniform(-.7, .7), R.uniform(-.4, .7)))).normalized(); u = a.orthogonal().normalized(); u = Matrix.Rotation(R.uniform(0, 6.28), 3, a) @ u; w = a.cross(u); t = tam * R.uniform(0.6, 1.25)
            s.quad([p - u*t, p - w*t*0.6, p + u*t, p + w*t*0.6], [tuple(x*0.8 for x in col), col, tuple(min(1, x*1.15) for x in col), col])
        # núcleo oscuro para que no se vea a través
        m = 8
        for i in range(m):
            for j in range(4):
                f = lambda a, b: c + Vector((rx*.7*math.cos(a)*math.cos(b), ry*.7*math.sin(a)*math.cos(b), rz*.7*math.sin(b))); a0, a1 = 2*math.pi*i/m, 2*math.pi*(i+1)/m; b0, b1 = -math.pi/2 + math.pi*j/4, -math.pi/2 + math.pi*(j+1)/4; k = 0.42 + 0.16 * j
                s.quad([f(a0, b0), f(a1, b0), f(a1, b1), f(a0, b1)], tuple(x * k for x in cs[0]))
    def arbol(s, x, y, z, h=5, r=2.2, n=420, tam=0.24, cols=('#34491f', '#50692d', '#73863f'), tron='#5b4733'):
        s.tronco((x, y, z - 0.2), (x + r*0.08, y, z + h*0.5), 0.06*h, 0.035*h, tron)
        for k in range(4): a = R.uniform(0, 6.28); s.tronco((x + r*0.08, y, z + h*0.42), (x + math.cos(a)*r*0.55, y + math.sin(a)*r*0.55, z + h*0.72), 0.026*h, 0.01*h, tron, 5)
        n = int(n*1.7); tam *= 0.82; s.copa((x, y, z + h*0.78), r, r, h*0.30, int(n*0.55), tam, cols)
        for k in range(3): a = 2.1*k + R.uniform(0, 1); s.copa((x + math.cos(a)*r*0.55, y + math.sin(a)*r*0.55, z + h*(0.66 + 0.06*k)), r*0.62, r*0.62, h*0.2, int(n*0.15), tam, cols)
    def palma(s, x, y, z, h=6, l=2.4, n=13, cols=('#35571f', '#5d7f2e')):
        cur = R.uniform(-0.5, 0.5); p = Vector((x, y, z - 0.2)); seg = 6
        for i in range(seg): q = Vector((x + cur * ((i+1)/seg)**2, y, z + h*(i+1)/seg)); s.tronco(p, q, min(0.17, 0.034*h)*(1 - 0.07*i), min(0.17, 0.034*h)*(1 - 0.07*(i+1)), '#8c7a60' if i % 2 else '#75654e', 7); p = q
        for k in range(n):
            a = 2*math.pi*k/n + R.uniform(-.15, .15); up = R.uniform(0.15, 0.95); d = Vector((math.cos(a), math.sin(a), 0)); lat = Vector((-math.sin(a), math.cos(a), 0)); pr = p.copy(); c0, c1 = lin(cols[0]), lin(cols[1]); m = 7; L = l * R.uniform(0.85, 1.1)
            for i in range(m):
                t = (i + 1) / m; pt = p + d * L * t * (0.75 + 0.25*(1-up)) + Vector((0, 0, L * (up * t - 1.15 * t * t))); an = 0.34 * L / 2.4 * math.sin(math.pi * min(1, 0.18 + 0.82*t)) ; ap = 0.34 * L / 2.4 * math.sin(math.pi * min(1, 0.18 + 0.82*(i/m)))
                lz = 0.55 + 0.45 * up - 0.18 * t; c = tuple((c0[q]*(1-t) + c1[q]*t) * lz * 1.25 for q in range(3))
                for sg in (-1, 1): dr = Vector((0, 0, -0.55)); s.quad([pr, pt, pt + lat*an*sg + dr*an, pr + lat*ap*sg + dr*ap], [c, c, tuple(x*(0.72 if sg < 0 else 1.05) for x in c), tuple(x*(0.72 if sg < 0 else 1.05) for x in c)])
                pr = pt
    def mata(s, x, y, z, h, n=7, col=('#4a5c26', '#8d9a4a')):
        a0, b0 = lin(col[0]), lin(col[1])
        for _ in range(n): a = R.uniform(0, 6.28); d = Vector((math.cos(a), math.sin(a), 0)); lat = Vector((-d.y, d.x, 0)) * h * 0.06; b = Vector((x, y, z)) + d * h * 0.08; t = b + d * h * R.uniform(0.15, 0.5) + Vector((0, 0, h * R.uniform(0.7, 1.1))); s.quad([b - lat, b + lat, t], [a0, a0, b0])
    def objeto(s, nombre='hojas'):
        me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(v) for v in s.v], [], s.f); ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): ca.data[i].color = (*[max(0, min(1, x)) for x in c], 1)
        m = bpy.data.materials.new('hojas'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfDiffuse'); v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; nt.links.new(v.outputs[0], b.inputs[0]); nt.links.new(b.outputs[0], o.inputs[0]); me.materials.append(m)
        ob = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(ob); return ob

# ---------- luz, horneado y exportación ----------
def luces(sol=(48, 0, 38), fuerza=2.75, color=(1.0, 0.92, 0.79), cielo=(0.66, 0.76, 0.92), fc=0.80):
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (*cielo, 1); bg.inputs[1].default_value = fc
    o = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], o.inputs[0])
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = fuerza; l.color = color; l.angle = math.radians(2.5); ob = bpy.data.objects.new('sol', l); ob.rotation_euler = [math.radians(a) for a in sol]; sc.collection.objects.link(ob)
def hornear(piezas, hojas, nombre, tam=1536, spp=40, calidad=84, previa=True, cam=None):
    t0 = time.time(); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = spp; sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 2; sc.view_settings.view_transform = 'Standard'
    obs = [p.objeto('b%d' % i) for i, p in enumerate(piezas)]; hj = hojas.objeto() if hojas and hojas.v else None
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nombre; me = o.data; me.uv_layers.new(name='atlas'); me.uv_layers.active = me.uv_layers['atlas']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.0005); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0015, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new(nombre, tam, tam, alpha=False, float_buffer=False); img.colorspace_settings.name = 'sRGB'
    for m in me.materials: nd = m.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = img; m.node_tree.nodes.active = nd
    b = sc.render.bake; b.use_pass_direct = True; b.use_pass_indirect = True; b.use_pass_diffuse = True; b.use_pass_glossy = False; b.use_pass_transmission = False; b.use_pass_emit = True; b.margin = 6
    bpy.ops.object.bake(type='COMBINED', use_clear=True)
    img.filepath_raw = os.path.join(OUT, nombre + '.png'); img.file_format = 'PNG'; img.save(); print(nombre, 'horneado', round(time.time() - t0), 's, caras', len(me.polygons), 'hojas', len(hojas.f) if hj else 0, flush=True)
    # material final sin luz (la luz ya está en la textura)
    fin = bpy.data.materials.new('horneado'); fin.use_nodes = True; nt = fin.node_tree; nt.nodes.clear(); ou = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; nt.links.new(tx.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], ou.inputs[0])
    me.materials.clear(); me.materials.append(fin)
    for p in me.polygons: p.material_index = 0
    me.uv_layers.remove(me.uv_layers['tex'])
    while me.color_attributes: me.color_attributes.remove(me.color_attributes[0])
    if hj:
        m = hj.data.materials[0]; nt = m.node_tree; nt.nodes.clear(); ou = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Col'; nt.links.new(v.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], ou.inputs[0])
    if previa: vista(nombre, cam)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    if hj: hj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, nombre + '.glb'), export_format='GLB', use_selection=True, export_yup=True, export_image_format='JPEG', export_jpeg_quality=calidad, export_normals=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_apply=True)
    print(nombre, 'GLB', os.path.getsize(os.path.join(OUT, nombre + '.glb')) // 1024, 'KB', round(time.time() - t0), 's', flush=True)
def vista(nombre, cam=None, suf=''):
    sc = bpy.context.scene; cam = cam or ((14, -16, 9), (0, 0, 1.5), 38); c = bpy.data.cameras.new('c'); c.angle = math.radians(cam[2]); ob = bpy.data.objects.new('c', c); ob.location = cam[0]; ob.rotation_euler = (Vector(cam[1]) - Vector(cam[0])).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(ob); sc.camera = ob
    s0 = sc.cycles.samples; sc.cycles.samples = 12; sc.render.resolution_x = 1100; sc.render.resolution_y = 760; sc.render.filepath = os.path.join(OUT, nombre + suf + '_vista.png'); sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0.55, 0.72, 0.92, 1); bpy.ops.render.render(write_still=True); sc.cycles.samples = s0
