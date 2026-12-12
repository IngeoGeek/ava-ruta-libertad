# Ruta de la Libertad · AVA gamificado (MRDAE)

Ambiente virtual de aprendizaje gamificado sobre la Independencia de la Nueva Granada (1810–1819) para grado 8.º, y el creador con que cualquier docente puede hacer el suyo sin programar.

| Carpeta | Qué es | Enlace (una vez activo Pages) |
|---|---|---|
| `ruta-libertad/` | Ambiente para estudiantes, instalable en el celular y usable sin internet | https://ingeogeek.github.io/ava-ruta-libertad/ruta-libertad/ |
| `creador/` | Aplicativo maestro para docentes (crear, adaptar y empaquetar ambientes) | https://ingeogeek.github.io/ava-ruta-libertad/creador/ |
| `descargas/` | Proyecto `.json` de la Ruta, versiones de un solo archivo y código de la hoja (Apps Script) | |

## Activar la página

Settings → Pages → *Deploy from a branch* → `main` → `/ (root)` → Save. En uno o dos minutos queda en https://ingeogeek.github.io/ava-ruta-libertad/

## Datos

Los estudiantes entran con el código del grupo y un apodo; no se piden datos personales (Ley 1581 de 2012). El registro de uso y progreso se guarda en el celular y se envía a la hoja de Google del docente cuando hay conexión.

## Actualizar

Las dos aplicaciones usan un service worker con caché versionada: al subir una versión nueva, basta con abrirlas una vez con internet.
