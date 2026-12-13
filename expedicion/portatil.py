from pathlib import Path
import base64
root=Path(__file__).resolve().parent/'salida'
doc=(root/'docente.html').read_bytes()
s=(root/'index.html').read_text()
insert="""<div id="docWorkspace" hidden style="position:fixed;inset:0;z-index:1000;background:#fff;display:flex;flex-direction:column">
<div style="display:flex;align-items:center;gap:10px;padding:6px 14px;background:#e6f1ff"><button id="returnToMap" style="border:none;background:none;font:800 15px Nunito;color:#164a7e;padding:6px">‹ Volver al mapa</button></div>
<iframe id="embedDoc" title="Creador docente" style="border:0;width:100%;flex:1"></iframe>
</div>
<script>
(()=>{
const holder=document.querySelector('#docWorkspace'),screen=document.querySelector('#embedDoc'),app=document.querySelector('#exp');
document.addEventListener('click',e=>{
 if(!e.target.closest('#openEditor'))return;
 e.preventDefault();document.querySelector('#expDialog').close();holder.hidden=false;app.inert=true;
 if(!screen.hasAttribute('srcdoc'))screen.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('@DOC@'),x=>x.charCodeAt(0)));
 document.getElementById('returnToMap').focus()
});
document.querySelector('#returnToMap').onclick=()=>{holder.hidden=true;app.inert=false;app.querySelector('.teachers')?.focus()};
})();
</script>"""
s=s.replace('</body>',insert.replace('@DOC@',base64.b64encode(doc).decode())+'</body>')
(root.parent/'Ruta_de_la_Libertad_Expedicion.html').write_text(s)
