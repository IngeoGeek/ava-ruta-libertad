# Ruta de la Libertad · Expedición

Esta edición para grados 6.º a 8.º abre en séptimo. Conserva las 29 estaciones del ambiente de Independencia de Colombia y añade seis retos de interpretación. La aventura y el creador están juntos en [salida](salida/). Se pueden descargar y abrir en un navegador sin instalar dependencias. Para pasar de una pantalla a la otra, conserva los dos archivos en la misma carpeta.

## Recorrido de prueba

1. Abre **salida/index.html** y elige **Iniciar misión**. El primer desafío pide interpretar un fragmento del acta de Santafé. Prueba una respuesta equivocada para ver la pista y corrígela para obtener el sello.
2. En **Bitácora**, escribe qué parte de la fuente respalda tu conclusión. Descarga las notas. Los sellos y las notas complementan las estaciones y se guardan por separado del puntaje.
3. Pulsa **Grado 7.º** en el mapa para comparar las adaptaciones de práctica. El avance se mantiene por separado para cada grado.
4. Entra en **Docentes → Abrir el creador**. También puedes abrir **salida/docente.html** directamente. La vista previa usa un registro independiente.
5. En **Mi proyecto**, ajusta el grado y el acceso libre o en orden. **Retos de pistas** permite editar la evidencia, las opciones y la devolución por grado. **Módulos y estaciones** permite cambiar los juegos y sus contenidos.
6. Guarda un archivo de proyecto para seguir editando. **Preparar entrega** revisa el contenido y exporta una copia para estudiantes. La edición de un proyecto cambia la vista previa y las nuevas exportaciones. El ejemplo que venía incluido conserva su contenido.
7. Para explorar otra asignatura, abre **Plantillas → El viaje del agua**. Para diseñar una desde cero, abre **Nuevo**. Guarda el proyecto actual antes de cambiar de plantilla.

## Uso en clase

| Grado | Tarea del primer reto | Apoyo en la práctica |
| --- | --- | --- |
| 6.º | Identificar quién asumió el gobierno | Pista a la vista y 15 s extra por pregunta cronometrada |
| 7.º | Elegir un titular compatible con el acta | Pista a pedido y 5 s extra |
| 8.º | Identificar los límites de la fuente | Contraste de perspectivas con los tiempos de base |

Los ajustes de tiempo de los juegos cronometrados se limitan a 40 segundos. Las seis preguntas nuevas de cada grado son actividades formativas. Las tres encuestas y las 29 estaciones de la plantilla se conservan. El mapa es un tablero narrativo con paisajes ilustrados. Para trabajar distancias o posiciones geográficas, utiliza cartografía de referencia.

**Propuesta para una sesión de 45 minutos.** En modo práctica, usa el acceso libre para trabajar una misión concreta. Dedica 5 minutos a observar la ilustración, 10 a leer la evidencia y contrastar titulares en parejas, 15 a la lectura y la clasificación de causas, 10 a redactar una conclusión y 5 a compartirla. Revisa si cada pareja distingue el acontecimiento de su interpretación y si sustenta lo dicho con una frase de la fuente.

**Para la investigación**, configura esa modalidad en el creador y distribuye su exportación desde el inicio. La prueba inicial bloquea los materiales y las pistas hasta que se entrega. Usar primero la práctica puede influir en el diagnóstico. El equipo docente debe validar los textos, distractores e instrumentos para la población real antes de aplicar la propuesta de la tesis.

## Datos y límites

- La muestra arranca en práctica, sin hoja conectada, sin credenciales de la tesis y con la visita rápida habilitada. En visita rápida se comparte el avance del visitante dentro del mismo navegador y grado. Para un curso, desactiva esa opción y define códigos y apodos antes de exportar.
- El panel local de demostración se entrega sin PIN. Configura el acceso antes de recoger registros. Un PIN en un HTML descargable funciona como barrera de interfaz. Cualquier persona con el archivo puede inspeccionar su contenido. No incluyas información privada.
- El almacenamiento depende del navegador, el origen y sus permisos. El modo privado o borrar datos puede eliminar el progreso. La bitácora se descarga en texto. El registro de actividades se puede exportar en CSV. Haz copias del proyecto con **Guardar proyecto**.
- La Ruta distribuida incorpora cinco videos. La plantilla ligera del creador usa las presentaciones narradas incluidas en el proyecto de origen. Permite cargar recursos propios. Enlaces externos y envío a una hoja configurada necesitan conexión.
- El recorrido completo se verificó en el modo ligero de navegador, con datos ficticios, hasta el certificado. Se revisaron anchos móviles simulados de 320, 360 y 390 px y una vista de escritorio. Quedan pendientes las pruebas en teléfonos físicos, WebGL, realidad aumentada, lector de pantalla y sincronización con una hoja real.

## Archivos y reproducción

La base es la revisión `dd4becd1bea04af7c5e92356971e831f62382f63`. Esta rama agrega únicamente la carpeta `expedicion/`. El adaptador consume las copias del motor y las fuentes que ya distribuye el repositorio. Comprueba la huella del creador de base y detiene la compilación si cambia. Una actualización del motor requiere revisar ese adaptador.

Desde la raíz del repositorio y con Python 3.9 o posterior, ejecuta

```sh
python expedicion/construir.py
python expedicion/portatil.py
```

El primer comando regenera los dos archivos de `salida/`. El segundo produce `expedicion/Ruta_de_la_Libertad_Expedicion.html`, con el mapa y el editor en un archivo. Para ejecutar las pruebas, sirve solo esta carpeta en un origen de desarrollo limpio, por ejemplo con `python -m http.server 8091 --bind 127.0.0.1 --directory expedicion`. Abre los siguientes archivos desde ese servidor.

- [Pruebas de editor y grados](pruebas/editor.html) comprueba exportación, retos, aislamiento del diagnóstico, tipos de actividad y navegación.
- [Recorrido completo](pruebas/recorrido.html) adapta las pruebas de la Ruta a la nueva interfaz y trabaja con un perfil ficticio en modo ligero. Al finalizar debe mostrar 29 estaciones y certificado.
- [Composición móvil](pruebas/movil.html) presenta tres anchos simultáneos para revisión visual.

La base pedagógica y el motor corresponden al equipo del proyecto Ruta de la Libertad de la Universidad de Cartagena. La nueva versión incorpora una ilustración de paisaje, un cóndor guía y seis escenas generadas para esta propuesta. Son interpretaciones visuales. Las fuentes históricas de los retos se identifican en el texto de cada una.

