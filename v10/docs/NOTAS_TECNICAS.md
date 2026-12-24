# Notas técnicas · Ruta de la Libertad, versión 10

## Qué contiene la carpeta

| Ruta | Contenido |
|---|---|
| `index.html`, `datos/`, `iconos/`, `manifest.webmanifest`, `sw.js` | El juego instalable. Es lo que publica GitHub Pages |
| `instalar/` | Página con código QR y pasos, para proyectar o imprimir |
| `descargas/Ruta_de_la_Libertad_V10.html` | El juego completo en un solo archivo, para celulares sin conexión |
| `fuente/contenido/` | Casos, pruebas, diálogos y retos. Es lo único que se edita para cambiar el contenido |
| `fuente/src/` | Motor, personajes, controles, sonido, casos y panel docente |
| `fuente/blender/` | Rutinas de Python que construyen el puerto y calculan la luz |
| `fuente/pruebas/` | Robot que juega solo y pruebas sin internet |

Los HTML no se editan a mano, porque se generan desde `fuente/`.

## Cambiar un caso o un diálogo

Se edita el archivo correspondiente en `fuente/contenido/` y luego se corre, dentro de `fuente/`:

```
npm install
npm run validar
npm run publicar
```

`validar` revisa que cada caso tenga cuatro opciones, una sola correcta, longitudes parejas y explicaciones completas. `publicar` arma el juego y actualiza la carpeta `v10/`. Para leer todos los casos en un documento, se usa `node banco_md.mjs BANCO_DE_CASOS.md`, que no se subió al repositorio para no dejar las respuestas a la mano.

## Cómo está hecho

El juego usa three.js con sombreadores propios y no depende de ningún servidor. El puerto se construyó en Blender por código y su luz se calculó una vez en Cycles: seis capas en escala de grises que el celular combina para mostrar el alba, el mediodía, la lluvia, el atardecer, la noche y la mañana siguiente. Los personajes se arman por código con 14 articulaciones, y la música y los efectos se sintetizan en el momento, por lo que no hay archivos de audio ni material de terceros en la escena.

| Medida | Valor |
|---|---|
| Descarga completa | 4.6 MB; cerca de 3.8 MB con la compresión del servidor |
| Archivo único | 5.5 MB |
| Llamadas de dibujo por cuadro | Entre 31 y 73, según el lugar |
| Triángulos por cuadro | Entre 90000 y 217000 |

La primera descarga supera la meta de 3 MB que se fijó en la versión 5. La diferencia corresponde a la luz de los seis ambientes. Después de abrirlo una vez, el juego no vuelve a descargar nada mientras no haya una versión nueva. La calidad de imagen baja sola si el celular se demora en dibujar.

## Datos

El avance se guarda en el almacenamiento del navegador con la clave `rutaLibertadV10`. Solo incluye código de grupo, apodo, respuestas, tiempos y puntos. El juego no envía nada por su cuenta: el estudiante o la docente comparten un archivo cuando lo deciden. No se conectó la hoja de Google de versiones anteriores, porque su clave de escritura quedó visible en el repositorio y primero se debe cambiar.

## Pruebas realizadas

Se probó en Chrome con pantalla de celular simulada (390 x 844 y 360 x 740), en horizontal (844 x 390) y en computador (1280 x 720).

| Prueba | Resultado |
|---|---|
| Partida completa jugada por un robot en vertical, horizontal y computador, con 0 % a 70 % de respuestas equivocadas | Termina los seis expedientes en todos los casos |
| Validación del banco | 76 casos sin errores; la mejor respuesta es la opción más larga en el 21 % |
| Recarga sin servidor | Abre y conserva el avance |
| Archivo único abierto desde el disco, sin red | Abre, guarda y no hace pedidos a internet |
| Recarga a mitad de expediente, salida a la portada y repetición de un expediente | Continúa donde iba |
| Panel docente: PIN, tablas, CSV, envío y unión de resultados | Funciona; unir dos veces el mismo archivo no duplica |
| Volumen de los seis temas y de los efectos, medido por computador | Temas entre -22 y -24 LUFS, sin saturación |

Falta probarlo en celulares reales de gama baja y media, en Safari para iPhone, con lector de pantalla y con estudiantes. El sonido se midió, pero nadie lo ha escuchado todavía en un salón.

## Licencias

El juego usa three.js, fflate y qrcode-generator (licencia MIT) y las fuentes Baloo 2, Nunito y Alegreya (SIL Open Font License).
