"""Construye: dist/motor_plantilla.html, dist/ruta-libertad.html y dist/creador.html."""
import base64, json, os, subprocess, sys, html
ROOT = os.path.dirname(os.path.abspath(__file__)); NM = os.path.join(ROOT, 'node_modules'); DIST = os.path.join(ROOT, 'dist')
os.makedirs(DIST, exist_ok=True); os.makedirs(os.path.join(ROOT, 'build'), exist_ok=True)
def run(args, cwd): subprocess.run(args, check=True, cwd=cwd, env={**os.environ, 'NODE_PATH': NM})
def esb(entry, out): run([NM + '/.bin/esbuild', entry, '--bundle', '--minify', '--format=iife', '--target=es2019', '--outfile=' + out, '--log-level=warning'], ROOT)
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
F = NM + '/@fontsource'
FONTS = {'__BALOO__': F + '/baloo-2/files/baloo-2-latin-800-normal.woff2', '__NUNITO7__': F + '/nunito/files/nunito-latin-700-normal.woff2', '__NUNITO8__': F + '/nunito/files/nunito-latin-800-normal.woff2'}
def fonts(h):
    for k, f in FONTS.items(): h = h.replace(k, b64(f))
    return h
def safe_js(js): return js.replace('</script', '<\\/script').replace('<!--', '<\\!--')

def config_html(tpl, cfg):
    """Lo mismo que hace el creador en el navegador."""
    j = json.dumps(cfg, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--')
    return tpl.replace('__AVA_CONFIG__', j, 1).replace('__AVA_TITULO__', html.escape(cfg.get('titulo') or 'AVA'), 1)

# 1. motor
run([sys.executable, os.path.join(ROOT, 'tools', 'ensamblar_motor.py')], ROOT)  # une motor/partes en motor/src/main.js
esb('motor/src/main.js', 'build/motor.js')
sh = fonts(open(os.path.join(ROOT, 'motor', 'shell.html'), encoding='utf-8').read())
js = safe_js(open(os.path.join(ROOT, 'build', 'motor.js'), encoding='utf-8').read())
assert sh.count('__BUNDLE__') == 1
tpl = sh.replace('<script>__BUNDLE__</script>', '<script>' + js + '</script>')
assert tpl.count('__AVA_CONFIG__') == 1, tpl.count('__AVA_CONFIG__')
open(os.path.join(DIST, 'motor_plantilla.html'), 'w', encoding='utf-8').write(tpl)
plant = json.load(open(os.path.join(ROOT, 'plantillas', 'independencia.json'), encoding='utf-8'))
# versión de la tesis: misma plantilla con la dirección y la clave de la hoja de la tesis
plant_tesis = json.loads(json.dumps(plant)); rt = os.path.join(ROOT, 'plantillas', 'registro_tesis.json')
if os.path.exists(rt): plant_tesis['registro'] = {**{'url': '', 'clave': ''}, **json.load(open(rt, encoding='utf-8'))}
# la versión publicada para la investigación usa la modalidad Investigación (prueba inicial cerrada antes de estudiar).
# Se puede volver a 'practica' con AVA_MODALIDAD=practica sin tocar la plantilla.
plant_tesis['modalidad'] = os.environ.get('AVA_MODALIDAD', 'investigacion')
# cápsulas de video de resumen: 'capsula:mX' se reemplaza por el MP4 incrustado (si existe) o se deja vacío
def capsulas(cfg, incrustar):
    for m in cfg.get('modulos', []):
        for e in m.get('estaciones', []):
            v = str(e.get('video', ''))
            if v.startswith('capsula:'):
                f = os.path.join(ROOT, 'plantillas', 'capsulas', v.split(':', 1)[1] + '.mp4')
                e['video'] = ('data:video/mp4;base64,' + base64.b64encode(open(f, 'rb').read()).decode()) if incrustar and os.path.exists(f) else ''
# modelos de los lugares (Blender): incrustados en la versión de un solo archivo; en la página web van en la carpeta modelos/
MODS = os.path.join(ROOT, 'plantillas', 'modelos')
mods_json = json.dumps({f[:-4]: b64(os.path.join(MODS, f)) for f in sorted(os.listdir(MODS)) if f.endswith('.glb')}) if os.path.isdir(MODS) else '{}'
def con_modelos(h): return h.replace('<!--MODELOS-->', '<script id="ava-modelos" type="application/json">' + mods_json + '</script>', 1)
plant_web = json.loads(json.dumps(plant_tesis))  # versión para la página: videos y modelos en archivos aparte
for m_ in plant_web['modulos']:
    for e_ in m_['estaciones']:
        if str(e_.get('video', '')).startswith('capsula:'): e_['video'] = 'video/' + e_['video'].split(':', 1)[1] + '.mp4'
capsulas(plant_tesis, True)
# proyecto para abrir en el creador: con las cápsulas incrustadas y sin la clave de la hoja de la tesis
plant_proy = json.loads(json.dumps(plant)); plant_proy['registro'] = {'url': '', 'clave': ''}; capsulas(plant_proy, True)
open(os.path.join(DIST, 'ruta-libertad.proyecto-ava.json'), 'w', encoding='utf-8').write(json.dumps(plant_proy, ensure_ascii=False, indent=1))
open(os.path.join(DIST, 'ruta-libertad.html'), 'w', encoding='utf-8').write(config_html(con_modelos(tpl), plant_tesis))
open(os.path.join(DIST, 'ruta-libertad-web.html'), 'w', encoding='utf-8').write(config_html(tpl, plant_web))
gs_path = os.path.join(ROOT, 'nube', 'Codigo.gs')
if os.path.exists(gs_path):
    g = open(gs_path, encoding='utf-8').read(); assert g.count("'__CLAVE__'") == 1
    open(os.path.join(DIST, 'Codigo.gs'), 'w', encoding='utf-8').write(g)
    if plant_tesis['registro'].get('clave'):
        open(os.path.join(DIST, 'Codigo_ruta-libertad.gs'), 'w', encoding='utf-8').write(g.replace("'__CLAVE__'", "'" + plant_tesis['registro']['clave'] + "'"))
print('motor', len(tpl) // 1024, 'KB')

# 2. creador (si existe)
cs = os.path.join(ROOT, 'creador', 'shell.html')
if os.path.exists(cs):
    esb('creador/src/creador.js', 'build/creador.js')
    ch = fonts(open(cs, encoding='utf-8').read())
    cjs = safe_js(open(os.path.join(ROOT, 'build', 'creador.js'), encoding='utf-8').read())
    MARK = '<%/script'
    assert MARK not in tpl and '<%!--' not in tpl
    tpl_emb = tpl.replace('</script', MARK).replace('<!--', '<%!--')
    gs = open(os.path.join(ROOT, 'nube', 'Codigo.gs'), encoding='utf-8').read() if os.path.exists(os.path.join(ROOT, 'nube', 'Codigo.gs')) else ''
    plant_emb = json.loads(json.dumps(plant)); plant_emb['registro'] = {'url': '', 'clave': ''}  # cada docente genera su propia clave
    capsulas(plant_emb, False)  # el creador no lleva los videos de la tesis: cada docente sube el suyo o usa la presentación narrada
    pj = json.dumps(plant_emb, ensure_ascii=False).replace('</', '<\\/')
    for k, v in [('__MOTOR__', tpl_emb), ('__PLANTILLA__', pj), ('__CODIGO_GS__', gs.replace('</', '<%/')), ('<script>__CREADOR__</script>', '<script>' + cjs + '</script>')]:
        assert ch.count(k) == 1, k
        ch = ch.replace(k, v)
    open(os.path.join(DIST, 'creador.html'), 'w', encoding='utf-8').write(ch)
    print('creador', len(ch) // 1024, 'KB')
