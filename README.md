# Ruta de la Libertad · AVA gamificado (MRDAE)

Ambiente virtual de aprendizaje gamificado sobre la Independencia de Colombia para grado 8.º, y el creador con que cualquier docente puede hacer el suyo sin programar.

| Carpeta | Qué es | Enlace (una vez activo Pages) |
|---|---|---|
| `ruta-libertad/` | Ambiente para estudiantes, instalable en el celular y usable sin internet | https://ingeogeek.github.io/ava-ruta-libertad/ruta-libertad/ |
| `creador/` | Aplicativo maestro para docentes (crear, adaptar y empaquetar ambientes) | https://ingeogeek.github.io/ava-ruta-libertad/creador/ |
| `descargas/` | Proyecto `.json` de la Ruta, versiones de un solo archivo y código de la hoja (Apps Script) | |

## Contenido de la Ruta (versión 3)

Seis módulos y 29 estaciones: la crisis de 1808 y el 20 de julio; Patria Boba, Cartagena y Reconquista; la Campaña Libertadora de 1819; otras voces de la independencia (Santa Marta y los pueblos indígenas, Pedro Romero y los lanceros de Getsemaní, Policarpa Salavarrieta y Antonia Santos); después de Boyacá, qué cambió y qué siguió igual; y el cierre de la ruta.

Cada módulo termina con una estación de cierre: una cápsula de resumen en video (con la opción de verla como presentación narrada), tarjetas con las ideas clave, un repaso de las preguntas que el estudiante falló en ese módulo y una pregunta para pensar sin respuesta única, que llega al registro de la docente. Las preguntas se etiquetan con los conceptos del pensamiento histórico de Seixas y Morton (2013): cerca del 57 % pide interpretar fragmentos de fuentes, causas, cambios y perspectivas, y todas traen una explicación de la respuesta. Las preguntas están pendientes de validación por la licenciada del equipo.

## Compartir un ambiente con los estudiantes

En el creador, pestaña **Empaquetar**, el botón **Compartir ambiente** arma todo en un solo archivo y abre el menú de compartir del celular (WhatsApp, Bluetooth, correo o Drive). Donde el equipo no permite compartir archivos, el archivo se descarga y el creador muestra cómo enviarlo. El estudiante lo abre en Chrome y funciona sin internet. El ZIP instalable sigue disponible para publicarlo en una página como esta.

## Personajes

Además de los personajes de la Independencia, el creador trae una galería con personajes de las regiones de Colombia (campesino del Caribe con sombrero vueltiao, campesina boyacense con ruana, arriero paisa con poncho y carriel, llanero, pescadora del Pacífico, tiplero del altiplano, minero) y de la escuela y los oficios. Cada personaje se puede editar: sombrero, ruana (llanera o boyacense), prenda, objeto y colores. También hay un botón para crear personajes al azar.

## Activar la página

Settings → Pages → *Deploy from a branch* → `main` → `/ (root)` → Save. En uno o dos minutos queda en https://ingeogeek.github.io/ava-ruta-libertad/

## Datos

Los estudiantes entran con el código del grupo y un apodo; no se piden datos personales (Ley 1581 de 2012). El registro de uso y progreso se guarda en el celular y se envía a la hoja de Google del docente cuando hay conexión.

## Actualizar

Las dos aplicaciones usan un service worker con caché versionada: al subir una versión nueva, basta con abrirlas una vez con internet.
