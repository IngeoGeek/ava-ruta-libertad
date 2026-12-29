# Notas técnicas · Ruta de la Libertad, versión 11

## Qué contiene la carpeta

| Ruta | Contenido |
|---|---|
| `index.html`, `datos/`, `voces/`, `iconos/`, `arte/`, `manifest.webmanifest`, `sw.js`, `version.json` | El juego instalable |
| `instalar/` | Página con código QR y pasos, para proyectar o imprimir |
| `descargas/Ruta_de_la_Libertad_V11.html` | El juego completo en un solo archivo, para celulares sin conexión |
| `fuente/juego/contenido/` | Historia, retos, pruebas y preguntas. Es lo único que se edita para cambiar el contenido |
| `fuente/juego/src/` | Motor, personajes, controles, retos, sonido y panel docente |
| `fuente/voces/` | Rutinas que sacan las frases del contenido, las graban y las empacan. Los archivos con el timbre de cada voz no se subieron al repositorio |
| `fuente/pru/` | Robot que juega solo, revisión del contenido y prueba de uso sin internet |

Los HTML no se editan a mano, porque se generan desde `fuente/juego/`.

## Cambiar la historia o una pregunta

| Archivo de `contenido/` | Qué tiene |
|---|---|
| `paginas.js` y `pagina2.js` a `pagina5.js` | Prólogo, islas, diálogos, retos y preguntas de cada página |
| `pagina6.js` | La Gran Lectura |
| `casos.js` | Las preguntas de cierre y las frases del Olvido |
| `banco.js` | Las preguntas para repasar, las cinco de entrada, las cinco de salida y las de reserva |
| `base.js` | Pruebas, fuentes, glosario, trucos y curiosidades |
| `encuesta.js` | Las diecisiete frases de «Ayúdanos a mejorar» |

Después de editar se corre, dentro de `fuente/juego/`:

```
npm install
npm run validar
npm run publicar
```

`validar` revisa que cada rumor tenga una prueba que lo desmienta, que las explicaciones estén completas, que nada quede fuera de una isla y que las veinte pruebas se entreguen una sola vez. `publicar` arma la aplicación, el archivo único y la página con QR, y actualiza la carpeta `v11/`. Para leer todo el contenido en un documento se usa `node banco_md.mjs PREGUNTAS_Y_RETOS.md`, que no se subió al repositorio para no dejar las respuestas a la mano.

Los textos admiten `{yo}` para el apodo y `{listo|lista}` para concordar con el personaje creado.

## Cómo está hecho

El juego usa three.js con sombreadores propios y no depende de ningún servidor. Todo lo que se ve se construye por código al abrir: islas, casas, árboles, tinajas, personajes y Kuntur. No hay modelos ni texturas descargadas, salvo una hoja pequeña con los peinados del creador de personaje. El gris del Olvido se aplica en el último paso del sombreador, y el color vuelve en ondas alrededor de cada acierto. La cámara mira siempre al norte, de modo que la brújula y la pantalla coinciden. En pantallas pequeñas se aleja un poco para que el reto quepa entre la tarjeta y los botones. La música y los efectos se sintetizan en el momento.

| Medida | Valor |
|---|---|
| Aplicación, sin las voces | 1.7 MB |
| Voces | 11.5 MB en ocho archivos, uno por página, uno para el prólogo y uno para el libro de pruebas |
| Archivo único, con las voces | 16.8 MB |
| Llamadas de dibujo por cuadro | Entre 21 y 26 |
| Triángulos por cuadro, en calidad alta | Entre 187000 y 309000 |

La primera descarga cumple la meta de 3 MB que se fijó en la versión 5. Las voces se bajan después, sin demorar la entrada. La calidad de imagen baja sola si el celular se demora en dibujar: primero reduce el pasto y las sombras, y luego la resolución.

## La dificultad

Cada habilidad tiene un nivel entre 0 y 4. Tres aciertos seguidos lo suben y dos errores seguidos lo bajan. El nivel decide cuántas piezas distraen, cuántas bocanadas de niebla salen y qué tan rápido va la ola del Rumor. No cambia los puntos ni las estrellas.

## Las voces

Son 645 frases y 45 minutos de audio. Se grabaron con el estudio de voces del autor, que usa los modelos Supertonic 3 y Kokoro y no tiene costo por frase. Cada personaje tiene una voz propia, sin imitar a ninguna persona. Cada frase se transcribió con un reconocedor de voz y se comparó con el texto; las que no coincidían se grabaron otra vez. En la última revisión, hecha sobre los archivos que descarga el juego, 629 frases quedaron sin diferencia y 16 con diferencias pequeñas. En cinco de ellas el reconocedor escribe «Fernando VII» en lugar de «Fernando séptimo», y en el resto cambia una letra o un nombre propio. Conviene oír tres: «Boyacá» en lo que cuenta Pacho en la página 3, «Munive» en la prueba P13 y «Morillo sitia a Cartagena» en el puente del tiempo.

Esa revisión comprueba la dicción y no si la voz resulta agradable o adecuada, por lo que falta oírlas. Para grabar lo que cambie se corre, dentro de `fuente/voces/`:

```
node guion.mjs
python3 graba.py
python3 empaca.py
python3 verifica.py
python3 graba.py --dudas && python3 empaca.py
```

En `reparto.json` se decide qué voz, velocidad y tono tiene cada personaje.

## La actualización

Cada armado produce un número de versión con la fecha y la huella del contenido. Al abrir la aplicación se pregunta por ese número: si hay uno más nuevo y la red responde, se descarga en segundo plano y se aplica en la portada, nunca en medio de una partida. Solo se descarga lo que cambió, porque los datos y las voces llevan su huella en el nombre. El avance no se toca, ya que se guarda aparte.

## Datos

El avance se guarda en el almacenamiento del navegador. Solo incluye código de grupo, apodo, aspecto del personaje, respuestas, tiempos, estrellas y plumas. Las respuestas de la encuesta se guardan aparte y sin el apodo. El juego no envía nada por su cuenta: el estudiante o la docente comparten un archivo cuando lo deciden. No se conecta con hojas de cálculo ni con otros servicios.

## Pruebas realizadas

Se hicieron en Chrome, en un computador que imita la pantalla y los toques de un celular. Las rutinas están en `fuente/pru/` y requieren Chrome y Playwright; la carpeta donde está instalado Playwright se indica con la variable `PLAYWRIGHT`.

| Prueba | Resultado |
|---|---|
| Partida completa jugada por un robot, con las voces encendidas y errores a propósito: vertical (390 x 844 y 360 x 640), horizontal (844 x 390) y computador (1366 x 768) | Termina las cinco páginas y la Gran Lectura en los cuatro tamaños, sin errores del programa |
| Letreros y figuras de los veinte retos, vistos desde cuatro posiciones: 360 x 640, 390 x 844 y 844 x 390 con letra normal y grande; 412 x 915 y 740 x 360 con letra normal | Ninguno tapa a otro ni queda debajo de la tarjeta, los botones o el globo de Kuntur |
| Uso sin internet: se abre una vez, se apaga el servidor y se vuelve a abrir | Abre, conserva el avance y suenan las voces |
| Actualización: se cambia la versión del servidor | Se aplica sola en la portada y conserva el avance |
| Archivo único abierto desde el disco | Abre y suenan las voces |
| Menús, libro, ropa de Kuntur, encuesta y panel docente | Funcionan |

En pantallas horizontales de menos de 345 puntos de alto, como un celular de lado con la barra de direcciones visible, el espacio es muy justo. Por eso el juego pide una sola vez la pantalla completa, y conviene jugar en vertical o instalarlo.

Falta probarlo en teléfonos reales, sobre todo en equipos modestos y en iPhone, y con estudiantes.
