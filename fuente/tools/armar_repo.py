import json, os, shutil, hashlib, sys
from PIL import Image, ImageDraw, ImageFont
AVA=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R=os.environ.get('AVA_REPO', os.path.dirname(AVA))
def sw(ver,mods='',sub='ava'): return ("const M='ava-modelos-%s';\n"%mods+"const C='ava-%s-%s';const F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];\n"%(sub,ver)+
"self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});\n"
"self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==M&&(x.startsWith('ava-"+sub+"')||x.startsWith('ava-modelos')&&'"+sub+"'==='ruta'||/^ava-[0-9a-f]{10}$/.test(x))).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});\n"
"self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;\n"
"if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put('./index.html',y));return x}).catch(()=>caches.match('./index.html')));return}\n"
"if(/\\/(modelos)\\//.test(r.url)){e.respondWith(caches.open(M).then(c=>c.match(r).then(x=>x||fetch(r).then(y=>{if(y.ok)c.put(r,y.clone());return y}))));return}\n"
"if(/\\/video\\//.test(r.url))return;\n"
"e.respondWith(caches.match(r).then(x=>x||fetch(r)))});\n")
PWA='<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><script>if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});</script>'
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def icono(path,n,bg,ac,txt,fg='#111536'):
    im=Image.new('RGB',(n,n),bg); d=ImageDraw.Draw(im); r=int(n*0.36); c=n//2
    d.ellipse([c-r,c-r,c+r,c+r],fill=ac)
    f=ImageFont.truetype(F,int(n*0.27)); b=d.textbbox((0,0),txt,font=f)
    d.text((c-(b[2]-b[0])/2-b[0],c-(b[3]-b[1])/2-b[1]),txt,font=f,fill=fg); im.save(path)
def carpeta(sub,html,nombre,corto,bg,ac,cielo,ini,inject_head=False,mods=''):
    p=os.path.join(R,sub); os.makedirs(p,exist_ok=True)
    if inject_head: html=html.replace('</head>',PWA+'</head>',1)
    else:
        assert html.count('<!--PWA-->')==1; html=html.replace('<!--PWA-->',PWA)
    open(os.path.join(p,'index.html'),'w').write(html)
    ver=hashlib.sha1(html.encode()).hexdigest()[:10]
    open(os.path.join(p,'sw.js'),'w').write(sw(ver,mods,sub.split('-')[0]))
    man=dict(name=nombre,short_name=corto[:12],start_url='./',scope='./',display='standalone',orientation='any',background_color=cielo,theme_color=bg,
             icons=[dict(src='icon-192.png',sizes='192x192',type='image/png',purpose='any maskable'),dict(src='icon-512.png',sizes='512x512',type='image/png',purpose='any maskable')])
    open(os.path.join(p,'manifest.webmanifest'),'w').write(json.dumps(man,ensure_ascii=False,indent=1))
    for n in (192,512): icono(os.path.join(p,'icon-%d.png'%n),n,bg,ac,ini)
    return ver
t=json.load(open(AVA+'/plantillas/independencia.json'))['tema']
def copiar(de,a,ext):
    shutil.rmtree(a,ignore_errors=True); os.makedirs(a); [shutil.copy(os.path.join(de,f),a) for f in sorted(os.listdir(de)) if f.endswith(ext)]
copiar(AVA+'/plantillas/modelos',R+'/ruta-libertad/modelos','.glb'); copiar(AVA+'/plantillas/capsulas',R+'/ruta-libertad/video','.mp4')
hm=hashlib.sha1(b''.join(open(os.path.join(R,'ruta-libertad/modelos',f),'rb').read() for f in sorted(os.listdir(R+'/ruta-libertad/modelos')))).hexdigest()[:8]
v1=carpeta('ruta-libertad',open(AVA+'/dist/ruta-libertad-web.html').read(),'Ruta de la Libertad','Ruta Libertad',t['principal'],t['acento'],t['cielo'],'RL',mods=hm)
v2=carpeta('creador',open(AVA+'/dist/creador.html').read(),'Creador de ambientes gamificados','Creador AVA','#0F766E','#FDE68A','#F0FDFA','AVA',inject_head=True)
os.makedirs(R+'/descargas',exist_ok=True)
for a,b in [('dist/Codigo.gs','Codigo.gs'),('dist/Codigo_ruta-libertad.gs','Codigo_ruta-libertad.gs'),('dist/ruta-libertad.proyecto-ava.json','ruta-libertad.proyecto-ava.json'),('dist/ruta-libertad.html','ruta-libertad-un-solo-archivo.html'),('dist/creador.html','creador-un-solo-archivo.html')]:
    if os.path.exists(os.path.join(AVA,a)): shutil.copy(os.path.join(AVA,a),os.path.join(R,'descargas',b))
open(R+'/.nojekyll','w').write('')
print(v1,v2)
