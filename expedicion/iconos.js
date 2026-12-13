const lineas={
 mapa:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15M15 6v15',
 libro:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',
 diario:'M5 3h15v18H5zM3 7h4m-4 5h4m-4 5h4M11 8h5m-5 4h4',
 copa:'M6 3h12v5a6 6 0 0 1-12 0z M6 5H2q0 7 5 6M18 5h4q0 7-5 6M12 14v5m-5 2h10m-8-2h6',
 estrella:'M12 2l3 6.4 7 1-5 5.1 1.2 7L12 18l-6.2 3.5 1.2-7-5-5.1 7-1z',
 aula:'M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 10v7',
 av:'M9 6l6 6-6 6', atras:'M15 6l-6 6 6 6', abajo:'M6 9l6 6 6-6',
 mas:'M5 12h14M12 5v14', menos:'M5 12h14', cerrar:'M6 6l12 12M6 18L18 6',
 play:'M6 4l14 8-14 8z',continuar:'M3 12h17M14 5l7 7-7 7',
 lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2M8 10V7a4 4 0 0 1 8 0v3M12 15v2',
 ok:'M4 12l5 5L20 6', reloj:'M12 2a10 10 0 1 0 .1 0M12 6v6l4 2',
 meta:'M5 21V4q4-2 8 0t8 0v10q-4 2-8 0t-8 0',lista:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
 ayuda:'M12 2a10 10 0 1 0 .1 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17v.3',
 lectura:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3',encuesta:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 14l3 3 5-6',
 carrera:'M14 2L4 14h7l-1 8 10-12h-7z',puente:'M2 9h20M3 5v14M21 5v14M3 18c5-9 13-9 18 0',museo:'M2 8l10-5 10 5H2zm2 13h16M6 11v7m6-7v7m6-7v7',
 cestas:'M3 10h18l-3 10H6zM8 10l3-6m5 6-3-6m-3 10v2m4-2v2',parejas:'M3 7h12v14H3zM8 4h12v13M7 14h4',
 vf:'M3 6l3 3 6-6M13 14l7 7m0-7-7 7',completar:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',cierre:'M4 3h16v12H4zM8 21l4-6 4 6M8 10l3 2 5-5',
 foco:'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8zM10 21h4',descarga:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 persona:'M12 3a4 4 0 1 0 .1 0M4 21a8 7 0 0 1 16 0', nube:'M6 18a4 4 0 0 1 0-8 6 6 0 0 1 12 0 4 4 0 1 1 0 8z',
 galer:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M16 8v.3',ajustes:'M3 7h8m4 0h6M3 17h3m4 0h11M11 4h4v6h-4zM6 14h4v6H6z',
 sonido:'M3 9h4l6-5v16l-6-5H3zm14-1q4 4 0 8m3-11q6 7 0 14',
 lupa:'M10 3a7 7 0 1 0 .1 0M15 15l6 6', volver:'M4 11l7-7M4 11l7 7M4 11h10q7 0 7 9'
};
function ic(key,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','estrella'].includes(key)?'currentColor':'none'}" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lineas[key]||lineas.mapa}"/></svg>`}
const bandera=`<svg class="bandera" viewBox="0 0 60 55" width="54" height="50" aria-hidden="true"><path d="M8 50V7" stroke="#f4c064" stroke-width="4" stroke-linecap="round"/><circle cx="8" cy="5" r="3.8" fill="#ffe992"/><g transform="rotate(-5 10 10)"><path d="M10 9C30-2 33 21 55 12L49 25l5 16C33 50 30 27 10 38Z" fill="#f84444"/><path d="M10 9C30-2 33 21 55 12L49 25l3 9C33 43 30 20 10 31Z" fill="#307eff"/><path d="M10 9C30-2 33 21 55 12L49 26C33 33 30 12 10 23Z" fill="#ffd136"/><path d="M27 7q5 11 0 29l8 4V11Z" fill="#301f53" opacity=".16"/></g></svg>`;
