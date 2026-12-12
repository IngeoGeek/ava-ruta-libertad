# Genera plantillas/independencia.json: AVA de ejemplo «Ruta de la Libertad · Independencia de Colombia».
import json, os
H = lambda n: '#%06X' % n
P = lambda id, nombre, piel, camisa, pantalon, cabello, sombrero, accesorio='ninguno', **kw: dict(id=id, nombre=nombre, piel=H(piel), camisa=H(camisa), pantalon=H(pantalon), cabello=H(cabello), sombrero=sombrero, colorSombrero='', accesorio=accesorio, ruana=kw.get('ruana', ''), correajes=kw.get('correajes', False), corbatin=kw.get('corbatin', False), delantal=kw.get('delantal', False), mono=kw.get('mono', False))
personajes = [
  P('lancera', 'Lancera llanera', 0xB57A4F, 0xF8FAFC, 0x1E3A8A, 0x2B1B10, 'llanero', 'lanza', ruana=H(0xC81E3A), mono=True),
  P('soldado', 'Soldado patriota', 0x8D5A3B, 0x1D4ED8, 0xF1F5F9, 0x1F140C, 'chaco', correajes=True),
  P('pescador', 'Pescador samario', 0x6B4128, 0x0EA5E9, 0xE5D3B3, 0x111111, 'paja', 'pez'),
  P('comerciante', 'Comerciante', 0xE7B98F, 0x166534, 0x3F3F46, 0x5B3A1E, 'copa', corbatin=True),
  P('vendedora', 'Vendedora', 0x5A3420, 0xFACC15, 0x7C3AED, 0x111111, 'panoleta', 'canasta', mono=True),
  P('impresor', 'Impresor', 0xC68A5E, 0x7C2D12, 0x374151, 0x2B1B10, 'gorra', delantal=True),
]
def Q(tag, q, ok, *bad, ex=''):
  d = dict(tag=tag, q=q, ok=ok, bad=list(bad))
  if ex: d['ex'] = ex
  return d
def N(nivel, tag, q, ok, *bad, ex=''): return dict(nivel=nivel, **Q(tag, q, ok, *bad, ex=ex))
O = lambda id, texto, correcta, *otras: dict(id=id, tipo='opcion', texto=texto, opciones=[correcta, *otras], correcta=correcta)
L = lambda id, texto: dict(id=id, tipo='likert', texto=texto)
conocimiento = [
  O('c1', '¿Qué ocurrió en Santafé el 20 de julio de 1810?', 'Se formó una Junta de Gobierno', 'Se firmó la independencia absoluta de España', 'Se ganó la Batalla de Boyacá', 'Llegó el general Pablo Morillo'),
  O('c2', 'En su acta, la Junta de Santafé de 1810 seguía reconociendo como rey a…', 'Fernando VII', 'José Bonaparte', 'Simón Bolívar', 'Nadie, porque ya era independiente'),
  O('c3', '¿Qué ciudad declaró su independencia absoluta de España el 11 de noviembre de 1811?', 'Cartagena', 'Santa Marta', 'Popayán', 'Pasto'),
  O('c4', 'Durante la independencia, Santa Marta…', 'se mantuvo fiel al rey de España', 'fue la primera ciudad en declararse independiente', 'fue la capital de la Nueva Granada', 'no tuvo ninguna relación con la guerra'),
  O('c5', '¿Quién dirigió la Reconquista española que llegó en 1815?', 'Pablo Morillo', 'Antonio Nariño', 'Francisco de Paula Santander', 'Camilo Torres'),
  O('c6', '¿Cuál de estos hechos ocurrió primero?', 'La Junta de Santafé', 'El sitio de Cartagena por Morillo', 'La Batalla del Pantano de Vargas', 'La Batalla del Puente de Boyacá'),
  O('c7', '¿Qué batalla del 7 de agosto de 1819 aseguró la independencia de la Nueva Granada?', 'La Batalla de Boyacá', 'La Batalla del Pantano de Vargas', 'La Batalla de Ayacucho', 'La Batalla de Pichincha'),
  O('c8', 'Una fuente primaria es…', 'un documento hecho en la época que se estudia, como un acta o una carta', 'un libro escrito hoy que explica el pasado', 'un resumen de internet sobre el tema', 'la explicación que da el profesor en clase'),
  O('c9', 'Entre 1811 y 1815, centralistas y federalistas se enfrentaron por…', 'la forma de organizar el nuevo gobierno', 'el precio de la sal y el tabaco', 'quién sería el nuevo rey de España', 'la construcción de un puerto en el Caribe'),
]
interes = [
  L('i1', 'Me interesa aprender sobre la historia de Colombia.'),
  L('i2', 'Me cuesta concentrarme en las clases de historia.'),
  L('i3', 'Uso el celular para aprender cosas nuevas.'),
]
encuestas = {
  'previa': dict(titulo='Saberes previos', intro='Antes de empezar la ruta, cuéntanos qué sabes. No es un examen: no pasa nada si no sabes una respuesta.', items=[
    dict(id='s1', tipo='opcion', texto='¿Tienes celular propio?', opciones=['Sí, propio', 'Lo comparto con mi familia', 'No tengo']),
    dict(id='s2', tipo='opcion', texto='¿Cómo te conectas a internet en casa?', opciones=['Con wifi', 'Con datos del celular', 'No tengo internet en casa']),
    *conocimiento, *interes]),
  'entorno': dict(titulo='Evaluación del ambiente', intro='Ayúdanos a mejorar el AVA. Marca qué tan de acuerdo estás con cada frase.', items=[
    L('e1', 'Fue fácil entender qué tenía que hacer en cada estación.'),
    L('e2', 'Pude usar el AVA en mi celular sin problemas.'),
    L('e3', 'Los textos y botones se veían bien en la pantalla.'),
    L('e4', 'El AVA funcionó bien aunque no tuviera internet.'),
    L('e5', 'Me gustaron los personajes y los colores.'),
    L('e6', 'Los puntos, niveles e insignias me animaron a seguir.'),
    L('e7', 'Quise volver a jugar para mejorar mi puntaje.'),
    L('e8', 'Las lecturas cortas me ayudaron a entender los hechos.'),
    L('e9', 'El Calabozo me ayudó a entender los documentos de la época.'),
    L('e10', 'El Puente del tiempo me ayudó a ordenar los hechos.'),
    L('e12', 'Los juegos de cestas, parejas, verdadero o falso y completar me ayudaron a repasar.'),
    L('e13', 'El material de estudio de cada módulo me sirvió para prepararme.'),
    dict(id='e11', tipo='abierta', texto='¿Qué cambiarías del AVA?')]),
  'final': dict(titulo='Encuesta de finalización', intro='¡Llegaste al final de la ruta! Responde de nuevo para ver cuánto aprendiste.', items=[
    *conocimiento, *interes,
    dict(id='f1', tipo='escala', texto='Del 1 al 5, ¿cuánto aprendiste sobre la independencia con el AVA?', min=1, max=5, etiquetas=['Nada', 'Muchísimo']),
    dict(id='f2', tipo='abierta', texto='¿Qué fue lo más importante que aprendiste?')]),
}
# ---- etiquetas: tres de memoria y seis de pensamiento histórico (Seixas y Morton, 2013) ----
HEC, LIN, PER = 'HECHOS', 'LÍNEA DE TIEMPO', 'PERSONAJES'
REL, FUE, CYC, CAU, PSP, ETI = 'RELEVANCIA HISTÓRICA', 'FUENTES COMO EVIDENCIA', 'CAMBIO Y CONTINUIDAD', 'CAUSA → CONSECUENCIA', 'PERSPECTIVA HISTÓRICA', 'DIMENSIÓN ÉTICA'
# ---- fragmentos de documentos de la época (transcritos de ediciones publicadas) ----
ACTA_1810 = '...que protesta no abdicar los derechos imprescriptibles de la soberanía del pueblo a otra persona que a la de su augusto y desgraciado monarca don Fernando VII, siempre que venga a reinar entre nosotros...'
ACTA_1810_JUNTA = '...se deposite en toda la Junta el Gobierno supremo de este Reino interinamente...'
MEMORIAL = 'Las Américas, señor, no están compuestas de extranjeros a la nación española.'
MEMORIAL_IGUALDAD = '¡Igualdad! Santo derecho de la igualdad; justicia que estribas en esto y en dar a cada uno lo que es suyo...'
ACTA_1811 = '...la provincia de Cartagena de Indias es desde hoy, de hecho y por derecho, Estado libre, soberano e independiente...'
ACTA_1811_B = '...se halla absuelta de toda sumisión, vasallaje, obediencia...'
POLICARPA = 'Muero por defender los derechos de mi patria.'
doc = lambda frag, ref, hoy: f'«{frag}»\n— {ref}\nEn palabras de hoy: {hoy}'
def CI(id, titulo, insignia, video, diapositivas, ideas, pensar):
  return dict(id=id, tipo='cierre', titulo=titulo, insignia=insignia, video=video,
    diapositivas=[dict(titulo=t, texto=x) for t, x in diapositivas], ideas=[dict(t=t, d=d) for t, d in ideas], pensar=pensar)

estaciones = [
  dict(id='e01', tipo='encuesta', encuesta='previa', titulo='Saberes previos', insignia='Recluta de la libertad'),
  # =============== MÓDULO 1 ===============
  dict(id='e02', tipo='lectura', titulo='De 1808 al 20 de julio de 1810', insignia='Testigo del florero', parrafos=[
    'En 1808 el ejército de Napoleón invadió España y el rey Fernando VII quedó preso. Sin rey en el trono, en varias ciudades de América se formaron juntas para gobernar mientras él volvía.',
    'Los criollos (hijos de españoles nacidos en América) ya tenían reclamos. En 1809 la Junta Central de España llamó a treinta y seis representantes de España y solo a nueve de toda América. Camilo Torres protestó en un escrito que hoy se conoce como Memorial de agravios.',
    doc(MEMORIAL, 'Camilo Torres, Memorial de agravios, 1809', 'los americanos no somos extranjeros; somos parte de la nación y merecemos los mismos derechos que los españoles.'),
    'En Santafé, el 20 de julio de 1810, una pelea por un florero que unos criollos pidieron prestado a un comerciante español sirvió de chispa. Ese mismo día se formó una Junta de Gobierno.',
    doc(ACTA_1810, 'Acta de la Junta de Santafé, 20 de julio de 1810', 'la Junta solo entregaría el poder a Fernando VII, y únicamente si venía a gobernar aquí.'),
    'Por eso el 20 de julio fue un primer paso: la Junta todavía reconocía al rey, pero ya hablaba de la soberanía del pueblo. La independencia absoluta llegaría después.'],
    preguntas=[
      N('literal', HEC, 'Según la lectura, ¿qué ocurrió en España en 1808?', 'Napoleón invadió España y Fernando VII quedó preso', 'España declaró libre a toda América', 'Fernando VII viajó a vivir a Santafé', 'Simón Bolívar fue nombrado rey de España por las Cortes',
        ex='La invasión de Napoleón dejó a España sin rey. Ese vacío de poder es el punto de partida de todo lo que pasó después en América.'),
      N('literal', HEC, 'Según la lectura, ¿cuántos representantes llamó la Junta Central para toda América, frente a treinta y seis de España?', 'Nueve', 'Treinta y seis', 'Ninguno', 'Cien',
        ex='Nueve para América y treinta y seis para España: esa diferencia es el «agravio» del que se queja Camilo Torres.'),
      N('inferencial', CAU, '¿Por qué se formaron juntas de gobierno en América en 1810?', 'Porque el rey estaba preso y nadie gobernaba en su nombre', 'Porque Simón Bolívar ordenó crearlas en cada ciudad del Virreinato', 'Porque España ya había reconocido la independencia', 'Porque el florero de Santafé se rompió en 1808',
        ex='La causa es la ausencia del rey. El florero fue la chispa en Santafé, pero ocurrió en 1810, no en 1808.'),
      N('critico', FUE, 'Lee el fragmento del acta. ¿Qué frase prueba que el 20 de julio todavía no hubo independencia absoluta?', 'La Junta solo entregaría el poder a Fernando VII si venía a reinar', 'Unos criollos pidieron prestado un florero', 'La Junta se formó el mismo día de la pelea', 'La Junta se formó el mismo día de la pelea por el florero en la plaza',
        ex='El florero cuenta cómo empezó el día; el acta dice qué se decidió. Para saber qué se decidió, la mejor prueba es el documento firmado ese día.'),
      N('critico', PSP, 'Camilo Torres escribió: «Las Américas no están compuestas de extranjeros». ¿Qué sentía un criollo de 1809 al leer esa frase?', 'Que lo trataban como menos aunque era parte de la nación', 'Que quería dejar de ser americano e irse a vivir a otro país', 'Que estaba contento con el trato de España', 'Que quería que Napoleón gobernara América',
        ex='Para entender a las personas del pasado hay que ponerse en su lugar: los criollos no pedían separarse todavía, pedían igualdad de trato.'),
      N('critico', REL, 'Si la Junta todavía reconocía al rey, ¿por qué el 20 de julio es hoy la fiesta nacional?', 'Porque empezó el proceso que llevó a la independencia', 'Porque ese día se ganó la guerra contra España en Santafé', 'Porque ese día Fernando VII renunció al trono', 'Porque el florero de la pelea era muy valioso',
        ex='Un hecho es relevante por lo que desencadena. El 20 de julio no terminó nada, pero abrió el camino.')]),
  dict(id='e11', tipo='cestas', titulo='Las causas de la independencia', insignia='Detective de causas',
    instruccion='Lleva cada causa a su cesta: ¿vino de afuera o nació dentro del Virreinato?',
    cestas=[dict(nombre='Causas externas', color='#7DD3FC'), dict(nombre='Causas internas', color='#FDBA74')],
    items=[dict(t='Napoleón invadió España en 1808', c=0, ex='Fue un hecho ocurrido en Europa que dejó a España sin rey.'),
           dict(t='El rey Fernando VII quedó preso', c=0, ex='Ocurrió en Europa, como consecuencia de la invasión de Napoleón.'),
           dict(t='El ejemplo de la independencia de Estados Unidos', c=0, ex='Fue un ejemplo que llegó de otro país de América del Norte.'),
           dict(t='Las ideas de la Ilustración y de la Revolución francesa', c=0, ex='Eran ideas nacidas en Europa que circulaban en libros y periódicos.'),
           dict(t='Los criollos eran excluidos de los cargos más altos', c=1, ex='Era un malestar de la sociedad del propio Virreinato.'),
           dict(t='El comercio solo podía hacerse con España', c=1, ex='Era una regla que afectaba a los comerciantes del Virreinato.'),
           dict(t='Los impuestos que cobraba la Corona', c=1, ex='Los pagaban las personas que vivían en el Virreinato.'),
           dict(t='El reclamo de Camilo Torres en el Memorial de agravios (1809)', c=1, ex='Camilo Torres reclamó porque América tenía menos representantes que España en la Junta Central.')]),
  dict(id='e03', tipo='carrera', titulo='Carrera por colores', insignia='Corredor de 1810', tiempo=15, preguntas=[
    Q(HEC, '¿Qué se formó en Santafé el 20 de julio de 1810?', 'Una Junta de Gobierno', 'La Gran Colombia', 'El Congreso de Angostura', 'Un ejército realista', ex='La Junta gobernó en lugar de las autoridades del rey, aunque todavía reconocía a Fernando VII.'),
    Q(PER, '¿Quién escribió el Memorial de agravios en 1809?', 'Camilo Torres', 'Antonio Nariño', 'Pablo Morillo', 'Simón Bolívar', ex='Camilo Torres, abogado nacido en Popayán, reclamó por la poca representación de América.'),
    Q(LIN, '¿Cuál de estos hechos ocurrió primero?', 'Napoleón invade España', 'El Memorial de agravios', 'La pelea por el florero', 'La Junta de Santafé', ex='Orden: invasión de Napoleón (1808), Memorial (1809) y florero y Junta (20 de julio de 1810).'),
    Q(CAU, 'Fernando VII quedó preso en 1808. ¿Qué pasó en América como consecuencia?', 'Se formaron juntas para gobernar', 'Bolívar se coronó como rey', 'Se abolió la esclavitud', 'Llegó Morillo con su ejército', ex='Sin rey, varias ciudades formaron juntas para gobernar mientras él volvía.'),
    Q(CYC, 'Después del 20 de julio de 1810, ¿qué siguió igual?', 'Se reconocía a Fernando VII como rey', 'Santafé ya no tenía ningún rey', 'Santafé pasó a obedecer a Francia', 'Todas las provincias se unieron', ex='Cambió quién gobernaba (la Junta), pero siguió el reconocimiento al rey. Por eso fue solo un primer paso.'),
    Q(FUE, 'Para saber qué decidió de verdad la Junta el 20 de julio, ¿qué fuente es la mejor?', 'El acta firmada ese mismo día', 'Una película actual sobre el florero', 'Un meme sobre el 20 de julio', 'Lo que recuerda un compañero', ex='Un documento de la época es una fuente primaria: es la mejor evidencia de lo que se decidió.')],
    fuentes=[
      dict(src='Acta de la Junta de Santafé, 20 de julio de 1810', fragmento=ACTA_1810, q='Según el fragmento, ¿a quién entregaría la Junta el gobierno?', ok='A Fernando VII, si venía a reinar aquí', bad=['A Napoleón Bonaparte', 'A Simón Bolívar', 'A nadie: ya era independiente'], ex='El acta solo reconoce a Fernando VII, y con una condición: que viniera a reinar entre ellos.'),
      dict(src='Acta de la Junta de Santafé, 20 de julio de 1810', fragmento=ACTA_1810_JUNTA, q='¿Qué significa que el gobierno quedara en la Junta «interinamente»?', ok='Por un tiempo, mientras se resolvía la situación', bad=['Para siempre', 'Solo por un día', 'En nombre de Napoleón'], ex='«Interinamente» quiere decir de forma temporal, no definitiva.'),
      dict(src='Camilo Torres, Memorial de agravios, 1809', fragmento=MEMORIAL, q='¿Qué reclamaba Camilo Torres con esta frase?', ok='Que los americanos fueran tratados como iguales', bad=['Que América se separara de inmediato', 'Que llegaran más extranjeros', 'Que se nombrara un rey americano'], ex='Torres no pedía todavía la independencia: pedía el mismo trato que recibían los españoles.'),
      dict(src='Camilo Torres, Memorial de agravios, 1809', fragmento=MEMORIAL_IGUALDAD, q='¿Qué valor defiende el Memorial en este fragmento?', ok='La igualdad', bad=['La obediencia', 'La riqueza', 'La guerra'], ex='Torres llama «santo derecho» a la igualdad: es el centro de su reclamo.')]),
  CI('e15', 'Cierre: la crisis de 1808 y el 20 de julio', 'Guardián del 20 de julio', 'capsula:m1', [
    ('España sin rey', 'En 1808 Napoleón invadió España y Fernando VII quedó preso.'),
    ('Las juntas', 'Sin rey, en América se formaron juntas para gobernar mientras él volvía.'),
    ('El reclamo criollo', 'En 1809 Camilo Torres protestó porque América tenía nueve representantes y España treinta y seis.'),
    ('20 de julio de 1810', 'En Santafé, la pelea por un florero fue la chispa y se formó una Junta de Gobierno.'),
    ('Un primer paso', 'El acta todavía reconocía a Fernando VII. La independencia absoluta llegaría después.')],
    [('Causa', 'La ausencia del rey abrió la puerta a las juntas; el florero fue solo la chispa.'),
     ('Evidencia', 'El acta del 20 de julio es la mejor prueba de lo que se decidió: seguía reconociendo al rey.'),
     ('Perspectiva', 'Los criollos de 1809 no pedían separarse: pedían igualdad con los españoles.')],
    '¿Por qué crees que los criollos de 1810 todavía reconocían al rey? Escribe tu idea en una o dos frases.'),
  # =============== MÓDULO 2 ===============
  dict(id='e04', tipo='lectura', titulo='Patria Boba, Cartagena y Reconquista', insignia='Lector de la Patria Boba', parrafos=[
    'Después de 1810, cada provincia tenía su propia junta. Entre 1811 y 1815 no se pusieron de acuerdo: los centralistas, como Antonio Nariño, querían un gobierno fuerte en Santafé; los federalistas, como Camilo Torres, querían provincias con más autonomía. Llegaron a enfrentarse en guerras entre ellas.',
    'El 11 de noviembre de 1811, Cartagena fue más lejos que Santafé: declaró su independencia absoluta de España.',
    doc(ACTA_1811, 'Acta de independencia de Cartagena, 11 de noviembre de 1811', 'desde ese día Cartagena ya no obedece al rey: se gobierna a sí misma.'),
    'Ese día no decidieron solo los miembros de la Junta. Una multitud del barrio de Getsemaní, donde vivían artesanos y trabajadores, se reunió y presionó para que se firmara la declaración.',
    'En 1815 llegó desde España el general Pablo Morillo con un gran ejército. Sitió Cartagena y después recuperó el territorio para el rey. Muchos líderes criollos fueron fusilados, entre ellos el sabio Francisco José de Caldas, en 1816. A esta etapa se le llama la Reconquista.'],
    preguntas=[
      N('literal', HEC, '¿Qué querían los federalistas?', 'Provincias con más autonomía', 'Un gobierno fuerte en Santafé', 'Volver a obedecer al rey', 'Unirse de inmediato a Francia',
        ex='Federalistas como Camilo Torres querían que cada provincia decidiera más cosas por sí misma. El gobierno fuerte en Santafé era la idea de los centralistas.'),
      N('literal', HEC, '¿Qué declaró Cartagena el 11 de noviembre de 1811?', 'Su independencia absoluta de España', 'Su lealtad eterna al rey Fernando VII', 'Su unión con Santa Marta', 'Su rendición ante Morillo',
        ex='Fue la primera provincia de la Nueva Granada en declarar la independencia absoluta.'),
      N('inferencial', FUE, 'Compara el acta de Santafé (1810) con el acta de Cartagena (1811). ¿Cuál es la diferencia más importante?', 'Santafé reconocía al rey y Cartagena se declaró independiente', 'Santafé se declaró independiente y Cartagena siguió con el rey', 'Las dos actas reconocían a Napoleón como rey', 'Las dos actas dicen exactamente lo mismo',
        ex='Comparar fuentes muestra el cambio: en un año se pasó de reconocer al rey a declararse «Estado libre, soberano e independiente».'),
      N('inferencial', CAU, '¿Qué relación puede haber entre la desunión de las provincias y lo que pasó en 1815?', 'La desunión pudo debilitarlas frente a Morillo', 'La desunión hizo que España las reconociera', 'La desunión evitó que hubiera fusilamientos', 'No puede haber relación entre los dos hechos',
        ex='Es una relación de causa probable: unas provincias que peleaban entre sí tenían menos fuerza para resistir al ejército de Morillo.'),
      N('critico', PSP, 'La declaración de Cartagena se firmó con una multitud de Getsemaní presionando. ¿Qué nos dice ese detalle?', 'Que en la independencia también participó gente del pueblo', 'Que la gente de Getsemaní apoyaba al rey', 'Que la Junta decidió sola y en secreto', 'Que la gente de Getsemaní quería que llegara pronto Morillo',
        ex='La independencia no fue solo obra de los líderes que firmaron: artesanos y trabajadores también influyeron.'),
      N('critico', ETI, 'Durante la Reconquista se fusiló a muchos líderes criollos. ¿Cuál es la mejor manera de juzgar hoy esos hechos?', 'Explicar por qué ocurrieron sin olvidar el sufrimiento que causaron', 'Pensar que esos hechos no importan porque pasaron hace mucho tiempo', 'Decir que merecían morir por desobedecer al rey', 'Ignorarlos porque no aparecen en los exámenes',
        ex='La dimensión ética pide entender el contexto de la época y, a la vez, reconocer el daño causado.')]),
  dict(id='e12', tipo='vf', titulo='¿Verdadero o falso?', insignia='Cazador de mitos', tiempo=15, afirmaciones=[
    dict(t='Entre 1811 y 1815 todas las provincias estuvieron de acuerdo en cómo gobernar.', v=False, ex='Centralistas y federalistas no se pusieron de acuerdo y llegaron a enfrentarse.'),
    dict(t='Cartagena declaró su independencia absoluta el 11 de noviembre de 1811.', v=True, ex='Su acta la declara «Estado libre, soberano e independiente».'),
    dict(t='Los federalistas querían un gobierno fuerte en Santafé.', v=False, ex='Eso querían los centralistas, como Antonio Nariño. Los federalistas, como Camilo Torres, querían provincias con más autonomía.'),
    dict(t='Una multitud de Getsemaní presionó para que Cartagena declarara la independencia.', v=True, ex='Artesanos y trabajadores del barrio se reunieron y presionaron a la Junta.'),
    dict(t='Pablo Morillo llegó en 1815 al frente de la Reconquista española.', v=True, ex='Sitió Cartagena y recuperó el territorio para el rey.'),
    dict(t='Francisco José de Caldas fue fusilado por los patriotas.', v=False, ex='Caldas era patriota y fue fusilado en 1816, durante la Reconquista española.')]),
  dict(id='e13', tipo='parejas', titulo='Personajes, lugares y hechos', insignia='Amigo de los próceres', modo='unir', pares=[
    dict(a='Camilo Torres', b='Federalista, autor del Memorial de agravios'),
    dict(a='Antonio Nariño', b='Centralista: gobierno fuerte en Santafé'),
    dict(a='Pablo Morillo', b='Dirigió la Reconquista y el sitio de Cartagena'),
    dict(a='Francisco José de Caldas', b='Sabio fusilado durante la Reconquista'),
    dict(a='Cartagena', b='Independencia absoluta el 11 de noviembre de 1811'),
    dict(a='Getsemaní', b='Barrio de artesanos que presionó a la Junta')]),
  dict(id='e16', tipo='carrera', titulo='Carrera de la Patria Boba', insignia='Corredor de 1811', tiempo=15, preguntas=[
    Q(HEC, '¿Qué ciudad declaró su independencia absoluta el 11 de noviembre de 1811?', 'Cartagena', 'Santa Marta', 'Santafé', 'Popayán', ex='Cartagena fue la primera provincia en declarar la independencia absoluta.'),
    Q(PER, '¿Qué militar español dirigió la Reconquista en 1815?', 'Pablo Morillo', 'Antonio Nariño', 'Camilo Torres', 'Francisco José de Caldas', ex='Morillo llegó con un gran ejército, sitió Cartagena y recuperó el territorio para el rey.'),
    Q(PER, '¿Qué líder defendía un gobierno central fuerte en Santafé?', 'Antonio Nariño', 'Camilo Torres', 'Pablo Morillo', 'Fernando VII', ex='Nariño era centralista; Camilo Torres, federalista.'),
    Q(LIN, '¿Cuál de estos hechos ocurrió primero?', 'Independencia de Cartagena', 'Sitio de Cartagena por Morillo', 'Fusilamiento de Caldas', 'Batalla del Puente de Boyacá', ex='Orden: Cartagena independiente (1811), sitio de Morillo (1815), fusilamiento de Caldas (1816) y Boyacá (1819).'),
    Q(CYC, 'Comparada con la Junta de Santafé de 1810, ¿qué fue nuevo en Cartagena en 1811?', 'Ya no reconocía al rey', 'Formó una Junta de Gobierno', 'Pidió ayuda a Napoleón', 'Reconoció a Fernando VII', ex='En 1810 se reconocía al rey; en 1811 Cartagena se declaró libre e independiente. Eso es un cambio.'),
    Q(CAU, '¿Cuál fue una consecuencia de la Reconquista española?', 'El fusilamiento de líderes criollos', 'La creación de la Gran Colombia', 'La pelea por el florero', 'La independencia de Cartagena', ex='Con la Reconquista se persiguió y fusiló a muchos líderes criollos, como Caldas.')],
    fuentes=[
      dict(src='Acta de independencia de Cartagena, 11 de noviembre de 1811', fragmento=ACTA_1811, q='Según el fragmento, ¿qué es Cartagena «desde hoy»?', ok='Un Estado libre, soberano e independiente', bad=['Una provincia fiel al rey', 'Una ciudad de Francia', 'Parte de Santa Marta'], ex='La frase «de hecho y por derecho» refuerza que la independencia es completa.'),
      dict(src='Acta de independencia de Cartagena, 11 de noviembre de 1811', fragmento=ACTA_1811_B, q='¿Qué significa estar «absuelta de toda sumisión, vasallaje, obediencia»?', ok='Que ya no tenía que obedecer al rey', bad=['Que debía obedecer más al rey', 'Que pagaría más impuestos', 'Que se uniría a Napoleón'], ex='«Vasallaje» era la obediencia de los súbditos a su rey. Quedar absuelta es quedar libre de ella.')]),
  CI('e17', 'Cierre: Patria Boba, Cartagena y Reconquista', 'Guardián de 1811', 'capsula:m2', [
    ('Provincias divididas', 'Entre 1811 y 1815 centralistas y federalistas no se pusieron de acuerdo y llegaron a enfrentarse.'),
    ('Cartagena, 1811', 'El 11 de noviembre Cartagena se declaró Estado libre, soberano e independiente.'),
    ('El pueblo también', 'Una multitud de Getsemaní presionó a la Junta para que firmara la declaración.'),
    ('La Reconquista', 'En 1815 llegó Pablo Morillo, sitió Cartagena y recuperó el territorio para el rey.'),
    ('Fusilamientos', 'Muchos líderes criollos fueron fusilados, como Francisco José de Caldas en 1816.')],
    [('Cambio', 'De 1810 a 1811 se pasó de reconocer al rey a declarar la independencia absoluta en Cartagena.'),
     ('Causa probable', 'La desunión de las provincias pudo debilitarlas frente al ejército de Morillo.'),
     ('Otras voces', 'La independencia no la hicieron solo los firmantes: también la gente de los barrios populares.')],
    'Si hubieras vivido en 1812, ¿habrías sido centralista o federalista? ¿Por qué?'),
  # =============== MÓDULO 3 ===============
  dict(id='e05', tipo='lectura', titulo='La Campaña Libertadora de 1819', insignia='Explorador del páramo', parrafos=[
    'En 1819, Simón Bolívar y Francisco de Paula Santander salieron de los Llanos con un ejército en el que había muchos llaneros. Cruzaron la cordillera por el páramo de Pisba, con frío y lluvia.',
    'El 25 de julio de 1819 vencieron en el Pantano de Vargas, donde se recuerda la carga de los lanceros dirigida por Juan José Rondón.',
    'El 7 de agosto, en el Puente de Boyacá, derrotaron al ejército realista de José María Barreiro. Tres días después, Bolívar entró a Santafé.'],
    preguntas=[
      N('literal', HEC, '¿Por qué páramo cruzó la cordillera el ejército de Bolívar y Santander?', 'El páramo de Pisba', 'El páramo de Sumapaz', 'El páramo de Santurbán', 'El páramo de Chingaza',
        ex='Salieron de los Llanos y subieron la cordillera Oriental por el páramo de Pisba.'),
      N('literal', LIN, 'Según las fechas de la lectura, ¿qué pasó primero en 1819?', 'La batalla del Pantano de Vargas', 'La batalla del Puente de Boyacá', 'La entrada de Bolívar a Santafé', 'El cruce de Santa Marta',
        ex='Pantano de Vargas (25 de julio), Boyacá (7 de agosto) y entrada a Santafé (tres días después).'),
      N('inferencial', CAU, 'Según la lectura, ¿qué permitió que Bolívar entrara a Santafé?', 'La victoria sobre Barreiro en Boyacá', 'La rendición de Cartagena en 1811', 'Un acuerdo de paz con Napoleón', 'La llegada de Pablo Morillo',
        ex='Tres días después de derrotar a Barreiro en Boyacá, el camino a Santafé quedó abierto.'),
      N('critico', PSP, 'La lectura menciona el frío y la lluvia del páramo. ¿Qué muestra ese detalle?', 'Que la victoria exigió gran esfuerzo a los soldados', 'Que la campaña fue fácil y muy rápida', 'Que el ejército viajó cómodo en barco por el río Magdalena', 'Que los realistas no quisieron pelear',
        ex='Imaginar lo que vivieron los soldados ayuda a entender el costo humano de la campaña.'),
      N('critico', REL, 'El ejército tenía muchos llaneros. ¿Por qué es importante recordarlos, y no solo a Bolívar y Santander?', 'Porque la victoria fue obra de muchas personas', 'Porque los llaneros dirigieron todo el ejército', 'Porque Bolívar y Santander no estuvieron allí', 'Porque los llaneros eran soldados del rey',
        ex='Los jefes planean, pero las batallas las ganan muchas personas cuyos nombres casi no conocemos.')]),
  dict(id='e14', tipo='completar', titulo='Completa la Campaña Libertadora', insignia='Cronista de 1819',
    texto='En 1819, [Bolívar] y [Santander] salieron de los Llanos y cruzaron la cordillera por el páramo de [Pisba]. El 25 de julio vencieron en el [Pantano de Vargas] y el 7 de agosto en el Puente de [Boyacá].',
    extras=['Morillo', 'Cartagena', 'Nariño'], ex='Tres días después de la Batalla de Boyacá, Bolívar entró a Santafé.'),
  dict(id='e06', tipo='puente', titulo='Puente del tiempo', insignia='Constructor del tiempo', hechos=[
    dict(n='Junta de Santafé', f='20 jul 1810'), dict(n='Independencia de Cartagena', f='11 nov 1811'), dict(n='Sitio de Cartagena por Morillo', f='1815'),
    dict(n='Batalla del Pantano de Vargas', f='25 jul 1819'), dict(n='Batalla del Puente de Boyacá', f='7 ago 1819')]),
  dict(id='e08', tipo='museo', titulo='Museo de la Independencia', insignia='Visitante del museo'),
  CI('e18', 'Cierre: la Campaña Libertadora', 'Guardián de Boyacá', 'capsula:m3', [
    ('Desde los Llanos', 'En 1819 Bolívar y Santander salieron de los Llanos con un ejército de muchos llaneros.'),
    ('El páramo de Pisba', 'Cruzaron la cordillera con frío y lluvia: la campaña exigió un gran esfuerzo.'),
    ('Pantano de Vargas', 'El 25 de julio vencieron; se recuerda la carga de los lanceros de Juan José Rondón.'),
    ('Puente de Boyacá', 'El 7 de agosto derrotaron al ejército realista de José María Barreiro.'),
    ('Santafé', 'Tres días después, Bolívar entró a Santafé.')],
    [('Orden', 'Pantano de Vargas (25 de julio) va antes que Boyacá (7 de agosto de 1819).'),
     ('Causa', 'La victoria en Boyacá abrió el camino a Santafé.'),
     ('Relevancia', 'La victoria fue obra de muchas personas, no solo de los jefes.')],
    '¿Qué crees que pensaba un soldado llanero al cruzar el páramo de Pisba? Escríbelo como si fueras él o ella.'),
  # =============== MÓDULO 4 ===============
  dict(id='e07', tipo='lectura', titulo='Santa Marta y los indígenas de Mamatoco', insignia='Cronista samario', parrafos=[
    'Mientras Cartagena se declaraba independiente, Santa Marta se mantuvo fiel al rey de España. También formó una junta, el 10 de agosto de 1810, pero fue disuelta en diciembre de ese mismo año y la ciudad siguió del lado realista.',
    'El 6 de enero de 1813, tropas enviadas desde Cartagena al mando de Pedro Labatut tomaron Santa Marta. Pero el 5 de marzo de 1813, unos doscientos indígenas dirigidos por el cacique Antonio Núñez, de Mamatoco, recuperaron la ciudad para el rey. Participaron comunidades de Mamatoco, Bonda, Ciénaga, Taganga y Gaira.',
    '¿Por qué apoyaron al rey? Historiadores como Steinar Sæther explican que estas comunidades buscaban defender su autonomía y obtener privilegios. Después de esa acción, el tributo que pagaban bajó de 4 a 2 pesos.',
    'Santa Marta pasó a manos de los patriotas en noviembre de 1820, después de la Batalla de Ciénaga. Años después, Simón Bolívar murió allí, en la Quinta de San Pedro Alejandrino, el 17 de diciembre de 1830.',
    'En la independencia no todas las ciudades ni todas las personas querían lo mismo. Cada grupo tenía sus propias razones.'],
    preguntas=[
      N('literal', HEC, '¿Qué hizo Santa Marta mientras Cartagena se declaraba independiente?', 'Se mantuvo fiel al rey de España', 'Se declaró independiente primero', 'Se volvió la capital de la república', 'Se unió a Francia y a Napoleón',
        ex='Santa Marta fue un apoyo de los realistas en el Caribe hasta 1820.'),
      N('literal', PER, '¿Quién dirigió a los indígenas que recuperaron Santa Marta para el rey en 1813?', 'El cacique Antonio Núñez', 'Pedro Labatut', 'Pablo Morillo', 'Camilo Torres',
        ex='Antonio Núñez era cacique de Mamatoco. Labatut, en cambio, mandaba las tropas de Cartagena que habían tomado la ciudad.'),
      N('inferencial', CAU, 'Según la lectura, ¿por qué estas comunidades indígenas apoyaron al rey?', 'Para defender su autonomía y obtener privilegios', 'Porque Bolívar se lo ordenó', 'Porque no sabían que en el Virreinato había una guerra', 'Porque habían nacido en España',
        ex='Tenían intereses propios: conservar su autonomía y mejorar sus condiciones, como pagar menos tributo.'),
      N('critico', PSP, '¿Qué error cometemos si llamamos «traidores» a los indígenas de Mamatoco?', 'Juzgarlos solo desde los patriotas, sin ver sus intereses', 'Ninguno: es la palabra exacta para ellos', 'Confundir el año en que ocurrió la acción', 'Olvidar que Santa Marta queda en la costa del mar Caribe',
        ex='La perspectiva histórica pide entender a cada grupo desde sus propias razones y su época.'),
      N('critico', REL, '¿Por qué vale la pena estudiar también la historia de las ciudades que apoyaron al rey?', 'Porque muestra que hubo distintos puntos de vista', 'Porque demuestra que el rey ganó la guerra', 'Porque Santa Marta fue la capital de Colombia', 'Porque lo de otras ciudades no tiene importancia',
        ex='La independencia no fue una sola historia: hubo grupos con intereses diferentes.')]),
  dict(id='e19', tipo='lectura', titulo='Pedro Romero y los lanceros de Getsemaní', insignia='Lancero de Getsemaní', parrafos=[
    'Pedro Romero era herrero y mulato. Trabajaba como maestro en la Maestranza del Arsenal de Cartagena y vivía en Getsemaní, un barrio de artesanos y trabajadores.',
    'El 11 de noviembre de 1811 una multitud se reunió frente a su casa, en la Calle Larga. Romero encabezó a los lanceros de Getsemaní, hombres de los sectores populares que se armaron en la Aduana y presionaron a la Junta para que declarara la independencia absoluta.',
    'Romero no firmó el acta de independencia, y no se conoce ningún retrato verificado de él.',
    'Durante mucho tiempo se dijo que había nacido en Matanzas, Cuba. Una investigación de 2016 encontró una carta de 1810 que lo llama «natural de Cartagena de Indias». Cuando las fuentes no coinciden, los historiadores las comparan y buscan más pruebas.'],
    preguntas=[
      N('literal', PER, '¿Cuál era el oficio de Pedro Romero?', 'Herrero', 'Abogado', 'Sacerdote', 'Virrey',
        ex='Era herrero y maestro en la Maestranza del Arsenal de Cartagena.'),
      N('literal', HEC, '¿Qué hicieron los lanceros de Getsemaní el 11 de noviembre de 1811?', 'Se armaron y presionaron a la Junta', 'Defendieron al rey contra la Junta', 'Huyeron de Cartagena por el mar', 'Firmaron el acta de independencia',
        ex='Se armaron en la Aduana y presionaron para que se declarara la independencia absoluta. Romero no firmó el acta.'),
      N('inferencial', FUE, 'Sobre el lugar de nacimiento de Romero, ¿qué prueba es más fuerte?', 'Una carta escrita en 1810, cuando él vivía', 'Un rumor que circula hoy en las redes sociales', 'Una pintura hecha en este siglo', 'Lo que dice una telenovela',
        ex='Un documento de la época es una fuente primaria. Aun así, los historiadores lo comparan con otras pruebas.'),
      N('critico', REL, 'Romero no firmó el acta. ¿Por qué es importante estudiarlo?', 'Porque muestra que el pueblo influyó en la independencia', 'Porque fue el primer presidente de la república de Colombia', 'Porque dirigió la Batalla de Boyacá', 'Porque escribió el Memorial de agravios',
        ex='La relevancia no depende solo de firmar documentos: Romero y los lanceros cambiaron lo que pasó ese día.'),
      N('critico', PSP, '¿Qué pudo motivar a artesanos y trabajadores de Getsemaní a apoyar la independencia?', 'Pudieron ver una oportunidad de tener más voz', 'Querían que Morillo llegara pronto', 'El rey de España les ordenó hacerlo para defender la ciudad', 'No tenían ningún interés en el tema',
        ex='Es una hipótesis razonable, no un dato seguro: los historiadores siguen estudiando sus motivos.')]),
  dict(id='e20', tipo='lectura', titulo='Policarpa Salavarrieta y Antonia Santos', insignia='Mensajera de la libertad', parrafos=[
    'Policarpa Salavarrieta trabajaba en Santafé como espía y mensajera de los patriotas: llevaba información a quienes luchaban desde los Llanos.',
    'Fue capturada y el 14 de noviembre de 1817 fue fusilada en la Plaza Mayor de Santafé. Se le atribuye esta frase:',
    doc(POLICARPA, 'Frase atribuida a Policarpa Salavarrieta, 1817', 'dio su vida por los derechos de su tierra.'),
    'Antonia Santos nació en Pinchote en 1782. Apoyó a la guerrilla de Coromoro, que luchaba contra los realistas en la provincia del Socorro.',
    'Fue capturada el 12 de julio de 1819 y fusilada en el Socorro el 28 de julio. Su muerte provocó un levantamiento: el 4 de agosto de 1819, en la Batalla de Pienta, en Charalá, la gente de la región retrasó a cerca de 800 soldados realistas al mando de Lucas González. Tres días después se libró la Batalla de Boyacá.',
    'Estas historias muestran que las mujeres también participaron en la independencia.'],
    preguntas=[
      N('literal', PER, '¿Qué hacía Policarpa Salavarrieta para los patriotas?', 'Era espía y mensajera', 'Dirigía el ejército del Llano', 'Escribía las actas de la Junta', 'Era la virreina de Santafé',
        ex='Llevaba información a los patriotas que luchaban desde los Llanos.'),
      N('literal', LIN, '¿Cuál de estos hechos ocurrió primero?', 'El fusilamiento de Policarpa', 'El fusilamiento de Antonia Santos', 'La Batalla de Pienta', 'La Batalla de Boyacá',
        ex='Policarpa (1817), Antonia Santos (28 de julio de 1819), Pienta (4 de agosto) y Boyacá (7 de agosto).'),
      N('inferencial', CAU, '¿Qué consecuencia tuvo el fusilamiento de Antonia Santos?', 'Un levantamiento que llevó a la Batalla de Pienta', 'El fin inmediato de toda la guerra', 'La llegada de Pablo Morillo y su ejército a Cartagena', 'La firma del acta de Cartagena',
        ex='Su muerte provocó la reacción de la gente de la región, que combatió en Pienta.'),
      N('inferencial', FUE, 'La lectura dice que a Policarpa «se le atribuye» la frase. ¿Por qué usar esas palabras?', 'Porque no hay total certeza de que la dijera así', 'Porque la frase la escribió Bolívar', 'Porque es una frase de una película', 'Porque así se dice siempre que algo es mentira o inventado',
        ex='«Se le atribuye» indica que la tradición la asigna a ella, aunque no tengamos una prueba completa. Un buen lector nota esas palabras.'),
      N('critico', REL, '¿Por qué la Batalla de Pienta sirve para entender la de Boyacá?', 'Porque retrasó soldados realistas días antes', 'Porque fue la misma batalla con otro nombre', 'Porque ocurrió muchos años después', 'Porque en ella murió José María Barreiro',
        ex='Tres días antes de Boyacá, en Pienta se retrasó a cerca de 800 soldados realistas.'),
      N('critico', ETI, 'Policarpa y Antonia Santos fueron fusiladas por ayudar a los patriotas. ¿Qué reflexión es más adecuada?', 'Reconocer su valor y pensar en el costo de la guerra', 'Pensar que fue justo porque desobedecieron', 'Creer que su historia no importa porque eran mujeres y no soldados', 'Olvidarlas porque no eran militares',
        ex='La dimensión ética pide valorar sus acciones y reflexionar sobre la violencia de la época.')]),
  dict(id='e21', tipo='cestas', titulo='¿Hecho u opinión?', insignia='Lector crítico',
    instruccion='Un hecho se puede comprobar con fuentes. Una opinión o interpretación es lo que alguien piensa. Lleva cada frase a su cesta.',
    cestas=[dict(nombre='Hecho comprobable', color='#86EFAC'), dict(nombre='Opinión o interpretación', color='#F9A8D4')],
    items=[dict(t='Cartagena declaró su independencia absoluta el 11 de noviembre de 1811', c=0, ex='Se comprueba con el acta firmada ese día.'),
           dict(t='Policarpa Salavarrieta fue fusilada en Santafé en 1817', c=0, ex='Hay registros de la época que lo confirman.'),
           dict(t='En 1813 indígenas de Mamatoco ayudaron a recuperar Santa Marta para el rey', c=0, ex='Los historiadores lo documentan con fuentes de la época.'),
           dict(t='Antonia Santos nació en Pinchote', c=0, ex='Es un dato que se puede comprobar en los registros.'),
           dict(t='Pedro Romero fue el prócer más valiente de todos', c=1, ex='«El más valiente» es un juicio: depende de quién lo diga.'),
           dict(t='Los indígenas de Santa Marta se equivocaron al apoyar al rey', c=1, ex='Es una opinión. Ellos tenían sus propias razones.'),
           dict(t='Sin la Batalla de Pienta no se habría ganado en Boyacá', c=1, ex='Es una hipótesis: no se puede comprobar qué habría pasado.'),
           dict(t='Las mujeres de la independencia merecen más monumentos', c=1, ex='Es una opinión sobre lo que debería hacerse hoy.')]),
  dict(id='e22', tipo='carrera', titulo='Carrera de las otras voces', insignia='Corredor de las otras voces', tiempo=15, preguntas=[
    Q(PER, '¿Quién encabezó a los lanceros de Getsemaní en 1811?', 'Pedro Romero', 'Pablo Morillo', 'Antonio Nariño', 'Pedro Labatut', ex='Pedro Romero, herrero de Getsemaní.'),
    Q(PER, '¿Quién fue fusilada en el Socorro en julio de 1819?', 'Antonia Santos', 'Policarpa Salavarrieta', 'Manuela Beltrán', 'Mercedes Ábrego', ex='Antonia Santos fue fusilada el 28 de julio de 1819. Policarpa fue fusilada en Santafé en 1817.'),
    Q(HEC, '¿Qué comunidades ayudaron a recuperar Santa Marta para el rey en 1813?', 'Indígenas de Mamatoco y otros pueblos', 'Los lanceros de Getsemaní de Cartagena', 'Llaneros de Bolívar', 'Soldados de Napoleón', ex='Unos doscientos indígenas dirigidos por el cacique Antonio Núñez.'),
    Q(PSP, '¿Qué tienen en común Pedro Romero, Policarpa y los indígenas de Mamatoco?', 'No eran los jefes más conocidos, pero influyeron', 'Todos apoyaron al rey de España', 'Todos firmaron actas de independencia en sus ciudades', 'Todos nacieron en Santa Marta', ex='Las «otras voces» muestran que la independencia la vivieron y la influyeron muchas personas.'),
    Q(FUE, 'Si dos fuentes dicen cosas distintas, ¿qué debe hacer un historiador?', 'Compararlas y buscar más pruebas', 'Creerle a la primera que lea', 'Inventar lo que falta', 'Descartar las dos sin leerlas', ex='Así se resolvió la duda sobre el lugar de nacimiento de Pedro Romero.'),
    Q(ETI, 'Hoy, ¿cómo deberíamos recordar a personas como Antonia Santos?', 'Valorando su papel con base en fuentes', 'Olvidándolas porque no eran jefes', 'Inventándoles hazañas para admirarlas', 'Recordando solo a los generales', ex='Recordar con justicia es reconocer su papel sin exagerar ni inventar.')],
    fuentes=[
      dict(src='Frase atribuida a Policarpa Salavarrieta, 1817', fragmento=POLICARPA, q='Según esta frase, ¿por qué moría Policarpa?', ok='Por defender los derechos de su patria', bad=['Por defender al rey', 'Por una enfermedad', 'Por un accidente'], ex='La frase, atribuida a ella, explica su muerte como un sacrificio por la patria.'),
      dict(src='Acta de independencia de Cartagena, 11 de noviembre de 1811', fragmento=ACTA_1811, q='Los lanceros de Getsemaní presionaron para que se firmara este documento. ¿Qué declaraba?', ok='Que Cartagena era un Estado libre e independiente', bad=['Que Cartagena obedecía al rey', 'Que Getsemaní era una ciudad aparte', 'Que Pedro Romero sería el gobernador'], ex='Es el acta de independencia absoluta de Cartagena.')]),
  CI('e23', 'Cierre: otras voces de la independencia', 'Guardián de las otras voces', 'capsula:m4', [
    ('Santa Marta realista', 'Santa Marta se mantuvo fiel al rey y solo pasó a los patriotas en noviembre de 1820.'),
    ('Los indígenas de Mamatoco', 'En 1813, dirigidos por el cacique Antonio Núñez, recuperaron Santa Marta para el rey.'),
    ('Pedro Romero', 'Herrero de Getsemaní: encabezó a los lanceros que presionaron a la Junta de Cartagena en 1811.'),
    ('Policarpa Salavarrieta', 'Espía y mensajera de los patriotas, fusilada en Santafé en 1817.'),
    ('Antonia Santos', 'Apoyó a la guerrilla de Coromoro. Su fusilamiento en 1819 provocó la Batalla de Pienta.')],
    [('Perspectiva', 'Cada grupo tenía sus razones: los indígenas de Mamatoco buscaban defender su autonomía.'),
     ('Evidencia', 'Cuando las fuentes no coinciden, se comparan y se buscan más pruebas.'),
     ('Hecho u opinión', 'Un hecho se comprueba con fuentes; una opinión es lo que alguien piensa.')],
    '¿De cuál de estas personas te gustaría que se hablara más en tu colegio? ¿Por qué?'),
  # =============== MÓDULO 5 ===============
  dict(id='e24', tipo='lectura', titulo='Nace la República de Colombia', insignia='Constituyente de Cúcuta', parrafos=[
    'Después de Boyacá la guerra no terminó de inmediato. El Congreso de Angostura, reunido desde el 15 de febrero de 1819, aprobó el 17 de diciembre de 1819 la Ley Fundamental que unió a Venezuela y la Nueva Granada en una sola república, Colombia. Los historiadores la llaman Gran Colombia.',
    'El 30 de agosto de 1821 se firmó en Cúcuta la Constitución de la nueva república.',
    'En el Caribe la guerra siguió. Santa Marta pasó a los patriotas en noviembre de 1820, después de la Batalla de Ciénaga, y los patriotas entraron a Cartagena el 10 de octubre de 1821.',
    'No todo cambió. Según la Constitución de Cúcuta, para votar en las elecciones de la parroquia había que estar casado o tener más de 21 años, tener una propiedad de al menos 100 pesos o un oficio útil y, desde 1840, saber leer y escribir. Las mujeres votaron por primera vez en todo el país mucho después, en 1957.',
    'La Gran Colombia se disolvió a finales de 1830. Ese mismo año, el 17 de diciembre, murió Bolívar en Santa Marta.'],
    preguntas=[
      N('literal', HEC, '¿Qué unió la Ley Fundamental de diciembre de 1819?', 'Venezuela y la Nueva Granada', 'Cartagena, Santa Marta y Santafé', 'España y Francia', 'Perú y Bolivia',
        ex='Así nació la república de Colombia, que los historiadores llaman Gran Colombia.'),
      N('literal', LIN, '¿Cuál de estos hechos ocurrió primero?', 'La Ley Fundamental de Angostura', 'La Constitución de Cúcuta', 'La entrada patriota a Cartagena', 'La disolución de la Gran Colombia',
        ex='Ley Fundamental (diciembre de 1819), Constitución de Cúcuta (agosto de 1821), Cartagena (octubre de 1821) y disolución (1830).'),
      N('inferencial', CAU, '¿Por qué Santa Marta y Cartagena pasaron a los patriotas solo en 1820 y 1821?', 'Porque la guerra siguió en el Caribe después de Boyacá', 'Porque esas ciudades no existían antes de 1820 en el mapa', 'Porque Bolívar se olvidó de ellas', 'Porque Boyacá ocurrió en 1821',
        ex='Boyacá liberó el centro del país, pero en otras regiones los realistas siguieron resistiendo.'),
      N('inferencial', CYC, 'Después de la independencia, ¿qué SIGUIÓ IGUAL según la lectura?', 'No todas las personas podían votar', 'Se seguía obedeciendo al rey de España', 'Seguía gobernando la Junta de 1810', 'Santa Marta siguió siendo realista para siempre',
        ex='Cambió el gobierno, pero para votar había que tener propiedad u oficio útil, y las mujeres no votaron hasta 1957.'),
      N('critico', PSP, 'Un campesino de 1821, soltero, de 18 años y sin propiedad ni oficio reconocido, ¿podía votar?', 'No: no cumplía los requisitos de la Constitución', 'Sí: la independencia dio el voto a todos', 'Sí, pero solo si vivía en Santafé', 'No, porque las elecciones eran solo en España',
        ex='No estaba casado, no tenía más de 21 años y no tenía propiedad ni oficio útil. Mirar los requisitos ayuda a ver quién quedaba por fuera.'),
      N('critico', REL, '¿Por qué conviene estudiar lo que pasó después de 1819 para entender la independencia?', 'Porque muestra qué cambió y qué no para las personas', 'Porque la guerra terminó justo el 7 de agosto', 'Porque después de 1819 no pasó nada importante en el país', 'Porque Boyacá fue la última batalla de América',
        ex='Las consecuencias de un hecho ayudan a medir su importancia real.')]),
  dict(id='e25', tipo='lectura', titulo='¿Libres todos?', insignia='Defensor de la libertad', parrafos=[
    'La independencia hablaba de libertad, pero en la nueva república seguía existiendo la esclavitud de personas africanas y de sus descendientes.',
    'En julio de 1821 el Congreso de Cúcuta aprobó la Ley de libertad de partos: los hijos de las mujeres esclavizadas nacerían libres, pero debían trabajar para el dueño de su madre hasta los 18 años. Se crearon juntas de manumisión para ir pagando la libertad de algunas personas.',
    'La abolición total llegó tres décadas después: la ley del 21 de mayo de 1851 ordenó que, desde el 1 de enero de 1852, todas las personas esclavizadas fueran libres. La ley pagó una compensación a los dueños.',
    'Por eso los historiadores dicen que la independencia trajo cambios, pero también continuidades: algunas desigualdades de la Colonia siguieron por muchos años.'],
    preguntas=[
      N('literal', HEC, '¿Qué estableció la Ley de libertad de partos de 1821?', 'Los hijos de esclavizadas nacían libres, con condiciones', 'Todas las personas esclavizadas quedaron libres de inmediato', 'Se prohibió tener hijos a las esclavizadas', 'Los dueños debían salir del país',
        ex='Nacían libres, pero debían trabajar para el dueño de su madre hasta los 18 años.'),
      N('literal', LIN, '¿Desde qué fecha fueron libres todas las personas esclavizadas?', 'Desde el 1 de enero de 1852', 'Desde el 20 de julio de 1810', 'Desde el 7 de agosto de 1819', 'Desde el 30 de agosto de 1821',
        ex='La ley es del 21 de mayo de 1851 y la libertad empezó a regir el 1 de enero de 1852.'),
      N('inferencial', CYC, 'Un niño nacido en 1822, hijo de una mujer esclavizada, ¿era completamente libre?', 'Nacía libre, pero trabajaba para el dueño hasta los 18', 'Sí: no tenía ninguna obligación', 'No: seguía esclavizado toda su vida, como su madre y su abuela', 'Sí, y además recibía tierras',
        ex='La ley cambió su condición, pero mantuvo una obligación con el dueño: cambio y continuidad al mismo tiempo.'),
      N('inferencial', LIN, '¿Cuántos años pasaron entre la Batalla de Boyacá (1819) y la libertad de todas las personas esclavizadas (1852)?', 'Unos 33 años', 'Unos 3 años', 'Unos 100 años', 'Ninguno: fue el mismo año',
        ex='1852 menos 1819 da 33 años: más de una generación vivió esclavizada en la república independiente.'),
      N('critico', ETI, 'La ley de 1851 pagó una compensación a los dueños. ¿Qué pregunta ética plantea eso?', '¿Era justo pagar por liberar a quien nunca debió ser propiedad?', '¿Cuánto dinero recibieron los dueños con esa ley de 1851?', '¿Por qué la ley se firmó en el mes de mayo?', '¿Quién escribió a mano la ley de 1851?',
        ex='La dimensión ética invita a preguntarse por la justicia de las decisiones del pasado, entendiendo su contexto.'),
      N('critico', REL, '¿Por qué es importante estudiar estas leyes al hablar de independencia?', 'Porque la libertad no llegó a todos al mismo tiempo', 'Porque la independencia acabó la esclavitud en 1810', 'Porque no tienen relación con la independencia', 'Porque solo afectaron a los españoles',
        ex='Hablar de independencia sin esta historia deja por fuera a miles de personas que siguieron esclavizadas.')]),
  dict(id='e26', tipo='cestas', titulo='¿Qué cambió y qué siguió igual?', insignia='Medidor del cambio',
    instruccion='Después de 1819, ¿qué cambió y qué siguió igual por un tiempo? Lleva cada frase a su cesta.',
    cestas=[dict(nombre='Cambió', color='#86EFAC'), dict(nombre='Siguió igual por un tiempo', color='#FDBA74')],
    items=[dict(t='Ya no se obedecía al rey de España', c=0, ex='El gobierno pasó a la nueva república.'),
           dict(t='Hubo una Constitución propia (Cúcuta, 1821)', c=0, ex='Se firmó el 30 de agosto de 1821.'),
           dict(t='Venezuela y la Nueva Granada formaron una sola república', c=0, ex='Lo estableció la Ley Fundamental de diciembre de 1819.'),
           dict(t='Los hijos de mujeres esclavizadas nacían libres (desde 1821)', c=0, ex='Fue un cambio, aunque con la obligación de trabajar hasta los 18 años.'),
           dict(t='Existía la esclavitud', c=1, ex='Siguió hasta el 1 de enero de 1852.'),
           dict(t='Para votar había que tener propiedad o un oficio útil', c=1, ex='Muchas personas quedaban por fuera de las elecciones.'),
           dict(t='Las mujeres no votaban', c=1, ex='Votaron por primera vez en todo el país en 1957.'),
           dict(t='La guerra continuaba en el Caribe', c=1, ex='Santa Marta pasó a los patriotas en 1820 y Cartagena en 1821.')]),
  dict(id='e27', tipo='puente', titulo='Puente del tiempo: después de Boyacá', insignia='Constructor de la república', hechos=[
    dict(n='Batalla del Puente de Boyacá', f='7 ago 1819'), dict(n='Ley Fundamental de Angostura', f='17 dic 1819'), dict(n='Constitución de Cúcuta', f='30 ago 1821'),
    dict(n='Muerte de Bolívar en Santa Marta', f='17 dic 1830'), dict(n='Libertad de todas las personas esclavizadas', f='1 ene 1852')]),
  dict(id='e28', tipo='vf', titulo='Detecta el error', insignia='Detective de errores', tiempo=15, afirmaciones=[
    dict(t='Después de la Batalla de Boyacá terminó la guerra en todo el territorio.', v=False, ex='Error: la guerra siguió en el Caribe. Santa Marta pasó a los patriotas en 1820 y Cartagena en 1821.'),
    dict(t='La Ley Fundamental de 1819 unió a Venezuela y la Nueva Granada.', v=True, ex='Así nació la república de Colombia, la Gran Colombia.'),
    dict(t='Con la ley de 1821 quedaron libres todas las personas esclavizadas.', v=False, ex='Error: solo nacían libres los hijos de mujeres esclavizadas, y con condiciones. La libertad de todos llegó en 1852.'),
    dict(t='Según la Constitución de Cúcuta, cualquier persona podía votar.', v=False, ex='Error: había que estar casado o ser mayor de 21 años y tener propiedad u oficio útil.'),
    dict(t='La esclavitud se abolió con una ley de 1851 que rigió desde 1852.', v=True, ex='Ley del 21 de mayo de 1851; libertad desde el 1 de enero de 1852.'),
    dict(t='Simón Bolívar murió en Santafé en 1830.', v=False, ex='Error de lugar: murió en Santa Marta, en la Quinta de San Pedro Alejandrino, el 17 de diciembre de 1830.')]),
  CI('e29', 'Cierre: después de Boyacá', 'Guardián de la república', 'capsula:m5', [
    ('Nace Colombia', 'El 17 de diciembre de 1819 la Ley Fundamental unió a Venezuela y la Nueva Granada.'),
    ('Una Constitución', 'El 30 de agosto de 1821 se firmó en Cúcuta la Constitución de la república.'),
    ('La guerra sigue', 'Santa Marta pasó a los patriotas en 1820 y Cartagena en 1821.'),
    ('¿Libres todos?', 'En 1821 los hijos de mujeres esclavizadas nacían libres, con condiciones. La libertad de todos llegó en 1852.'),
    ('Votar', 'Para votar había que tener propiedad u oficio útil. Las mujeres votaron por primera vez en 1957.')],
    [('Cambio', 'Se dejó de obedecer al rey y hubo una Constitución propia.'),
     ('Continuidad', 'La esclavitud y muchas desigualdades siguieron por años.'),
     ('Ética', 'Vale preguntarse si era justo compensar a los dueños y no a las personas esclavizadas.')],
    'Para ti, ¿la independencia significó libertad para todas las personas? Explica tu respuesta con un ejemplo.'),
  # =============== CIERRE DE LA RUTA ===============
  dict(id='e09', tipo='encuesta', encuesta='entorno', titulo='Evalúa el ambiente', insignia='Consejero del AVA'),
  dict(id='e10', tipo='encuesta', encuesta='final', titulo='Encuesta final', insignia='Prócer de la ruta'),
]
E = {e['id']: e for e in estaciones}
def M(id, titulo, objetivo, material, ids): return dict(id=id, titulo=titulo, objetivo=objetivo, material=material, estaciones=[E[i] for i in ids])
T = lambda titulo, texto: dict(tipo='texto', titulo=titulo, texto=texto)
H = lambda fecha, titulo, texto='': dict(fecha=fecha, titulo=titulo, texto=texto)
LT = lambda titulo, hitos: dict(tipo='linea', titulo=titulo, texto='Toca cada fecha para leer qué pasó.', hitos=hitos)
F = lambda titulo, referencia, guia, texto='': dict(tipo='fuente', titulo=titulo, referencia=referencia, texto=texto, guia=guia)
modulos = [
  M('m1', 'La crisis de 1808 y el 20 de julio', 'Explicar por qué se formaron juntas de gobierno en 1810, distinguir causas externas e internas y usar el acta del 20 de julio como evidencia.', [
    T('¿Qué pasó en España en 1808?', 'En 1808 el ejército de Napoleón invadió España y el rey Fernando VII quedó preso. Sin rey en el trono, en varias ciudades de América se formaron juntas para gobernar mientras él volvía.'),
    T('Causas externas e internas', 'Las causas externas vinieron de afuera: la invasión de Napoleón, el ejemplo de la independencia de Estados Unidos y las ideas de la Ilustración y de la Revolución francesa.\n\nLas causas internas nacieron en el Virreinato: los criollos eran excluidos de los cargos más altos, el comercio solo podía hacerse con España y la Corona cobraba impuestos. En 1809 Camilo Torres escribió el Memorial de agravios para reclamar porque la Junta Central llamó a nueve representantes de América y a treinta y seis de España.'),
    T('El 20 de julio de 1810', 'En Santafé, una pelea por un florero sirvió de chispa y ese mismo día se formó una Junta de Gobierno. En su acta, la Junta todavía reconocía a Fernando VII como rey.'),
    T('¿Cómo leer un documento de la época?', 'Una fuente primaria es un documento hecho en la época que se estudia, como un acta o una carta. Al leerla, pregúntate: ¿quién la escribió?, ¿cuándo?, ¿para qué? y ¿qué dice exactamente? Las palabras del documento son la evidencia; lo que contamos después es la interpretación.'),
    LT('Línea de tiempo: de 1808 a 1810', [
      H('1808', 'Napoleón invade España', 'El ejército de Napoleón invadió España y el rey Fernando VII quedó preso.'),
      H('1809', 'Memorial de agravios', 'Camilo Torres reclamó porque América tenía menos representantes que España en la Junta Central.'),
      H('20 jul 1810', 'Junta de Gobierno en Santafé', 'Una pelea por un florero sirvió de chispa y ese mismo día se formó una Junta de Gobierno.')]),
    F('Acta de la Junta de Santafé', 'Acta del 20 de julio de 1810', 'Mientras lees, busca a quién reconocía todavía la Junta como rey y con qué condición.', '«' + ACTA_1810_JUNTA + '»\n\n«' + ACTA_1810 + '»'),
    F('Memorial de agravios', 'Camilo Torres, 1809', 'Mientras lees, busca qué reclamaba Camilo Torres sobre los americanos.', '«' + MEMORIAL + '»\n\n«' + MEMORIAL_IGUALDAD + '»')],
    ['e01', 'e02', 'e11', 'e03', 'e15']),
  M('m2', 'Patria Boba, Cartagena y Reconquista', 'Comparar las posturas de centralistas y federalistas, contrastar las actas de 1810 y 1811 y reconocer las consecuencias de la Reconquista.', [
    T('Centralistas y federalistas', 'Entre 1811 y 1815 las provincias no se pusieron de acuerdo. Los centralistas, como Antonio Nariño, querían un gobierno fuerte en Santafé. Los federalistas, como Camilo Torres, querían provincias con más autonomía.'),
    T('Cartagena, 11 de noviembre de 1811', 'Cartagena declaró su independencia absoluta. Una multitud del barrio de Getsemaní, de artesanos y trabajadores, presionó a la Junta para que firmara la declaración.'),
    T('La Reconquista', 'En 1815 llegó desde España el general Pablo Morillo con un gran ejército. Sitió Cartagena y recuperó el territorio para el rey. Muchos líderes criollos fueron fusilados, entre ellos el sabio Francisco José de Caldas.'),
    LT('Línea de tiempo: de 1811 a 1816', [
      H('11 nov 1811', 'Independencia absoluta de Cartagena', 'Cartagena se declaró Estado libre, soberano e independiente.'),
      H('1815', 'Sitio de Cartagena', 'El general Pablo Morillo sitió Cartagena al frente de la Reconquista española.'),
      H('1816', 'Fusilamiento de Caldas', 'El sabio Francisco José de Caldas fue fusilado durante la Reconquista.')]),
    F('Acta de independencia de Cartagena', 'Acta del 11 de noviembre de 1811', 'Compárala con el acta de Santafé de 1810: ¿qué cambió en un año?', '«' + ACTA_1811 + '»\n\n«' + ACTA_1811_B + '»')],
    ['e04', 'e12', 'e13', 'e16', 'e17']),
  M('m3', 'La Campaña Libertadora de 1819', 'Ordenar en el tiempo los hechos de 1810 a 1819 y explicar cómo se logró la victoria de Boyacá.', [
    T('Del páramo a Boyacá', 'En 1819, Simón Bolívar y Francisco de Paula Santander salieron de los Llanos con un ejército en el que había muchos llaneros. Cruzaron la cordillera por el páramo de Pisba.\n\nEl 25 de julio vencieron en el Pantano de Vargas y el 7 de agosto, en el Puente de Boyacá, derrotaron al ejército realista de José María Barreiro.'),
    LT('Línea de tiempo: 1819', [
      H('25 jul 1819', 'Batalla del Pantano de Vargas', 'Se recuerda la carga de los lanceros dirigida por Juan José Rondón.'),
      H('7 ago 1819', 'Batalla del Puente de Boyacá', 'El ejército patriota derrotó al ejército realista de José María Barreiro.'),
      H('10 ago 1819', 'Bolívar entra a Santafé', 'Tres días después de la Batalla de Boyacá, Bolívar entró a Santafé.')])],
    ['e05', 'e14', 'e06', 'e08', 'e18']),
  M('m4', 'Otras voces de la independencia', 'Reconocer la participación de grupos poco nombrados (indígenas, artesanos, mujeres), comprender sus razones y distinguir hechos de opiniones.', [
    T('Santa Marta y los indígenas de Mamatoco', 'Santa Marta se mantuvo fiel al rey. En 1813, unos doscientos indígenas dirigidos por el cacique Antonio Núñez, de Mamatoco, recuperaron la ciudad para el rey. Buscaban defender su autonomía y obtener privilegios.'),
    T('Pedro Romero', 'Herrero y mulato de Getsemaní. El 11 de noviembre de 1811 encabezó a los lanceros que presionaron a la Junta de Cartagena para que declarara la independencia absoluta.'),
    T('Policarpa Salavarrieta y Antonia Santos', 'Policarpa fue espía y mensajera de los patriotas; la fusilaron en Santafé el 14 de noviembre de 1817. Antonia Santos apoyó a la guerrilla de Coromoro; la fusilaron en el Socorro el 28 de julio de 1819, y su muerte provocó la Batalla de Pienta.'),
    T('Hecho u opinión', 'Un hecho se puede comprobar con fuentes: «Cartagena declaró su independencia el 11 de noviembre de 1811». Una opinión o interpretación es lo que alguien piensa: «fue el día más importante de la historia». Ambas son útiles, pero hay que saber distinguirlas.'),
    LT('Línea de tiempo: otras voces', [
      H('11 nov 1811', 'Los lanceros de Getsemaní', 'Pedro Romero encabezó a los lanceros que presionaron a la Junta de Cartagena.'),
      H('5 mar 1813', 'Indígenas recuperan Santa Marta', 'Unos doscientos indígenas dirigidos por el cacique Antonio Núñez recuperaron la ciudad para el rey.'),
      H('14 nov 1817', 'Fusilamiento de Policarpa', 'Fue fusilada en la Plaza Mayor de Santafé.'),
      H('28 jul 1819', 'Fusilamiento de Antonia Santos', 'Fue fusilada en el Socorro.'),
      H('4 ago 1819', 'Batalla de Pienta', 'En Charalá se retrasó a cerca de 800 soldados realistas.')])],
    ['e07', 'e19', 'e20', 'e21', 'e22', 'e23']),
  M('m5', 'Después de Boyacá: qué cambió y qué siguió igual', 'Identificar cambios y continuidades después de 1819 y reflexionar sobre quiénes recibieron la libertad y cuándo.', [
    T('Nace la República de Colombia', 'El 17 de diciembre de 1819 la Ley Fundamental de Angostura unió a Venezuela y la Nueva Granada. El 30 de agosto de 1821 se firmó la Constitución de Cúcuta. La Gran Colombia se disolvió a finales de 1830.'),
    T('¿Quién podía votar?', 'Según la Constitución de Cúcuta, para votar en la parroquia había que estar casado o tener más de 21 años, tener una propiedad de al menos 100 pesos o un oficio útil y, desde 1840, saber leer y escribir. Las mujeres votaron por primera vez en todo el país en 1957.'),
    T('¿Libres todos?', 'En julio de 1821 la Ley de libertad de partos declaró libres a los hijos de las mujeres esclavizadas, aunque debían trabajar para el dueño hasta los 18 años. La libertad de todas las personas esclavizadas llegó el 1 de enero de 1852, por una ley de 1851 que pagó compensación a los dueños.'),
    T('Cambio y continuidad', 'Un cambio es algo que se transforma; una continuidad es algo que sigue igual. Después de la independencia cambió el gobierno, pero siguieron la esclavitud y muchas desigualdades.'),
    LT('Línea de tiempo: de 1819 a 1852', [
      H('17 dic 1819', 'Ley Fundamental de Angostura', 'Unió a Venezuela y la Nueva Granada en la república de Colombia.'),
      H('jul 1821', 'Ley de libertad de partos', 'Los hijos de mujeres esclavizadas nacerían libres, con la obligación de trabajar hasta los 18 años.'),
      H('30 ago 1821', 'Constitución de Cúcuta', 'Fijó los requisitos para votar, entre ellos propiedad u oficio útil.'),
      H('17 dic 1830', 'Muerte de Bolívar', 'Murió en Santa Marta. La Gran Colombia se disolvió a finales de ese año.'),
      H('1 ene 1852', 'Libertad de todas las personas esclavizadas', 'Empezó a regir la ley del 21 de mayo de 1851.')])],
    ['e24', 'e25', 'e26', 'e27', 'e28', 'e29']),
  M('m6', 'Cierre de la ruta', 'Evaluar el ambiente y medir lo aprendido.', [], ['e09', 'e10']),
]
usadas = [e['id'] for m in modulos for e in m['estaciones']]; assert sorted(usadas) == sorted(E), set(E) ^ set(usadas)
assert len(usadas) == len(set(usadas))
estaciones = [e for m in modulos for e in m['estaciones']]
cfg = dict(
  formato='ava-gamificado', version=2, id='ruta-libertad-8', revision=3,
  titulo='Ruta de la Libertad', subtitulo='Independencia de Colombia', etiqueta='CIENCIAS SOCIALES · GRADO 8.°',
  institucion='', docente='', curso='8.°', mundo='Ruta',
  tema=dict(cielo='#8FD0FF', agua='#2F7FD1', principal='#1E2A78', acento='#FFC83D', pista1='#FF5FA2', pista2='#9B5DE5', plataforma='#FFC83D', interfaz='#111536'),
  personajes=personajes,
  ingreso=dict(pedirCodigo=True, etiquetaCodigo='Tu código (te lo da tu profe)', etiquetaSeudonimo='Tu seudónimo para el ranking', codigos=[]),
  gamificacion=dict(niveles=[dict(n='Recluta', xp=0), dict(n='Explorador', xp=500), dict(n='Cronista', xp=1500), dict(n='Historiador', xp=3000), dict(n='Prócer', xp=4500)],
    puntos=dict(acierto=100, rapidez=4, calabozo=30, puente=150, caida=30, minimoPuente=50, lectura=60, encuesta=50, museo=60, item=20, racha=5, minijuego=40, cierre=60)),
  desbloqueo='secuencial', pinDocente='2027',
  modalidad='practica', medicion=dict(induccion=''),
  registro=dict(url='', clave=''),
  encuestas=encuestas, modulos=modulos,
)
out = os.path.join(os.path.dirname(__file__), '..', 'plantillas', 'independencia.json')
json.dump(cfg, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(estaciones), 'estaciones')
