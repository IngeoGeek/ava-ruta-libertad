const M='ava-modelos-';
const C='ava-creador-676bb97ea5';const F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==M&&(x.startsWith('ava-creador')||x.startsWith('ava-modelos')&&'creador'==='ruta'||/^ava-[0-9a-f]{10}$/.test(x))).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put('./index.html',y));return x}).catch(()=>caches.match('./index.html')));return}
if(/\/(modelos)\//.test(r.url)){e.respondWith(caches.open(M).then(c=>c.match(r).then(x=>x||fetch(r).then(y=>{if(y.ok)c.put(r,y.clone());return y}))));return}
if(/\/video\//.test(r.url))return;
e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
