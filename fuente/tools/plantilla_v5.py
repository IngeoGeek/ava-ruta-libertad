# Versión 5 de la Ruta de la Libertad (grado séptimo, juego individual). Toma el contenido validado de la versión 4
# (tools/plantilla_independencia.py) y le aplica la nueva historia, los retos nuevos y la práctica libre.
# Uso: python3 tools/plantilla_v5.py   ->  plantillas/independencia.json
import json, os, subprocess, sys
AQ = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(AQ, '..', 'plantillas', 'independencia.json')
subprocess.run([sys.executable, os.path.join(AQ, 'plantilla_independencia.py')], check=True, stdout=subprocess.DEVNULL)
C = json.load(open(OUT, encoding='utf-8')); E = {e['id']: e for m in C['modulos'] for e in m['estaciones']}; M = {m['id']: m for m in C['modulos']}
Q = lambda tag, q, ok, *bad, ex='': dict(tag=tag, q=q, ok=ok, bad=list(bad), ex=ex)

C.update(revision=5, titulo='Ruta de la Libertad', subtitulo='La independencia en Colombia', etiqueta='CIENCIAS SOCIALES · GRADO 7.°', curso='7.°', mapa='diorama',
         granPregunta='¿Por qué en la independencia no todos querían lo mismo?')
C['tema'].update(cielo='#7FBCE6', principal='#5A1F2B', acento='#FFC83D')
C['gamificacion']['niveles'] = [dict(n='Recluta', xp=0), dict(n='Explorador', xp=500), dict(n='Cronista', xp=1500), dict(n='Historiador', xp=3000), dict(n='Guardián de la memoria', xp=4800)]
C['gamificacion']['puntos'].update(rapidez=0, rachaCarrera=50, intento2=60, intento3=30, prueba=40, noticia=30, bitacora=60)
for it in C['encuestas']['entorno']['items']:  # solo cambia el nombre del lugar: El Calabozo ahora se llama El Archivo
    it['texto'] = it['texto'].replace('El Calabozo', 'El Archivo')

# ---------- pruebas del morral ----------
P = lambda id, est, ico, t, d: dict(id=id, est=est, ico=ico, t=t, d=d)
C['pruebas'] = [
  P('p01', 'e02', 'ley', 'El acta del 20 de julio', 'La Junta de Santafé todavía reconocía a Fernando VII.'),
  P('p02', 'c1', 'carta', 'El reclamo de Camilo Torres', 'España tenía 36 representantes y toda América solo 9.'),
  P('p03', 'e04', 'ley', 'El acta de Cartagena', 'En 1811 se declaró «Estado libre, soberano e independiente».'),
  P('p04', 'e16', 'gente', 'La multitud de Getsemaní', 'Artesanos y trabajadores presionaron a la Junta de Cartagena.'),
  P('p05', 'e05', 'mapa', 'El paso de Pisba', 'Muchos llaneros cruzaron el páramo con frío y lluvia.'),
  P('p06', 'e06', 'batalla', 'La batalla de Boyacá', 'El 7 de agosto de 1819 quedó abierto el camino a Santafé.'),
  P('p07', 'e07', 'gente', 'Mamatoco recupera la ciudad', 'En 1813 unos 200 indígenas la recuperaron para el rey.'),
  P('p08', 'b1', 'carta', 'El tributo baja', 'Después de 1813 pasó de 4 a 2 pesos.'),
  P('p09', 'e23', 'batalla', 'La batalla de Ciénaga', 'Santa Marta pasó a los patriotas en noviembre de 1820.'),
  P('p10', 'e24', 'ley', 'La Constitución de Cúcuta', 'Para votar pedía tener propiedad o un oficio útil.'),
  P('p11', 'e25', 'ley', 'La ley de partos de 1821', 'Los hijos nacían libres, pero trabajaban hasta los 18 años.'),
  P('p12', 'l1', 'carta', 'Libres en 1852', 'Solo ese año terminó la esclavitud para todas las personas.'),
]

# ---------- fuentes: quién la escribió y qué no dice ----------
FT = {
 'Acta de la Junta de Santafé, 20 de julio de 1810': ('La firmaron los miembros de la Junta de Santafé, casi todos criollos, el mismo 20 de julio de 1810.', 'No cuenta qué pensaban las mujeres del mercado, los indígenas ni las personas esclavizadas.'),
 'Camilo Torres, Memorial de agravios, 1809': ('La escribió Camilo Torres, un abogado criollo nacido en Popayán, en 1809.', 'Habla por los criollos. No pide lo mismo para los indígenas ni para las personas esclavizadas.'),
 'Acta de independencia de Cartagena, 11 de noviembre de 1811': ('La firmaron los miembros de la Junta de Cartagena el 11 de noviembre de 1811.', 'No menciona a Pedro Romero ni a la gente de Getsemaní que presionó para que se firmara.'),
 'Frase atribuida a Policarpa Salavarrieta, 1817': ('Se le atribuye a Policarpa Salavarrieta. Otras personas la contaron después de su muerte, en 1817.', 'No sabemos con seguridad si la dijo así: no quedó escrita por ella.'),
}
for e in E.values():
    for f in e.get('fuentes', []):
        f['autor'], f['limite'] = FT[f['src']]

# ---------- lecturas: cuatro preguntas; las demás quedan en reserva para la docente ----------
def cuatro(id, idx):
    q = E[id]['preguntas']; E[id]['preguntasReserva'] = [x for i, x in enumerate(q) if i not in idx]; E[id]['preguntas'] = [q[i] for i in idx]
cuatro('e02', [0, 2, 3, 4]); cuatro('e04', [0, 2, 3, 4]); cuatro('e05', [0, 2, 3, 4]); cuatro('e07', [0, 2, 3, 4]); cuatro('e24', [0, 2, 3, 4]); cuatro('e25', [0, 2, 3, 4])
def cambia(id, a, b):
    t = json.dumps(E[id], ensure_ascii=False); assert a in t, (id, a); E[id].clear(); E[id].update(json.loads(t.replace(a, b)))
cambia('e04', 'Llegaron a enfrentarse en guerras entre ellas.', 'Llegaron a enfrentarse en guerras entre ellas. A estos años se les ha llamado «Patria Boba», un nombre que muchos historiadores hoy prefieren no usar.')
cambia('e07', 'siguió del lado realista.', 'siguió del lado realista, es decir, del lado del rey.')
cambia('e07', 'el tributo que pagaban bajó', 'el tributo que pagaban (un pago obligatorio para los indígenas) bajó')

# ---------- carreras: menos memoria, más pensamiento ----------
def por(id, *q): return [next(x for x in E[id]['preguntas'] if x['q'].startswith(i)) for i in q]
E['e03']['titulo'] = 'Carrera de Santafé'
E['e03']['preguntas'] = por('e03', 'Fernando VII quedó', 'Después del 20', 'Para saber', '¿Cuál de estos') + [
  Q('PERSPECTIVA HISTÓRICA', 'Un comerciante leal al rey ve nacer la Junta de Santafé. ¿Qué pudo preocuparle?', 'Perder el orden que lo favorecía', 'Que Morillo llegara esa tarde', 'Que la Junta le regalara tierras', 'Que ya no hubiera mar en Cartagena', ex='No todos se alegraron. A quienes les iba bien con el rey, el cambio les daba miedo.'),
  Q('CAUSA → CONSECUENCIA', 'Si no hubiera habido pelea por el florero, ¿qué es lo más probable?', 'El malestar seguía y otra chispa habría servido', 'Napoleón no habría invadido España', 'Fernando VII habría viajado a Santafé', 'Camilo Torres no habría reclamado en 1809', ex='El florero fue la chispa. Las causas de fondo ya estaban ahí: un rey preso y el malestar de los criollos.')]
E['e16'].update(titulo='Carrera de Cartagena', insignia='Corredor de 1811')
E['e16']['preguntas'] = por('e16', 'Comparada con', '¿Cuál fue una consecuencia', '¿Cuál de estos') + [
  Q('CAUSA → CONSECUENCIA', '¿Por qué unas provincias divididas eran más fáciles de atacar?', 'Porque cada una se defendía por su lado', 'Porque no tenían ríos ni mar', 'Porque todas obedecían a Nariño', 'Porque ya nadie apoyaba al rey', ex='Unas provincias que peleaban entre sí tenían menos fuerza frente al ejército de Morillo.'),
  Q('FUENTES COMO EVIDENCIA', '¿Qué puedes probar con el acta de Cartagena?', 'Qué se declaró ese día, no qué pensaban todos', 'Que toda la gente estaba de acuerdo', 'Quién ganó la batalla de Boyacá', 'Nada, porque es un papel muy viejo', ex='Un documento muestra lo que decidieron quienes lo firmaron. Para saber qué pensaban los demás hay que buscar otras fuentes.'),
  Q('PERSPECTIVA HISTÓRICA', 'Un artesano de Getsemaní apoya la independencia. ¿Qué podía esperar?', 'Participar más y recibir un trato igual', 'Convertirse en virrey', 'Que el rey volviera más fuerte', 'Que Cartagena obedeciera a Santa Marta', ex='Los artesanos tenían sus propias razones, distintas de las de los señores que firmaron el acta.')]

# ---------- puentes: pista de relación después de una caída ----------
PI = {
 'Junta de Santafé': 'El rey todavía estaba preso y se formaban las primeras juntas.', 'Independencia de Cartagena': 'Fue un paso más que la Junta de Santafé: aquí ya no se reconocía al rey.',
 'Sitio de Cartagena por Morillo': 'Morillo vino a recuperar una ciudad que ya se había declarado independiente.', 'Batalla del Pantano de Vargas': 'Es de la campaña que salió de los Llanos, cuando el camino a Santafé todavía estaba cerrado.',
 'Batalla del Puente de Boyacá': 'Es la batalla que abrió el camino a Santafé.', 'Ley Fundamental de Angostura': 'Unió dos territorios en una república antes de que hubiera Constitución.', 'Constitución de Cúcuta': 'La república ya existía y necesitaba su ley principal.',
 'Muerte de Bolívar en Santa Marta': 'Ocurrió el mismo año en que se deshizo la Gran Colombia.', 'Libertad de todas las personas esclavizadas': 'Fue el cambio que más tardó en llegar.' }
for k in ('e06', 'e27'):
    for h in E[k]['hechos']: h['pista'] = PI[h['n']]
E['e06']['titulo'] = 'Puente del tiempo: de la Junta a Boyacá'

# ---------- retos nuevos ----------
MSJ = 'El mensajero del puerto (personaje inventado)'; SM = 'Mientras tanto, en Santa Marta…'
T = lambda q, t: dict(quien=q, t=t)
def noticia(id, titulo, textos, mision): return dict(id=id, tipo='noticia', titulo=titulo, textos=textos, mision=mision, boton='¡Voy a averiguarlo!')
n1 = noticia('n1', 'Llega un barco: el rey está preso', [
  T(MSJ, '¡Barco a la vista! Traigo una noticia que nadie esperaba: Napoleón invadió España y el rey Fernando VII está preso.'),
  T(MSJ, 'Si el rey está preso, ¿quién manda aquí? Unos dicen que hay que esperarlo. Otros dicen que hay que reunirse y decidir.'),
  T(SM, 'El puerto está lleno de preguntas. Aquí también se formará una junta, el 10 de agosto de 1810, pero durará pocos meses.')],
  'Averigua por qué, sin rey, la gente empezó a reunirse para gobernar. Cada prueba que ganes queda en tu morral.')
n2 = noticia('n2', 'Llega un barco: Cartagena ya no obedece', [
  T(MSJ, 'Vengo de Cartagena. El 11 de noviembre de 1811 firmaron un acta que dice que ya no obedecen al rey.'),
  T(MSJ, 'Pero las provincias no se ponen de acuerdo. Unas quieren un solo gobierno en Santafé. Otras quieren decidir por su cuenta.'),
  T(SM, 'La ciudad sigue fiel al rey. Son dos puertos vecinos con dos decisiones distintas.')],
  'Lee los documentos como un detective: quién lo escribió, qué dice y qué no dice.')
n3 = noticia('n3', 'Llega un barco: un ejército cruza la montaña', [
  T(MSJ, 'Es 1819. Cuentan que un ejército salió de los Llanos y sube por el páramo de Pisba, con frío y lluvia.'),
  T(MSJ, 'Van muchos llaneros. Quieren llegar a Santafé, pero en el camino los espera el ejército del rey.'),
  T(SM, 'El puerto todavía es del rey. Lo que pase en Boyacá tardará más de un año en cambiar las cosas aquí.')],
  'Ordena los hechos. Cuando sabes qué pasó antes, entiendes por qué pasó lo demás.')
n4 = noticia('n4', 'La noticia es de aquí', [
  T(MSJ, 'Hoy la noticia es de Santa Marta. En enero de 1813 la tomaron tropas de Cartagena. Dos meses después, gente de Mamatoco y de otros pueblos la recuperó… ¡para el rey!'),
  T(MSJ, 'En noviembre de 1820 hubo una batalla muy dura en Ciénaga y la ciudad pasó a los patriotas.'),
  T('Y no terminó ahí…', 'El 31 de diciembre de 1822 empezó en Ciénaga otra rebelión a favor del rey. No todos estaban de acuerdo con el cambio.')],
  'Conoce las razones de las dos orillas. No se trata de decir quién era bueno, sino de entender por qué pensaban así.')
n5 = noticia('n5', 'Llega un barco: ya somos república', [
  T(MSJ, 'Traigo la Constitución que firmaron en Cúcuta el 30 de agosto de 1821. ¡Ahora somos una república!'),
  T(MSJ, 'En la plaza unos celebran. Otros preguntan en voz baja: ¿y yo también soy libre?'),
  T(SM, 'Las calles son las mismas y el puerto es el mismo. Algo cambió, pero ¿cambió para todos?')],
  'Compara la plaza antes y después. Busca qué cambió, qué siguió igual y para quién.')
B = lambda q, ok, bad, pista, ex, corto: dict(q=q, ok=ok, bad=bad, pista=pista, ex=ex, corto=corto)
c1 = dict(id='c1', tipo='cadena', titulo='La pista de las causas', insignia='Constructor de causas', instruccion='Elige el bloque que sigue. Si no encaja, se desmorona.', inicio='Napoleón invade España', eslabones=[
  B('Napoleón invadió España en 1808. ¿Qué pasó con el rey?', 'Fernando VII quedó preso', ['Fernando VII se fue a vivir a Santafé', 'Fernando VII ganó la guerra en un día'], 'Busca lo que dejó a España sin quien gobernara.', 'Sin rey quedó un vacío: nadie sabía quién debía mandar.', 'El rey queda preso'),
  B('No hay rey. ¿Qué se preguntó entonces la gente en América?', '¿Quién gobierna mientras tanto?', ['¿Quién ganó la batalla de Boyacá?', '¿Dónde murió Simón Bolívar?'], 'Esos hechos todavía no habían pasado. Ponte en 1808.', 'Esa pregunta llevó a formar juntas en varias ciudades.', '¿Quién gobierna?'),
  B('Los criollos ya venían molestos. ¿Por qué?', 'América tenía muy pocos representantes: 9 frente a 36 de España', ['España les había dado más representantes que a nadie', 'Ya eran independientes y no los dejaban celebrar'], 'Recuerda el reclamo que escribió Camilo Torres en 1809.', 'Pedían igualdad. Todavía no pedían separarse.', 'Malestar criollo'),
  B('Había un rey preso y mucho malestar. ¿Cuál fue la chispa en Santafé?', 'La pelea por un florero', ['La llegada de Morillo con su ejército', 'La firma de la Constitución de Cúcuta'], 'Fue algo pequeño que ocurrió en una tienda, junto a la plaza.', 'Una chispa enciende el fuego, pero la leña ya estaba ahí.', 'La chispa: el florero'),
  B('¿Qué consecuencia tuvo ese mismo día?', 'Se formó una Junta de Gobierno', ['Terminó la esclavitud', 'Se declaró la independencia absoluta'], 'El acta de ese día todavía nombraba al rey.', 'Fue un primer paso: la Junta gobernó, pero seguía reconociendo a Fernando VII.', 'Junta de Gobierno')],
  final='El florero fue la chispa. Las causas venían de antes.')
K = lambda t, l, ex: dict(t=t, l=l, ex=ex)
b1 = dict(id='b1', tipo='balsa', titulo='La balsa de las dos orillas', insignia='Navegante de dos orillas', orillas=['A favor del rey', 'A favor de la república'],
  instruccion='Las razones son inventadas para el juego, a partir de lo que cuentan los historiadores.', pregunta='¿Quién pudo dar esta razón?', cajas=[
  K('Queremos conservar nuestro cacique y decidir en nuestro pueblo.', 0, 'Comunidades como la de Mamatoco buscaban defender su autonomía.'),
  K('Si ayudamos al rey, tal vez paguemos menos tributo.', 0, 'Después de 1813 el tributo bajó de 4 a 2 pesos.'),
  K('No quiero que los de Cartagena manden en mi ciudad.', 0, 'Santa Marta y Cartagena eran puertos rivales desde mucho antes.'),
  K('Queremos gobernarnos desde aquí y no desde España.', 1, 'Es la idea que aparece en el acta de Cartagena de 1811.'),
  K('Los artesanos también queremos que nos escuchen.', 1, 'Así presionó la gente de Getsemaní en 1811.'),
  K('Quiero que se acabe la guerra y que mi familia esté segura.', 2, 'En las dos orillas había familias que sufrían la guerra.'),
  K('Queremos que nos traten con justicia.', 2, 'Cada grupo buscaba justicia, pero no estaban de acuerdo en quién se la daría.')], pruebas=[
  dict(lado=0, q='¿Qué hecho muestra que Mamatoco ganó algo al apoyar al rey?', ok='El tributo que pagaban bajó de 4 a 2 pesos', bad=['Mamatoco fue la capital de la república', 'Pablo Morillo nació en Mamatoco'], pista='Busca algo que mejoró para la comunidad después de 1813.', ex='Es una prueba de que tenían intereses propios.'),
  dict(lado=1, q='¿Qué hecho muestra que el pueblo empujó la independencia en Cartagena?', ok='Una multitud de Getsemaní presionó a la Junta en 1811', bad=['El rey viajó a felicitar a Cartagena', 'Santa Marta firmó el acta de Cartagena'], pista='Piensa en el barrio de los artesanos.', ex='No decidieron solo quienes firmaron el acta.')], frases=[
  dict(q='Escribe una razón de quienes apoyaron al rey.', inicio='Algunos samarios apoyaron al rey porque'), dict(q='Ahora escribe una razón de quienes querían la república.', inicio='Otras personas querían la república porque')])
def X(t, antes, despues, r, ve, ex, para=None): d = dict(t=t, antes=antes, despues=despues, r=r, quien_ve=ve, ex=ex); d.update({'para': para} if para else {}); return d
l1 = dict(id='l1', tipo='lente', titulo='La plaza, antes y después', insignia='Observador del cambio', instruccion='Mueve la línea blanca sobre la escena para comparar las dos épocas.', epocas=['Con el rey', 'Con la república'], elementos=[
  X('¿Quién manda?', 'Se obedece al rey de España.', 'Hay una Constitución y un presidente.', 0, 'criollo', 'Es el gran cambio: desde 1821 la república tiene su propia ley principal.'),
  X('La vida de cada día', 'La gente se encuentra en el mercado y en la misa.', 'La gente se encuentra en el mercado y en la misa.', 1, 'artesana', 'Cambió el gobierno, pero la vida diaria siguió muy parecida.'),
  X('¿Quién puede votar?', 'Nadie elige al rey.', 'Votan hombres que tienen propiedad o un oficio útil.', 2, 'criollo', 'Hubo elecciones, pero no para todos.', dict(q='¿Para quién cambió?', ok='Para algunos hombres con propiedad u oficio', bad=['Para todas las personas', 'Para las mujeres'], pista='Las mujeres votaron por primera vez en 1957.', ex='La república abrió la puerta del voto, pero solo un poco.')),
  X('El hijo de una mujer esclavizada', 'Nace esclavizado.', 'Desde 1821 nace libre, pero trabaja para el dueño de su madre hasta los 18 años.', 2, 'esclavizado', 'La ley cambió la vida de los hijos, con condiciones.', dict(q='En 1822, ¿quiénes seguían sin ser libres?', ok='Su mamá y los demás adultos esclavizados', bad=['Los comerciantes del puerto', 'Nadie: ya todos eran libres'], pista='La ley de 1821 hablaba de quienes iban a nacer.', ex='La libertad para todas las personas llegó el 1 de enero de 1852.')),
  X('El tributo de los indígenas', 'Los indígenas pagan un tributo al rey.', 'En 1821 una ley acaba con el tributo y ordena repartir sus tierras comunes.', 0, 'indigena', 'Cambió, pero un cambio no siempre es solo una mejora: dejaron de pagar y también podían perder sus tierras comunes.'),
  X('Las mujeres y la política', 'No votan ni ocupan cargos.', 'No votan ni ocupan cargos.', 1, 'artesana', 'Muchas ayudaron en la guerra, como Policarpa. Aun así, votaron por primera vez en 1957.')])
def R(pj, nombre, dice, ok, bad, pista, ex): return dict(pj=pj, nombre=nombre, dice=dice, ok=ok, bad=bad, pista=pista, ex=ex)
cb1 = dict(id='cb1', tipo='cabildo', titulo='El cabildo de todas las voces', insignia='Voz del cabildo', instruccion='Son personajes inventados. Responde con pruebas, no con insultos.', rondas=[
  R('cabildante', 'Don Vicente, cabildante', 'La independencia la hicieron unos pocos señores que firmaron papeles. El pueblo solo miraba.', 'p04', ['p01', 'p10'], 'Busca una prueba donde aparezca la gente de un barrio.', 'En Cartagena, artesanos y trabajadores presionaron para que se firmara el acta.'),
  R('miliciano', 'Tomás, miliciano samario', 'Con la batalla de Boyacá se acabó la guerra en todas partes ese mismo día.', 'p09', ['p02', 'p11'], 'Busca algo que pasó en el Caribe después de 1819.', 'En Santa Marta la guerra siguió: la ciudad pasó a los patriotas en noviembre de 1820.'),
  R('indigena', 'Rosa, de Mamatoco', 'Nos llaman traidores por haber apoyado al rey. ¿Alguien puede explicar por qué lo hicimos?', 'p08', ['p03', 'p05'], 'Busca algo que mejoró para la comunidad.', 'Tenían sus propias razones: defender su autonomía y pagar menos tributo.'),
  R('esclavizada', 'María, mujer esclavizada', 'Dicen que ya hay libertad. Entonces, ¿por qué mi hijo tiene que trabajar para mi dueño hasta los 18 años?', 'p11', ['p06', 'p02'], 'Busca la ley que habla de los hijos.', 'La ley de 1821 les dio la libertad a los hijos con condiciones. La libertad para todos llegó en 1852.')])
v1 = dict(id='v1', tipo='vitrina', titulo='Mi vitrina de la independencia', insignia='Curador de la memoria', inicio='En la independencia no todos querían lo mismo porque')

# ---------- módulos ----------
def mod(id, titulo, lugar, habilidad, objetivo, orden, libres=()):
    m = M[id]; m.update(titulo=titulo, lugar=lugar, habilidad=habilidad, objetivo=objetivo); N = {**E, **{x['id']: x for x in (n1, n2, n3, n4, n5, c1, b1, l1, cb1, v1)}}
    for x in libres: N[x]['libre'] = True
    m['estaciones'] = [N[x] for x in orden] + [N[x] for x in libres]
mod('m1', 'El rey está preso', 'santafe', 'Causas y consecuencias', 'Explicar por qué se formaron juntas de gobierno en 1810 y distinguir la chispa de las causas.', ['e01', 'n1', 'e02', 'c1', 'e03', 'e15'], ['e11'])
mod('m2', 'Una patria, muchos gobiernos', 'cartagena', 'Leer fuentes', 'Usar las actas de 1810 y 1811 como pruebas: quién las escribió, qué dicen y qué no dicen.', ['n2', 'e04', 'e16', 'e17'], ['e12', 'e13'])
mod('m3', 'El camino a Boyacá', 'andes', 'Ordenar en el tiempo', 'Ordenar los hechos y explicar cómo se relacionan entre sí.', ['n3', 'e05', 'e06', 'e08', 'e18'], ['e14'])
mod('m4', 'Santa Marta entre dos orillas', 'santamarta', 'Entender otras miradas', 'Explicar por qué unos samarios apoyaron al rey y otros la república.', ['n4', 'e07', 'b1', 'e23'], ['e19', 'e20', 'e21', 'e22'])
mod('m5', '¿Libres todos?', 'villa', 'Cambio y continuidad', 'Reconocer qué cambió, qué siguió igual y para quién.', ['n5', 'e24', 'e25', 'l1', 'e29'], ['e26', 'e27', 'e28'])
mod('m6', 'El cabildo de las voces', 'cabildo', 'Responder con pruebas', 'Responder la gran pregunta con pruebas y con tus palabras.', ['cb1', 'v1', 'e09', 'e10'])
for k, t in dict(e15='Bitácora: el rey está preso', e17='Bitácora: muchos gobiernos', e18='Bitácora: el camino a Boyacá', e23='Bitácora: dos orillas', e29='Bitácora: ¿libres todos?').items(): E[k]['titulo'] = t
E['e04']['titulo'] = 'Cartagena, las provincias y Morillo'; E['e04']['insignia'] = 'Lector de actas'; E['e02']['titulo'] = 'Del rey preso al 20 de julio'; E['e05']['titulo'] = 'De los Llanos a Boyacá'
E['e18']['pensar'] = 'Imagina que cruzas el páramo de Pisba con el ejército. ¿Qué piensas y qué sientes? Escríbelo en una o dos frases.'
E['e15']['pensar'] = '¿Por qué crees que en 1810 todavía reconocían al rey? Escribe tu idea en una o dos frases.'
E['e17']['pensar'] = 'Si hubieras vivido en 1812, ¿habrías preferido un solo gobierno en Santafé o provincias con más autonomía? ¿Por qué?'
E['e23']['pensar'] = '¿De cuál de estas personas o comunidades te gustaría que se hablara más en tu colegio? ¿Por qué?'
nums = [e['id'] for m in C['modulos'] for e in m['estaciones']]; assert len(nums) == len(set(nums)) and set(E) <= set(nums), set(E) - set(nums)
# ---------- personajes nuevos ----------
C['personajes'] += [
  dict(id='mamatoco', nombre='Joven de Mamatoco', piel='#A8703F', camisa='#F5EFE0', pantalon='#EFE3C6', cabello='#15100D', sombrero='ninguno', colorSombrero='', accesorio='mochila', ruana='', correajes=False, corbatin=False, delantal=False, mono=False),
  dict(id='artesana', nombre='Artesana', piel='#C68A56', camisa='#E8D9B0', pantalon='#7C2D12', cabello='#2B1B10', sombrero='panoleta', colorSombrero='#2F8F83', accesorio='ninguno', prenda='pollera', colorPrenda='#3F6F8F', ruana='', correajes=False, corbatin=False, delantal=True, mono=True)]
json.dump(C, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('independencia.json v5:', sum(len([e for e in m['estaciones'] if not e.get('libre')]) for m in C['modulos']), 'estaciones de ruta y', sum(len([e for e in m['estaciones'] if e.get('libre')]) for m in C['modulos']), 'de práctica libre')
