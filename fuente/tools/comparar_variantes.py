"""Compara la configuración de la Ruta en cada variante publicada con plantillas/independencia.json.
Uso: python3 tools/comparar_variantes.py [carpeta del repositorio]
Ignora solo lo que el build cambia a propósito: registro (url y clave), video de las cápsulas y modalidad
(la Ruta de la tesis se arma en Investigación; la plantilla, el proyecto y el creador quedan en Práctica). La modalidad
se informa en cada línea."""
import json, os, re, sys, html as H
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(ROOT)
def cfg_html(t, tag='ava-config'):
    m = re.search(r'<script id="%s" type="application/json">(.*?)</script>' % tag, t, re.S); return json.loads(m.group(1).replace('<\\/', '</')) if m else None
def limpio(c):
    c = json.loads(json.dumps(c)); c.pop('registro', None); c.pop('modalidad', None)
    for m in c.get('modulos', []):
        for e in m.get('estaciones', []):
            e.pop('video', None)  # el video se compara aparte: la Ruta lo lleva incrustado y el creador no
    return c
def dif(a, b, p=''):
    out = []
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a: out.append(f'{p}.{k}: solo en la variante')
            elif k not in b: out.append(f'{p}.{k}: falta en la variante')
            else: out += dif(a[k], b[k], f'{p}.{k}')
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b): out.append(f'{p}: {len(a)} elementos frente a {len(b)}')
        for i, (x, y) in enumerate(zip(a, b)): out += dif(x, y, f'{p}[{i}]')
    elif a != b: out.append(f'{p}: {str(a)[:40]!r} frente a {str(b)[:40]!r}')
    return out
base = limpio(json.load(open(os.path.join(ROOT, 'plantillas', 'independencia.json'), encoding='utf-8')))
var = {}
for nombre, ruta in [('ruta-libertad/index.html', 'ruta-libertad/index.html'), ('descargas/ruta-libertad-un-solo-archivo.html', 'descargas/ruta-libertad-un-solo-archivo.html')]:
    f = os.path.join(REPO, ruta)
    if os.path.exists(f): var[nombre] = cfg_html(open(f, encoding='utf-8').read())
f = os.path.join(REPO, 'descargas', 'ruta-libertad.proyecto-ava.json')
if os.path.exists(f): var['descargas/ruta-libertad.proyecto-ava.json'] = json.load(open(f, encoding='utf-8'))
for nombre in ['creador/index.html', 'descargas/creador-un-solo-archivo.html']:
    f = os.path.join(REPO, nombre)
    if os.path.exists(f): var[nombre + ' (plantilla incrustada)'] = cfg_html(open(f, encoding='utf-8').read(), 'plantilla')
total = 0
for n, c in var.items():
    if c is None: print(f'{n}: no se encontró la configuración'); total += 1; continue
    d = dif(base, limpio(c)); total += len(d)
    reg = c.get('registro', {}); vids = sum(1 for m in c.get('modulos', []) for e in m.get('estaciones', []) if str(e.get('video', '')).startswith('data:'))
    print(f'{n}: {"igual a la plantilla" if not d else str(len(d)) + " diferencias"} · modalidad: {c.get("modalidad", "(sin dato: práctica)")} · clave de hoja: {"sí" if reg.get("clave") else "no"} · videos incrustados: {vids}')
    for x in d[:15]: print('   ', x)
sys.exit(1 if total else 0)
