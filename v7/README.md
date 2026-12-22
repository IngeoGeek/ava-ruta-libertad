# Ruta de la Libertad, versión 7

**Expediente Santa Marta** es una investigación histórica individual para Ciencias Sociales de séptimo. La pregunta que acompaña al estudiante es «¿Por qué en la Independencia no todos querían lo mismo?».

## Jugar y probar

Para ver el diorama completo, sirva la raíz del repositorio con HTTP o genere la edición portátil con `python3 v7/empaquetar.py`. El archivo resultante `Ruta_de_la_Libertad_V7_3D.html` lleva el juego, los dibujos, las fuentes tipográficas y el sonido. Funciona sin conexión en un navegador que ejecute JavaScript. Abrir el texto completo de una referencia sí requiere conexión.

Para una prueba con caché e instalación, sirva el repositorio desde HTTPS o ejecute `python3 -m http.server 8000` en la raíz y abra [la ruta local](http://localhost:8000/v7/). Espere la primera carga completa. Al actualizar los archivos de la aplicación web, cambie la versión de caché en `sw.js`.

1. Elija un avatar con las flechas, el carrusel o un gesto sobre la playa. Escriba un apodo ficticio. El código de grupo es opcional.
2. **¡Entrar!** incluye cinco preguntas de entrada y cinco de cierre. **Explorar** lleva al camino sin las mediciones.
3. Abra la noticia con el botón amarillo. Toque una estación en el paisaje o en la tira de números. Durante la búsqueda, las flechas y WASD cambian de pista y la tecla E abre la selección. Puede saltar a cualquiera de las tres pistas. **Ver ruta** permite revisar los casos cerrados.
4. Inspeccione los objetos, guarde tres pistas, seleccione la evidencia pertinente y decida si el relato se sostiene. El libro superior abre la libreta. La barra de experiencia suma 100 puntos por pista, 500 por caso de investigación, 200 por objeción y 400 al terminar. La experiencia premia el avance y no equivale a la nota.
5. Al fallar una decisión del caso o del cabildo, debe completar un minijuego y volver a la pregunta. Puede cerrar el juego sin perder el requisito. Volver a abrir un reto pendiente lo inicia desde su primer paso. Los objetos se exploran libremente.
6. Presente tres objeciones y un alegato con dos fuentes. El docente valora el texto. Guarde el CSV desde el balance. Se conserva una partida por navegador si admite almacenamiento local. En equipos compartidos, descargue el archivo antes de cambiar de estudiante.

## Relación con el anteproyecto

El caso samario atraviesa la ruta de 1810 a 1823. La última vitrina introduce una mirada retrospectiva a 1851 y 1852 para examinar la persistencia de la esclavitud. Los escenarios del camino son representaciones didácticas. Las distancias y edificios no corresponden a un levantamiento histórico. Las voces, las conversaciones y la sesión del cabildo son dramatizaciones.

| Caso y lugar | Operación histórica | Recuperación tras error |
|---|---|---|
| 1. El rey está preso, muelle | Separar antecedente, detonante y consecuencia | Izar los banderines en la secuencia pertinente |
| 2. Dos actas, dos rumbos, imprenta | Contrastar la voz y el alcance de cada acta | Sellar cada fragmento con su fecha y procedencia |
| 3. El camino a Boyacá, puente | Ordenar la marcha relacionando tiempo y territorio | Construir un puente con las etapas de la campaña |
| 4. Las dos orillas, Mamatoco | Inferir intereses sin generalizar lealtades | Llevar mensajes a la orilla que representa su postura |
| 5. ¿Libres todos?, archivo | Reconocer cambios, continuidades y sujetos afectados | Ajustar el reloj de las leyes |
| 6. El cabildo de las voces | Refutar afirmaciones y argumentar con pruebas | Recuperar la habilidad asociada a la objeción fallida |

Sugerencia para tres sesiones en el primer periodo de 2027. En la primera, aplique el diagnóstico individual y aborde los casos 1 y 2. En la segunda, reconstruyan las rutas y comparen las voces de Mamatoco en parejas. En la tercera, trabajen el archivo, el cabildo, el cierre individual y la encuesta opcional. Ajuste la duración después de la prueba piloto.

### Registro e interpretación

El CSV usa UTF-8 y punto y coma como separador. Solicite una sola exportación final por estudiante. Mantenga los archivos en el espacio institucional autorizado. El prototipo trabaja localmente y no envía registros a servicios externos.

- **pre y post** guardan las elecciones originales, sin pistas ni reintentos durante la medición. Agrupe por grupo y apodo, compruebe cinco respuestas por momento y compare aciertos totales y por habilidad. No trate datos faltantes como errores.
- **link, question y cabildo** describen la selección de pruebas, las conclusiones y las objeciones. El intento 1 permite distinguir desempeño inicial de resolución tras apoyo.
- **minijuego** registra un reto completado y los errores dentro de esa ejecución. No contabiliza rondas abandonadas. La práctica libre posterior no modifica la medición.
- **alegato** conserva dos evidencias y la explicación. El umbral de ocho palabras solo verifica que se haya escrito una respuesta. Para cada criterio asigne 0 si está ausente, 1 si se menciona y 2 si se explica con precisión. Los tres criterios son contraste de intereses, uso de las pruebas y relación entre Santa Marta, tiempo y cambio. Conviene que dos docentes comparen su valoración de una muestra.
- **percepción** registra las respuestas voluntarias de 1 a 5. Las opciones omitidas y «no aplica» se excluyen del cálculo. Presente esta información separada del aprendizaje.

**Pendiente de validación docente y de pilotaje.** Revise legibilidad, equivalencia de las dos formas, distractores, trazabilidad de las fuentes y pertinencia de la rúbrica. Con un ítem por habilidad el resultado individual es orientativo. Una diferencia entre entrada y salida no permite por sí sola inferir causalidad. El grupo de estudiantes y su institución no se incorporan al código.

## Fuentes y mantenimiento

El museo reúne enlaces a las actas de Santafé y Cartagena, el Museo de la Independencia, la Biblioteca Nacional, la Gobernación de Boyacá, el Museo Nacional, Banrepcultural, los estudios de Joaquín Viloria de la Hoz, Historia y Sociedad y la ley de 1851. Las fichas distinguen fragmentos de documentos, resúmenes y personajes inventados. El croquis, la alforja, las monedas y el libro de a bordo son utilería narrativa.

- `historia.js` contiene casos, respuestas, tres objeciones y fuentes enlazadas por ficha.
- `motor.js` reutiliza el motor 3D del proyecto, su carrusel y el camino de la V6, sin importar sus encuestas o el registro remoto. `bahia.js` relaciona las 27 estaciones con la investigación. El botón de menú permite reducir el movimiento. Si no hay WebGL 2 se usan vistas fijas del mismo paisaje y el selector de estaciones permanece disponible.
- `material.js` contiene vistas de los personajes, paisajes y objetos. `gabinete.js` contiene las mesas y las miradas de los personajes. La instalación web usa los modelos y los iconos de `../ruta-libertad/`. Conserve esa carpeta en su ubicación al empaquetar o servir la aplicación.
- `juego.js` contiene el avance y los diálogos. `taller.js` controla las reparaciones. `registro.js` contiene las dos mediciones, encuesta, rúbrica orientativa y exportación.
- `puerto.css` recupera la interfaz de la versión 6. Las fuentes Nunito y Baloo 2 se distribuyen con las licencias de `FUENTES.txt`.
- Para probar los recorridos use `python3 v7/qa/prueba.py` con Playwright y Chromium disponibles. La variable opcional `CHROME` permite elegir un ejecutable local. También puede pasar al programa la URL de la copia autónoma. La prueba usa el modo ligero por defecto. Use GL=1 para probar WebGL en Chromium con SwiftShader.

Esta rama conserva la edición 6, su creador, las aventuras de plataformas y sus recursos en las rutas previas. La v7 es una edición de investigación autónoma. No importa partidas anteriores, no sincroniza con la hoja de Google ni modifica los proyectos del creador de la v6.
