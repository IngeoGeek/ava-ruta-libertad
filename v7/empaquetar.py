"""Construye una copia HTML autónoma sin CDN, peticiones de recursos ni instalación."""
from pathlib import Path
from sys import argv
import re
base=Path(__file__).resolve().parent
def read(f):return (base/f).read_text(encoding="utf-8")
page=read("index.html")
page=re.sub('<link rel="(icon|manifest)"[^>]+>', '',page)
page=page.replace('<link rel="stylesheet" href="puerto.css">', '<style>\n'+read('puerto.css')+'\n</style>')
page=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+read(m[1])+'\n</script>',page)
page=page.replace('</body>', '<!--\n'+read('FUENTES.txt').replace('--','—')+'\n-->\n</body>')
out=Path(argv[1]) if len(argv)>1 else base/'Ruta_de_la_Libertad_v7.html'
out.write_text(page,encoding="utf-8")
print(out,out.stat().st_size)
