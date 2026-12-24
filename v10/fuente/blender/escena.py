"""Pasa la malla a Blender, pone luces y sirve para vistas previas y para hornear."""
import bpy, math, sys, os, numpy as np
from mathutils import Vector
import mundo as W
from kit import P
SAL = W.SAL
def lin(c): c = np.asarray(c, float); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.threads_mode = 'AUTO'; return sc
def malla_a_blender(b, nombre='villa'):
    """Una sola malla con color por esquina (lineal)."""
    V = np.array(b.v, np.float32); L = np.array([len(f) for f in b.f], np.int32); I = np.concatenate([np.array(f, np.int32) for f in b.f]); me = bpy.data.meshes.new(nombre); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(len(I)); me.loops.foreach_set('vertex_index', I); me.polygons.add(len(L)); s = np.concatenate([[0], np.cumsum(L)[:-1]]).astype(np.int32); me.polygons.foreach_set('loop_start', s); me.polygons.foreach_set('loop_total', L); me.polygons.foreach_set('use_smooth', np.array(b.suave, bool)); me.update(calc_edges=True)
    C = np.empty((len(I), 4), np.float32); C[:, 3] = 1; k = 0
    for f, c in zip(b.f, b.col):
        n = len(f); C[k:k + n, :3] = c if isinstance(c, tuple) else np.array(c); k += n
    C[:, :3] = lin(C[:, :3]); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', C.ravel()); ob = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(ob); return ob
def mat_color():
    m = bpy.data.materials.new('pintura'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); c = nt.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'Col'; nt.links.new(c.outputs[0], d.inputs[0]); nt.links.new(d.outputs[0], o.inputs[0]); return m
def imagen(nombre, arr):
    h, w = arr.shape[:2]; im = bpy.data.images.new(nombre, w, h, float_buffer=False); im.colorspace_settings.name = 'sRGB'; px = np.ones((h, w, 4), np.float32); px[..., :3] = arr[::-1].astype(np.float32) / 255; im.pixels.foreach_set(px.ravel()); im.pack(); return im
def mat_img(nombre, im, uv):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = uv; nt.links.new(u.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], d.inputs[0]); nt.links.new(d.outputs[0], o.inputs[0]); return m
def terreno(m, suelo, plaza):
    xs, ys, Z = m.tx, m.ty, m.tz; nx, ny = len(xs), len(ys); V = [(xs[i], ys[j], Z[i, j]) for i in range(nx) for j in range(ny)]; F = [(i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1) for i in range(nx - 1) for j in range(ny - 1)]; me = bpy.data.meshes.new('terreno'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); u = me.uv_layers.new(name='suelo'); uv = np.empty((len(me.loops), 2), np.float32); mi = np.zeros(len(F), np.int32)
    for k, f in enumerate(F):
        i, j = divmod(k, ny - 1); xm, ym = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2; pl = W.PX0 < xm < W.PX1 and W.PY0 < ym < W.PY1; mi[k] = int(pl); q = (W.PX0, W.PX1, W.PY0, W.PY1) if pl else (W.X0, W.X1, W.Y0, W.Y1)
        for t, v in enumerate(f): x, y, _ = V[v]; uv[k * 4 + t] = ((x - q[0]) / (q[1] - q[0]), (y - q[2]) / (q[3] - q[2]))
    u.data.foreach_set('uv', uv.ravel()); me.polygons.foreach_set('material_index', mi); ob = bpy.data.objects.new('terreno', me); bpy.context.collection.objects.link(ob); me.materials.append(mat_img('suelo', imagen('suelo', suelo), 'suelo')); me.materials.append(mat_img('plaza', imagen('plaza', plaza), 'suelo')); return ob
def cielo(col, f=1.0):
    w = bpy.data.worlds.new('cielo'); bpy.context.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (*col, 1); bg.inputs[1].default_value = f; return w
def sol(dirx, col=(1, 1, 1), e=3.0, ang=1.2):
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = e; l.color = col; l.angle = math.radians(ang); o = bpy.data.objects.new('sol', l); bpy.context.collection.objects.link(o); o.rotation_euler = Vector(dirx).to_track_quat('Z', 'Y').to_euler(); return o
def lamparas(L, e=42, col=(1, 0.62, 0.28)):
    R = []
    for x, y, z, k in L: l = bpy.data.lights.new('farol', 'POINT'); l.energy = e * k; l.color = col; l.shadow_soft_size = 0.16; o = bpy.data.objects.new('farol', l); o.location = (x, y, z); bpy.context.collection.objects.link(o); R.append(o)
    return R
def camara(p, q, fov=50):
    c = bpy.data.cameras.new('c'); c.angle = math.radians(fov); c.clip_end = 3000; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(q) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o
