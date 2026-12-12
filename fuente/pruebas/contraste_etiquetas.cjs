// Comprueba que tintaSobre da contraste >= 4.5 en todos los colores de tipo del creador y del motor
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..','..');
function sacar(f){const s=fs.readFileSync(f,'utf8');const i=s.indexOf('function tintaSobre');const j=s.indexOf('}\n',i);return s.slice(i,j+1);}
const L=h=>{const n=parseInt(h.slice(1),16);const lin=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*lin((n>>16)&255)+0.7152*lin((n>>8)&255)+0.0722*lin(n&255)};
const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
let fallos=0;
for (const f of ['fuente/creador/src/creador.js','fuente/motor/src/main.js'].map(x=>path.join(R,x))){
  const t=eval('('+sacar(f)+')'); const src=fs.readFileSync(f,'utf8');
  const cols=[...new Set([...src.matchAll(/(?:c|css): '(#[0-9A-F]{6})'/gi)].map(m=>m[1]))].concat(['#FF5FA2','#888888','#FFC83D','#9B5DE5']);
  for(const c of cols){const k=t(c);const r=cr(c,k);if(r<4.5){fallos++;console.log('FALLA',f,c,k,r.toFixed(2));} else console.log('ok',c,k,r.toFixed(2));}
}
console.log(fallos?'FALLOS '+fallos:'TODO OK');process.exit(fallos?1:0);
