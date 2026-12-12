# Auditoría crítica: creador, Ruta de la Libertad (v4) y Entrega 1

Fecha: 12 de diciembre de 2026 · Rama `desarrollo/entrega-1` · Sin cambios en `main` ni en GitHub Pages.

## Cómo se probó y qué no se pudo probar

Las pruebas automáticas corren en Node con jsdom (un navegador simulado, sin 3D). En la primera pasada no hubo navegador real, y quedaban **sin probar** el modo 3D (WebGL), el Museo con realidad aumentada, el audio, el funcionamiento en celulares reales, la instalación como app, la caché real del service worker, los lectores de pantalla, el contraste de colores y la conexión a una hoja de Google real (está prohibido conectarla en esta entrega). Los datos de prueba son ficticios.

Después, a pedido de Osney, se repitieron las pruebas en su navegador real de escritorio. Lo que eso cubrió y lo que sigue sin probar está en la sección «Pruebas en el navegador real de Osney», más abajo.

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
7. **Contraste de las etiquetas de tipo de estación** (hallado en el navegador real). En el creador, el texto blanco sobre Lectura, Cestas, Carrera y otros colores daba de 2,8 a 3,3:1 (el mínimo es 4,5:1). En el juego, la etiqueta de la estación usaba amarillo sobre esos colores (desde 2,0:1) y la del minijuego blanco. Ahora el texto se elige por contraste (blanco, tinta oscura o negro): todas las etiquetas quedan entre 4,6 y 10,2:1, también con los colores de pista que elija la docente. Prueba nueva: `fuente/pruebas/contraste_etiquetas.cjs`. Comprobado de nuevo en el navegador real.
8. **Tarjeta del museo que tapaba el modelo en celular** (hallado en el navegador real, a 360×740). Ahora, en pantalla vertical, el modelo se centra en el espacio libre entre la barra superior y la tarjeta, y la cámara se aleja si ese espacio es pequeño. La tarjeta tiene el botón «Ocultar ▾ / Mostrar ▴», que la reduce a los números de sala y el título para ver el modelo grande; los números de sala caben en una fila. En pantalla horizontal no cambia nada. Comprobado en el navegador real a 360×740: el modelo y el letrero de la sala se ven completos con la tarjeta abierta y plegada.
9. **Aviso falso de «celular lento».** El aviso contaba como lentitud las pausas de la pestaña (por ejemplo, cuando el navegador la frena en segundo plano o mientras carga una estación). Ahora solo mide la ruta con la página visible y con foco, descarta los primeros 3 s y cualquier pausa de más de 0,4 s, y pide tres ventanas lentas seguidas (unos 15 s por debajo de 18 cuadros por segundo). Prueba nueva: `fuente/pruebas/aviso_ligero.cjs` (8 casos: 60 y 30 cuadros por segundo sin aviso, pestaña frenada sin aviso, pausas repetidas sin aviso, 10 y 3 cuadros por segundo con aviso). En el navegador real no volvió a salir.

## Matriz de verificación

| Requisito | Implementación | Prueba ejecutada | Resultado observado | Estado | Pendiente |
|---|---|---|---|---|---|
| Botones sin funcionamiento (creador) | Botones de cabecera, 8 pestañas y editores de cada tipo de estación | Barrido automático: clic en 1027 botones; antes de cada clic se restaura el proyecto; se mide si cambia el proyecto, el panel, una ventana, un aviso o una descarga | 0 errores JS. 66 flechas sin efecto: corregido. Quedan 4 casos sin cambio visible, todos explicados: el estilo «Independencia» ya estaba activo, la pestaña «Saberes previos» ya estaba abierta y dos botones «+ Inferencial» o «+ Crítico» con el tope de 6 preguntas, que muestran el aviso | Corregido y aprobado (navegador simulado) | Repetir en Chrome real |
| Botones sin funcionamiento (juego) | Todos los botones de la Ruta | Revisión de que cada botón tiene su acción; recorrido completo de 29 estaciones en modo 2D | Todos tienen acción; recorrido completo con certificado y 0 errores | Aprobado en 2D | Botones del modo 3D y del Museo sin probar |
| Formularios que no guardan datos | Campos del creador → proyecto → navegador; encuestas con borrador e intentos | Escribir en campos, cerrar y reabrir; guardar el archivo y volver a abrirlo; casos de la Entrega 1 | El proyecto reabierto y el archivo de ida y vuelta quedan idénticos; borradores e intentos se conservan (68 comprobaciones) | Aprobado | — |
| Funciones simuladas | Sincronización con la hoja, CSV, panel docente | Búsqueda de funciones de relleno; envío contra una hoja simulada y Código.gs contra una hoja simulada | No hay funciones de relleno. El envío funciona contra la simulación | Parcial | Probar con una hoja de prueba real cuando se autorice |
| Pérdida de información (creador) | Guardado diferido, cuota, reemplazo del proyecto | Cerrar 0,1 s después de editar; subir videos hasta llenar el navegador; abrir otro archivo; usar el asistente. En el navegador real: editar el título y cerrar el creador 0,1 s después, en la rama y en la v4 | Las 3 fallas se reprodujeron antes de corregirlas; ahora no se pierde el cambio, hay aviso fijo y queda copia recuperable. En el navegador real la rama guardó el título y la v4 publicada lo perdió | Corregido y aprobado (también en navegador real de escritorio) | Guardar los videos fuera del almacenamiento simple, ver más abajo |
| Pérdida de información (juego) | Progreso y cola de eventos en el celular | Prueba inicial y salida a mitad de estación sin señal; volver con señal; tercera sesión; red caída | XP, estaciones y prueba inicial iguales; 28 eventos enviados una sola vez; la cola queda en 0; nada se reenvía; con red caída los eventos siguen pendientes | Aprobado | — |
| Coherencia editor → juego | `armarAVA` | Editar en la interfaz título, pregunta de carrera, personaje y color; generar el juego y arrancarlo; recorrer juegos generados en práctica e investigación | Todo lo editado aparece en el juego; juegos generados con 29 y 14 estaciones completos; las 5 variantes son iguales a la plantilla | Aprobado | — |
| Errores de JavaScript | Creador y juego | Todas las suites; consola del navegador real durante todas las pruebas de escritorio | 0 errores en las suites y 0 en la consola real | Aprobado (simulado y navegador real de escritorio) | Consola en un celular |
| Rendimiento | Archivo único sin dependencias | Medición de tamaños, arranque y cola; en el navegador real, cuadros por segundo en menú, ruta y museo | Juego 4,0 MB; creador 1,12 MB; 481 caracteres por evento. En el escritorio real (tarjeta gráfica NVIDIA Quadro P1000): carga en 1,5 s, 36 MB de memoria, 60 cuadros por segundo en menú, ruta y museo. El aviso «Tu celular va un poco lento con el 3D» salió una vez pese a los 60 cuadros por segundo; corregido (ver falla 9): en la nueva prueba en el navegador real no salió | Parcial | Medir en un celular de gama baja y confirmar que allí el aviso sí aparece |
| Compatibilidad móvil | Viewport, campos de 16 px, botones de 44 px o más | Revisión del HTML y del CSS; en el navegador real, juego a 360×740 y creador a 390×740 dentro de un marco | Correcto, sin desplazamiento horizontal. A 360 px la tarjeta del museo tapaba buena parte del modelo y el letrero de la sala; corregido (ver falla 8) y comprobado otra vez a 360×740 en el navegador real | Parcial | Probar en Android e iPhone reales (tacto, pantallas de alta densidad); un navegador de escritorio no reemplaza un celular |
| Funcionamiento sin conexión | Service worker de la Ruta y del creador | Service worker ejecutado con caché y red simuladas | Guarda 5 archivos; sin red abre la copia guardada; con red trae la versión nueva | Aprobado en simulación | Prueba real en modo avión. El creador de un solo archivo registra un `sw.js` que no existe: falla sin consecuencias |
| Accesibilidad | Nombres de botones, etiquetas, foco, avisos, movimiento, contraste | Revisión automática del DOM y del CSS; contraste medido en el navegador real en el museo, todas las pestañas del creador y las etiquetas del juego | 7 fallas corregidas; contraste: las etiquetas de tipo de estación fallaban (2,0 a 3,3:1), corregidas a 4,6 a 10,2:1; el resto pasa | Aprobado salvo lector de pantalla | Lector de pantalla real (TalkBack, VoiceOver) |
| Persistencia después de cerrar el navegador | Almacenamiento del navegador (localStorage) | Cerrar y reabrir el creador y el juego; recargar en el navegador real | Se conservan proyecto, pestaña, progreso, código, seudónimo y cola de eventos | Aprobado (simulado y navegador real de escritorio) | Celular real |
| Compatibilidad con proyectos anteriores | Normalización de proyectos de versiones previas | Abrir los proyectos de las versiones 4d7acf9, 13fddeb y afd6aa8; validar; generar; recorrer | Mismos módulos y estaciones, sin errores, modalidad Práctica; juego de 14 estaciones completo | Aprobado | — |
| Compatibilidad con progresos anteriores | Lectura del progreso antiguo | Jugar en las versiones 4d7acf9 y afd6aa8 y abrir con la versión nueva; en el navegador real, progreso de la v4 publicada abierto con la rama | Se conservan XP y estaciones (en el navegador real, 651 XP y la estación 14); no se bloquea a quien ya hizo la prueba inicial; el resultado antiguo «9/9» se marca «Por recalcular» | Aprobado | — |
| Entrega 1: medición sin contar omisiones | `medicion.mjs`, intentos, borrador y reapertura | 68 casos; el caso 1 corrido en la v4 y en la nueva | La v4 reproduce el error (4 fallas); la nueva pasa | Aprobado | Validación de Diana; hoja real |
| 3D (ruta, carrera, puente) | three.js con WebGL | Recorrido en el navegador real: carrera de 6 rondas con Calabozo, puente con 2 tablas cambiadas y luego en orden | 60 cuadros por segundo; la tabla mal puesta se rompe y el muñeco cae; con el orden correcto se encienden las fechas. Durante la carrera tocar una baldosa 3D no responde: se responde en la tarjeta | Aprobado (escritorio) | Celular real; decidir si las baldosas deben responder al toque |
| Museo 3D | Cinco salas con modelos propios | Recorrido de las 5 salas en el navegador real, giro con el ratón | Las 5 salas se ven y giran; «5 de 5 salas leídas» | Aprobado (escritorio) | Celular real |
| Realidad aumentada | WebXR, Quick Look y cámara | Ninguna: el escritorio no tiene WebXR y no se activó la cámara del equipo sin permiso de Osney | El museo muestra el aviso correcto de que el equipo no tiene anclaje al piso | No probado | Android con ARCore, iPhone y respaldo con cámara |
| Audio y voz | Video del cierre, lectura en voz alta, sonidos | En el navegador real: video del cierre del módulo 3 y botón «Escuchar» de la encuesta | El video se reprodujo con su audio decodificado (62 s) y la lectura en voz alta arrancó con voces en español; nadie escuchó el sonido | Parcial | Escuchar en un celular real |
| Conexión con la hoja de Google | Apps Script y cola de eventos | Solo hoja simulada; en el navegador real se comprobó que la cola guarda los eventos (17 tipos) | La URL de la hoja está vacía y esta entrega no permite conectar una hoja real | No probado con hoja real | Desplegar el script con una clave nueva y probar con datos ficticios, con autorización |

## Pruebas en el navegador real de Osney (12 dic. 2026)

Navegador: Microsoft Edge 158 en Windows, con tarjeta NVIDIA Quadro P1000, pantalla de 1920×1080, mediante la extensión Claude in Chrome. Se probaron la v4 publicada (`main`, afd6aa8) y esta rama, cargada desde GitHub sin publicarla, en el mismo origen y con datos ficticios (código PRUEBA-01). Al terminar se borraron del navegador los datos de prueba y se dejaron intactos los de otras páginas.

Probado y aprobado en escritorio: carga y service worker, 3D a 60 cuadros por segundo, encuesta con «Escuchar», lectura, cestas, carrera con Calabozo, puente del tiempo, las 5 salas del museo, cierre del módulo 3 con su video, persistencia tras recargar, compatibilidad del progreso de la v4 con la rama, guardado del creador al cerrar (corregido en la rama, falla en la v4) y contraste de todas las pestañas del creador después de la corrección.

Sin probar, y por qué:

- **Celular real** (tacto, pantallas de alta densidad, gama baja, instalación como app). Un navegador de escritorio no lo reemplaza; el tamaño de celular se simuló con un marco de 360 y 390 px.
- **Realidad aumentada.** El escritorio no tiene WebXR, y no se activó la cámara del equipo sin permiso.
- **Hoja de Google real.** La URL está vacía y conectar una hoja real no está autorizado en esta entrega.
- **Lector de pantalla.**
- **Escuchar el sonido.** Se comprobó que el audio se decodifica y la voz arranca, no que se oiga bien.

Observaciones: el aviso de modo ligero que salió a 60 cuadros por segundo y la tarjeta del museo que tapaba el modelo a 360 px se corrigieron a pedido de Osney (fallas 8 y 9). En la carrera las baldosas 3D siguen sin responder al toque (se responde en la tarjeta); Osney decidió dejarlo así.

## Pendiente fuera del alcance de esta entrega

- **Videos del creador.** Guardar los videos subidos en el almacenamiento grande del navegador (IndexedDB) y no en el simple, que tiene unos 5 MB. Ese espacio se comparte con todas las páginas de ingeogeek.github.io, incluidos el progreso de los estudiantes y el creador. Mientras tanto, el aviso de tamaño y el aviso fijo evitan que la docente crea que su proyecto quedó guardado.
- **Peso del juego.** La Ruta pesa 4 MB por los 5 videos incrustados. En la tesis convendría usar enlaces .mp4 para reducir la primera descarga.
- **Pruebas que faltan.** Celular real, realidad aumentada, hoja real, lector de pantalla y escuchar el sonido.
