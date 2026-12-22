# versión de prueba con acceso al estado interno
import subprocess,os,sys,shutil
F=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=os.environ.get('SALIDA','/tmp/prueba'); os.makedirs(D,exist_ok=True); sys.path.insert(0,F)
env={**os.environ,'NODE_PATH':F+'/node_modules'}
subprocess.run([sys.executable,F+'/tools/plantilla_v6.py'],check=True); subprocess.run([sys.executable,F+'/tools/ensamblar_motor.py'],check=True)
s=open(F+'/motor/src/main.js',encoding='utf-8').read()+"\nwindow.__R = { S, get PROG() { return PROG; }, get CUR() { return CUR; }, set CUR(v) { CUR = v; }, ESTACIONES, LIBRES, MODS, abrirEstacion, irRuta, entrar, guardarProg, pintarRuta, RQ: () => RQ, choose, empezarTiempo, HECHOS: () => HECHOS, cam, renderer, loop, get ESC3D() { return ESC3D; }, M, showSitio, player: () => player, RUN, reveal, mover, sceneM, prepUSDZ, camP, camL, camRuta, setLoop(v) { renderer.setAnimationLoop(v ? loop : null); }, cargarModelo, AV, AVK, avPaso, avSaltar, updateAventura, PRUEBA: (id) => pruebaPorId(id).t };\n"
open(F+'/motor/src/_prueba.js','w',encoding='utf-8').write(s)
subprocess.run([F+'/node_modules/.bin/esbuild',F+'/motor/src/_prueba.js','--bundle','--minify-syntax','--format=iife','--target=es2019','--outfile='+D+'/motor.js','--log-level=warning'],check=True,cwd=F,env=env); os.remove(F+'/motor/src/_prueba.js')
src=open(F+'/build.py',encoding='utf-8').read(); ns={'__file__':F+'/build.py','__name__':'x'}; exec(compile(src[:src.index('# 1. motor')],'b','exec'),ns)
import json
sh=ns['fonts'](open(F+'/motor/shell.html',encoding='utf-8').read()); js=ns['safe_js'](open(D+'/motor.js',encoding='utf-8').read())
cfg=json.load(open(F+'/plantillas/independencia.json',encoding='utf-8')); cfg['modalidad']='investigacion'
for m in cfg['modulos']:
    for e in m['estaciones']:
        if str(e.get('video','')).startswith('capsula'): e['video']=''
open(D+'/index.html','w',encoding='utf-8').write(ns['config_html'](sh.replace('<script>__BUNDLE__</script>','<script>'+js+'</script>'),cfg)); print('listo')
shutil.copytree(F+'/plantillas/modelos',D+'/modelos',dirs_exist_ok=True)
