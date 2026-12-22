# Versión 6: aprender jugando. Cada módulo abre con una aventura cuya regla es la idea histórica; la lectura viene después
# de jugar y varias pruebas de preguntas pasan a práctica libre. Uso: python3 tools/plantilla_v6.py -> plantillas/independencia.json
import json, os, subprocess, sys
AQ = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(AQ, '..', 'plantillas', 'independencia.json')
subprocess.run([sys.executable, os.path.join(AQ, 'plantilla_v5.py')], check=True, stdout=subprocess.DEVNULL)
C = json.load(open(OUT, encoding='utf-8')); E = {e['id']: e for m in C['modulos'] for e in m['estaciones']}; M = {m['id']: m for m in C['modulos']}
C['revision'] = 6
idea = lambda q, ok, bad, pista, ex: dict(q=q, ok=ok, bad=bad, pista=pista, ex=ex)
def av(id, nivel, titulo, insignia, regla, **k): return dict(id=id, tipo='aventura', nivel=nivel, titulo=titulo, insignia=insignia, regla=regla, **k)
Le = lambda t, ok, dice, quien, ex: dict(t=t, ok=ok, dice=dice, quien=quien, ex=ex)
a1 = av('a1', 'farol', 'El farol de la plaza', 'Guardián del farol', 'Prende el gran farol. Una chispa sola no basta: busca la leña.',
  inicio='Este farol reúne al pueblo. ¡Préndelo con la chispa!', lenos=[
   Le('El rey está preso', True, 'Napoleón se llevó preso al rey. ¿Ahora quién manda?', 'Vendedora', 'Sin rey, la gente se preguntó quién mandaba.'),
   Le('9 puestos frente a 36', True, '¡España tiene 36 puestos y toda América solo 9!', 'Criollo', 'Tener tan pocos representantes causó malestar.'),
   Le('Pedimos trato igual', True, 'Nacimos aquí y nos tratan como si valiéramos menos.', 'Artesano', 'El reclamo de igualdad venía de antes de 1810.'),
   Le('Morillo sitia Cartagena', False, 'Dicen que en 1815 vendrá un general con muchos barcos.', 'Soldado', 'eso pasó en 1815. No pudo causar lo de 1810.'),
   Le('La Constitución de Cúcuta', False, 'En 1821 tendremos una ley para toda la república.', 'Viajero', 'es de 1821. Es una consecuencia, no una causa.')],
  falla='La chispa se apaga. Sola no basta: le falta leña, y la leña son las causas.', exito='¡El farol prende! El pueblo se reúne y se forma la Junta.',
  cierre='La chispa sola se apagó. Con leña, prendió. El 20 de julio la pelea por el florero fue la chispa; las causas ya venían de antes.',
  idea=idea('En el juego, ¿por qué no prendió el farol al principio?', 'Porque una chispa necesita causas que ya existan', ['Porque el florero era muy pequeño', 'Porque faltaba que llegara Morillo'], 'Piensa en lo que tuviste que buscar antes de prenderlo.', 'Un hecho pequeño solo desata algo grande cuando hay causas detrás.'))
D = lambda id, corto, t, dice: dict(id=id, corto=corto, t=t, dice=dice)
Ru = lambda t, doc, pista, ex: dict(t=t, doc=doc, pista=pista, ex=ex)
a2 = av('a2', 'rumores', 'Cazador de rumores', 'Cazador de rumores', 'Lanza el documento que desmiente cada rumor. El papel equivocado los hace crecer.',
  inicio='Los rumores bloquean la ciudad. Solo un documento puede desarmarlos.', docs=[
   D('mem', 'Memorial 1809', 'Memorial de Camilo Torres, 1809', 'Un criollo pide el mismo trato que los españoles.'),
   D('sfe', 'Acta 1810', 'Acta de Santafé, 1810', 'La Junta gobierna, pero reconoce al rey Fernando VII.'),
   D('ctg', 'Acta 1811', 'Acta de Cartagena, 1811', 'Cartagena se declara Estado libre e independiente.')], rumores=[
   Ru('¡En 1810 Santafé echó al rey para siempre!', 'sfe', 'Busca lo que se firmó en Santafé.', 'El acta de 1810 todavía reconoce a Fernando VII.'),
   Ru('¡Cartagena nunca se declaró independiente!', 'ctg', 'Busca lo que se firmó en Cartagena.', 'En 1811 se declaró Estado libre, soberano e independiente.'),
   Ru('¡Los criollos no tenían ninguna queja!', 'mem', 'Busca a quien escribió una queja.', 'Camilo Torres reclamó: 9 representantes frente a 36.'),
   Ru('¡En 1812 Cartagena seguía obedeciendo al rey!', 'ctg', '¿Qué había firmado Cartagena un año antes?', 'Desde 1811 ya no obedecía al rey.'),
   Ru('¡En 1809 los criollos ya pedían separarse!', 'mem', '¿Qué pedía Camilo Torres?', 'En 1809 pedía igualdad, no separación.'),
   Ru('¡La Junta de Santafé no quería ningún rey!', 'sfe', 'Mira a quién nombraba el acta de Santafé.', 'Aceptaba a Fernando VII, si venía a gobernar aquí.')],
  puerta='¿Quién presionó a la Junta?', pueblo=['Yo salí a la calle con los artesanos.', 'En Getsemaní nos juntamos muchos.', 'Mi nombre no quedó en el acta.'],
  abre='Ningún papel lo contaba. Con la gente de Getsemaní, la puerta se abre.', exito='¡Sin rumores! Y con las voces que faltaban en los papeles.',
  cierre='Cada documento desarmó solo los rumores de los que habla. La última puerta no la abrió ningún papel: hubo que escuchar a la gente.',
  idea=idea('¿Qué mostró la última puerta?', 'Que los documentos no cuentan todo', ['Que los documentos siempre mienten', 'Que solo importan los que firmaron'], '¿Quién te ayudó a abrirla?', 'El acta no nombra a la gente de Getsemaní que presionó. Por eso se buscan más voces.'))
Pa = lambda antes, ok, no, pista, ex: dict(antes=antes, ok=ok, no=no, pista=pista, ex=ex)
a3 = av('a3', 'paramo', 'El paso de Pisba', 'Caminante del páramo', 'Sube el páramo antes de que te gane el frío. Solo aguanta la piedra de lo que pasó después.', companeros=[
   dict(n='Un llanero', t='Soy del llano. Nunca había sentido este frío.'), dict(n='Un soldado', t='Perdí los zapatos en el río. Sigo descalzo.'), dict(n='Una mujer de la tropa', t='Yo cocino y cuido a los heridos. También voy.')], pasos=[
   Pa('la Junta de Santafé', 'Cartagena se independiza', 'Batalla de Boyacá', 'La batalla fue mucho después, al final de esta campaña.', 'Cartagena se declaró independiente en 1811, un año después de la Junta.'),
   Pa('Cartagena se independiza', 'Morillo sitia Cartagena', 'Muere Bolívar', 'Bolívar todavía tenía mucho camino por delante.', 'En 1815 Morillo vino a recuperar lo que se había perdido.'),
   Pa('Morillo sitia Cartagena', 'Cruzan el páramo', 'La Junta de Santafé', 'La Junta fue el comienzo. Ya la pasaste.', 'En 1819 el ejército salió de los Llanos y subió por Pisba.'),
   Pa('cruzan el páramo', 'Pantano de Vargas', 'Constitución de Cúcuta', 'Para hacer una Constitución, primero había que ganar.', 'El 25 de julio de 1819, al bajar del páramo.'),
   Pa('Pantano de Vargas', 'Puente de Boyacá', 'Sitio de Cartagena', 'Ese sitio ya había pasado, en 1815.', 'El 7 de agosto de 1819 quedó abierto el camino a Santafé.')],
  exito='¡Cruzaron! El camino a Santafé quedó abierto.', cierre='Pisaste cada hecho en su orden y el camino aguantó. Y cuando otros te acompañaron, el frío avanzó más despacio.',
  idea=idea('¿Qué te mostró el frío del páramo?', 'Que la victoria costó esfuerzo de mucha gente', ['Que Bolívar ganó él solo', 'Que cruzar fue fácil y rápido'], '¿Qué cambió cuando ibas acompañado?', 'La campaña la hicieron llaneros, soldados y mujeres. Muchos nombres no se conocen.'))
a4 = av('a4', 'miradas', 'Dos miradas, un puerto', 'Quien mira con otros ojos', 'Hay caminos que solo se ven con los ojos del otro. Cambia de mirada para avanzar.', miradas=[
   dict(n='Rosa', dice='Soy de Mamatoco. Con el rey conservamos nuestro cacique.', r=['Conservar nuestro cacique', 'Pagar menos tributo', 'Decidir en nuestro pueblo', 'Que acabe la guerra'], muro='Cartagena nos quiere mandar', muroTxt='Para mí, esa ciudad es una pared. ¿Y para el otro?', fin='Yo quería que mi pueblo siguiera decidiendo.'),
   dict(n='Tomás', dice='Soy artesano. Quiero que nos gobernemos desde aquí.', r=['Gobernarnos desde aquí', 'Que nos escuchen', 'Tener nuestras leyes', 'Que acabe la guerra'], fin='Yo quería que nos escucharan. Los dos queríamos vivir mejor.')],
  cofre='El tributo bajó de 4 a 2 pesos', cofreTxt='El papel dice: después de 1813, el tributo bajó de 4 a 2 pesos. Rosa tenía razones.', exito='El mismo puerto, dos miradas. Hacían falta las dos.',
  cierre='Con una sola mirada el camino se cortaba. Rosa y Tomás son inventados, pero sus razones se parecen a las que cuentan los historiadores.',
  idea=idea('¿Por qué tuviste que cambiar de mirada?', 'Porque cada grupo veía razones que el otro no veía', ['Porque Rosa estaba equivocada', 'Porque los dos querían exactamente lo mismo'], '¿Qué aparecía al cambiar?', 'Entender no es darle la razón a uno. Es ver por qué cada quien escogió su camino.'))
Ly = lambda a, corto, t: dict(a=a, corto=corto, t=t)
a5 = av('a5', 'torre', 'La torre de los años', 'Subidor de años', 'La puerta de la república no se abre para todos. Sube por las leyes que faltan: la altura son los años.', desde=1821, puerta='La república', personas=[
   dict(n='Don Vicente', t='Tengo tierras y sé leer. Yo puedo votar.'), dict(n='José', t='Mi mamá es esclavizada. Nací en 1822. ¿Soy libre?'), dict(n='María', t='Soy la mamá de José. A mí la ley no me liberó.'), dict(n='Manuela', t='Ayudé en la guerra. ¿Por qué no puedo votar?')], leyes=[
   Ly(1840, 'José 1840', 'José cumple 18 años. Según la ley de 1821, ya no trabaja para el dueño de su mamá.'), Ly(1852, 'Libertad 1852', 'Desde el 1 de enero, María y todas las personas esclavizadas son libres.'), Ly(1957, 'Voto 1957', 'Las mujeres votan por primera vez en todo el país. Manuela ya no vivía para verlo.')],
  entra='Entra Don Vicente: tiene propiedad. A los demás la puerta no se les abre.', porque='La república ya nació, pero José, María y Manuela siguen afuera.', exito='La libertad no llegó a todos al mismo tiempo.',
  cierre='Don Vicente entró en un segundo. Para que entrara Manuela tuviste que subir 136 años. Esa subida larga es lo que tardaron los derechos.',
  idea=idea('¿Qué significaba la altura de la torre?', 'El tiempo que tardaron los derechos en llegar', ['La riqueza de cada persona', 'El número de batallas ganadas'], '¿Qué número cambiaba mientras subías?', 'La independencia cambió el gobierno rápido. Los derechos llegaron poco a poco y no a todos a la vez.'))
N = {**E, **{x['id']: x for x in (a1, a2, a3, a4, a5)}}
def orden(id, ruta, libres):
    for x in ruta: N[x].pop('libre', None)
    for x in libres: N[x]['libre'] = True
    M[id]['estaciones'] = [N[x] for x in ruta] + [N[x] for x in libres]
orden('m1', ['e01', 'n1', 'a1', 'e02', 'e03', 'e15'], ['c1', 'e11'])
orden('m2', ['n2', 'a2', 'e04', 'e17'], ['e16', 'e12', 'e13'])
orden('m3', ['n3', 'a3', 'e05', 'e06', 'e08', 'e18'], ['e14'])
orden('m4', ['n4', 'a4', 'e07', 'e23'], ['b1', 'e19', 'e20', 'e21', 'e22'])
orden('m5', ['n5', 'a5', 'e24', 'e25', 'e29'], ['l1', 'e26', 'e27', 'e28'])
MIS = dict(n1='Prende el gran farol de la plaza. Pero ojo: una chispa sola no basta.', n2='Desarma los rumores con el documento correcto.', n3='Cruza el páramo y pisa los hechos en su orden.', n4='Recorre el puerto con los ojos de dos personas que no pensaban igual.', n5='Averigua por qué la puerta de la república no se abre para todos.')
for k, v in MIS.items(): E[k]['mision'] = v; E[k]['boton'] = '¡A jugar!'
NUEVA = dict(p02='a1', p04='a2', p06='a3', p08='a4', p12='a5')  # la prueba se gana jugando la aventura
for p in C['pruebas']: p['est'] = NUEVA.get(p['id'], p['est'])
ruta = {e['id'] for m in C['modulos'] for e in m['estaciones'] if not e.get('libre')}; assert all(p['est'] in ruta for p in C['pruebas'])
ids = [e['id'] for m in C['modulos'] for e in m['estaciones']]; assert len(ids) == len(set(ids)) and set(E) <= set(ids)
json.dump(C, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('independencia.json v6:', len(ruta), 'estaciones de ruta y', len(ids) - len(ruta), 'de práctica libre')
