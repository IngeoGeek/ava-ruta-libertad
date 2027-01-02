# Notas técnicas · Ruta de la Libertad, versión 12

## Estado al 1 de enero de 2027

La versión 12, «Los juegos de la bahía», se publicó el 29 de diciembre de 2026 en la carpeta `v12/` de este repositorio. La 12.1 y la 12.2, del 30 de diciembre, corrigen lo que se cuenta más abajo, la 12.5, del 1 de enero de 2027, cambia las voces, la música y los sonidos y agrega el álbum, la 12.6, del mismo día, corrige el paso de un juego a otro y permite consultar los datos curiosos de la pantalla de carga, y la 12.7, también del 1 de enero, agrega los videos del álbum. Las versiones 10 y 11 siguen en sus mismas direcciones y no se tocaron.

| Para | Dirección |
|---|---|
| Jugar o instalar | https://ingeogeek.github.io/ava-ruta-libertad/v12/ |
| Proyectar el código QR en el salón | https://ingeogeek.github.io/ava-ruta-libertad/v12/instalar/ |
| Descargar el archivo único | https://ingeogeek.github.io/ava-ruta-libertad/v12/descargas/Ruta_de_la_Libertad_V12.html |

El banco de preguntas con las respuestas y los archivos con el timbre de cada voz no se subieron; los tiene el equipo. Faltan dos cosas: probar el juego en celulares reales y la validación de la licenciada del equipo, que ahora incluye los dibujos del álbum, los datos curiosos y los guiones de los videos.

## Cambios de la versión 12.7

Cada lámina del álbum, al ganarse, abre un video corto que explica y amplía el tema.

| Qué | Cómo quedó |
|---|---|
| Videos | Veinticinco, uno por lámina, de 49 a 69 segundos. Suman 25 minutos |
| Dónde se abren | En los resultados, apenas se gana la lámina; en la lámina, con «Ver el video»; y al terminar uno, con «Siguiente». Las láminas sin ganar dicen qué falta para abrirlo |
| Avisos | Un número sobre «Mi álbum», en la portada, con los que faltan por ver, y una marca en cada lámina |
| Reproductor | Pantalla completa, vertical u horizontal. Pausa con un toque, botón de devolver diez segundos, barra con las partes, subtítulos, y al final las tres ideas y la pregunta para pensar. «Atrás» lo cierra |
| Panel docente | «Ver los videos» los abre todos con su guion y sus fuentes. La ficha de cada estudiante y la tabla CSV dicen cuántos terminó |
| Fuentes | Siete nuevas para los videos. La ropa de Socha (M305, R303, G11, S3 y la lámina 12) ahora cita una página que sí habla de ella |

No son archivos de video. Cada uno es un guion con su voz y unas escenas que el juego dibuja en el momento, al compás de la narración. Así pesan unos 230 KB cada uno, en lugar de varios megas, se ven nítidos en cualquier pantalla, se corrigen cambiando una frase y funcionan sin internet. A cambio, no se pueden subir a YouTube ni a WhatsApp tal como están.

El avance de la 12.6 se conserva. Quien ya había ganado láminas encuentra sus videos abiertos.

| Archivo | Qué tiene |
|---|---|
| `contenido/videos.js` | Los guiones, las tres ideas y las fuentes. Las marcas `{a}`, `{b}`, `{c}` y `{d}` dicen en qué palabra entra cada dibujo |
| `contenido/marcas.js` | En qué segundo se dice cada parte de la frase. Lo genera `voces/marcas.py`, que oye la grabación con un reconocedor, y no se edita a mano |
| `src/escenas1.js` a `escenas5.js` | Lo que se ve en cada frase, un archivo por tema |
| `src/cinegente.js` y `cinecosas.js` | Los personajes, los objetos, los fondos y los mapas |
| `src/cinemotor.js` | El motor de dibujo: entradas, salidas, cámara y cambios de escena |
| `src/cine.js` | El reproductor |

Para corregir un video se cambia la frase en `videos.js`, se graba de nuevo (se cuenta en «Las voces») y se corre `python3 marcas.py`. Mientras no tenga voz, el video se ve con subtítulos y a un ritmo de lectura. `node guiones_md.mjs salida.md` actualiza el documento con los guiones.

## Cambios de la versión 12.6

Corrige un error que apareció al jugar: al terminar un juego y empezar otro, la portada se quedaba encima. Además, los datos curiosos de la pantalla de carga se pueden consultar.

| Qué | Cómo quedó |
|---|---|
| Pasar de un juego a otro | Con «Otro juego», y con «Otro tema» al final del festival, la portada volvía a ponerse y nadie la quitaba. Ahora se quita siempre antes de empezar un juego, sin importar de dónde se venga (`sinPortada`, en `juego.js`) |
| Globo de Kuntur | «¿Sabías que…?» está siempre en la portada, junto a Kuntur, y abre los diez datos. El último que salió al cargar va de primero |
| Lista de datos | Cada uno se lee, se escucha y muestra su fuente con «¿De dónde sale?». También se abre desde el final de «Mi álbum» |
| Pantalla de carga | El dato se ve al menos dos segundos y medio, y «Leer con calma» lo deja quieto hasta tocar «Entrar al juego». Quien no quiera esperar toca por fuera del dato y entra. Los datos salen en orden, para que pasen todos antes de repetirse |
| Fuentes | Los diez datos tienen la suya. De paso se corrigió la del voto en Vélez y se agregó la de Mamatoco en la actualidad |

El avance de la 12.5 se conserva. Las voces de los datos van en un archivo aparte, por lo que quien ya tiene instalada la aplicación solo descarga 0.4 MB de audio.

## Cambios de la versión 12.5

Salieron de las pruebas del equipo, al que no convencían las voces ni los sonidos. Las voces nuevas se escogieron de oído, entre cuatro muestras para Kuntur y tres para el narrador.

| Qué | Cómo quedó |
|---|---|
| Voces | Dos voces nuevas, sin efectos añadidos. Antes, a Kuntur se le subía el tono a la fuerza y eso lo volvía artificial; además, el archivo de 32 kbps en mp3 apagaba el sonido |
| Música | Once temas originales en aires del Caribe (cumbia, porro, puya, mapalé, paseo, champeta y otros), tocados por instrumentos grabados. Antes eran tonos de sintetizador |
| Efectos | Vidrio, agua, público, aves, pasos y golpes grabados, con variantes para que no suenen siempre igual. Los sonidos de acierto siguen el acorde de la música |
| Música según el momento | Baja cuando alguien habla o cuando se lee, y crece en la última pregunta |
| Mi álbum | Veinticinco láminas dibujadas que se llenan de color con los aciertos. Reemplaza a «Aprende» y conserva sus textos |
| El juego de hoy | Un juego corto distinto cada día, con hasta dos preguntas por repasar |
| Sorpresas | Cinco cambios de aspecto que aparecen en uno de cada tres juegos, más o menos |
| Explicación | Se puede pasar con «¡Ya leí!» después de dos o tres segundos |
| Tiempo | Si alguien no alcanza a escoger, la siguiente pregunta le da 20 % más, y hasta 40 % si vuelve a pasar |
| Repaso | Acertar la misma pregunta varias veces seguidas ya no la aplaza: debe pasar al menos la mitad de la espera de su caja |
| Vibración | Un toque corto al acertar o caer, en los celulares que la tienen. Se quita en «Ajustes» |

El avance de la 12.2 se conserva y las láminas se entregan según lo que cada estudiante ya había acertado.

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
| `index.html`, `datos/`, `voces/`, `iconos/`, `arte/`, `manifest.webmanifest`, `sw.js`, `version.json` | El juego instalable. En `voces/` están también la música y los efectos |
| `instalar/` | Página con código QR y pasos, para proyectar o imprimir |
| `descargas/Ruta_de_la_Libertad_V12.html` | El juego completo en un solo archivo, para celulares sin conexión |
| `fuente/juego/contenido/` | Preguntas, láminas, frases de Kuntur, música y encuesta. Es lo único que se edita para cambiar el contenido |
| `fuente/juego/src/` | Motor, corredores, los ocho juegos, menús, sonido y panel docente |
| `fuente/voces/` | Rutinas que sacan las frases del contenido, las graban, escogen la mejor toma y las empacan |
| `fuente/sonido/` | Rutinas que arman los instrumentos, los efectos y los ambientes, con su guía (`LEEME.md`) |
| `fuente/pru/` | Robots que juegan solos y pruebas de menús, instalación y uso sin internet |

Los HTML no se editan a mano, porque se generan desde `fuente/juego/`.

## Cambiar una pregunta

| Archivo de `contenido/` | Qué tiene |
|---|---|
| `preguntas.js` | Opción múltiple (torre, color, puertas y faro) y frases de verdad o rumor (balancín) |
| `tiempo.js` | Hechos con fecha para el puente de vidrio, en orden |
| `clasifica.js` | Mensajes de las canoas, en ocho grupos |
| `mapa.js` | Pistas y lugares del mapa gigante, con latitud y longitud |
| `temas.js` | Los cinco temas, la idea que se lee antes de jugar, las láminas de «Mi álbum» y la lista de preguntas de trato sobrio |
| `videos.js` | Los guiones de los veinticinco videos del álbum, con sus ideas y sus fuentes |
| `musica.js` | Los once temas de música, en notas. También permite poner una canción propia en lugar de un tema (`CANCIONES`) |
| `banco.js` | Las cinco preguntas de entrada, las cinco de salida y las de reserva |
| `base.js` | Fuentes, habilidades, glosario y los datos de «¿Sabías que…?» (`CURIOSIDADES`) |
| `kuntur.js` | Todo lo que dice Kuntur |
| `encuesta.js` | Las diecisiete frases de «Ayúdanos a mejorar» |

Después de editar se corre, dentro de `fuente/juego/`:

```
npm install
npm run validar
npm run publicar
```

`validar` revisa que no haya claves repetidas, que cada pregunta tenga tres opciones, explicación, tema y fuente, que los hechos estén en orden, que cada video tenga su voz, sus fuentes y una escena por frase, y que no aparezcan expresiones que el equipo decidió evitar. También avisa cuando una opción es muy larga para la tarjeta y cuenta cuántas veces la respuesta correcta es la más larga (hoy, 18 de 60). `publicar` arma la aplicación, el archivo único y la página con QR, y actualiza la carpeta `v12/` en el computador; no sube nada a internet. Para actualizar los documentos se usan `node banco_md.mjs salida.md`, `node encuesta_md.mjs salida.md` y `node guiones_md.mjs salida.md`. El banco reúne las respuestas en un documento, por lo que no se sube al repositorio.

La clave de una pregunta no se cambia, porque el avance de cada estudiante se guarda con ella. Si cambia el texto, hay que volver a grabar esa frase; mientras tanto el juego la muestra sin voz.

## Cómo está hecho

El juego usa three.js con sombreadores propios y no depende de ningún servidor. Todo lo que se ve se construye por código al abrir: pistas, corredores, vidrios, agua, ciudad y Kuntur. No hay modelos ni texturas descargadas, salvo una hoja pequeña con los peinados del creador de personaje. La física es propia y sencilla, pensada para muñecos que se empujan, tropiezan y rebotan; corre a sesenta pasos por segundo sin importar la velocidad del celular. La música está escrita nota por nota en `contenido/musica.js` y se toca en el momento con instrumentos grabados, por capas, para que suba o baje de intensidad sin cortes. Los efectos son grabaciones. Si un navegador no puede abrir esos sonidos, el juego usa unos sintetizados como respaldo.

Cada juego es un archivo que define su pista y sus reglas (`torre.js`, `tiempo.js`, `colores.js`, `balancin.js`, `canoas.js`, `mapa.js`, `puertas.js` y `faro.js`) sobre una base común, `carrera.js`, que maneja la cuenta regresiva, las preguntas, los puntos y el final. `show.js` arma el festival, el repaso y el reto, y `datos.js`, los datos curiosos: la espera de la pantalla de carga, el globo de la portada y la lista. Para agregar un juego se crea su archivo y se anota en `todos.js`.

| Medida | Valor |
|---|---|
| Aplicación, sin sonidos ni voces | 1.6 MB, cerca de 0.6 MB comprimida |
| Música, efectos y ambientes | 1.8 MB en tres archivos, que llegan después del primer toque |
| Voces | 15.1 MB en doce archivos: uno por tema, uno de Kuntur, uno de los datos curiosos y uno por cada tema de videos. Estos últimos suman 5.7 MB y solo se descargan al abrir un video o al quedar guardada la aplicación |
| Archivo único, con sonidos y voces | 24.4 MB |
| Llamadas de dibujo por cuadro | 81 como máximo |

Los juegos de pararse en la respuesta (torre, color, balancín y mapa) declaran `zona(c)`, que dice en cuál respuesta está parado un corredor, y `buena(z)`, que dice si es la correcta. Con eso la base decide todo lo demás: `abrigo()` deja a salvo a quien ya llegó y soltó la palanca, `escoge()` recuerda el último sitio al que llegó por su cuenta, `plazo()` corre el reloj, que se detiene mientras alguien está en el suelo o en el agua, y `quedo()` juzga. La regla es que quien termina parado en la correcta acertó, y quien ya había llegado y algo lo sacó, también. En las canoas, `quiere()` distingue a quien camina hacia una canoa o se detiene frente a ella de quien solo pasa. `atras.js` atiende el botón «Atrás» del celular.

Con la compresión que hace el servidor, abrir el juego y oír los primeros sonidos descarga cerca de 2.5 MB, por debajo de la meta de 3 MB que se fijó en la versión 5. La calidad de imagen baja sola si el celular se demora en dibujar: primero reduce sombras y corredores, y luego la resolución.

## El repaso

Cada pregunta está en una de cinco cajas. Cuando se acierta al primer intento pasa a la siguiente y vuelve a salir a las doce horas, a los dos días, a los seis o a los quince. Cuando se falla regresa a la primera y sale de inmediato. Desde la 12.5, un acierto solo la sube de caja si ya pasó al menos la mitad de la espera; repetirla el mismo día no cambia nada. Los juegos sueltos y el festival también escogen primero lo fallado, luego lo que no se ha visto y al final lo que ya se sabe.

## El reto del salón

El código de cinco letras y números guarda el tema y una semilla. Con la misma semilla, todos los dispositivos arman los mismos juegos con las mismas preguntas, sin internet y sin importar lo que cada quien haya jugado antes. Si la docente sacó alguna pregunta en su dispositivo, solo esa se reemplaza y las demás siguen iguales a las del salón. Como no hay servidor, dos versiones distintas del banco podrían dar preguntas distintas con el mismo código; conviene que el salón use la misma versión, que aparece en «Ajustes».

El resultado viaja en otro código corto con una clave de comprobación, que detecta errores al copiarlo y puntajes cambiados a mano. No es un sistema de seguridad: quien lea el código del juego podría fabricar uno.

## Las voces

Son 1044 frases y 61 minutos de audio, con dos voces: Kuntur y el narrador. De ellas, 226 son de los videos. Incluyen las preguntas del repaso y de la final que se arman con dos frases, como «¿Verdad o rumor?» más el rumor; antes solo se veían escritas. El juego junta las dos grabaciones (`convierte.js`). Se grabaron con el estudio de voces del autor, que usa el modelo Supertonic 3 y no tiene costo por frase. La licencia del modelo pide avisar que la voz es sintética, y el juego lo dice en los créditos.

Cada frase se graba, se transcribe con un reconocedor de voz y se compara con el texto. Después, tres programas que estiman qué tan natural suena una voz la califican, y las más bajas se graban de nuevo. En la última revisión, hecha sobre los archivos que descarga el juego, 1029 frases quedaron sin diferencia y 15 con diferencias pequeñas, casi todas por sonidos que se unen al hablar, como en «la guerra a Mamatoco» o «y con pruebas». Los programas ayudan a escoger, pero la última palabra la tiene quien las oye.

El juego no baja los archivos completos: pide solo el pedazo de cada frase, y la aplicación instalada los guarda enteros para usarlos sin internet. Para grabar lo que cambie se corre, dentro de `fuente/voces/`, con los archivos de timbre en `elenco/`, que no están en el repositorio:

```
node guion.mjs
python3 tomas.py
python3 elige.py --pide 60
python3 tomas.py --pide
python3 elige.py
python3 empaca.py 32
python3 marcas.py
```

`elige.py` usa los programas de calificación si se indican en la variable `MOS`; sin ellos, escoge la toma que mejor se entiende. En `reparto.json` se decide qué voz y velocidad tiene cada quien, y en `pronuncia.json`, cómo se leen los nombres difíciles.

## La música y los sonidos

| Archivo de `voces/` | Contenido | Peso |
|---|---|---|
| `banda.ogg` | Instrumentos: flauta de pico en el papel de la gaita, acordeón, clarinete, trompeta, trombón, guitarra, bajo, marimba, tambores, guacharaca y maracas | 1.0 MB |
| `fx.ogg` | Efectos, con variantes | 0.6 MB |
| `amb.ogg` | Mar, río, lluvia, viento, noche y público | 0.2 MB |
| `deco.js` | Lector de sonido para navegadores que no abren estos archivos, sobre todo en iPhone sin actualizar | 0.1 MB |

Los instrumentos salen de VCSL y VSCO 2 Community Edition, de Versilian Studios, con licencia CC0, y de GeneralUser GS, de S. Christian Collins, cuya licencia permite usarlos en programas. Los efectos son grabaciones con licencia CC0. Las melodías son originales. Se empacan con las rutinas de `fuente/sonido/`.

Para poner una canción propia, por ejemplo una hecha en Suno, se guarda en `fuente/juego/voces/` con un nombre como `can_orilla.mp3` y se anota en `CANCIONES`, al final de `musica.js`.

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
| Uso sin internet: se abre una vez, se apaga el servidor y se vuelve a abrir | Abre, conserva el avance y suenan las voces, también en los videos |
| Los veinticinco videos, frase por frase (`cine25.mjs`) | Cada frase tiene su voz completa, los subtítulos caben, ningún dibujo falla y aparece la tarjeta final, en 390 x 844, en 740 x 360 y en 360 x 640 sin movimiento |
| Los veinticinco videos de principio a fin, en tiempo real (`REAL=3 node cine25.mjs`) | Los veinticinco pasan por todas sus frases y terminan a tiempo. El dibujo se separa de la voz 0.05 segundos como máximo |
| El reproductor en seis tamaños de pantalla, de 360 x 640 a 1280 x 720 (`cine.mjs`) | Se abre desde la lámina, avanza, se pausa, se devuelve, salta, termina, queda visto y sigue con el otro |
| Actualización: se pasa de la 12.6 publicada a la 12.7 con avance guardado (`sube.mjs`) | Se aplica sola, conserva apodo, estrellas, puntos, preguntas y láminas, y borra los archivos viejos |
| Pasar de un juego a otro por diez caminos: «Otro juego», «Repetir», «Salir», la ✕, el juego de hoy, el festival, «Otro tema», el álbum y el repaso (`pasa.mjs`) | La portada no queda encima en ninguno |
| Datos curiosos en ocho tamaños de pantalla, de 320 x 568 a 1280 x 720 y dos tabletas (`datos.mjs`) | La pantalla de carga espera, el globo no tapa el título ni el menú, y funcionan la lista, la voz, la fuente, la entrada del álbum y «Atrás». También sin internet |
| Voz de las 215 preguntas en todas las formas en que aparecen (`con_voz.mjs`) | Ninguna se queda sin voz |
| Un navegador que no abre los archivos de sonido (`sin_sonido.mjs`) | Con el lector de respaldo suenan la música, los efectos y las voces. Sin él, quedan los sonidos sintetizados y el texto |
| Salir de un juego con sorpresa (`sin_sorpresa.mjs`) | La portada vuelve a verse como siempre |
| Ganar una lámina jugando y abrir su video desde los resultados (`gana.mjs`) | Suena, al terminar queda visto, se vuelve a los resultados y la portada avisa cuántos faltan |
| Volumen de una partida simulada de un minuto | La voz queda unos 15 dB por encima de la música y los efectos |
| Archivo único abierto desde el disco | Abre y suenan las voces |
| Menús, álbum, encuesta, preguntas de entrada y salida, y panel docente con siete estudiantes de prueba | Funcionan |
| Un robot que juega como persona en torre, color, balancín y mapa: llega y suelta la palanca, llega sobre el tiempo, suelta en la orilla o lo tumban en el camino (`persona.mjs`) | En la 12.5, de 123 rondas en que llegó a la correcta, ninguna quedó mal; las 43 en que se paró en la equivocada quedaron mal, como debe ser. En la 12.1 habían sido 373 y 87, con el mismo resultado |
| El mismo robot en canoas, puente, puertas y faro: se detiene a leer donde sea, cruza frente a otras canoas y recibe golpes | En la 12.5, de 38 respuestas, ninguna que no hubiera escogido. En la 12.1 habían sido 258 |
| Salir de los ocho juegos en ocho momentos, por la ✕, por la pausa y con «Atrás» (`salir.mjs`) | 62 salidas sin fallas. No quedó nada guardado y la portada aparece en menos de un segundo |
| Un robot que toca cualquier botón y corre para cualquier lado (`mono.mjs`) | En la 12.7, 1500 toques sin errores ni botones muertos. En 600 de ellos el álbum estaba lleno, para que abriera videos. En la 12.6, 1180 con el mismo resultado, y desde ahí también avisa si la portada queda encima de un juego. En la 12.5, 800 en vertical, horizontal y computador, con el mismo resultado |

Los robots comprueban que nada se trabe. No dicen si un juego divierte, si la dificultad es adecuada ni si se mueve bien en un celular modesto o en iPhone. Eso solo se sabe jugándolo.

## Créditos

El programa usa three.js, esbuild, fflate y qrcode-generator, con licencia MIT, y las letras Baloo 2, Nunito y Alegreya, con licencia abierta OFL. El contorno del mapa viene de Natural Earth, de dominio público, a través del paquete world-atlas. Los instrumentos son de VCSL y VSCO 2 Community Edition (Versilian Studios, CC0) y de GeneralUser GS (S. Christian Collins), y los efectos son grabaciones CC0 de Kenney y de autores de OpenGameArt y Freesound, reunidas en los paquetes que se nombran en `fuente/sonido/`. El lector de respaldo es ogg-opus-decoder, con licencia MIT. Las melodías, los personajes, las pistas y los dibujos son propios.
