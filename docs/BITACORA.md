# Bitácora · Entrega 1 · Diagnóstico y puntuación

Rama: `desarrollo/entrega-1`. No se tocó `main` ni GitHub Pages, no se desplegó Apps Script, no se conectó ninguna hoja real y no se usó ningún servicio de pago. Todos los datos de prueba son ficticios (códigos T01…, B01…, seudónimos de animales).

## 1. Revisiones

- Revisión inicial: `afd6aa8` (main, v4 publicada). La guía nombraba `a66ca61`; `afd6aa8` es su sucesora directa y ya estaba publicada, así que se partió de ella para no perder la v4.
- Piloto de referencia: `IngeoGeek/ruta-libertad-piloto` en `cfc665a8`. Solo se usa su `piloto/src/main.js` como base del ensamblado del motor; su FASE0 es una propuesta y no se copió nada de ella.
- Revisiones de esta entrega: `6867d23` (fuente reproducible) y el commit siguiente (medición). La final es la que muestra `git log -1` en la rama.

## 2. Cómo se genera cada artefacto

Todo sale de `fuente/` y nada se edita a mano en los archivos minificados.

| Artefacto | Se genera con | Desde |
|---|---|---|
| `ruta-libertad/index.html` (+ `sw.js`) | `build.py` → `dist/ruta-libertad.html`, luego `tools/armar_repo.py` | `motor/` + `plantillas/independencia.json` + registro de la tesis (local, no versionado) + cápsulas de video |
| `creador/index.html` (PWA) | `build.py` → `dist/creador.html`, luego `armar_repo.py` | `creador/src/` + motor plantilla incrustado + plantilla |
| `descargas/*-un-solo-archivo.html` | `armar_repo.py` | los mismos `dist/` |
| `descargas/ruta-libertad.proyecto-ava.json` | `build.py` | plantilla (modalidad Práctica, sin clave) |
| `descargas/Codigo.gs` | `build.py` | `nube/Codigo.gs` con `__CLAVE__` |
| `descargas/Codigo_ruta-libertad.gs` | `build.py` | `nube/Codigo.gs` con la clave de la tesis |

El proyecto `.json` y la plantilla incrustada en el creador son idénticos a `plantillas/independencia.json`; la Ruta publicada difiere solo en registro, videos incrustados y modalidad. `tools/comparar_variantes.py` lo comprueba (salida en la sección 5).

### Construcción

```
cd fuente
ln -s <carpeta con node_modules> node_modules      # three, esbuild 0.28.2, jsdom 24.1.3, @fontsource
cp <registro_tesis.json privado> plantillas/       # opcional; sin él la Ruta sale sin clave
python3 tools/plantilla_independencia.py
AVA_PILOTO=<ruta-libertad-piloto>/piloto/src/main.js python3 build.py
AVA_REPO=.. python3 tools/armar_repo.py
python3 tools/comparar_variantes.py
```

`AVA_MODALIDAD=practica` arma la Ruta de la tesis en Práctica (por defecto: `investigacion`). Probado con node 22.23.5 y Python 3.13.18.

## 3. El error y su causa

Reproducido en la v4 publicada (`node pruebas/medicion.cjs --caso1 <html v4>`): con 1 correcta y 8 omitidas de 9 calificables, el estudiante quedaba con «1/1» y la hoja mostraba 100 %. Causa: `onDone` de la encuesta descartaba los ítems sin responder y el denominador era el número de respondidas. Salida real sobre la v4: 4 FALLAS. Sobre la rama: TODO OK.

## 4. Qué cambió

Regla `omision-no-es-error-v1`: una omisión nunca cuenta como error; si falta un ítem calificable el intento queda «Incompleto» y el % comparable vacío. Contexto, percepción y conocimiento se separan; solo el conocimiento puntúa.

| Requisito | Archivo o función | Prueba ejecutada | Resultado real |
|---|---|---|---|
| Puntuar desde el instrumento (14 ítems, 9 calificables) | `motor/src/medicion.mjs`: `clase`, `previstos`, `puntuar` | unitarias 1–5 | OK |
| Guardar por intento previstos, respondidos, correctos, incorrectos, omitidos, cobertura, estado, forma y versión | `puntuar`, `versionForma`; `p7b_ruta.js`: `abrirEncuesta`, `PROG.intentos` | casos 1, 3, 7 | OK |
| Omisión ≠ error; «Incompleto» sin % | `puntuar`, `resumenTxt` | caso 1 (Ruta, portable de la Ruta y portable del creador) | OK |
| Sin división por cero | `puntuar` | caso 2 (ningún NaN/Infinity/undefined en la cola) | OK |
| Percepción omitida no baja el % | `clase` | caso 4 | OK |
| Otra materia | `puntuar` | caso 5 (4 calificables, 3 correctas → 75 %) | OK |
| Modo Práctica / Investigación | `CFG.modalidad`; creador, pestaña General | creador: selector, proyectos antiguos quedan en Práctica; Práctica no bloquea | OK |
| Inducción neutral | `ui.js`: `runEncuesta`; `P.medicion.induccion` editable | bloqueo: portada | OK |
| Bloquear Estudiar, menú, reanudar y atajos hasta cerrar el diagnóstico | `estacionBloqueo`, `abierta`, `primeraDisponible`, `pintarRuta`, menú, `abrirEstudio` | bloqueo; caso 5 con desbloqueo libre; caso 6 tras recargar | OK |
| Aviso antes de enviar con omisiones | `ui.js` cierre (`.encaviso`) | caso 2 | OK |
| Guardar y seguir después; cierre parcial voluntario | borrador en `PROG.intentos`, `intento_pausa` | caso 6 | OK |
| Al recargar no se revela nada | `pintarRuta` con borrador | caso 6 | OK |
| Cerrada la medición se puede aprender aunque esté incompleta | `abrirEncuesta` → mensaje y desbloqueo | bloqueo, caso 5 | OK |
| Reapertura autorizada aparte, primer intento intacto | panel `dReab*`, `PROG.reabrir`, evento `reapertura` | caso 7 | OK |
| Panel docente y CSV con las mismas reglas | panel docente (tabla `dUsers`), `dProgCsv` | caso 7 (panel y CSV) | OK |
| Hoja con las mismas reglas | `nube/Codigo.gs`: columnas nuevas al final de Progreso y Encuestas, pestaña Intentos, Resumen | `gs_test.cjs` con hoja simulada | OK |
| Datos antiguos marcados | `leerResumen` («a/b» → Por recalcular); `Codigo.gs` `med` | dato «1/1»; hoja «7/10» | OK |
| Cambios también en las rutas que genera el creador | motor común + creador | caso 8 (creador → Investigación → armar → caso 1) | OK |

Archivos modificados en `fuente/`: `motor/src/medicion.mjs` (nuevo), `motor/src/ui.js`, `motor/partes/p7b_ruta.js`, `motor/partes/p9_minijuegos.js`, `motor/shell.html`, `tools/ensamblar_motor.py`, `creador/src/creador.js`, `tools/plantilla_independencia.py`, `plantillas/independencia.json`, `build.py`, `nube/Codigo.gs`, `tools/comparar_variantes.py`, `pruebas/gs_test.cjs`, `pruebas/medicion.cjs` y `pruebas/medicion_casos.cjs` (nuevos). Generados: `ruta-libertad/`, `creador/`, `descargas/`.

No se cambiaron el grado, los objetivos, los ítems de las encuestas ni los instrumentos aprobados.

## 5. Pruebas (salida real, node + jsdom)

| Prueba | Resultado |
|---|---|
| `node pruebas/medicion.cjs` | 68 OK, TODO OK |
| `node pruebas/medicion.cjs --caso1 ../ruta-libertad/index.html` | TODO OK |
| `node pruebas/medicion.cjs --caso1 ../descargas/ruta-libertad-un-solo-archivo.html` | TODO OK |
| `node pruebas/medicion.cjs --caso1 <v4 de main>` | 4 FALLAS (el error original) |
| `node pruebas/gs_test.cjs` | TODO OK (hoja simulada) |
| `node pruebas/creador.cjs` | 43 OK, TODO OK |
| `node pruebas/v2.cjs` | 29 estaciones, certificado, ERRORES: 0 |
| `node pruebas/smoke.cjs` | ERRORES: 0 |
| `node pruebas/sync.cjs` | ERRORES: 0 |
| `python3 tools/comparar_variantes.py` | 5 variantes iguales a la plantilla, salida 0 |

Qué se probó y cómo:

- En navegador simulado (jsdom): todo lo anterior. Sin WebGL, el motor corre en su modo 2D.
- Simulado: la hoja de Google (objetos falsos de SpreadsheetApp) y el envío a la nube (fetch falso).
- Falta en dispositivos físicos: el modo 3D, el teclado y el desplazamiento en celulares reales, el cierre de la pestaña o del navegador a mitad de la prueba (se probó recargando), la instalación como app y el envío real a una hoja desplegada.

## 6. Limitaciones

- Las filas de Progreso de la hoja que no reciban un envío nuevo conservan su valor antiguo hasta que ese estudiante vuelva a sincronizar; desde ese momento quedan marcadas «Por recalcular».
- El CSV de la cola (`reg.csv`) mantiene sus columnas fijas; los campos nuevos llegan a la hoja por JSON y al CSV de progreso del panel.
- El cálculo depende de que cada ítem calificable tenga su `correcta`. Un ítem de opción sin correcta se trata como de percepción.
- Hay que ejecutar `prepararHoja` otra vez en la hoja real para que aparezcan las columnas nuevas y la pestaña Intentos (los datos no se mueven).

## 7. Cómo deshacer sin perder datos

- `main` no cambió: lo publicado sigue igual. Basta con no fusionar la rama.
- Los datos guardados en los celulares son compatibles en ambos sentidos: la versión nueva lee los textos antiguos («1/1») como «Por recalcular», y los campos nuevos (`intentos`, `reabrir`) son adicionales y la versión anterior los ignora.
- En la hoja, las columnas nuevas van al final y la pestaña Intentos es aparte; volver al script anterior no borra nada.
- Para la Ruta en Práctica sin revertir código: `AVA_MODALIDAD=practica`.

## 8. Hallazgos para decidir

- La clave de escritura de la hoja de la tesis ya está pública en `main` (en `ruta-libertad/index.html`, `descargas/Codigo_ruta-libertad.gs` y `descargas/ruta-libertad-un-solo-archivo.html`). Como la URL de la hoja aún está vacía, no hay daño hoy. Se recomienda cambiar la clave antes de desplegar el script. Esta entrega no la cambió ni la agregó en ningún archivo nuevo.
- La Ruta de la tesis queda ahora en modalidad Investigación; la plantilla, el proyecto descargable y el creador siguen en Práctica.
- Sobre FASE0 del piloto: reescribir el motor en otra pila (Vite y Preact) obligaría a rehacer y volver a validar lo que ya funciona y está probado. Es preferible evolucionar este motor por entregas y adoptar poco a poco las ideas útiles de FASE0, como un esquema de proyecto con versión y las reglas de privacidad.

## 9. Verificación de cinco minutos con datos ficticios

1. Abrir `ruta-libertad/index.html` de esta rama en Chrome (desde un servidor local o abriendo el archivo).
2. Entrar con código `T01` y seudónimo `Tigre`. La primera estación es «Saberes previos» y «Estudiar» no aparece.
3. Responder una pregunta de conocimiento y tocar «Prefiero no responder» en las demás. Al enviar, la app advierte que faltan preguntas: confirmar.
4. La estación queda «Incompleto · 1/9 respondidas», sin porcentaje, y ya se abre «Estudiar».
5. Panel docente (PIN 2027 de la plantilla): la columna «Prueba inicial» dice lo mismo; «Descargar progreso por estudiante (CSV)» trae `previa_estado=Incompleto` y `previa_pct` vacío.
6. Autorizar un nuevo intento para T01 y volver a entrar: la estación ofrece «Nuevo intento» y el primero sigue igual.

## 10. Auditoría crítica (12 dic. 2026)

A pedido de Osney se auditó todo lo hecho. El detalle y la matriz de verificación están en `docs/AUDITORIA_ENTREGA1.md`.

- Pruebas nuevas: `fuente/pruebas/auditoria_creador.cjs` (42 comprobaciones) y `fuente/pruebas/auditoria_motor.cjs` (50).
- Corregido en el creador:
  - guardado al cerrar la pestaña;
  - la cabecera ya no dice «guardado» cuando el guardado falla, y queda un aviso fijo;
  - confirmación, copia y recuperación del proyecto anterior al reemplazarlo;
  - flechas de los extremos desactivadas y con nombre;
  - aviso de tamaño del proyecto;
  - foco visible, avisos para lector de pantalla y «reducir movimiento».
- Corregido en el juego: el botón del modo ligero tiene nombre y el PIN docente tiene etiqueta.
- Sigue sin probar: 3D, Museo con realidad aumentada, audio, celulares reales, lector de pantalla, contraste y hoja real. No hay navegador real en este entorno.

## 11. Pruebas en el navegador real de Osney (12 dic. 2026)

A pedido de Osney se repitieron las pruebas en su navegador de escritorio (Edge en Windows). El detalle está en `docs/AUDITORIA_ENTREGA1.md`, sección «Pruebas en el navegador real de Osney».

- Aprobado en escritorio: 3D a 60 cuadros por segundo, carrera con Calabozo, puente, museo, cierre con video, voz, persistencia, progreso de la v4 en la rama y guardado del creador al cerrar (la v4 publicada pierde el último cambio; la rama no).
- Corregido: contraste de las etiquetas de tipo de estación en el creador y en el juego (de 2,0–3,3:1 a 4,6–10,2:1). Prueba nueva `fuente/pruebas/contraste_etiquetas.cjs`; todas las suites siguen en verde.
- Sin probar: celular real, realidad aumentada, hoja real, lector de pantalla y escuchar el sonido.
- Los datos de prueba se borraron del navegador; no se publicó nada en GitHub Pages ni se tocó `main`.

## 12. Museo en celular y aviso de modo ligero (12 dic. 2026)

A pedido de Osney se corrigieron dos de los tres detalles hallados en su navegador. La carrera queda como está.

- Museo en pantalla vertical: el modelo se centra en el espacio libre sobre la tarjeta y la tarjeta se puede plegar con «Ocultar ▾ / Mostrar ▴». Comprobado a 360×740 en el navegador real.
- Aviso de modo ligero: ya no cuenta pausas de la pestaña ni la carga; pide unos 15 s seguidos por debajo de 18 cuadros por segundo. Prueba nueva `fuente/pruebas/aviso_ligero.cjs`.
- Todas las suites siguen en verde. Nada publicado; `main` sin cambios. Los datos de prueba se borraron del navegador.

## 13. Versión 5: grado séptimo, juego individual y lugares en Blender (21 dic. 2026)

A pedido de Osney se aplicó el prompt de la versión 5 y se publicó. La versión 4 quedó en la rama `version-4`.

- Mapa en relieve por regiones, carrera corrida sin premio a la rapidez, Archivo en tres pasos, puente con pista de relación y personaje siempre visible.
- Retos nuevos: noticia, pista de las causas, balsa, antes y después, cabildo individual y vitrina. Morral con 12 pruebas y práctica libre.
- Ocho modelos hechos en Blender (`fuente/modelos/`), con luz horneada y comprimidos a 3 MB en total. Museo con seis salas y realidad aumentada en tres tamaños.
- El motor ya no depende del repositorio del piloto: todas sus partes están en `fuente/motor/partes/`.
- Prueba nueva: `fuente/pruebas/recorrido_3d.mjs` juega las 28 estaciones con 3D en Chrome. Pasó en 390×844 y 1280×720 sin errores. Las demás pruebas siguen en verde.
- Sin probar: celular real, realidad aumentada real en Android y iPhone, sonido y uso con estudiantes.
- La hoja de Google sigue sin conectar. La clave de `descargas/Codigo_ruta-libertad.gs` es pública, porque está en este repositorio: hay que generar otra antes de conectarla.

## 14. Versión 6: aprender jugando (21 dic. 2026)

Osney pidió que se aprenda a través del juego y no solo con puntos alrededor de las preguntas. Se agregó un motor de plataformas y acción (`p8c_aventura.js`) y una aventura por módulo, en la que la regla del juego es la idea histórica.

| Aventura | Regla del juego | Idea |
|---|---|---|
| El farol de la plaza | La chispa sola se apaga; con leña (causas) prende | Causa y detonante |
| Cazador de rumores | Cada documento desarma solo lo que contradice; la última puerta la abre la gente | Evidencia y silencios de las fuentes |
| El paso de Pisba | Solo aguanta la piedra de lo que pasó después; acompañado hace menos frío | Tiempo y costo humano |
| Dos miradas, un puerto | Hay caminos que solo existen desde los ojos del otro | Perspectiva |
| La torre de los años | La altura son los años que tardó cada derecho | Cambio y continuidad |

- Un solo control: izquierda, derecha, saltar y un botón de acción. No hay vidas: al caer se vuelve al último punto seguro.
- La aventura va antes de la lectura. Al terminar hay una sola pregunta: qué mostró el juego.
- Pasaron a práctica libre la pista de las causas, la carrera de Cartagena, la balsa y la plaza antes y después. Quedan 29 estaciones de ruta y 15 libres.
- No se juega como una persona esclavizada: el estudiante busca las leyes que faltaban para que José, María y Manuela puedan pasar.
- Prueba nueva `pruebas/aventuras.mjs`: un jugador automático termina los cinco niveles con las mismas teclas del estudiante.

Publicada en `main` el 21 de diciembre de 2026 a pedido de Osney. La versión 5 quedó en la rama `version-5`.
