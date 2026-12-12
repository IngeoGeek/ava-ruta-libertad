const fs=require('fs');const {JSDOM}=require('jsdom');
const html=fs.readFileSync('dist/creador.html','utf8');
const errs=[];let fallas=0;const ok=(c,m)=>{console.log((c?'OK  ':'FALLA ')+m);if(!c)fallas++;};
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://example.org/creador.html',beforeParse(w){
 w.TextEncoder=require('util').TextEncoder;w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};w.alert=()=>{};w.confirm=()=>true;w.prompt=(a,d)=>d;
 w.addEventListener('error',e=>errs.push(e.message));w.console.error=(...a)=>{errs.push(a.join(' '));};
 w.HTMLCanvasElement.prototype.getContext=()=>null;
}});
const w=dom.window,d=w.document;const btn=(t,root=d.getElementById('panel'))=>[...root.querySelectorAll('button')].find(x=>x.textContent.trim()===t);
const typeIn=(inp,v)=>{inp.value=v;inp.dispatchEvent(new w.Event(inp.tagName==='SELECT'?'change':'input'));};
const field=(lbl,root=d.getElementById('panel'))=>{const L=[...root.querySelectorAll('label.f')].find(l=>l.querySelector('span').textContent.startsWith(lbl));return L&&L.querySelector('input,textarea,select');};
setTimeout(async()=>{
 const C=w.__creador; if(!C){console.log('NO __creador',errs);process.exit(1);}
 const tabs=[...d.querySelectorAll('#tabs button')].map(b=>b.textContent);console.log('pestañas:',tabs.join(' | '));
 ok(tabs[0]==='Guía'&&tabs.includes('Módulos y estaciones'),'pestañas Guía y Módulos');
 for(const t of ['guia','general','apariencia','personajes','ruta','encuestas','nube','empaquetar']){C.setTab(t);ok(d.getElementById('panel').textContent.length>200,`pestaña ${t} (${d.getElementById('panel').textContent.length} car.)`);}
 ok(C.P.modulos.length===6&&C.todas().length===29,`plantilla: ${C.P.modulos.length} módulos, ${C.todas().length} estaciones`);
 let v=C.validar();ok(!v.err.length,'plantilla sin errores '+JSON.stringify(v.err));console.log('  avisos:',v.av);
 console.log('  XP máx aprox',C.xpMax());
 // editar cada estación de la plantilla (abre su editor)
 C.setTab('ruta');for(let mi=0;mi<C.P.modulos.length;mi++){C.setSel(mi,-1);ok(!!field('Nombre del módulo'),`editor módulo ${mi+1}`);C.P.modulos[mi].estaciones.forEach((s,si)=>{C.setSel(mi,si);const t=d.getElementById('panel').textContent;if(!t.includes('Estación '))ok(false,'editor '+s.tipo);});}
 ok(errs.length===0,'editores abren sin errores');
 // migración v1
 const v1={formato:'ava-gamificado',version:1,titulo:'Viejo',estaciones:[{id:'a',tipo:'lectura',titulo:'L',parrafos:['x']},{id:'b',tipo:'carrera',preguntas:[{q:'q',ok:'o',bad:['b']}]}]};
 const M=C.normalizar(v1);ok(M.modulos.length===1&&M.modulos[0].estaciones.length===2&&!M.estaciones&&M.version===2,'migración de proyecto v1 a un módulo');
 // asistente
 d.getElementById('nuevoBtn').click();const mb=d.querySelector('.mbox');ok(!!mb,'abre el asistente');
 typeIn(field('Título',mb),'Ciclo del agua');typeIn(field('¿Cuántos módulos',mb),'3');
 const chk=[...mb.querySelectorAll('label.chk')].find(l=>l.textContent==='Parejas').querySelector('input');chk.checked=true;chk.dispatchEvent(new w.Event('change'));
 btn('Crear el ambiente',mb).click();
 ok(C.P.titulo==='Ciclo del agua'&&C.P.modulos.length===3,`asistente: ${C.P.modulos.length} módulos, ${C.todas().length} estaciones`);
 console.log('  orden:',C.todas().map(x=>x.s.tipo).join(','));ok(C.todas().map(x=>x.s.tipo).join(',')==='encuesta,lectura,carrera,cestas,vf,parejas,cierre,lectura,carrera,cestas,vf,parejas,cierre,lectura,carrera,cestas,vf,parejas,cierre,encuesta,encuesta','orden de estaciones del asistente');
 ok(!d.querySelector('.modal'),'cierra la ventana');
 // editar módulo 1: nombre, objetivo, material
 C.setTab('ruta');C.setSel(0,-1);typeIn(field('Nombre del módulo'),'Estados del agua');typeIn(field('Lo que el estudiante'),'Distinguir sólido, líquido y gaseoso.');
 typeIn(field('Texto (separe'),'El agua cambia de estado con la temperatura.\n\nAl calentarse se evapora.');btn('+ Video (enlace)').click();
 const urls=[...d.querySelectorAll('#panel input[type=url]')];typeIn(urls[urls.length-1],'https://example.org/video');
 ok(C.P.modulos[0].material.length===2&&C.P.modulos[0].material[1].url==='https://example.org/video','material: lectura y video');
 // cestas por pegar
 const idx=(t)=>C.P.modulos[0].estaciones.findIndex(s=>s.tipo===t);
 C.setSel(0,idx('cestas'));btn('Pegar desde Excel').click();let mm=d.querySelector('.mbox');typeIn(mm.querySelector('textarea'),'Tarjeta\tCesta\nHielo\tSólido\nVapor\tGaseoso\tEs agua en forma de gas\nLluvia\tLíquido\nGranizo\t1');
 [...mm.querySelectorAll('label.chk input')][0].checked=true;[...mm.querySelectorAll('label.chk input')][0].dispatchEvent(new w.Event('change'));btn('Importar',mm).click();
 let s=C.P.modulos[0].estaciones[idx('cestas')];console.log('  cestas',JSON.stringify(s.cestas.map(c=>c.nombre)),JSON.stringify(s.items));
 ok(s.items.length===4&&s.cestas.length===3&&s.items[1].ex&&s.items[3].c===0&&s.cestas[0].nombre==="Sólido",'pegar cestas: crea cestas por nombre y salta la cabecera');

 // vf
 C.setSel(0,idx('vf'));btn('Pegar desde Excel').click();mm=d.querySelector('.mbox');typeIn(mm.querySelector('textarea'),'El hielo es agua sólida; V\nEl vapor no es agua; F; Es agua en estado gaseoso\nLa lluvia cae de las nubes; sí');
 [...mm.querySelectorAll('label.chk input')][0].checked=true;[...mm.querySelectorAll('label.chk input')][0].dispatchEvent(new w.Event('change'));btn('Importar',mm).click();
 s=C.P.modulos[0].estaciones[idx('vf')];ok(s.afirmaciones.length===3&&s.afirmaciones[1].v===false&&s.afirmaciones[2].v===true,'pegar V/F con punto y coma');
 // parejas
 C.setSel(0,idx('parejas'));btn('Pegar desde Excel').click();mm=d.querySelector('.mbox');typeIn(mm.querySelector('textarea'),'Evaporación\tDe líquido a gas\nCondensación\tDe gas a líquido\nFusión\tDe sólido a líquido');
 [...mm.querySelectorAll('label.chk input')][0].checked=true;[...mm.querySelectorAll('label.chk input')][0].dispatchEvent(new w.Event('change'));btn('Importar',mm).click();
 s=C.P.modulos[0].estaciones[idx('parejas')];ok(s.pares.length===3,'pegar parejas');typeIn(field('Forma de jugar'),'memoria');ok(s.modo==='memoria','modo memoria');
 // carrera
 C.setSel(0,idx('carrera'));btn('Pegar desde Excel').click();mm=d.querySelector('.mbox');typeIn(mm.querySelector('textarea'),'Pregunta\tCorrecta\n¿A cuántos grados hierve el agua al nivel del mar?\t100 °C\t50 °C\t0 °C\t200 °C\tA nivel del mar, el agua hierve a 100 °C.\n¿Cómo se llama el paso de gas a líquido?\tCondensación\tFusión\tSolidificación\t\t\tCONCEPTOS');
 [...mm.querySelectorAll('label.chk input')][0].checked=true;[...mm.querySelectorAll('label.chk input')][0].dispatchEvent(new w.Event('change'));btn('Importar',mm).click();
 s=C.P.modulos[0].estaciones[idx('carrera')];ok(s.preguntas.length===2&&s.preguntas[0].ex&&s.preguntas[1].tag==='CONCEPTOS','pegar carrera con explicación y etiqueta');
 ok(d.querySelectorAll('#panel textarea').length>=4,'editor muestra campo de explicación');
 // lectura
 C.setSel(0,idx('lectura'));typeIn(field('Texto (separe'),'El agua existe en tres estados.\n\nCambia con el calor.');const lp=C.P.modulos[0].estaciones[idx('lectura')].preguntas[0];Object.assign(lp,{q:'¿Cuántos estados?',ok:'Tres',bad:['Dos','Cuatro',''],ex:'Sólido, líquido y gaseoso.'});
 const nq=C.P.modulos[0].estaciones[idx('lectura')].preguntas.length;[...d.querySelectorAll('#panel button')].find(b=>b.textContent==='+ Inferencial').click();const lps=C.P.modulos[0].estaciones[idx('lectura')].preguntas;ok(lps.length===nq+1&&lps[lps.length-1].nivel==='inferencial'&&d.getElementById('panel').textContent.includes('Nivel de comprensión'),'lectura: pregunta inferencial con nivel');Object.assign(lps[lps.length-1],{q:'¿Por qué cambia de estado?',ok:'Por el calor',bad:['Por la luna','']});
 // material: línea de tiempo y fuente primaria
 C.setSel(0,-1);const nm=C.P.modulos[0].material.length;[...d.querySelectorAll('#panel button')].find(b=>b.textContent==='+ Línea de tiempo').click();[...d.querySelectorAll('#panel button')].find(b=>b.textContent==='+ Fuente primaria').click();
 const mats=C.P.modulos[0].material;ok(mats.length===nm+2&&mats[nm].tipo==='linea'&&mats[nm].hitos.length===2&&mats[nm+1].tipo==='fuente'&&d.getElementById('panel').textContent.includes('Referencia del documento'),'material: línea de tiempo y fuente');
 Object.assign(mats[nm],{titulo:'Ciclo',hitos:[{fecha:'1',titulo:'Hielo',texto:''},{fecha:'2',titulo:'Vapor',texto:''}]});Object.assign(mats[nm+1],{titulo:'Diario',referencia:'Diario del laboratorio',texto:''});
 // completar: agregar estación nueva al módulo
 C.setSel(0,-1);[...d.querySelectorAll('#panel .tipo')].find(b=>b.textContent.startsWith('Completar')).click();s=C.P.modulos[0].estaciones[C.P.modulos[0].estaciones.length-1];
 ok(s.tipo==='completar','agrega estación desde las tarjetas de tipo');typeIn(field('Texto con espacios'),'Al calentar el hielo se [derrite] y al calentar el agua se [evapora].');typeIn(field('Palabras de más'),'congela, condensa');
 ok(s.extras.length===2&&d.getElementById('panel').textContent.includes('Espacios: derrite · evapora'),'completar: vista de espacios');
 // mover estación al módulo 2 con el selector
 const ant=C.P.modulos[1].estaciones.length;typeIn(field('Está en el'),'1');ok(C.P.modulos[1].estaciones.length===ant+1,'mover estación a otro módulo');
 C.P.modulos[1].estaciones.pop();
 // dejar solo el módulo 1 + encuestas
 C.P.modulos.splice(1,1);C.P.modulos[1].estaciones=C.P.modulos[1].estaciones.filter(x=>x.tipo==='encuesta');C.P.modulos[1].titulo='Cierre';
 C.P.encuestas.previa.items=[{id:'p1',tipo:'opcion',texto:'¿A cuántos grados hierve el agua?',opciones:['100','50'],correcta:'100'}];C.P.encuestas.final.items=[{id:'f1',tipo:'opcion',texto:'¿A cuántos grados hierve el agua?',opciones:['100','50'],correcta:'100'}];
 C.P.gamificacion.niveles=[{n:'Gota',xp:0},{n:'Nube',xp:200},{n:'Océano',xp:600}];C.P.solo2D=true;C.P.pinDocente='1234';
 v=C.validar();console.log('  errores:',v.err);console.log('  avisos:',v.av);ok(!v.err.length,'ambiente del asistente sin errores');
 C.setTab('empaquetar');ok(d.getElementById('panel').textContent.includes('Listo para empaquetar'),'empaquetar: listo');
 const h=C.armarAVA(C.P);fs.writeFileSync('/tmp/gen_v2.html',h);ok(h.includes('"Ciclo del agua"')&&h.includes('"solo2D":true')&&h.includes('"modulos"'),'AVA generado con módulos y solo2D');ok(h.includes('"nivel":"inferencial"')&&h.includes('"tipo":"linea"')&&h.includes('"tipo":"fuente"'),'AVA lleva niveles, línea y fuente');ok(!C.PLANTILLA_CLAVE,'plantilla sin clave');
 C.setTab('guia');ok(d.getElementById('panel').textContent.includes('Sailer y Homner (2020)'),'guía con fundamentos');
 const zf=C.zip([{name:'a.txt',data:'hola'}]);ok(zf.size>40,'zip');
 const malos=errs.filter(e=>!/getContext|Not implemented/.test(e));ok(!malos.length,'sin errores de consola '+JSON.stringify(malos));
 console.log(fallas?`\n${fallas} FALLAS`:'\nTODO OK');process.exit(fallas?1:0);
},400);
