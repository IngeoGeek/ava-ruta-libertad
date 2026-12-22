"""Empaqueta la aplicación y los modelos originales de la V6. No requiere red."""
import base64
import json
from pathlib import Path
import re
from sys import argv

base = Path(__file__).resolve().parent
def read(name):
    return (base / name).read_text(encoding='utf-8')

page = re.sub('<link rel="(icon|manifest)"[^>]+>', '', read('index.html'))
page = page.replace('<link rel="stylesheet" href="puerto.css">', '<style>\n'+read('puerto.css')+'\n</style>')
page = re.sub(r'<script src="([^"]+)"></script>', lambda m:'<script>\n'+read(m[1])+'\n</script>', page)
assets = base.parent / 'ruta-libertad' / 'modelos'
modelos = {key:base64.b64encode((assets / (key+'.glb')).read_bytes()).decode('ascii')
           for key in ['santamarta','florero','sanfelipe','vargas','boyaca','plaza','quinta']}
page = page.replace('<!--MODELOS-->', '<script type="application/json" id="ava-modelos">'+json.dumps(modelos)+'</script>')
page = page.replace('</body>', '<!--\n'+read('FUENTES.txt').replace('--','—')+'\n-->\n</body>')
out = Path(argv[1]) if len(argv)>1 else base/'Ruta_de_la_Libertad_V7_3D.html'
out.write_text(page,encoding='utf-8')
print(out, out.stat().st_size)
