# Notas técnicas · Ruta de la Libertad, versión 12

## Estado al 30 de diciembre de 2026

La versión 12, «Los juegos de la bahía», se publicó el 29 de diciembre de 2026 en la carpeta `v12/` de este repositorio. La 12.1, del 30 de diciembre, corrige lo que se cuenta más abajo. Las versiones 10 y 11 siguen en sus mismas direcciones y no se tocaron.

| Para | Dirección |
|---|---|
| Jugar o instalar | https://ingeogeek.github.io/ava-ruta-libertad/v12/ |
| Proyectar el código QR en el salón | https://ingeogeek.github.io/ava-ruta-libertad/v12/instalar/ |
| Descargar el archivo único | https://ingeogeek.github.io/ava-ruta-libertad/v12/descargas/Ruta_de_la_Libertad_V12.html |

El banco de preguntas con las respuestas y los archivos con el timbre de cada voz no se subieron; los tiene el equipo. Faltan tres cosas: probar el juego en celulares reales, la validación de la licenciada del equipo y oír las voces para decidir si alguna frase se repite.

## Cambios de la versión 12.1

Salieron de la primera prueba del equipo: hacía falta poder salirse de una partida sin más, y en el mapa a veces quedaba mal una respuesta correcta porque algo corría al personaje.

| Qué | Cómo quedó |
|---|---|
| Salir | Un toque en la ✕, en la pausa o en «Atrás» de Android saca de la partida de inmediato. Lo que iba a medias no se guarda |
| Respuesta correcta marcada como mala | Vale donde el corredor termina parado. Quien ya llegó, o se detiene a leer, no se mueve aunque algo lo golpee, y el reloj espera mientras alguien está en el suelo o en el agua |
| El mapa gigante | Caen entre 30 y 40 % menos cocos y nunca cerca de los círculos |
| Las canoas | El mensaje se entrega al caminar hacia una canoa o al detenerse frente a ella, no al pasar de largo |
| ¡Al color! | Antes de caer tiemblan todas las baldosas. Antes temblaban solo las equivocadas, lo que delataba la respuesta |
| Menús | La pausa tiene «Salir» y «Seguir» grandes, los resultados tienen ✕ y la barra de arriba cabe en pantallas de 320 y 360 píxeles |

En la versión publicada el 29 de diciembre, un robot que corría al lugar correcto y soltaba la palanca quedó mal en 32 de 35 rondas del mapa, porque un coco, el río u otro corredor lo sacaba antes de juzgar. Al correr de una canoa a otra, el mensaje se entregó sin querer en 8 de 56 ocasiones. Ninguno de los dos casos se repitió en la 12.1.

## Cambios de la versión 12.2

Al salir de una partida, la portada cambiaba «Aprende» por «Repaso» con un número. Había tres causas: respuestas a medias que guardó la primera versión 12, juegos ya registrados de un festival que se dejaba a la mitad y preguntas que tocaba repasar por tiempo. Ahora la portada tiene siempre los mismos botones y el repaso está al final de «¡A jugar!» y en el avance del estudiante. Un festival o un reto cuenta completo o no cuenta, incluso si se cierra la aplicación a la mitad (`desde()`, `deshace()` y `firme()` en `estado.js`). Al actualizar se quitan, una sola vez, las respuestas de juegos que nunca se terminaron; puntos, estrellas y juegos terminados se conservan.

## Qué contiene la carpeta

| Ruta | Contenido |
|---|---|
| `index.html`, `datos/`, `voces/`, `iconos/`, `arte/`, `manifest.webmanifest`, `sw.js`, `version.json` | El juego instalable |
| `instalar/` | Página con código QR y pasos, para proyectar o imprimir |
| `descargas/Ruta_de_la_Libertad_V12.html` | El juego completo en un solo archivo, para celulares sin conexión |
| `fuente/juego/contenido/` | Preguntas, tarjetas, frases de Kuntur y encuesta. Es lo único que se edita para cambiar el contenido |
| `fuente/juego/src/` | Motor, corredores, los ocho juegos, menús, sonido y panel docente |
| `fuente/voces/` | Rutinas que sacan las frases del contenido, las graban y las empacan |
| `fuente/pru/` | Robots que juegan solos y pruebas de menús, instalación y uso sin internet |

Los HTML no se editan a mano, porque se generan desde `fuente/juego/`.

## Cambiar una pregunta

| Archivo de `contenido/` | Qué tiene |
|---|---|
| `preguntas.js` | Opción múltiple (torre, color, puertas y faro) y frases de verdad o rumor (balancín) |
| `tiempo.js` | Hechos con fecha para el puente de vidrio, en orden |
| `clasifica.js` | Mensajes de las canoas, en ocho grupos |
| `mapa.js` | Pistas y lugares del mapa gigante, con latitud y longitud |
| `temas.js` | Los cinco temas, la idea que se lee antes de jugar, las tarjetas de «Aprende» y la lista de preguntas de trato sobrio |
| `banco.js` | Las cinco preguntas de entrada, las cinco de salida y las de reserva |
| `base.js` | Fuentes, habilidades y glosario |
| `kuntur.js` | Todo lo que dice Kuntur |
| `encuesta.js` | Las diecisiete frases de «Ayúdanos a mejorar» |

Después de editar se corre, dentro de `fuente/juego/`:

```
npm install
npm run validar
npm run publicar
```

`validar` revisa que no haya claves repetidas, que cada pregunta tenga tres opciones, explicación, tema y fuente, que los hechos estén en orden y que no aparezcan expresiones que el equipo decidió evitar. También avisa cuando una opción es muy larga para la tarjeta y cuenta cuántas veces la respuesta correcta es la más larga (hoy, 18 de 60). `publicar` arma la aplicación, el archivo único y la página con QR, y actualiza la carpeta `v12/` en el computador; no sube nada a internet. Para actualizar los documentos se usan `node banco_md.mjs salida.md` y `node encuesta_md.mjs salida.md`. El banco reúne las respuestas en un documento, por lo que no se sube al repositorio.

La clave de una pregunta no se cambia, porque el avance de cada estudiante se guarda con ella. Si cambia el texto, hay que volver a grabar esa frase; mientras tanto el juego la muestra sin voz.

## Cómo está hecho

El juego usa three.js con sombreadores propios y no depende de ningún servidor. Todo lo que se ve se construye por código al abrir: pistas, corredores, vidrios, agua, ciudad y Kuntur. No hay modelos ni texturas descargadas, salvo una hoja pequeña con los peinados del creador de personaje. La física es propia y sencilla, pensada para muñecos que se empujan, tropiezan y rebotan; corre a sesenta pasos por segundo sin importar la velocidad del celular. La música y los efectos se sintetizan en el momento.

Cada juego es un archivo que define su pista y sus reglas (`torre.js`, `tiempo.js`, `colores.js`, `balancin.js`, `canoas.js`, `mapa.js`, `puertas.js` y `faro.js`) sobre una base común, `carrera.js`, que maneja la cuenta regresiva, las preguntas, los puntos y el final. `show.js` arma el festival, el repaso y el reto. Para agregar un juego se crea su archivo y se anota en `todos.js`.

| Medida | Valor |
|---|---|
| Aplicación, sin las voces | 1.4 MB, sin comprimir |
| Voces | 8.5 MB en seis archivos, uno por tema y uno de Kuntur |
| Archivo único, con las voces | 12.6 MB |
| Llamadas de dibujo por cuadro | 82 como máximo |

Los juegos de pararse en la respuesta (torre, color, balancín y mapa) declaran `zona(c)`, que dice en cuál respuesta está parado un corredor, y `buena(z)`, que dice si es la correcta. Con eso la base decide todo lo demás: `abrigo()` deja a salvo a quien ya llegó y soltó la palanca, `escoge()` recuerda el último sitio al que llegó por su cuenta, `plazo()` corre el reloj, que se detiene mientras alguien está en el suelo o en el agua, y `quedo()` juzga. La regla es que quien termina parado en la correcta acertó, y quien ya había llegado y algo lo sacó, también. En las canoas, `quiere()` distingue a quien camina hacia una canoa o se detiene frente a ella de quien solo pasa. `atras.js` atiende el botón «Atrás» del celular.

La primera descarga cumple la meta de 3 MB que se fijó en la versión 5. La calidad de imagen baja sola si el celular se demora en dibujar: primero reduce sombras y corredores, y luego la resolución.

## El repaso

Cada pregunta está en una de cinco cajas. Cuando se acierta al primer intento pasa a la siguiente y vuelve a salir a las doce horas, a los dos días, a los seis o a los quince. Cuando se falla regresa a la primera y sale de inmediato. Los juegos sueltos y el festival también escogen primero lo fallado, luego lo que no se ha visto y al final lo que ya se sabe.

## El reto del salón

El código de cinco letras y números guarda el tema y una semilla. Con la misma semilla, todos los dispositivos arman los mismos juegos con las mismas preguntas, sin internet y sin importar lo que cada quien haya jugado antes. Si la docente sacó alguna pregunta en su dispositivo, solo esa se reemplaza y las demás siguen iguales a las del salón. Como no hay servidor, dos versiones distintas del banco podrían dar preguntas distintas con el mismo código; conviene que el salón use la misma versión, que aparece en «Ajustes».

El resultado viaja en otro código corto con una clave de comprobación, que detecta errores al copiarlo y puntajes cambiados a mano. No es un sistema de seguridad: quien lea el código del juego podría fabricar uno.

## Las voces

Son 719 frases y 33 minutos de audio, con dos voces: Kuntur y el narrador. Se grabaron con el estudio de voces del autor, que usa el modelo Supertonic 3 y no tiene costo por frase. La licencia del modelo pide avisar que la voz es sintética, y el juego lo dice en los créditos. Cada frase se transcribió con un reconocedor de voz y se comparó con el texto. En la última revisión, hecha sobre los archivos que descarga el juego, 709 frases quedaron sin diferencia y 10 con diferencias pequeñas, casi todas en letras que se unen al hablar, como en «la guerra a Mamatoco». Conviene oír tres: «Cúcuta», «Razón con prueba» y «Mamatoco y Bonda sacaron a Labatut de Santa Marta».

Esa revisión comprueba la dicción y no si la voz resulta agradable, por lo que falta oírlas. El juego no baja los archivos completos: pide solo el pedazo de cada frase, entre 13 y 17 KB, y la aplicación instalada los guarda enteros para usarlos sin internet. Para grabar lo que cambie se corre, dentro de `fuente/voces/`, con los archivos de timbre en `elenco/`, que no están en el repositorio:

```
node guion.mjs
python3 graba.py
python3 empaca.py
python3 verifica.py
python3 graba.py --dudas && python3 empaca.py
```

En `reparto.json` se decide qué voz, velocidad y tono tiene cada quien, y en `pronuncia.json`, cómo se leen los nombres difíciles.

## La actualización

Cada armado produce un número de versión con la fecha y la huella del contenido. Al abrir la aplicación instalada se pregunta por ese número: si hay uno más nuevo y la red responde, se descarga en segundo plano y se aplica en la portada, nunca en medio de un juego. El avance no se toca, ya que se guarda aparte. El archivo único no se actualiza solo.

## Datos

El avance se guarda en el almacenamiento del navegador. Solo incluye código de grupo, apodo, aspecto del corredor, respuestas, tiempos, puntos y estrellas. Las respuestas de la encuesta se guardan aparte y sin el apodo. El juego no envía nada por su cuenta: el estudiante o la docente comparten un archivo o un código cuando lo deciden. No se conecta con hojas de cálculo ni con otros servicios.

## Pruebas realizadas

Se hicieron en Chrome, en un computador que imita la pantalla y los toques de un celular. Las rutinas están en `fuente/pru/` y requieren Chrome y Playwright; la carpeta donde está instalado Playwright se indica con la variable `PLAYWRIGHT`.

| Prueba | Resultado |
|---|---|
| Los ocho juegos hasta el final, jugados por un robot, en vertical (390 x 844 y 320 x 568) | Terminan sin errores del programa |
| Los juegos en horizontal (844 x 390) y en computador (1280 x 720) | Terminan sin errores del programa |
| Festival acertando todo y fallando siempre el primer intento | Cerca de tres y de seis minutos. Lo fallado vuelve en el faro |
| El mismo código de reto en tres jugadores con avances distintos | Los mismos juegos y las mismas preguntas |
| Caídas en momentos al azar | El corredor vuelve a la pista en menos de dos segundos. Solo se queda más en el agua al final de la torre, cuando todo se desploma |
| Uso sin internet: se abre una vez, se apaga el servidor y se vuelve a abrir | Abre, conserva el avance y suenan las voces |
| Actualización: se pasa de la versión publicada a la 12.1 con avance guardado | Se aplica sola y conserva apodo, estrellas, puntos y preguntas |
| Archivo único abierto desde el disco | Abre y suenan las voces |
| Menús, tarjetas, encuesta, preguntas de entrada y salida, y panel docente con siete estudiantes de prueba | Funcionan |
| Un robot que juega como persona en torre, color, balancín y mapa: llega y suelta la palanca, llega sobre el tiempo, suelta en la orilla o lo tumban en el camino (`persona.mjs`) | De 373 rondas en que llegó a la correcta, ninguna quedó mal. Las 87 en que se paró en la equivocada quedaron mal, como debe ser |
| El mismo robot en canoas, puente, puertas y faro: se detiene a leer donde sea, cruza frente a otras canoas y recibe golpes | De 258 respuestas, ninguna que no hubiera escogido |
| Salir de los ocho juegos en ocho momentos, por la ✕, por la pausa y con «Atrás» (`salir.mjs`) | 63 salidas sin fallas. No quedó nada guardado y la portada aparece en cerca de medio segundo |
| Un robot que toca cualquier botón y corre para cualquier lado (`mono.mjs`) | 1300 toques en vertical, horizontal y computador, sin errores ni botones muertos |

Los robots comprueban que nada se trabe. No dicen si un juego divierte, si la dificultad es adecuada ni si se mueve bien en un celular modesto o en iPhone. Eso solo se sabe jugándolo.

## Créditos

El programa usa three.js, esbuild, fflate y qrcode-generator, con licencia MIT, y las letras Baloo 2, Nunito y Alegreya, con licencia abierta OFL. El contorno del mapa viene de Natural Earth, de dominio público, a través del paquete world-atlas. Todos los personajes, pistas y dibujos son propios.
