// Trabaja sobre una copia. El instrumento de evaluación siempre queda intacto.
window.prepararRuta = p => {
  const inv=p.modalidad==='investigacion', grade=Number(p.perfilRuta);
  if (!inv && [6,7,8].includes(grade)) {
    let g=grade;
    if(p.pruebaLocal && !p.registro?.url && !(p.ingreso?.codigos||[]).length) {
      try{g=Number(localStorage.getItem('exp5-grado:'+p.id))||g}catch{}
    }
    if(![6,7,8].includes(g)) g=grade;
    p.perfilRuta=g;
    p.id+='-g'+g;
    if(g!==grade) {
      p.curso=g+'.º';
      p.etiqueta=p.etiqueta.replace(/[678]\.º/,p.curso);
    }
    for(const m of p.modulos) for(const s of m.estaciones) {
      if(s.tipo==='vf'||s.tipo==='carrera') {
        const t=Number(s.tiempo)||15;
        s.tiempo=Math.min(40,t+(g===6?15:g===7?5:0));
      }
    }
  }
  if(inv)p.id+='-investigacion';
  return p;
}
