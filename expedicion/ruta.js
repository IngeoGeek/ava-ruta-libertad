const $=id=>document.getElementById(id), app=$('exp'), dialog=$('expDialog');
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const btn=(id,label,cl='',attr='')=>`<button type="button" class="${cl}" data-action="${id}" ${attr}>${label}</button>`;
const iconBtn=(a,i,l,c='')=>btn(a,ic(i),c,`aria-label="${esc(l)}" title="${esc(l)}"`);
const names={lectura:'Lectura',encuesta:'Encuesta',carrera:'Carrera',vf:'Verdadero o falso',museo:'Museo',puente:'Puente del tiempo',completar:'Completar',parejas:'Parejas',cierre:'Cierre',cestas:'Clasificar'};
const coords=[[22,65],[18,35],[46,23],[78,32],[55,56],[80,72]];
const smallMap=()=>matchMedia('(max-width:790px)').matches;
const compactCoords=[[22,67],[18,39],[46,34],[77,38],[55,59],[80,74]];
const paths=['M220 650 C330 570 53 505 180 350','M180 350 C265 216 364 344 460 230','M460 230 C575 95 672 273 780 320','M780 320 C930 452 685 470 550 560','M550 560 C363 720 671 835 800 720'];
let A,C,mods,all,grade,mi=0,zoom=1,profile,openLogin=false,showGuide=true,afterLogin=null,lastFocus;
function start(){
  if(!window.rutaBase){setTimeout(start,45);return}
  A=window.rutaBase; C=A.cfg; all=A.estaciones; grade=Number(C.perfilRuta)||7;
  mods=A.modulos.map((m,i)=>({...m,d:C.modulos?.find(o=>o.id===m.id)?.desafio,rows:all.map((s,k)=>({...s,k})).filter(s=>s._mod===i)}));
  matchMedia('(max-width:790px)').addEventListener?.('change',()=>{if(!app.hidden&&mods.length)draw()});
  if(!mods.length){app.innerHTML='<div id="loadingExp">Agrega un módulo y una estación para ver el mapa.</div>';return}
  profile=A.db.get('ultimo',null);
  const update=new MutationObserver(()=>sync());
  for(const id of ['menuBottom','ruta','rMenu','pinBox','rankPanel','stDone','progreso','estudio','docente'])update.observe($(id),{attributes:true,attributeFilter:['hidden']});
  $('play').addEventListener('click',()=>{
    if(!A.usuario)return;openLogin=false;mi=all[A.cursor]?._mod||0;
    const next=afterLogin; afterLogin=null;sync();
    if(next)next();
  });
  $('mExit').addEventListener('click',()=>{profile=null;mi=0;A.db.set('ultimo',null);openLogin=true;afterLogin=null;window.verTerreno=false;sync()});
  $('menuBox').insertAdjacentHTML('afterbegin',`<div class="exline"><h2>Tu explorador</h2>${iconBtn('backlogin','cerrar','Volver al mapa','exclose')}</div><p>Usa un apodo que solo reconozca tu grupo. Evita escribir tu nombre completo.</p>`);
  $('loginErr').setAttribute('role','alert');
  $('nick').onkeydown=e=>{if(e.key==='Enter')$('play').click()};
  $('menuBox').insertAdjacentHTML('beforeend',quick()?btn('guest','Continuar como visitante','exlink'):'');
  $('play').textContent='Entrar a la ruta';
  $('rMenu').querySelector('.modal').insertAdjacentHTML('afterbegin',btn('terrain','Volver al mapa ilustrado','exlink'));
  $('rTop').insertAdjacentHTML('afterbegin',btn('terrain',ic('mapa')+' Mapa','chip'));
  if(quick() && profile?.codigo==='VISITA') {mi=all[first()]?._mod||0}
  if((!quick() || profile?.codigo!=='VISITA') && !A.usuario) profile=null;
  sync();
}
function quick(){return C.pruebaLocal && C.modalidad!=='investigacion' && !C.registro?.url && !(C.ingreso?.codigos||[]).length}
function prog(){return A.progreso || (profile&&A.db.get('prog:'+(profile.codigo||'')+'|'+profile.seud,null)) || {done:{},xp:0}}
function done(s){return !!prog().done[s.id]}
function ready(i){if(A.usuario)return A.disponible(i);if(C.modalidad==='investigacion')return i===0;
 return C.desbloqueo==='libre'||all.slice(0,i).every(done)}
function first(){if(A.usuario)return A.siguiente();const k=all.findIndex((s,i)=>!done(s)&&ready(i));return k===-1?0:k}
function gated(){return C.modalidad==='investigacion'&&(!A.usuario||A.prueba())}
function openMod(m){return m.rows.some(s=>ready(s.k))||(!m.rows.length&&!gated())}
function solved(m){return !!prog().hallazgos?.[m.id]}
function challenge(m){return Array.isArray(m.d?.preguntas?.[grade-6]) && m.d.preguntas[grade-6].length===5 && !gated()}
function place(m){return m.d?.lugar||'Misión '+m.n}
function showLogin(next){afterLogin=next;openLogin=true;dialog.close();sync();($('codeWrap').hidden?$('nick'):$('code')).focus()}
function identify(next){
  if(A.usuario)return next();
  if(quick()&&(!profile||profile.codigo==='VISITA')&&(!$('nick').value||$('code').value==='VISITA')){
    A.entrar('VISITA','Explorador',A.personaje);$('toast').hidden=true;profile=A.usuario; sync();return next()
  }
  showLogin(next)
}
function sync(){
  const visible=(!$('menuBottom').hidden&&!openLogin)||(!$('ruta').hidden&&$('rMenu').hidden&&!window.verTerreno);
  document.body.classList.toggle('entering',!$('menuBottom').hidden&&openLogin);
  document.body.classList.toggle('inmap',visible);
  document.body.classList.toggle('terrain',!!window.verTerreno);
  app.hidden=!visible;
  if(!visible)return;
  if(A.usuario)profile=A.usuario;
  if(visible&&!openLogin&&A.usuario&&all[A.cursor]&&app.dataset.play==='1'){mi=all[A.cursor]._mod;delete app.dataset.play}
  draw();
}
function art(m){
 const n=m.d?.escena;
 if(!(Number.isInteger(n)&&n>=0&&n<=5)||gated())return '<div class="art generalArt"></div>';
 return `<div aria-hidden="true" class="art" style="--sx:${n%2*100}%;--sy:${Math.floor(n/2)*50}%"></div>`
}
function title(m){return gated()?'Punto de partida':(m.d?.nombre||m.titulo||place(m))}
function coordinates(){
 if(mods.length<=6)return (smallMap()?compactCoords:coords).slice(0,mods.length);
 return mods.map((m,i)=>[14+(i%4)*24,(smallMap()?34:26)+Math.floor(i/4)*(smallMap()?21:25)]).map(([x,y],i)=>[Math.floor(i/4)%2?100-x:x,y])
}
function paintMap(){
 const xy=coordinates();
 let svg='',nodes='';
 mods.forEach((m,i)=>{
   const [x,y]=xy[i],won=m.rows.length&&m.rows.every(done),locked=!openMod(m),is=i===mi;
   if(i){const [a,b]=xy[i-1],d=smallMap()?('M'+a*10+' '+b*10+' Q'+(5*(a+x)+(i%2?-50:45))+' '+(5*(b+y)-35)+' '+x*10+' '+y*10):mods.length<=6?paths[i-1]:`M${a*10} ${b*10} Q${5*(a+x)+45} ${5*(b+y)-45} ${x*10} ${y*10}`;
     svg+=`<path class="out" d="${d}"/><path d="${d}"/>`}
   const txt=gated()?'Misión '+(i+1):place(m);
   nodes+=btn('mod:'+i,`<span class="coin">${won?ic('ok',30):i+1}${locked?'<b>'+ic('lock',14)+'</b>':''}</span><span class="place">${esc(txt)}</span>`,
   'node'+(is?' chosen':'')+(locked?' locked':'')+(won?' won':''),`aria-pressed="${is}" style="left:${x}%;top:${y}%" aria-label="${esc('Misión '+(i+1)+'. '+txt+(locked?', bloqueada':''))}"`);
 });
 return `<div id="pan"><div class="terrainArt" style="--zoom:${zoom}"><svg class="trail" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>${nodes}</div></div>`
}
function draw(){
 const m=mods[mi]||mods[0],p=prog(),count=all.filter(done).length;
 const nm=A.usuario?.seud||profile?.seud||'Explorador',isBase=C.titulo==='Ruta de la Libertad';
 const brand=isBase?'Ruta de la <em>Libertad</em>':esc(C.titulo||'Mi aventura');
 app.innerHTML=`<header class="exnav"><div class="brand">${isBase?bandera:ic('mapa',36)}<span>${brand}</span></div>
 <nav aria-label="Exploración">${btn('map',ic('mapa',22)+'Mapa','active')+btn('notes',ic('diario',22)+'Bitácora')+btn('awards',ic('copa',22)+'Logros')}</nav>
 <div class="account">${btn('awards',ic('estrella',22)+Number(p.xp)+' XP','score')}
 ${btn('profile','<b>'+ic('persona',21)+'</b><span>'+esc(nm)+'</span>'+ic('abajo',16),'profile','aria-label="Perfil de '+esc(nm)+'"')}
 ${btn('teacher',ic('aula',21)+'<span>Docentes</span>','teachers','aria-label="Docentes"')}</div></header>
 <main class="exbody"><section aria-label="Mapa de misiones" class="world ${mods.length>6?'many':''}">
 ${paintMap()}
 <div class="maphead"><h1>${esc(C.subtitulo||C.titulo||'Mapa de misiones')}</h1>
 <div>${C.perfilRuta?btn('grade',ic('aula',17)+'Grado '+grade+'.º'+(quick()?ic('abajo',14):''),'grade'):esc(C.curso||C.etiqueta||'')}<span>${count} de ${all.length} estaciones</span></div>
 <div class="bar" role="progressbar" aria-label="Avance de la ruta" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="${Math.max(1,all.length)}"><i style="width:${count/Math.max(1,all.length)*100}%"></i></div></div>
 <div class="zoom">${iconBtn('plus','mas','Acercar mapa')+iconBtn('minus','menos','Alejar mapa')}</div>
 <div class="guide">${btn('help','<span></span>','condor','aria-label="Ayuda de Kuntur, el cóndor"')}
 ${showGuide?`<div>${iconBtn('quiet','cerrar','Ocultar consejo')}<strong>${count?'¡Buen viaje!':'¡Soy Kuntur!'}</strong><br>${gated()?'Responde primero el diagnóstico.':!openMod(m)?'Elige una misión abierta para avanzar.':count?'Revisa tus hallazgos en la bitácora.':'Toca una misión en el mapa para explorar.'}</div>`:''}</div>
 </section><aside id="mission" aria-label="Misión seleccionada"></aside></main>`;
 const pan=$('pan');
 if(zoom>1)requestAnimationFrame(()=>focusNode());
 panel();enableDrag(pan);
}
function enableDrag(pan){
 let x,y,s,t,dragged=false;
 pan.onpointerdown=e=>{dragged=false;if(zoom===1||e.pointerType==='touch')return;x=e.clientX;y=e.clientY;s=pan.scrollLeft;t=pan.scrollTop;};
 pan.onpointermove=e=>{if(x==null||!e.buttons)return;if(Math.abs(x-e.clientX)+Math.abs(y-e.clientY)>6){dragged=true;pan.setPointerCapture(e.pointerId);pan.scrollTo(s+x-e.clientX,t+y-e.clientY)}};
 pan.onpointerup=pan.onpointercancel=()=>x=null;
 pan.addEventListener('click',e=>{if(dragged)e.stopPropagation()},true);
}
function focusNode(){const pan=$('pan'),n=pan.querySelector('.chosen');if(n)pan.scrollTo(n.offsetLeft-pan.clientWidth/2,n.offsetTop-pan.clientHeight/2)}
function panel(){
 const m=mods[mi], locked=!openMod(m),n=m.rows.filter(done).length,rest=m.rows.find(s=>!done(s)&&ready(s.k)),q=challenge(m);
 const text=gated()?'Antes de estudiar, responde con lo que sabes. Puedes guardar tu avance y volver después.':m.d?.reto||m.objetivo||'Elige una estación para comenzar.';
 const call=locked?'Ir a la misión disponible':q&&!solved(m)?'Iniciar misión':rest?(n||solved(m)?'Continuar misión':'Iniciar misión'):m.rows.length?'Ver logros':'Explorar material';
 const line=m.rows.map(s=>{
   const ok=done(s),off=!ready(s.k),now=s===rest;
   return btn('station:'+s.k,`<span class="kind ${esc(s.tipo)}">${ic(s.tipo,19)}</span><span>${esc(gated()&&off?'Estación '+(s.k+1):s.titulo||names[s.tipo])}</span>${ic(ok?'ok':off?'lock':'av',17)}`,'station'+(now?' now':'')+(ok?' earned':'')+(off?' off':''),off?'aria-disabled="true"':'')
 }).join('');
 $('mission').innerHTML=`<div class="mcontent">
 <div class="poster">${art(m)}<span>${ic('meta',17)} Misión ${mi+1} de ${mods.length}</span><div class="turn" ${mods.length===1?"hidden":""}>${iconBtn('prev','atras','Misión anterior')+iconBtn('next','av','Misión siguiente')}</div></div>
 <div class="mdesc"><h2>${esc(title(m))}</h2><p>${esc(text)}</p></div>
 ${locked?'<p class="exwarn">'+ic('lock',18)+' Completa las estaciones anteriores para desbloquear esta misión.</p>':''}
 <div class="mtools"><h3>Estaciones <span>${n}/${m.rows.length}</span></h3>${!gated()&&(m.material.length||m.objetivo)?btn('study',ic('libro',17)+'Estudiar','exlink'):''}</div>
 <div class="steps">${line}</div>
 ${q?(btn('challenge',ic('lupa',18)+(solved(m)?'Revisar mi hallazgo':'Reto de pistas'),'exlink clue')):''}
 </div><div class="mfoot">${btn('go',ic(locked?'volver':call==='Ver logros'?'copa':'play',20)+call,'exgo')}</div>`;
 $('mission').scrollTop=0;
}
function change(k){
 mi=(k+mods.length)%mods.length;
 app.querySelectorAll('.node').forEach((b,j)=>{b.classList.toggle('chosen',j===mi);b.setAttribute('aria-pressed',String(j===mi))});
 panel();if(zoom>1)focusNode()
}
function box(h,content){
 if(!dialog.open)lastFocus=document.activeElement;
 dialog.innerHTML=`<div class="exline"><h2 id="exheading">${esc(h)}</h2>${iconBtn('close','cerrar','Cerrar','exclose')}</div>${content}`;
 dialog.setAttribute('aria-labelledby','exheading');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function notice(h,t){box(h,'<p>'+esc(t)+'</p>'+btn('close','Entendido','exgo'))}
function lockedBox(){box('Misión bloqueada','<p>Termina primero <strong>'+esc(all[first()]?.titulo)+'</strong> para avanzar. Puedes volver a cualquier estación que ya completaste.</p>'+btn('resume','Volver a mi misión','exgo'))}
function launch(k){
 dialog.close();
 if(!ready(k))return lockedBox();
 identify(()=>{
  if(!A.disponible(k))return change(all[first()]?._mod||0);
  if(done(all[k])&&all[k].tipo==='encuesta'&&!prog().reabrir?.[all[k].encuesta])return notice('Encuesta enviada','Tu respuesta ya quedó registrada. El docente puede autorizar otro intento.');
  app.dataset.play='1';A.elegir(k);$('sGo').click();sync()
 });
}
function go(){
 const m=mods[mi];
 if(!openMod(m))return change(all[first()]?._mod||0);
 if(challenge(m)&&!solved(m))return mystery();
 if(!m.rows.length)return study();
 const next=m.rows.find(s=>ready(s.k)&&!done(s));
 if(next)return launch(next.k);
 awards()
}
function study(){if(gated())return notice('Diagnóstico pendiente','Termina la prueba inicial antes de estudiar.');dialog.close();const i=mi;identify(()=>{if(!gated())A.estudiar(i);else change(all[first()]?._mod||0)})}
function mystery(){
 const i=mi,m=mods[i];
 if(!openMod(m))return lockedBox();
 if(!challenge(m))return go();
 identify(()=>{
   mi=i;if(!openMod(m)||!challenge(m))return change(all[first()]?._mod||0);
   const d=m.d, q=d.preguntas[grade-6],order=[1,2,3];for(let k=2;k>0;k--){let j=Math.floor(Math.random()*(k+1));[order[k],order[j]]=[order[j],order[k]]}
   box(title(m),`<div class="evidence">${art(m)}<div><blockquote>${esc(d.texto)}</blockquote><small>${esc(d.fuente)}</small></div></div><h3>${esc(q[0])}</h3>
     <div class="eanswers">${order.map((k,j)=>btn('pick:'+k,`<b>${String.fromCharCode(65+j)}</b>${esc(q[k])}`,'answer')).join('')}</div>
     <div class="exline">${btn('hint',ic('foco',18)+'Ver pista','exlink')+btn('read',ic('sonido',18)+'Escuchar','exlink')}</div>
     <p id="ehelp" role="status" ${grade===6?'':'hidden'}>${esc(d.pista)}</p><div id="enext"></div>`)
 })
}
function pick(k){
 const m=mods[mi],d=m.d,q=d.preguntas[grade-6],feedback=$('ehelp'),b=dialog.querySelector('[data-action="pick:'+k+'"]');
 feedback.hidden=false;
 if(k!==1){b.classList.add('wrong');b.disabled=true;feedback.textContent='Intenta de nuevo. '+d.pista;return}
 b.classList.add('right');dialog.querySelectorAll('.answer').forEach(x=>x.disabled=true);
 const p=prog();p.hallazgos=p.hallazgos||{};
 if(!solved(m)){p.hallazgos[m.id]=d.sello;A.guardar();A.evento('hallazgo',{estacion:m.id,detalle:d.sello})}
 feedback.className='success';feedback.textContent='¡Conseguiste el sello «'+d.sello+'»! '+q[4];
 $('enext').innerHTML=btn('follow','Seguir con las estaciones '+ic('continuar'),'exgo')+btn('notes','Anotar mi conclusión','exlink');
 $('enext').scrollIntoView({block:'nearest'});panel()
}
function awards(){
 if(gated())return notice('Primero, la prueba inicial','Los logros se abren al terminar el diagnóstico.');
 const p=prog(),hits=all.filter(done),badges=hits.filter(s=>s.insignia);
 box('Mis logros',`<div class="awardhero">${ic('copa',48)}<div><b>${esc(A.nivel(p.xp).n)} · ${p.xp} XP</b><br>${hits.length} de ${all.length} estaciones completadas</div></div>
 ${mods.some(m=>m.d)?'<h3>Sellos de investigación</h3><div class="seals">'+mods.map((m,i)=>m.d?btn('jump:'+i,ic(solved(m)?'estrella':'lock',19)+esc(m.d.sello),'seal'+(solved(m)?' gain':'')):'').join('')+'</div><p>Los sellos reconocen los retos de pistas. Las estaciones te dan puntos de experiencia (XP).</p>':''}
 <h3>Insignias de las estaciones</h3><p>${badges.map(s=>esc(s.insignia)).join(' · ')||'Termina tu primera estación para ganar una insignia.'}</p>
 ${btn('progress',ic('lista')+'Ver mi progreso','exlink')+btn('rank','Clasificación local','exlink')+(p.cert?btn('cert','Abrir certificado','exgo'):'')}`)
}
function notes(){
 dialog.close();if(gated())return notice('Primero, la prueba inicial','La bitácora se abre al terminar la prueba.');
 const i=mi;identify(()=>{
  if(gated())return;mi=i;const m=mods[i],p=prog();
  const guide=grade===6?'Escribe un dato que recuerdes.':grade===8?'¿Qué perspectiva falta? Explica con qué otra fuente la contrastarías.':'Escribe tu conclusión y la pista que la respalda.';
  box('Mi bitácora',`<label class="elabel">Misión<select id="notemod">${mods.map((o,k)=>`<option value="${k}" ${i===k?'selected':''}>${k+1}. ${esc(title(o))}</option>`).join('')}</select></label>
  ${solved(m)?'<div class="success">'+ic('estrella',17)+' '+esc(m.d?.sello)+' · '+esc(m.d?.preguntas[grade-6][4])+'</div>':''}
  <label class="elabel" for="fieldnote">${esc(guide)}</label><textarea id="fieldnote" maxlength="1200" rows="5" placeholder="Mi hallazgo…"></textarea><small id="savestate" role="status">Tus notas se guardan en este dispositivo.</small>
  <div class="exline">${btn('download',ic('descarga')+'Descargar notas','exlink')+btn('close','Listo','exgo')}</div>`);
  const field=$('fieldnote');field.value=p.notas?.[m.id]||'';
  field.oninput=()=>{p.notas=p.notas||{};p.notas[m.id]=field.value;A.guardar();const saved=A.db.get('prog:'+(A.usuario.codigo||'')+'|'+A.usuario.seud,{});$('savestate').textContent=saved.notas?.[m.id]===field.value?'Guardado en este dispositivo.':'No se pudo guardar. Descarga tus notas antes de cerrar.'};
  $('notemod').onchange=e=>{change(+e.target.value);notes()}
 })
}
function saveNotes(){
 const p=prog(),a=document.createElement('a');
 const report=C.titulo+' · '+A.usuario.seud+'\n'+mods.map(m=>'\n'+m.n+'. '+title(m)+'\n'+(solved(m)?'Sello · '+p.hallazgos[m.id]+'\n':'')+(p.notas?.[m.id]||'Sin anotación')+'\n').join('');
 a.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));a.download='Mi-bitacora.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function profileBox(){
 const nm=A.usuario?.seud||profile?.seud;
 box('Mi explorador',`<p>${esc(nm||'Explorador')} · ${esc(C.curso||C.titulo)}</p><p>${quick()?'El modo visitante usa un avance compartido en este navegador. Si el equipo es de la escuela, entra con tu código y apodo.':'Usa tu código y apodo para recuperar tu avance en este navegador.'}</p>
 ${btn('login',ic('persona')+(A.usuario?'Cambiar de estudiante':'Entrar con mi apodo'),'exgo')}
 ${btn('options',ic('ajustes')+'Menú del juego','exlink')+(A.hay3D?btn('three',ic('mapa')+'Recorrer en 3D','exlink'):'')+btn('help',ic('ayuda')+'Cómo jugar','exlink')}`)
}
function teacher(){
 box('Espacio docente',`<p>${C.incluyeCreador?'Crea una ruta para tu asignatura o adapta esta propuesta. El editor trabaja con su propia copia.':'Aquí puedes revisar los resultados guardados en este dispositivo.'}</p>
 ${C.incluyeCreador?'<a href="docente.html" id="openEditor" class="exgo">'+ic('aula')+'Abrir el creador</a>':''}
 ${btn('record',ic('lista')+'Registros de este dispositivo','exlink')}
 <p>${C.modalidad==='investigacion'?'Modalidad de investigación.':'Modalidad de práctica.'} ${C.registro?.url?'El docente ha configurado el envío de registros.':'Sin envío de datos a la nube.'}</p>`)
}
function gradeBox(){
 box('Grado de la ruta',`<p>${quick()?'Cada grado conserva su avance por separado. Cambian las preguntas de las misiones, las pistas y el tiempo de los juegos.':'Tu docente definió el grado para esta ruta.'}</p>${[6,7,8].map((g,i)=>btn('set:'+g,`<strong>${g}.º</strong> ${['Identifica con pistas','Interpreta evidencias','Contrasta perspectivas'][i]} ${grade===g?ic('ok'):''}`,'answer'+(g===grade?' right':''),!quick()?'disabled':'')).join('')}`)
}
function help(){
 box('¡Hola, soy Kuntur!',`<div class="intro"><div class="condor"></div><p>Te acompaño en la ruta. El paisaje es un tablero de juego y las distancias son imaginarias.</p></div>
 <ol><li>Elige una misión en el mapa y pulsa el botón amarillo.</li><li>${gated()?'Responde primero el diagnóstico.':mods.some(m=>m.d)?'Resuelve el reto de pistas para conseguir un sello. Puedes volver a intentarlo.':'Lee el objetivo y explora el material.'}</li><li>Completa las estaciones para ganar puntos e insignias. Tus mejores resultados cuentan.</li><li>Escribe tus conclusiones en la bitácora. Descárgalas para compartirlas con tu profe.</li></ol>${btn('close','¡Vamos!','exgo')}`)
}
function action(e){
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 const [key,id]=b.dataset.action.split(':'), k=+id;
 switch(key){
 case 'close':dialog.close();break;
 case 'map':case 'resume':dialog.close();zoom=1;mi=all[first()]?._mod||0;draw();break;
 case 'jump':dialog.close();change(k);break;
 case 'mod':change(k);break;
 case 'prev':change(mi-1);break;
 case 'next':change(mi+1);break;
 case 'station':launch(k);break;
 case 'plus':case 'minus':zoom=Math.max(1,Math.min(2.5,zoom+(key==='plus'?.5:-.5)));draw();break;
 case 'go':go();break;
 case 'study':study();break;
 case 'challenge':mystery();break;
 case 'pick':pick(k);break;
 case 'follow':dialog.close();go();break;
 case 'hint':$('ehelp').hidden=false;if(!$('ehelp').classList.contains('success'))$('ehelp').textContent=mods[mi].d.pista;break;
 case 'read':{
  if(!window.speechSynthesis)return notice('Lectura en voz alta','Este dispositivo no tiene un lector de voz disponible.');
  const u=new SpeechSynthesisUtterance(dialog.querySelector('.evidence').innerText+'. '+dialog.querySelector('h3').textContent+'. '+[...dialog.querySelectorAll('.answer')].map(o=>o.textContent).join('. '));u.lang='es-CO';u.rate=.9; speechSynthesis.cancel();speechSynthesis.speak(u);break}
 case 'awards':awards();break;
 case 'notes':notes();break;
 case 'download':saveNotes();break;
 case 'quiet':showGuide=false;draw();break;
 case 'help':help();break;
 case 'teacher':teacher();break;
 case 'grade':gradeBox();break;
 case 'set':if(quick()){const id=C.id.replace(/-g[678]$/,'');try{localStorage.setItem('exp5-grado:'+id,String(k));location.reload()}catch{notice('Almacenamiento desactivado','Activa el almacenamiento local para cambiar el grado.')}}break;
 case 'profile':profileBox();break;
 case 'login':dialog.close();if(A.usuario)$('mExit').click();showLogin(null);break;
 case 'guest':$('code').value='VISITA';$('nick').value='Explorador';$('play').click();break;
 case 'backlogin':openLogin=false;afterLogin=null;sync();break;
 case 'record':dialog.close();if(A.usuario)$('mExit').click();openLogin=false;$('docBtn').click();break;
 case 'three':dialog.close();identify(()=>{window.verTerreno=true;sync()});break;
 case 'terrain':window.verTerreno=false;if(!$('rMenu').hidden)$('mClose').click();mi=all[A.cursor]?._mod||0;sync();break;
 case 'progress':case 'rank':case 'cert':case 'options':
   dialog.close();identify(()=>{if(key!=='options'&&gated())return;$( {progress:'mProg',rank:'mRank',cert:'mCert',options:'rMenuBtn'}[key]).click()});break;
 }
}
document.addEventListener('click',action);
dialog.onclose=()=>{window.speechSynthesis?.cancel();if(!dialog.open&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true})};
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
start();
