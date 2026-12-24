# Cómo abrir, editar y probar la V9

[Volver a la V9](../README.md) · [Guía docente](GUIA_DOCENTE.md) · [Galería](Ruta_de_la_Libertad_V9_Galeria.pdf)

## Roblox Studio

Descarga [Ruta_de_la_Libertad_V9.rbxl](../roblox/Ruta_de_la_Libertad_V9.rbxl) y ábrelo como archivo local en Studio. Inicia una prueba con jugador para ver la interfaz. El lugar ya contiene el escenario, las estaciones y los cuatro scripts. Si agregas otra copia de los scripts, se duplicarán los controladores.

**Controles.** Muévete con WASD o el control táctil. Acércate a una señal y pulsa **E** o **Examinar**. Usa **B** o **Libreta** para consultar las pruebas guardadas. Durante la búsqueda, **Cambiar pista** selecciona otro objetivo y **Guía → Volver al muelle** permite reorientarse.

### Código editable

Las fuentes de esta rama se extrajeron directamente del archivo de Roblox. Son copias de referencia. Para aplicar cambios, abre la instancia que corresponda en el explorador de Studio, actualiza su código, guarda el lugar y mantén las copias del repositorio sincronizadas.

| Instancia en Studio | Archivo de la rama | Función |
|---|---|---|
| ServerScriptService → Archivo | [Archivo.luau](../roblox/src/ServerScriptService/Archivo.luau) | Casos, procedencia de las pruebas, objeciones y preguntas de entrada y salida. |
| ServerScriptService → Reglas | [Reglas.luau](../roblox/src/ServerScriptService/Reglas.luau) | Decisiones, retos, libreta, experiencia y balance de cada participante. |
| ServerScriptService → Director | [Director.server.luau](../roblox/src/ServerScriptService/Director.server.luau) | Sesiones, comprobación de cercanía y avisos entre jugadores. |
| StarterPlayer → StarterPlayerScripts → Aventura | [Aventura.client.luau](../roblox/src/StarterPlayer/StarterPlayerScripts/Aventura.client.luau) | Interfaz, controles, cámara y cambios visuales en los retos. |

El evento remoto se llama `ReplicatedStorage.Expedicion`. Los puntos de búsqueda están en `Workspace.Estaciones`, de `P01` a `P15`, y el cabildo en `P16`. El servidor conserva una sesión por jugador en memoria. Al desconectarse, el jugador pierde el avance. Los avisos azules del grupo indican visitas a una pista todavía pendiente para quien recibe el aviso.

## Blender

Abre [Ruta_de_la_Libertad_V9.blend](../blender/Ruta_de_la_Libertad_V9.blend). La maqueta se comprobó con Blender 4.3.2. Contiene 7.413 objetos de malla. Para cambiar la vista, sitúa la línea de tiempo en el fotograma indicado y pulsa **F12** para renderizar.

| Fotograma | Cámara |
|---|---|
| 1 | El baluarte del correo |
| 21 | Colibrí y Kuntur |
| 41 | La villa y sus dos orillas |
| 61 | El cabildo de las voces |
| 81 | Cruce del Manzanares |
| 101 | Plaza Mayor |

Las piezas de los minijuegos aparecen completas en la maqueta. Los biseles, la iluminación y la profundidad de campo se ajustaron en Blender. Los cambios de la escena y del lugar de Roblox son independientes.

## Estado de la verificación

La revisión previa incluyó simulaciones de la lógica de juego y del intercambio entre dos estudiantes. En la preparación de esta rama se leyeron los scripts del archivo de Roblox, se abrió la escena de Blender y se revisaron las 16 páginas de la galería. Las páginas 1 a 6 son renders y las páginas 7 a 16 presentan simulaciones de la interfaz.

### Pruebas pendientes en Roblox Studio

- [ ] Iniciar una partida individual, elegir oficio y llegar al cofre azul desde el muelle.
- [ ] Reunir tres pruebas en cada caso y comprobar que al cerrar la libreta se conserva la selección.
- [ ] Provocar un error en cada uno de los cinco casos, completar su reto y comprobar que se regresa a la decisión pendiente.
- [ ] Abrir una prueba con dos jugadores. Comprobar que una visita produce una señal para el compañero que busca la misma pista y que las libretas siguen siendo individuales.
- [ ] Resolver tres objeciones, elegir dos pruebas, presentar el alegato y revisar el balance de clase.
- [ ] Probar el modo de exploración y verificar que se omiten los cuestionarios de entrada y salida.
- [ ] Revisar legibilidad, desplazamiento y controles en pantalla táctil, en orientación vertical y horizontal.

Para verificar la integridad de una descarga en un sistema con GNU Coreutils, ejecuta `sha256sum -c SHA256SUMS.txt` desde la carpeta `v9`. La lista cubre los seis archivos de la entrega y las cuatro copias del código Luau.
