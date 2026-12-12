# Auditoría crítica: creador, Ruta de la Libertad (v4) y Entrega 1

Fecha: 12 de diciembre de 2026 · Rama `desarrollo/entrega-1` · Sin cambios en `main` ni en GitHub Pages.

## Cómo se probó y qué no se pudo probar

Todas las pruebas corren en Node con jsdom (un navegador simulado, sin 3D). No hubo navegador real: la instalación de un navegador de pruebas fue rechazada en este entorno. Por eso quedan **sin probar** el modo 3D (WebGL), el Museo con realidad aumentada, el audio, el funcionamiento en celulares reales, la instalación como app, la caché real del service worker, los lectores de pantalla, el contraste de colores y la conexión a una hoja de Google real (está prohibido conectarla en esta entrega). Los datos de prueba son ficticios.

Pruebas nuevas de esta auditoría:

- `fuente/pruebas/auditoria_creador.cjs` (42 comprobaciones), corrida sobre `dist/creador.html`, `creador/index.html` y `descargas/creador-un-solo-archivo.html`: las tres en verde.
- `fuente/pruebas/auditoria_motor.cjs` (50 comprobaciones): en verde.

Pruebas anteriores repetidas después de las correcciones: `creador.cjs` 43 OK, `medicion.cjs` 68 OK, `medicion.cjs --caso1` en las dos copias publicables de la Ruta OK, `gs_test.cjs` OK, `smoke.cjs` y `sync.cjs` 0 errores, `v2.cjs` en la Ruta y en tres juegos generados por el creador (29, 29 y 14 estaciones, certificado obtenido, 0 errores), `comparar_variantes.py` 5 variantes iguales a la plantilla.

## Fallas encontradas y corregidas

1. **Pérdida del último cambio del creador.** El guardado esperaba 0,7 s; si la docente cerraba la pestaña antes, el cambio se perdía. Se reprodujo y se corrigió: el creador guarda al ocultarse o cerrarse la página.
2. **Aviso falso de «guardado».** Con el navegador lleno (por ejemplo, con videos subidos), el creador mostraba un aviso de 2 s y luego la cabecera decía «guardado en este navegador». Ahora la cabecera dice «SIN GUARDAR» y queda un aviso fijo con el botón «Guardar proyecto ahora». Si existe la copia del proyecto anterior, se borra primero para hacer espacio.
3. **Reemplazo del proyecto sin respaldo.** «Abrir proyecto» reemplazaba el único proyecto guardado sin preguntar, y el asistente lo reemplazaba sin copia. Ahora «Abrir» pide confirmación, ambos guardan una copia del proyecto anterior (o la descargan si no cabe) y Empaquetar ofrece «Recuperar el proyecto anterior».
4. **Flechas que no hacían nada.** 66 flechas ↑/↓ en los extremos de las listas no tenían efecto. Ahora se ven desactivadas y se leen como «Subir» y «Bajar».
5. **Accesibilidad.** Se corrigió lo siguiente:
   - el botón del modo ligero no tenía nombre;
   - el campo del PIN docente no tenía etiqueta;
   - el creador no anunciaba sus avisos al lector de pantalla, no marcaba el foco con estilo propio, no respetaba «reducir movimiento» y usaba 100vh en la vista previa.
6. **Tamaño del proyecto.** La revisión de Empaquetar avisa cuando el proyecto pasa de 3,5 MB.

## Matriz de verificación

| Requisito | Implementación | Prueba ejecutada | Resultado observado | Estado | Pendiente |
|---|---|---|---|---|---|
| Botones sin funcionamiento (creador) | Botones de cabecera, 8 pestañas y editores de cada tipo de estación | Barrido automático: clic en 1027 botones; antes de cada clic se restaura el proyecto; se mide si cambia el proyecto, el panel, una ventana, un aviso o una descarga | 0 errores JS. 66 flechas sin efecto: corregido. Quedan 4 casos sin cambio visible, todos explicados: el estilo «Independencia» ya estaba activo, la pestaña «Saberes previos» ya estaba abierta y dos botones «+ Inferencial» o «+ Crítico» con el tope de 6 preguntas, que muestran el aviso | Corregido y aprobado (navegador simulado) | Repetir en Chrome real |
| Botones sin funcionamiento (juego) | Todos los botones de la Ruta | Revisión de que cada botón tiene su acción; recorrido completo de 29 estaciones en modo 2D | Todos tienen acción; recorrido completo con certificado y 0 errores | Aprobado en 2D | Botones del modo 3D y del Museo sin probar |
| Formularios que no guardan datos | Campos del creador → proyecto → navegador; encuestas con borrador e intentos | Escribir en campos, cerrar y reabrir; guardar el archivo y volver a abrirlo; casos de la Entrega 1 | El proyecto reabierto y el archivo de ida y vuelta quedan idénticos; borradores e intentos se conservan (68 comprobaciones) | Aprobado | — |
| Funciones simuladas | Sincronización con la hoja, CSV, panel docente | Búsqueda de funciones de relleno; envío contra una hoja simulada y Código.gs contra una hoja simulada | No hay funciones de relleno. El envío funciona contra la simulación | Parcial | Probar con una hoja de prueba real cuando se autorice |
| Pérdida de información (creador) | Guardado diferido, cuota, reemplazo del proyecto | Cerrar 0,1 s después de editar; subir videos hasta llenar el navegador; abrir otro archivo; usar el asistente | Las 3 fallas se reprodujeron antes de corregirlas; ahora no se pierde el cambio, hay aviso fijo y queda copia recuperable | Corregido y aprobado | Guardar los videos fuera del almacenamiento simple, ver más abajo |
| Pérdida de información (juego) | Progreso y cola de eventos en el celular | Prueba inicial y salida a mitad de estación sin señal; volver con señal; tercera sesión; red caída | XP, estaciones y prueba inicial iguales; 28 eventos enviados una sola vez; la cola queda en 0; nada se reenvía; con red caída los eventos siguen pendientes | Aprobado | — |
| Coherencia editor → juego | `armarAVA` | Editar en la interfaz título, pregunta de carrera, personaje y color; generar el juego y arrancarlo; recorrer juegos generados en práctica e investigación | Todo lo editado aparece en el juego; juegos generados con 29 y 14 estaciones completos; las 5 variantes son iguales a la plantilla | Aprobado | — |
| Errores de JavaScript | Creador y juego | Todas las suites | 0 errores | Aprobado (navegador simulado) | Consola de Chrome real y 3D |
| Rendimiento | Archivo único sin dependencias | Medición de tamaños, arranque y tamaño de la cola | Juego 4,0 MB (5 videos incrustados); creador 1,12 MB; arranque de 745 ms en la simulación (solo orientativo); 481 caracteres por evento; tope de la cola unos 2,4 M caracteres | Parcial | Medir en un celular de gama baja |
| Compatibilidad móvil | Viewport, campos de 16 px, botones de 44 px o más | Revisión del HTML y del CSS | Correcto; la vista previa del creador ahora usa 100dvh | Parcial | Probar en Android e iPhone reales |
| Funcionamiento sin conexión | Service worker de la Ruta y del creador | Service worker ejecutado con caché y red simuladas | Guarda 5 archivos; sin red abre la copia guardada; con red trae la versión nueva | Aprobado en simulación | Prueba real en modo avión. El creador de un solo archivo registra un `sw.js` que no existe: falla sin consecuencias |
| Accesibilidad | Nombres de botones, etiquetas, foco, avisos, movimiento | Revisión automática del DOM y del CSS | 7 fallas corregidas; ahora todo pasa | Parcial | Lector de pantalla real (TalkBack, VoiceOver) y contraste de colores |
| Persistencia después de cerrar el navegador | Almacenamiento del navegador (localStorage) | Cerrar y reabrir el creador y el juego | Se conservan proyecto, pestaña, progreso y cola | Aprobado (simulado) | Chrome real |
| Compatibilidad con proyectos anteriores | Normalización de proyectos de versiones previas | Abrir los proyectos de las versiones 4d7acf9, 13fddeb y afd6aa8; validar; generar; recorrer | Mismos módulos y estaciones, sin errores, modalidad Práctica; juego de 14 estaciones completo | Aprobado | — |
| Compatibilidad con progresos anteriores | Lectura del progreso antiguo | Jugar en las versiones 4d7acf9 y afd6aa8 y abrir con la versión nueva | Se conservan XP y estaciones; no se bloquea a quien ya hizo la prueba inicial; el resultado antiguo «9/9» se marca «Por recalcular» | Aprobado | — |
| Entrega 1: medición sin contar omisiones | `medicion.mjs`, intentos, borrador y reapertura | 68 casos; el caso 1 corrido en la v4 y en la nueva | La v4 reproduce el error (4 fallas); la nueva pasa | Aprobado | Validación de Diana; hoja real |
| 3D, Museo con realidad aumentada y audio | three.js, WebXR, WebAudio | Ninguna | — | No probado | Navegador real con WebGL y celular |

## Pendiente fuera del alcance de esta entrega

- **Videos del creador.** Guardar los videos subidos en el almacenamiento grande del navegador (IndexedDB) y no en el simple, que tiene unos 5 MB. Ese espacio se comparte con todas las páginas de ingeogeek.github.io, incluidos el progreso de los estudiantes y el creador. Mientras tanto, el aviso de tamaño y el aviso fijo evitan que la docente crea que su proyecto quedó guardado.
- **Peso del juego.** La Ruta pesa 4 MB por los 5 videos incrustados. En la tesis convendría usar enlaces .mp4 para reducir la primera descarga.
- **Pruebas que faltan.** Todo lo que no se pudo probar, que está al inicio de este documento.
