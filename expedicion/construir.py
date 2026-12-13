"""Compila la edición independiente usando la distribución del propio repositorio.
Ejecutar con Python 3.9+ desde cualquier carpeta. No instala dependencias.
"""
from pathlib import Path
import json, re, base64, hashlib, html
D = Path(__file__).resolve().parent
B = D.parent
OUT = D / 'salida'
OUT.mkdir(exist_ok=True)
def read(file):
    return file.read_text(encoding='utf-8')
def edit(s,old,new):
    if s.count(old)!=1:
        raise ValueError('La base cambió. Revisar el adaptador en '+old[:60])
    return s.replace(old,new,1)
def cfg(o):
    return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def src(file):
    return read(D/file)
def data(file):
    return 'data:image/webp;base64,'+base64.b64encode((D/file).read_bytes()).decode()
def between(s,k):
    return re.search(r'<script id="'+k+r'"[^>]*>(.*?)</script>',s,re.S).group(1)
def script(s):
    return '<script>\n(()=>{\n'+s.replace('</script','<\\/script')+'\n})();\n</script>'
def project(p):
    p.update(id='expedicion-libertad-7',revision=1,curso='7.º',etiqueta='Ciencias Sociales · 7.º',modalidad='practica',
             registro=dict(url='',clave=''),desbloqueo='secuencial',perfilRuta=7,pruebaLocal=True,pinDocente='')
    p['ingreso'].update(etiquetaCodigo='Código de clase',etiquetaSeudonimo='Apodo',codigos=[])
    missions=json.loads(src('misiones.json'))
    assert len(missions)==len(p['modulos'])==6
    for m,c in zip(p['modulos'],missions):
        m['desafio']=c
    return p
# Usar solo la plantilla sin registro de la tesis. Se conservan licencias y fuentes locales.
base=read(B/'creador/index.html')
if hashlib.sha256(base.encode()).hexdigest()!='477e52925dd19f595a6c57d6c260049435b0031c34ba66d1baaba9c59766d526':
    raise ValueError('Usar el creador del commit dd4becd. Los cambios en el motor requieren revisar su adaptador.')
tpl=between(base,'motor').replace('<%/script','</script').replace('<%!--','<!--')
# Fachada del motor ya compilado en esta revisión. Única frontera con sus nombres internos.
api='''window.rutaBase={cfg:lt,estaciones:ct,modulos:$n,get progreso(){return ye},get usuario(){return Ct},
 get cursor(){return ln},disponible:Or,siguiente:Lm,elegir:Dm,prueba:ua,guardar:Ws,db:jt,
 nivel:ys,modoLigero:Sc,hay3D:!$i,entrar:JM,get personaje(){return aa},ruta:wi,
 estudiar:i=>km(i,"ruta"),evento:(t,d)=>De.add(t,d)};'''
tpl=edit(tpl,'window.__AVA_LISTO=!0',api+'window.__AVA_LISTO=!0')
# No dibujar continuamente una escena tapada por el mapa.
tpl=edit(tpl,'function qm(n){','function qm(n){if(!window.verTerreno && (R.mode==="login"||R.mode==="ruta")){hm=n;return;}')
tpl=tpl.replace('ava:${n}:${t}', 'exp5:${n}:${t}').replace('ava:${lt.id||"ava"}:', 'exp5:${lt.id||"ava"}:')
tpl=edit(tpl,'return JSON.parse(n)}catch{return{}}})()||{},Dn=', 'return window.prepararRuta(JSON.parse(n))}catch{return{}}})()||{},Dn=')
icons=src('iconos.js')
css=src('ruta.css')
for name in ['mapa','guia','escenas']:
    css=css.replace('@'+name+'@',data(name+'.webp'))
tpl=edit(tpl,'</head>','<style>'+css+'</style>'+script(src('perfil.js'))+'</head>')
tpl=edit(tpl,'</body>','<div id="exp"><div id="loadingExp">Abriendo la ruta…</div></div><dialog id="expDialog"></dialog>'+script(icons+'\n'+src('ruta.js'))+'</body>')
tpl=tpl.replace('Ej.: 8B-07','Ej. A01').replace('Ej.: Lancera_8B','Ej. Colibrí')
teacher=read(B/'fuente/creador/shell.html')
for k,f in zip(['__BALOO__','__NUNITO7__','__NUNITO8__'],re.findall('base64,([A-Za-z0-9+/=]+)\\)',base)[:3]):
    teacher=edit(teacher,k,f)
teacher=edit(teacher,'</head>','<style>'+src('aula.css')+'</style></head>')
teacher=edit(teacher,'__CODIGO_GS__',between(base,'codigogs'))
teacher=edit(teacher,'__PLANTILLA__',cfg(project(json.loads(between(base,'plantilla')))))
teacher=edit(teacher,'__MOTOR__',tpl.replace('</script','<%/script').replace('<!--','<%!--'))
js=read(B/'fuente/creador/src/creador.js')
js=js.replace('creador:', 'exp5-editor:').replace("'ava:' + P.id + ':'","'exp5:prev-' + P.id + ':'")
js=edit(js,"const cfg = clone(P);","const cfg = clone(P); cfg.id='prev-'+cfg.id; cfg.vistaPrevia=true;")
js=edit(js,"delete p.estaciones; return p;","delete p.pruebaLocal; delete p.perfilRuta; delete p.estaciones; return p;")
js=edit(js,"const TABS = { guia: 'Guía',","const TABS = { inicio: 'Mi proyecto', guia: 'Guía',")
js=js.replace("'exp5-editor:tab', 'guia'", "'exp5-editor:tab', 'inicio'")
js=edit(js,"const C='ava-${ver}';","const prefix='exp5:'+self.registration.scope+':',C=prefix+'${ver}';")
js=edit(js,"k.filter(x=>x!==C)","k.filter(x=>x.startsWith(prefix)&&x!==C)")
js=js.replace("caches.match('./index.html')","caches.open(C).then(c=>c.match('./index.html'))").replace("caches.match(r)","caches.open(C).then(c=>c.match(r))")
js=js.replace(".replace(/<\\//g, '<\\\\/').replace(/<!--/g, '<\\\\!--')",".replace(/</g, '\\\\u003c')")
# Las plantillas recién creadas y los proyectos anteriores mantienen sus opciones.
js=edit(js,'src = src || PLANTILLA; let p = Object.assign(clone(PLANTILLA), src);','src = src || PLANTILLA; let p = Object.assign(clone(PLANTILLA), src); if(!src.perfilRuta)delete p.perfilRuta; if(!src.pruebaLocal)delete p.pruebaLocal; delete p.incluyeCreador;delete p.vistaPrevia;')
js=edit(js,'pintar(); refrescarVista();\nwindow.__creador',icons+'\n'+src('aula.js')+'\npintar(); refrescarVista();\nwindow.__creador')
teacher=edit(teacher,'<script>__CREADOR__</script>',script(js))
teacher=teacher.replace('📤 Compartir ambiente','Compartir ambiente')
(OUT/'docente.html').write_text(teacher,encoding='utf-8')
p=project(json.loads(read(B/'descargas/ruta-libertad.proyecto-ava.json')))
p['incluyeCreador']=True
student=edit(edit(tpl,'__AVA_CONFIG__',cfg(p)),'__AVA_TITULO__',html.escape(p['titulo']))
(OUT/'index.html').write_text(student,encoding='utf-8')
print('Estudiante',len(student),'Docente',len(teacher))
