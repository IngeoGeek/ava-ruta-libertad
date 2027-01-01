# El taller de sonido

Con estas rutinas se arman los tres archivos de sonido del juego: `banda.ogg` (instrumentos), `fx.ogg` (efectos) y `amb.ogg` (ambientes). Solo hacen falta para cambiar un instrumento o un efecto. Para cambiar una melodía basta con editar `../juego/contenido/musica.js`.

## Qué se necesita

Python con numpy, scipy, soundfile y soxr; ffmpeg; Node, y Chrome con Playwright para las dos rutinas que tocan la música sin abrir el juego.

Las grabaciones originales se descargan en esta misma carpeta:

| Carpeta | De dónde | Licencia |
|---|---|---|
| `VCSL/` | github.com/sgossner/VCSL | CC0 |
| `VSCO-2-CE/` | github.com/sgossner/VSCO-2-CE | CC0 |
| `npm/` | Los paquetes de sonido que nombra `efectos.py` en sus primeras líneas, más `generaluser` para GeneralUser GS | CC0, y la licencia propia de GeneralUser GS |

## En qué orden

```
python3 banco.py 64        # instrumentos: recorta, afina, empareja y hace los bucles
python3 efectos.py 64      # efectos y ambientes
python3 calibra.py         # iguala el volumen de cada instrumento en ../juego/src/banda.js
python3 mezcla_temas.py    # equilibra cada tema en ../juego/contenido/musica.js
node lint.mjs              # revisa que los compases cuadren y avisa de notas que chocan con el acorde
node toca.mjs fiesta 30    # toca un tema y lo guarda en un archivo para oírlo
node escena.mjs partida.wav   # toca una partida de mentiras: música, efectos y voces con su volumen real
python3 mide.py partida.wav   # volumen y reparto de graves y agudos
```

Los archivos quedan en `pack/`. Se copian a `../juego/voces/` y su índice se pega en `../juego/contenido/sonidos.js`.
