-- Máquina de estados por estudiante. Las claves nunca salen del servidor.
local D = require(script.Parent:WaitForChild("Archivo"))
local M = {}
local function perm(n)
 local a={}
 for i=1,n do a[i]=i end
 for i=n,2,-1 do local j=math.random(i);a[j],a[i]=a[i],a[j] end
 return a
end
local function set(s,phase)
 s.phase=phase
 s.feedback=""
 s.order=nil
end
function M.new()
 return {phase="home",m=1,read={},total=0,pre={},post={},court=1,tries=0,misses=0,repaired=0,
  inspected={},feedback="",wrongMini=0,history={},mode="",role=1,revision=0}
end
local jobs={"Investigador","Historiador","Explorador","Vocero"}
local roles={"Examina qué objeto sirve como prueba.","Compara las fechas antes de sacar conclusiones.","Ubica las dos orillas y guía a tu grupo.","Prepara una explicación con dos pruebas."}
local games={
 {"Las señales del muelle","Iza los banderines en orden. Identifica la causa anterior, el detonante y el resultado político.",
 {"El rey pierde el trono","Disputa por el florero","Se forma una junta","Victoria en Boyacá","Ley de abolición"},
 {"Primero ocurrió en España en 1808.","Busca la chispa que reunió al mercado en 1810.","¿Qué gobierno nació al final de la jornada?"}},
 {"La imprenta","Pon el sello de origen a cada fragmento.",{"Santafé • 1810","Cartagena • 1811"},
 {{"«siempre que venga a reinar entre nosotros»",1},{"«Estado libre, soberano e independiente»",2},{"La junta deja abierta la vuelta del rey.",1},{"La provincia se declara independiente.",2}}},
 {"El puente del tiempo","Construye el paso sobre el río. Coloca cada tablón según el orden de la campaña de 1819.",
 {"Salida de los Llanos","Cruce de Pisba","Pantano de Vargas","Puente de Boyacá"},
 {"Comienza en las tierras bajas.","La montaña se cruza antes del combate de julio.","Vargas ocurrió el 25 de julio.","Busca la victoria del 7 de agosto."}},
 {"La balsa de dos orillas","Entrega el mensaje en la orilla que corresponde a cada voz recreada.",{"Corona","República"},
 {{"Quiero que regrese el monarca.",1},{"Defiendo un gobierno sin rey.",2},{"Creo que la autoridad del rey protegerá nuestras tierras.",1},{"Prefiero una república con autoridades propias.",2}}},
 {"El reloj del archivo","Ajusta el año y fija cada ley en su lugar. Una ley puede aprobarse antes de entrar en vigor.",
 {1820,1821,1823,1851,1852},{{"Libertad de vientres",2},{"Se aprueba la abolición",4},{"Rige la abolición general",5}}}
}
local function bad(s,id,hint)
 s.misses+=1
 s.resume=s.phase
 s.game=id
 s.help=hint
 s.step=1
 s.dial=3
 s.deck=perm(#games[id][4])
 s.tiles=perm(#games[id][3])
 set(s,"miss")
end
local function applyGame(s,i)
 local id=s.game
 local game=games[id]
 local step=s.step
 local correct=false
 if id==1 or id==3 then
  if s.tiles[i]<step then return end
  correct=s.tiles[i]==step
 elseif id==2 or id==4 then
  correct=game[4][s.deck[step]][2]==i
 else
  if i<3 then s.dial=math.clamp(s.dial+(i==1 and -1 or 1),1,5);s.feedback="";return end
  correct=game[4][step][2]==s.dial
 end
 if not correct then
  s.wrongMini+=1
  if id==1 or id==3 then s.feedback=game[4][step]
  elseif id==2 then s.feedback="Si se admite el regreso del rey, la provincia aún no declara la ruptura."
  elseif id==4 then s.feedback="Mira qué autoridad defiende la persona que habla."
  else s.feedback=({"Un año después de Ciénaga.","Treinta años después de 1821.","Un año después de aprobarse la ley."})[step] end
  return
 end
 s.step+=1
 if s.step>#game[4] then
  s.repaired+=1
  set(s,"again")
 else s.feedback="¡Bien! Continúa con la siguiente pieza." end
end
local function ids(m)
 return {3*m-2,3*m-1,3*m}
end
function M.targets(s)
 local out={}
 if s.phase=="search" then
  for _,k in ipairs(ids(s.m)) do if not s.read[k] then table.insert(out,k) end end
 elseif s.phase=="walk" then table.insert(out,16) end
 return out
end
function M.examine(s,k)
 if not table.find(M.targets(s),k) then return false end
 if k==16 then set(s,"hearing")
 else
  s.k=k
  local c=D.casos[s.m]
  if k==3*s.m-3+c.mesa and not s.inspected[s.m] then set(s,"object")
  else set(s,"clue") end
 end
 return true
end
local function choices(v,labels,order)
 for _,i in ipairs(order) do table.insert(v.opts,labels[i]) end
end
local function proofChoices(v,s,keys)
 s.order=s.order or perm(#keys)
 for _,i in ipairs(s.order) do table.insert(v.opts,D.pruebas[keys[i]].titulo) end
end
local function textProof(k)
 local p=D.pruebas[k]
 return p.tipo.."  •  "..p.titulo.."\n"..p.texto.."\nFuente: "..p.fuente
end
function M.view(s)
 local p=s.phase
 local c=D.casos[s.m]
 local finished=p=="done" or p=="review" or p=="confirm"
 local score=s.total*100+math.min(s.m-1+(p=="seal" and 1 or 0),5)*500+(s.court-1)*200+(finished and 400 or 0)
 local v={phase=p,caseNo=s.m,heading=c.titulo,tag="CASO "..s.m.." / 6   •   "..c.anio,body="",opts={},feedback=s.feedback,
   targets={},pages={},total=s.total,xp=score,role=jobs[s.role],revision=s.revision}
 for k=1,15 do if s.read[k] then table.insert(v.pages,{title=D.pruebas[k].titulo,body=textProof(k)}) end end
 for _,k in ipairs(M.targets(s)) do
  table.insert(v.targets,{id=k,name=k==16 and "Cabildo de las voces" or D.pruebas[k].lugar})
 end
 if p=="home" then
  v.tag="SANTA MARTA    •    GRADO 7.º    •    V9"
  v.heading="Ruta de la Libertad"
  v.body="Año 1810. Llega un barco con noticias de Santafé. Descubre con Colibrí y Kuntur qué pasó en la plaza y por qué las provincias tomaron caminos distintos.\n\nEn clase hay cinco preguntas al comienzo y cinco al final. Tu avance dura hasta salir de la partida."
  v.opts={"Jugar en clase","Explorar sin evaluación"}
 elseif p=="role" then
  v.tag="EXPEDIENTE SANTA MARTA"
  v.heading="Elige tu oficio"
  v.body="Puedes jugar por tu cuenta o repartir los oficios con tus compañeros. Cada quien guarda sus pruebas y responde por separado."
  for j=1,4 do v.opts[j]=jobs[j].."  ·  "..roles[j] end
 elseif p=="pre" or p=="post" then
  local n=#s[p]+1
  local it=D.test[p][n]
  v.tag=(p=="pre" and "ANTES" or "DESPUÉS").."   •   "..n.." / 5"
  v.heading="Tu interpretación"
  v.body=it[1]
  v.opts=it[2]
  v.pages={}
 elseif p=="brief" then
  v.body=c.inicio.."\n\n"..jobs[s.role].." • "..roles[s.role]
  if s.m==1 then
   v.body=v.body.."\n\nCruza la pasarela hacia la torre. Busca el cofre azul y pulsa E o Examinar. Camina con WASD o con el control táctil."
  end
  v.opts={s.m==6 and "Ir al cabildo" or "Buscar las tres pistas"}
 elseif p=="search" or p=="walk" then
  v.body=s.m==6 and "Ve al cabildo al norte de la plaza." or "Acércate a los números dorados y examina cada pista."
 elseif p=="object" then
  v.tag="MESA DE INVESTIGACIÓN"
  v.heading=c.examen
  v.body=c.tarea
  for _,o in ipairs(c.objetos) do table.insert(v.opts,o[1]) end
 elseif p=="clue" then
  local a=D.pruebas[s.k]
  v.tag=a.tipo
  v.heading=a.lugar
  v.body=a.texto.."\n\nFuente: "..a.fuente
  v.opts={"Guardar en la libreta"}
 elseif p=="link" then
  v.tag="CONTRASTA LAS PRUEBAS"
  v.body=c.link
  proofChoices(v,s,ids(s.m))
 elseif p=="conclude" then
  v.tag="DECIDE QUÉ PUBLICAR"
  v.body=c.pregunta
  s.order=s.order or perm(3)
  choices(v,c.opciones,s.order)
 elseif p=="seal" then
  v.tag="CASO RESUELTO   •   +500 XP"
  v.body=c.razones[c.clave].."\n\nPara conversar\n"..c.debate
  v.opts={"Seguir la ruta"}
 elseif p=="miss" then
  v.tag="KUNTUR   •   REVISIÓN"
  v.heading="Una pista no encaja"
  v.body=s.help.."\n\nResuelve el reto para volver a tu decisión. Todas tus pruebas siguen en la libreta."
  v.opts={"Jugar • "..games[s.game][1]}
 elseif p=="mini" then
  local g=games[s.game]
  v.tag="RETO   •   "..s.step.." / "..#g[4]
  v.heading=g[1]
  v.body=g[2]
  v.game=s.game
  v.step=s.step
  v.steps=#g[4]
  v.used={}
  if s.game==1 or s.game==3 then
   for j,k in ipairs(s.tiles) do
    table.insert(v.used,k<s.step)
    v.opts[j]=(k<s.step and k..". " or "")..g[3][k]
   end
  elseif s.game==5 then
   v.body=v.body.."\n\n"..g[4][s.step][1]
   v.opts={"−  Año anterior","+  Año siguiente","Fijar el año "..g[3][s.dial]}
   v.year=g[3][s.dial]
  else
   v.body=v.body.."\n\n"..g[4][s.deck[s.step]][1]
   v.opts=g[3]
  end
 elseif p=="again" then
  v.scene=s.game
  v.tag="RETO SUPERADO"
  v.heading=({"¡Señales izadas!","¡Actas selladas!","¡Puente completo!","¡Carga entregada!","¡Reloj ajustado!"})[s.game]
  v.body=({"La crisis comenzó antes de la disputa. La junta fue un resultado de la movilización.","Santafé contemplaba el regreso del rey. Cartagena declaró la ruptura en 1811.","Pisba precedió a Vargas y a Boyacá. La ruta se reconstruye combinando lugares y fechas.","Las personas podían defender posturas distintas según sus intereses y su territorio.","La libertad de vientres de 1821 tuvo límites. La abolición general empezó a regir en 1852."})[s.game].."\n\nUsa esta pista para revisar tu decisión."
  v.opts={"Reintentar la decisión"}
 elseif p=="hearing" then
  local a=D.audiencia[s.court]
  v.heading=a.persona.." declara"
  v.tag="CABILDO   •   OBJECIÓN "..s.court.." / 3"
  v.body=a.dice.."\n\n¿Qué prueba contradice esa afirmación?"
  proofChoices(v,s,a.ids)
 elseif p=="accepted" then
  v.tag="PRUEBA ADMITIDA   •   +200 XP"
  v.body=D.audiencia[s.court-1].explica
  v.opts={s.court>3 and "Preparar mi alegato" or "Oír la siguiente voz"}
 elseif p=="arg1" or p=="arg2" then
  v.tag="ALEGATO   •   PRUEBA "..(p=="arg1" and "1" or "2").." / 2"
  v.heading="¿Por qué no todos querían lo mismo?"
  v.body=p=="arg1" and "Escoge una prueba sobre Santa Marta para defender tu respuesta." or "Elige una segunda prueba de otro caso para contrastar."
  proofChoices(v,s,p=="arg1" and {10,11,12,13} or {1,3,5,6,9,14,15})
 elseif p=="arg3" then
  v.tag="ALEGATO   •   CONCLUSIÓN"
  v.heading="¿Qué defenderás ante el cabildo?"
  v.body="Tus pruebas: "..D.pruebas[s.one].titulo.." y "..D.pruebas[s.two].titulo..". Elige una interpretación y explica en voz alta cómo la respaldan."
  v.opts={"Las lealtades dependían de los intereses y del territorio.","La ruptura política y los derechos cambiaron a ritmos distintos.","Los hechos de una ciudad no explican por sí solos a todas las provincias."}
 elseif p=="oral" then
  v.tag="CABILDO   •   TU TURNO"
  v.heading="Defiende tu argumento"
  v.body=s.thesis.."\n\n1. "..textProof(s.one).."\n\n2. "..textProof(s.two).."\n\nExplica en clase qué aporta cada prueba. Tu docente valora la explicación oral."
  v.opts={"Presenté mi argumento"}
 elseif p=="done" then
  v.heading="¡El cabildo escuchó tu voz!"
  v.tag="RUTA COMPLETA   •   6 CASOS"
  v.body="5000 XP   •   15 pistas   •   3 objeciones   •   "..s.repaired.." retos superados\n\n"..s.thesis.."\n"..D.pruebas[s.one].titulo.." + "..D.pruebas[s.two].titulo
  if s.mode=="clase" then
   local a,b=0,0
   for j=1,5 do
    local x,y=s.pre[j]==D.test.pre[j][3] and 1 or 0,s.post[j]==D.test.post[j][3] and 1 or 0
    a+=x;b+=y
    v.body=v.body.."\n"..D.casos[j].habilidad.."   "..x.." → "..y
   end
   v.body="Inicio "..a.."/5   •   Cierre "..b.."/5\n"..v.body.."\n\n1 = acierto. 0 = revisar. Una pregunta por habilidad. Muestra esta pantalla a tu docente antes de salir."
  end
  v.opts={"Volver a mi alegato","Jugar de nuevo"}
 elseif p=="review" then
  v.heading="Mi alegato"
  v.body=s.thesis.."\n\n"..textProof(s.one).."\n\n"..textProof(s.two)
  v.opts={"Ver balance"}
 elseif p=="confirm" then
  v.heading="¿Abrir otra partida?"
  v.body="Se borrarán las respuestas y los resultados de esta sesión."
  v.opts={"Conservar mi partida","Reiniciar"}
 end
 return v
end
function M.pick(s,i)
 local p=s.phase
 local v=M.view(s)
 if type(i)~="number" or not v.opts[i] then return false end
 local c=D.casos[s.m]
 if p=="home" then
  s.mode=i==1 and "clase" or "libre";set(s,"role")
 elseif p=="role" then
  s.role=i;set(s,s.mode=="clase" and "pre" or "brief")
 elseif p=="pre" or p=="post" then
  table.insert(s[p],i)
  if #s[p]==5 then set(s,p=="pre" and "brief" or "done") end
 elseif p=="brief" then set(s,s.m==6 and "walk" or "search")
 elseif p=="object" then
  if i==c.correcto then
   s.inspected[s.m]=true;set(s,"clue");s.feedback=c.objetos[i][2]
  else bad(s,s.m,c.objetos[i][2]) end
 elseif p=="clue" then
  if not s.read[s.k] then s.read[s.k]=true;s.total+=1 end
  set(s,s.total==s.m*3 and "link" or "search")
 elseif p=="link" or p=="conclude" or p=="hearing" then
  local k=s.order[i]
  s.tries+=1
  table.insert(s.history,{case=s.m,phase=p,option=k,objection=s.court})
  if p=="link" then
   if k==c.elegir then set(s,"conclude") else bad(s,s.m,c.pista) end
  elseif p=="conclude" then
   if k==c.clave then set(s,"seal") else bad(s,s.m,c.razones[k]) end
  else
   local a=D.audiencia[s.court]
   if a.ids[k]==a.solucion then s.court+=1;set(s,"accepted")
   else bad(s,a.juego,"Busca un documento o una fecha que contradiga directamente esa frase.") end
  end
 elseif p=="seal" then s.m+=1;set(s,"brief")
 elseif p=="miss" then set(s,"mini")
 elseif p=="mini" then applyGame(s,i)
 elseif p=="again" then set(s,s.resume)
 elseif p=="accepted" then set(s,s.court>3 and "arg1" or "hearing")
 elseif p=="arg1" then s.one=({10,11,12,13})[s.order[i]];set(s,"arg2")
 elseif p=="arg2" then s.two=({1,3,5,6,9,14,15})[s.order[i]];set(s,"arg3")
 elseif p=="arg3" then s.thesis=v.opts[i];set(s,"oral")
 elseif p=="oral" then set(s,s.mode=="clase" and "post" or "done")
 elseif p=="done" then set(s,i==1 and "review" or "confirm")
 elseif p=="review" then set(s,"done")
 elseif p=="confirm" then
  if i==1 then set(s,"done") else
   local r=s.revision;table.clear(s)
   for k,val in pairs(M.new()) do s[k]=val end
   s.revision=r
  end
 else return false end
 return true
end
return M
