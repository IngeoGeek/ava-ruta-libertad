"""Hornea seis luces base (cielo, cuatro soles y faroles) en un mapa de 2048 y una sonda de luz para los personajes."""
import bpy, sys, os, math, time, json, pickle, numpy as np
import escena as E, mundo as W, cartas as C
T = 2048; SPP = int(os.environ.get('SPP', '160')); SAL = E.SAL; t0 = time.time(); log = lambda *a: print(*a, round(time.time() - t0, 1), flush=True)
sc = E.limpia(); m = W.construir(); b = m.b; suelo, plaza = W.pintar_suelo(), W.pintar_plaza(); R = C.preparar(b); rects = []; K = float(os.environ.get('DENS', '1.27'))
for c, fs, uv, s, d in R: rects.append((('v', c), max(2, int(math.ceil(s[0] * d * K)) + 1), max(2, int(math.ceil(s[1] * d * K)) + 1)))
xs, ys = m.tx, m.ty; bl = []; B = 11
for i in range(0, len(xs) - 1, B):
    for j in range(0, len(ys) - 1, B):
        i2, j2 = min(i + B, len(xs) - 1), min(j + B, len(ys) - 1); xm, ym = (xs[i] + xs[i2]) / 2, (ys[j] + ys[j2]) / 2; d = (7.0 if -56 < xm < 99 and -36 < ym < 49 else 2.6) * K; bl.append((i, j, i2, j2)); rects.append((('t', len(bl) - 1), int(math.ceil((xs[i2] - xs[i]) * d)) + 1, int(math.ceil((ys[j2] - ys[j]) * d)) + 1))
pos, alto = C.empacar(rects, T); log('cartas', len(rects), 'alto usado', alto, 'tri', sum(len(f) - 2 for f in b.f)); assert alto <= T
# uv de horneado (rectángulo completo) y de juego (centros)
idm = np.zeros((T, T), np.int32); UVb = {}; UVj = {}
for k, (c, fs, uv, s, d) in enumerate(R):
    x, y = pos[k]; w, h = rects[k][1:]; idm[y:y + h, x:x + w] = k + 1; sx, sy = max(s[0], 1e-6), max(s[1], 1e-6)
    for v, p in uv.items(): a, q = p[0] / sx, p[1] / sy; UVb[(c, v)] = ((x + 0.02 + a * (w - 0.04)) / T, (y + 0.02 + q * (h - 0.04)) / T); UVj[(c, v)] = ((x + 0.5 + a * (w - 1)) / T, (y + 0.5 + q * (h - 1)) / T)
def uvter(k, i, j, juego):
    i0, j0, i2, j2 = bl[k]; x, y = pos[len(R) + k]; w, h = rects[len(R) + k][1:]; a = (xs[i] - xs[i0]) / (xs[i2] - xs[i0]); q = (ys[j] - ys[j0]) / (ys[j2] - ys[j0]); return ((x + 0.5 + a * (w - 1)) / T, (y + 0.5 + q * (h - 1)) / T) if juego else ((x + 0.02 + a * (w - 0.04)) / T, (y + 0.02 + q * (h - 0.04)) / T)
for k in range(len(bl)): x, y = pos[len(R) + k]; w, h = rects[len(R) + k][1:]; idm[y:y + h, x:x + w] = len(R) + k + 1
pickle.dump(dict(m=m, UVj=UVj, bl=bl, uvter={(k, i, j): uvter(k, i, j, True) for k, (i0, j0, i2, j2) in enumerate(bl) for i in range(i0, i2 + 1) for j in range(j0, j2 + 1)}, idm=idm), open(SAL + '/malla.pkl', 'wb')); np.save(SAL + '/suelo.npy', suelo); np.save(SAL + '/plaza.npy', plaza)
if 'solo' in sys.argv: sys.exit()
ob = E.malla_a_blender(b); ob.data.materials.append(E.mat_color()); u = ob.data.uv_layers.new(name='LM'); uv = np.empty((len(ob.data.loops), 2), np.float32); q = 0
for f, c in zip(b.f, b.carta):
    for v in f: uv[q] = UVb[(c, v)]; q += 1
u.data.foreach_set('uv', uv.ravel()); te = E.terreno(m, suelo, plaza); u = te.data.uv_layers.new(name='LM'); ny = len(ys) - 1; uv = np.empty((len(te.data.loops), 2), np.float32); bk = {}
for k, (i0, j0, i2, j2) in enumerate(bl):
    for i in range(i0, i2):
        for j in range(j0, j2): bk[(i, j)] = k
for f in range(len(te.data.polygons)):
    i, j = divmod(f, ny); k = bk[(i, j)]
    for t, (a, c) in enumerate(((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): uv[f * 4 + t] = uvter(k, a, c, False)
u.data.foreach_set('uv', uv.ravel())
for o in (ob, te): o.data.uv_layers.active = o.data.uv_layers['LM']
img = bpy.data.images.new('LM', T, T, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
def nodo(mat, im):
    nt = mat.node_tree; n = nt.nodes.get('bake') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'bake'; n.image = im; nt.nodes.active = n; n.select = True
# sonda
gx, gy = 112, 78; X = np.linspace(W.X0, W.X1, gx + 1); Y = np.linspace(W.Y0, W.Y1, gy + 1); _A, _D, _l = W.rejilla(m); _q = lambda x, y: float(_A[int(round((min(max(x, W.X0), W.X1) - W.X0) / 0.5)), int(round((min(max(y, W.Y0), W.Y1) - W.Y0) / 0.5))]); Vv = [(x, y, max(max(_q(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)), 0.0) + 1.0) for x in X for y in Y]; Ff = [(i * (gy + 1) + j, (i + 1) * (gy + 1) + j, (i + 1) * (gy + 1) + j + 1, i * (gy + 1) + j + 1) for i in range(gx) for j in range(gy)]; pm = bpy.data.meshes.new('sonda'); pm.from_pydata(Vv, [], Ff); pu = pm.uv_layers.new(name='LM')
for f in pm.polygons:
    for li, v in zip(f.loop_indices, f.vertices): i, j = divmod(v, gy + 1); pu.data[li].uv = (i / gx, j / gy)
so = bpy.data.objects.new('sonda', pm); bpy.context.collection.objects.link(so); mt = bpy.data.materials.new('sonda'); mt.use_nodes = True; nt = mt.node_tree; nt.nodes.clear(); oo = nt.nodes.new('ShaderNodeOutputMaterial'); dd = nt.nodes.new('ShaderNodeBsdfDiffuse'); nt.links.new(dd.outputs[0], oo.inputs[0]); pm.materials.append(mt)
for a in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(so, a, False)
ims = bpy.data.images.new('SO', gx, gy, float_buffer=True, alpha=False); ims.colorspace_settings.name = 'Non-Color'
for o in (ob, te):
    for mm in o.data.materials: nodo(mm, img)
nodo(mt, ims)
# mundo con mitad inferior oscura
w = E.cielo((1, 1, 1), 1.0); nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.0; mx = nt.nodes.new('ShaderNodeMixRGB'); mx.inputs[1].default_value = (0.10, 0.19, 0.21, 1); mx.inputs[2].default_value = (1, 1, 1, 1); nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs[2], gt.inputs[0]); nt.links.new(gt.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[0], bg.inputs[0])
luz = E.sol((0, 0, 1), (1, 1, 1), 0.0); lam = E.lamparas(m.luces, 60.0, (1, 1, 1)); sc.cycles.samples = SPP; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 4; sc.cycles.sample_clamp_indirect = 6; bk = sc.render.bake; bk.use_pass_direct = True; bk.use_pass_indirect = True; bk.use_pass_color = False; bk.margin = 0; bk.use_clear = False
from mathutils import Vector
BASES = {'cielo': None, 'alba': ((0.80, -0.36, 0.40), 3.0), 'mediodia': ((0.28, -0.42, 0.86), 1.6), 'manana': ((0.50, -0.56, 0.62), 2.0), 'ocaso': ((-0.70, -0.60, 0.33), 4.0), 'faroles': 0}
sel = os.environ.get('BASES'); 
for n, v in BASES.items():
    if sel and n not in sel.split(','): continue
    bg.inputs[1].default_value = 1.0 if n == 'cielo' else 0.0; luz.data.energy = 0.0
    if isinstance(v, tuple): luz.rotation_euler = Vector(v[0]).to_track_quat('Z', 'Y').to_euler(); luz.data.energy = math.pi; luz.data.angle = math.radians(v[1])
    for l in lam: l.hide_render = n != 'faroles'
    for im, objs, nom in ((img, (ob, te), n), (ims, (so,), 'sonda_' + n)):
        if os.environ.get('SOLO_SONDA') and objs[0] is not so: continue
        im.pixels.foreach_set(np.full(im.size[0] * im.size[1] * 4, -1.0, np.float32)); bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; so.hide_render = objs[0] is not so; sc.cycles.samples = (SPP * (2 if n == 'faroles' else 1)) if objs[0] is not so else 400; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=0, use_clear=False); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[..., :3]; np.save(f'{SAL}/base_{nom}.npy', a.astype(np.float16)); log(nom, 'cubierto', round(float((a[..., 0] >= 0).mean()), 3), 'media', round(float(a[a[..., 0] >= 0].mean()), 3))
log('FIN')
