# Notas técnicas · Ruta de la Libertad, versión 10

## Qué contiene la carpeta

| Ruta | Contenido |
|---|---|
| `index.html`, `datos/`, `iconos/`, `manifest.webmanifest`, `sw.js` | El juego instalable. Es lo que publica GitHub Pages |
| `instalar/` | Página con código QR y pasos, para proyectar o imprimir |
| `descargas/Ruta_de_la_Libertad_V10.html` | El juego completo en un solo archivo, para celulares sin conexión |
| `fuente/contenido/` | Historia, minijuegos, pruebas y preguntas. Es lo único que se edita para cambiar el contenido |
| `fuente/src/` | Motor, personajes, controles, minijuegos, sonido y panel docente |
| `fuente/blender/` | Rutinas de Python que construyen el puerto y calculan la luz |
| `fuente/pruebas/` | Robot que juega solo y pruebas de toques, salidas y uso sin internet |

Los HTML no se editan a mano, porque se generan desde `fuente/`.

## Cambiar la historia o una pregunta

Se edita el archivo correspondiente en `fuente/contenido/` y luego se corre, dentro de `fuente/`:

```
npm install
npm run validar
npm run publicar
```

| Archivo | Qué tiene |
|---|---|
| `historia.js` | Prólogo, páginas, diálogos, decisiones en el mapa, y los datos de los diecisiete minijuegos |
| `casos.js` | Las veinte preguntas de la historia y las frases del Olvido en la Gran Lectura |
| `banco.js` | Las preguntas para repasar, las cinco de entrada, las cinco de salida y las de reserva |
| `base.js` | Pruebas, fuentes, glosario, trucos y curiosidades |
| `encuesta.js` | Las diecisiete frases de «Ayúdanos a mejorar», la escala y las preguntas abiertas |

`validar` revisa que cada pregunta tenga cuatro opciones, una sola mejor respuesta, longitudes parejas y explicaciones completas, y que la historia no nombre lugares, personas o pruebas que no existen. `publicar` arma el juego y actualiza la carpeta `v10/`. Para leer todo el contenido en un documento se usa `node banco_md.mjs PREGUNTAS.md`, que no se subió al repositorio para no dejar las respuestas a la mano.

En cada paso de la historia, `guia` es lo que el estudiante lee en la tarjeta de arriba y `para` explica el motivo. Los textos admiten `{yo}` para el apodo y `{Listo|Lista}` para concordar con el personaje creado.

## Cómo está hecho

El juego usa three.js con sombreadores propios y no depende de ningún servidor. El puerto se construyó en Blender por código y su luz se calculó una vez en Cycles: seis capas en escala de grises que el celular combina para mostrar el alba, el mediodía, la lluvia, el atardecer, la noche y la mañana siguiente. El gris del Olvido se aplica en el último paso del sombreador y el color vuelve en círculos alrededor de los lugares donde se ayudó a alguien. Los personajes se arman por código con 14 articulaciones, y la música y los efectos se sintetizan en el momento, por lo que no hay archivos de audio ni material de terceros en la escena.

Los ejes del motor no coinciden con los del mapa: el norte es el eje x negativo y el occidente, el z positivo. La brújula y el mapa hacen esa conversión en `src/brujula.js`.

| Medida | Valor |
|---|---|
| Carpeta que se instala | 5 MB; cerca de 3.7 MB con la compresión del servidor |
| Archivo único | 5.7 MB |
| Llamadas de dibujo por cuadro | Entre 25 y 79, según el lugar |
| Triángulos por cuadro | Entre 54000 y 240000 |

La primera descarga supera la meta de 3 MB que se fijó en la versión 5. La diferencia corresponde a la luz de los seis ambientes. Después de abrirlo una vez, el juego no vuelve a descargar nada mientras no haya una versión nueva. La calidad de imagen baja sola si el celular se demora en dibujar.

## Datos

El avance se guarda en el almacenamiento del navegador con la clave `rutaLibertadV10_2`. Solo incluye código de grupo, apodo, aspecto del personaje, respuestas, tiempos y estrellas. Las respuestas de la encuesta se guardan aparte y sin el apodo: llevan una clave al azar, el grupo, quién responde, el tipo de dispositivo, las páginas recuperadas y los minutos jugados. Si se cambia una frase después de tener respuestas, conviene darle un código nuevo para no mezclar resultados. El juego no envía nada por su cuenta: el estudiante o la docente comparten un archivo cuando lo deciden. No se conectó la hoja de Google de versiones anteriores, porque su clave de escritura quedó visible en el repositorio y primero se debe cambiar.

## Pruebas realizadas

Se hicieron en Chrome, en un computador que imita la pantalla y los toques de un celular.

| Prueba | Resultado |
|---|---|
| Partida completa jugada por un robot en la versión publicada: vertical (390 x 844) con 30 % de respuestas equivocadas, horizontal (844 x 390) y computador (1366 x 768) con 20 %. En la entrega anterior se probó además el modo de movimiento reducido (412 x 915) con 12 % | Termina las seis páginas y los diecisiete minijuegos en todos los casos, sin errores del programa |
| Revisión de cada minijuego en 390 x 844, 360 x 640 y 844 x 390 | Textos y botones completos; en pantallas bajas las baldosas de colores pasan a una sola fila |
| Toques y arrastres reales: caminar, girar la cámara, saltar, tomar objetos, mover el bote y la balsa, armar el florero, cambiar de carril, imprimir y tocar los tambores | Responden |
| Gesto largo en «El correo de Tomás», en 390 x 844, 844 x 390 y 360 x 640 | Cambia un solo carril; dos gestos cambian dos y uno hacia arriba salta una vez |
| Encuesta: responder, cerrar a medias y continuar, abrirla en mitad de un minijuego, ver los resultados en el panel y descargar la tabla | El juego espera, las respuestas se conservan y el panel cuenta solo la última de cada persona |
| Salir a la portada a mitad de cada uno de los dieciséis minijuegos de la historia y volver | El puerto queda completo y el minijuego empieza de nuevo |
| Validación del contenido | 66 preguntas sin errores; la mejor respuesta es la opción más larga en el 24 %, cerca de lo que daría el azar |
| Recarga a mitad de página y recarga sin servidor | Conserva el avance y continúa donde iba |
| Requisitos de instalación revisados por Chrome | La página se puede instalar, sin errores en el manifiesto, y con una identidad propia que no se confunde con la versión 6 |
| Archivo único abierto desde el disco, sin red | Abre, guarda y no hace pedidos a internet |
| Volumen de los 36 efectos, medido por computador | Ninguno se satura |

Falta probarlo en celulares reales de gama baja y media, en Safari para iPhone, con lector de pantalla y con estudiantes. El sonido se midió, pero nadie lo ha escuchado todavía en un salón. La dificultad de los minijuegos se ajustó por cálculo y requiere una prueba con niños de séptimo.

## Licencias

El juego usa three.js, fflate y qrcode-generator (licencia MIT) y las fuentes Baloo 2, Nunito y Alegreya (SIL Open Font License).
