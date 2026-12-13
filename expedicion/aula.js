// Extensión del creador. Se ejecuta dentro del mismo ámbito que el editor del repositorio.
const tabData=[
 ['inicio','mapa','Mi proyecto'],['general','ajustes','Configuración'],['ruta','lista','Módulos y estaciones'],
 ['pistas','lupa','Retos de pistas'],['encuestas','encuesta','Encuestas'],['apariencia','galer','Apariencia'],
 ['personajes','persona','Personajes'],['nube','nube','Registro y nube'],['empaquetar','descarga','Empaquetar'],['guia','ayuda','Guía']
];
const cab=document.querySelector('header'), titular=cab.querySelector('h1'), originalReset=$('prevReset');
titular.childNodes[0].nodeValue='Creador de ambientes';
cab.insertAdjacentHTML('afterbegin',`<div class="docBrand">${ic('aula',30)}</div>`);
function icoBtn(t,key,fn,cl='sb'){const b=boton(t,fn,cl);b.insertAdjacentHTML('afterbegin',ic(key,18));return b}
for(const [id,key,t] of [['nuevoBtn','mas','Nuevo'],['abrirBtn','libro','Abrir'],['guardarBtn','descarga','Guardar proyecto']]){
 const b=$(id);b.innerHTML=ic(key,18)+'<span>'+t+'</span>';b.setAttribute('aria-label',t);
}
$('verBtn').textContent='Vista previa';
$('tabs').setAttribute('aria-label','Herramientas del proyecto');
const mobileNav=el('select','mobileNav');
mobileNav.setAttribute('aria-label','Sección del creador');
for(const [id,icon,caption] of tabData)mobileNav.add(new Option(caption,id));
mobileNav.onchange=()=>goTab(mobileNav.value);
const mobileLabel=el('label','mobileLabel','Herramientas');
mobileLabel.append(mobileNav);$('tabs').before(mobileLabel);
const bar=$('prevBar');
bar.querySelector('.hint').textContent='Vista del estudiante';
$('prevRef').title='Actualizar vista previa';
$('prevRef').innerHTML=ic('volver',18);$('prevRef').setAttribute('aria-label','Actualizar vista previa');
originalReset.textContent='Reiniciar';
originalReset.onclick=()=>{
 if(!confirm('¿Reiniciar solo el avance de la vista previa de este proyecto?'))return;
 const root='exp5:prev-'+P.id;
 const keys=['','-g6','-g7','-g8','-investigacion'].map(s=>root+s+':');
 try{Object.keys(localStorage).filter(k=>keys.some(s=>k.startsWith(s))).forEach(k=>localStorage.removeItem(k));refrescarVista();toast('Vista previa reiniciada')}catch{toast('El navegador no permite reiniciar el avance.')}
};
bar.append(icoBtn('Ampliar','lupa',()=>{
 const on=document.body.classList.toggle('full-preview');bar.lastChild.textContent=on?'Volver a editar':'Ampliar';window.scrollTo(0,0)
},'sb full'));
$('prevCol').append(el('p','previewinfo','Simulación local. Las respuestas de prueba se guardan aparte.'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('full-preview'))bar.lastChild.click()});
function goTab(t,idx,est){
 TAB=t;if(idx!=null){MSEL=idx;SEL=est??-1}
 store.set('exp5-editor:tab',t);pintar();window.scrollTo(0,0);
}
pintarTabs=function(){
 const nav=$('tabs');nav.replaceChildren();mobileNav.value=TAB;
 for(const [key,ico,txt] of tabData){
  const b=icoBtn(txt,ico,()=>goTab(key),key===TAB?'on':'');if(key===TAB)b.setAttribute('aria-current','page');nav.append(b)
 }
 nav.scrollLeft=Math.max(0,(nav.querySelector('.on')?.offsetLeft||0)-32);
};
const paintOriginal=pintar;
pintar=function(){
 paintOriginal();
 if(!$('avisoGuardado')?.hidden&&$('avisoGuardado'))$('hProj').textContent=(P.titulo||'Sin título')+' · Cambios sin guardar';
 const panel=$('panel');
 if(TAB==='ruta'){
   panel.querySelectorAll('.mod').forEach((row,i)=>{
     row.classList.toggle('expanded',MSEL===i);
     for(const t of row.querySelectorAll('.mh .t,.st .t')){
       t.tabIndex=0;t.role='button';t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t.click()}}
     }
   });
   const editor=panel.children[1],outline=panel.children[0];
   if(editor&&outline){
    const back=icoBtn('Ver estructura','atras',()=>outline.scrollIntoView({block:'start'}),'sb');
    editor.prepend(back);
    const selected=outline.querySelector('.st.on');
    if(selected)selected.querySelector('.t')?.setAttribute('aria-current','step');
    if(selected)selected.scrollIntoView({block:'nearest'});
   }
 }
};
function switchCourse(g){
 if(!g){delete P.perfilRuta;P.pruebaLocal=false}
 else{P.perfilRuta=g;if(!P.curso||/^[678]([.°º]*)$/.test(P.curso))P.curso=g+'.º';P.etiqueta=P.etiqueta.replace(/[678]\.º/,P.curso)}
 try{localStorage.removeItem('exp5-grado:prev-'+P.id)}catch{}
 cambio();pintar()
}
function manageMode(w){
 const course=el('div','courseline');
 course.append(el('b','','Adaptación'));
 const grades=el('div','grades');
 for(const k of [6,7,8,0])grades.append(boton(k?k+'.º':'Otro',()=>switchCourse(k),'sb'+((+P.perfilRuta||0)===k?' selected':'')));
 course.append(grades);
 course.append(campo('Acceso a estaciones',P,'desbloqueo',{tipo:'select',opciones:{secuencial:'En orden',libre:'Libre'}}));
 w.append(course);
 const inv=P.modalidad==='investigacion';
 const info=inv?'Investigación conserva las pruebas y los tiempos originales. Las pistas se habilitan después del diagnóstico.':({6:'Pistas visibles y 15 segundos adicionales por pregunta cronometrada.',7:'Interpretación de evidencias, pistas a pedido y 5 segundos adicionales.',8:'Contraste de perspectivas y tiempos originales.'}[P.perfilRuta]||'El curso y los tiempos se toman de la configuración y de cada actividad.');
 w.append(el('p','hint',info));
 if(!inv)w.append(check('Permitir una visita rápida sin código en la copia local',P,'pruebaLocal'),el('p','hint','Solo se activa sin nube y sin lista de códigos. En equipos compartidos, usa un apodo distinto por estudiante.'));
}
function water(){
 const n=proyectoVacio();
 Object.assign(n,{titulo:'El viaje del agua',subtitulo:'El ciclo del agua',etiqueta:'Ciencias Naturales · 7.º',pruebaLocal:true,curso:'7.º',perfilRuta:7,id:rid('agua-')});
 n.gamificacion.niveles=[{n:'Gota viajera',xp:0},{n:'Explorador del agua',xp:50},{n:'Guardián del río',xp:110}];
 n.personajes=PJ_GRUPOS.regiones.l.slice(0,5).map(pjNuevo);
 const p=Object.assign(nuevaEstacion('parejas'),{titulo:'Cada cambio con su nombre',insignia:'Explorador del agua',pares:[
 {a:'Evaporación',b:'El agua líquida pasa a vapor'},{a:'Condensación',b:'El vapor forma gotas'},{a:'Precipitación',b:'El agua cae de las nubes'},{a:'Infiltración',b:'El agua entra al suelo'}]});
 const t=Object.assign(nuevaEstacion('completar'),{titulo:'Del río a las nubes',insignia:'Guardián del río',texto:'El [sol] calienta la superficie de un río. Parte del agua pasa a [vapor]. Al enfriarse, el vapor forma pequeñas [gotas] que se reúnen en las nubes.',extras:['hielo','suelo'],ex:'El agua puede pasar de un estado a otro.'});
 const m=moduloNuevo(1,[p,t]);Object.assign(m,{titulo:'De la lluvia al río',objetivo:'Relaciona cada proceso del ciclo del agua con una situación cotidiana.',material:[{tipo:'texto',titulo:'La gota viajera',texto:'El calor transforma parte del agua en vapor. Cuando el vapor se enfría puede condensarse en gotas. La lluvia vuelve al suelo y puede infiltrarse o llegar a un río.'}]});
 n.modulos=[m];return n
}
function examples(){
 modal('Elegir una plantilla',(body,close)=>{
 body.append(el('p','','Quedará una copia del proyecto actual en Empaquetar. Guarda también el archivo editable si quieres conservarlo.'));
 const add=(title,desc,fn)=>{
  const b=boton('',()=>{const p=fn();reemplazarProyecto(p);guardarLocal();close();goTab('inicio');refrescarVista()},'template');
  b.append(el('b','',title),el('span','',desc));body.append(b)};
 add('Ruta de la Libertad','Ciencias Sociales · 6 misiones y 29 estaciones',()=>clone(PLANTILLA));
 add('El viaje del agua','Ciencias Naturales · ejemplo corto con parejas y texto para completar',water);
 body.append(icoBtn('Crear desde cero','mas',()=>{close();asistente()},'hb acc'))
 })
}
VIEWS.inicio=p=>{
 const wrap=el('div','startPane'),title=el('div','welcome'),lead=el('div');
 lead.append(el('h2','',P.titulo||'Proyecto sin título'),el('p','', [P.subtitulo,P.curso&&'Grado '+P.curso, P.modalidad==='investigacion'?'Investigación':'Práctica'].filter(Boolean).join(' · ')));
 title.append(lead,icoBtn('Editar datos','completar',()=>goTab('general')));
 const a=el('div','tools');
 a.append(icoBtn('Plantillas','libro',examples),icoBtn('Preparar entrega','descarga',()=>goTab('empaquetar'),'hb acc'));
 wrap.append(title,a);
 const mcard=card('Plan de clase');manageMode(mcard);wrap.append(mcard);
 const list=el('div','unitlist');
 const h=el('div','welcome');h.append(el('h2','',P.modulos.length+(P.modulos.length===1?' módulo · ':' módulos · ')+todas().length+(todas().length===1?' estación':' estaciones')),boton('Editar estructura',()=>goTab('ruta'),'sb'));list.append(h);
 P.modulos.forEach((m,i)=>{
   const unit=el('div','unit'),u=boton('',()=>{goTab('ruta',i);$('panel').children[1]?.scrollIntoView({block:'start'})},'unitTitle'),text=el('div');
   text.append(el('b','',m.titulo||'Módulo sin título'),el('span','',m.estaciones.length+(m.estaciones.length===1?' estación · ':' estaciones · ')+m.material.length+(m.material.length===1?' recurso':' recursos')));
   u.append(el('strong','',i+1),text);unit.append(u);
   const jump=icoBtn(m.desafio?'Pistas':'Agregar reto','lupa',()=>goTab('pistas',i),'editlink');unit.append(jump);list.append(unit);
 });
 wrap.append(list);
 const {err,av}=validar();
 wrap.append(el('p',err.length?'bad':'hint',err.length?err.length+' ajustes pendientes. Revisa Empaquetar.':'Revisión estructural completada. '+(av.length?av.length+' avisos en Empaquetar.':'Revisa el contenido antes de compartirlo.')));
 p.append(wrap)
};
let showGrade=0;
VIEWS.pistas=p=>{
 const c=card('Retos de pistas','Cada misión puede empezar con una evidencia, una pregunta y un sello. Las tres versiones se guardan en el proyecto. La respuesta correcta se mezcla con las otras al jugar.');
 if(!P.modulos[MSEL])MSEL=0;
 const sel=el('select');sel.setAttribute('aria-label','Módulo del reto');
 P.modulos.forEach((m,i)=>sel.add(new Option((i+1)+'. '+m.titulo,i)));sel.value=MSEL;sel.onchange=()=>goTab('pistas',+sel.value);c.append(sel);p.append(c);
 const m=P.modulos[MSEL];if(!m)return;
 if(!m.desafio){
  c.append(icoBtn('Crear reto para este módulo','mas',()=>{m.desafio={lugar:'Misión '+(MSEL+1),nombre:m.titulo,reto:m.objetivo,sello:'Sello '+(MSEL+1),fuente:'',texto:'',pista:'',preguntas:Array.from({length:3},()=>['','','','',''])};cambio();pintar()},'hb acc'));return
 }
 const d=m.desafio,t=card('Lo que verá el estudiante'),g=el('div','grid');
 g.append(campo('Nombre en el mapa',d,'lugar',{max_len:18}),campo('Título del reto',d,'nombre',{max_len:75}),campo('Nombre del sello',d,'sello',{max_len:45}),campo('Fuente o referencia',d,'fuente',{max_len:220}));
 t.append(g,campo('Pregunta de entrada',d,'reto',{max_len:180}),campo('Texto o evidencia',d,'texto',{tipo:'area',filas:3}),campo('Pista para el reintento',d,'pista',{tipo:'area',filas:2}));
 const q=card('Pregunta por grado'),r=el('div','grades');
 const gr=showGrade||+P.perfilRuta||7;
 [6,7,8].forEach(k=>r.append(boton(k+'.º',()=>{showGrade=k;pintar()},'sb'+(gr===k?' selected':''))));
 q.append(r);const z=d.preguntas[gr-6];
 ['Pregunta','Respuesta correcta','Alternativa 1','Alternativa 2','Explicación al acertar'].forEach((l,k)=>q.append(campo(l,z,k,{max_len:500})));
 q.append(boton('Copiar esta pregunta a los otros grados',()=>{if(confirm('¿Reemplazar las dos preguntas de los otros grados?')){d.preguntas=[clone(z),clone(z),clone(z)];cambio();pintar()}},'sb'),boton('Quitar reto del módulo',()=>{if(confirm('¿Quitar el reto y sus tres variantes?')){delete m.desafio;cambio();pintar()}},'sb del'));
 p.append(t,q)
};
const baseCheck=validar;
validar=function(){const state=baseCheck();P.modulos.forEach((m,i)=>{
 if(!m.desafio)return;const d=m.desafio;
 if(!d.pista||!d.texto||!d.sello||!d.nombre)state.err.push('Módulo '+(i+1)+'. Completa la evidencia, la pista, el título y el sello.');
 for(const g of [6,7,8]){const v=d.preguntas?.[g-6];if(!v||v.length!==5||v.some(x=>!String(x).trim())||new Set(v.slice(1,4).map(norm)).size!==3)state.err.push('Módulo '+(i+1)+'. Revisa la pregunta, las tres opciones distintas y la explicación de '+g+'.º.')}
 });return state
};
if(!tabData.some(([k])=>k===TAB))TAB='inicio';
