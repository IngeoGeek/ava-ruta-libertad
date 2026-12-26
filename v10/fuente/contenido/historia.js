// Guion de la aventura «La brújula del cronista». Los diálogos son recreaciones didácticas y el Olvido es inventado.
// Posiciones en el plano del motor [x, y]. Norte real: -x · sur: +x · occidente (mar): -y · oriente (Sierra): +y.
// «mira» usa los ejes del motor: N = +y, S = -y, E = +x, O = -x. {o|a} cambia según el personaje que creó el estudiante.
// Cada paso dice qué hacer (guia) y para qué (para). Pasos: habla, prueba, mini, mapa, decide y escribe. luz: [x, y, radio] que recupera el color.
const doc = (pr, en, x) => ({ tipo: 'prueba', pr, en, ...x });
const mini = (id, en, x) => ({ tipo: 'mini', id, en, ...x });
const decide = (id, en, x) => ({ tipo: 'decide', id, en, ...x });
const mapa = (x) => ({ tipo: 'mapa', ...x });
const escribe = (casos, c, x) => ({ tipo: 'escribe', casos, c, ...x });

export const NORTE = '¿Por qué en la independencia no todos querían lo mismo?';
export const SITIOS = {
  fuerte: { n: 'Fuerte', x: -63, y: 4 }, aduana: { n: 'Aduana', x: -28, y: -9 }, iglesia: { n: 'Iglesia', x: -29, y: 25 }, correo: { n: 'Torre del correo', x: -28, y: -41 }, mercado: { n: 'Mercado', x: -11, y: 1 }, muelle: { n: 'Muelle', x: 1, y: -50 }, plaza: { n: 'Plaza', x: 0, y: 4 }, cabildo: { n: 'Cabildo', x: 0, y: 27 },
  archivo: { n: 'Archivo', x: 25, y: 25 }, imprenta: { n: 'Imprenta', x: 27, y: 6 }, puente: { n: 'Puente', x: 46.8, y: 14 }, rio: { n: 'Río', x: 46, y: -12 }, mamatoco: { n: 'Mamatoco', x: 72, y: 9 }, capilla: { n: 'Capilla', x: 93, y: 16 }, linderos: { n: 'Linderos', x: 98, y: -5 }, playa: { n: 'Playa', x: -40, y: -24 },
};

export const PROLOGO = {
  cine: ['Santa Marta, 1823. Hoy es la Gran Lectura: el puerto va a escuchar su propia historia.', 'Pero anoche llegó el Olvido. Arrancó cinco páginas del Libro del Puerto y se llevó las voces, los colores y las razones.', 'Solo dejó una frase escrita: «Todos querían lo mismo».'],
  dlg: [['escribana', '¡Por fin, {yo}! Soy Beatriz, la escribana, y hoy te necesito más que nunca.'], ['escribana', 'Mira el Libro del Puerto: le faltan cinco páginas. Donde falta una página, la gente olvida por qué hizo lo que hizo.'], ['yo', '¿Y si no aparecen?'], ['escribana', 'Esta tarde solo leeremos la frase del Olvido. Y será lo único que el puerto recuerde.'], ['kuntur', '¡Eso no va a pasar! Soy Kuntur, y en mi cuello va la brújula del cronista.'], ['kuntur', 'La punta roja busca el norte. La aguja dorada busca la página que falta.'], ['escribana', 'Ese es tu norte: recuperar las cinco páginas y responder una pregunta que nadie ha podido responder.']],
  antes: [['escribana', 'Antes de salir, cinco preguntas. No tienen nota: quiero ver cómo piensas hoy.']],
  brujula: [['kuntur', 'Ahora, a ubicarse. El mar queda al occidente: por allá se oculta el sol. La Sierra queda al oriente: por allá sale.'], ['kuntur', 'El fuerte está al norte. El río y Mamatoco, al sur. ¿Vamos? Yo grito un rumbo y tú corres.']],
  fin: [['kuntur', '¡Ya no te pierdes! La primera página se abrió en 1810. Toma aire… ¡y salta!']],
};

export const CAPS = [
  {
    n: 1, t: 'El pregonero sin voz', anio: '1808 a 1810', hab: 'C', mom: 'alba', ini: [0, -27.5, 'N'], lugar: 'Muelle, mercado y plaza',
    frase: 'Un florero lo cambió todo.', norte: 'Devolverle al pregonero la noticia completa: ¿por qué cambió el gobierno en 1810?',
    intro: [['kuntur', '¡Entramos en la página! Es 1810 y está amaneciendo. Mira: el sol sale por el oriente, detrás de la Sierra.'], ['kuntur', 'Casi todo está gris. El Olvido ya pasó por aquí. Vamos donde el pregonero: él sabe todas las noticias.']],
    pasos: [
      { tipo: 'habla', con: 'pregonero', mira: 'S', en: [3.4, -1.6], guia: 'Habla con el pregonero en la plaza', para: 'Su trabajo es contar las noticias. Si perdió una, hay que saber qué le falta.', dlg: [['pregonero', '¡Extra, extra! ¡Un florero lo cambió todo! Un florero… un florero… ¿Y qué más iba?'], ['pregonero', 'Se me borró la noticia. Tengo que gritarla hoy y solo me queda eso.'], ['yo', 'Una pelea por un florero no tumba un gobierno. Falta algo.'], ['pregonero', 'Faltan tres pedazos: quién mandaba, qué molestaba a la gente y qué encendió la pelea. ¿Me ayudas?']] },
      mini('aguas', [4.4, -49.2], { con: 'capitan', mira: 'E', pr: ['P1'], luz: [4, -46, 24], guia: 'Busca al capitán en el muelle', para: 'Las noticias de España llegaban en barco. El primer pedazo tuvo que entrar por el mar.', dlg: [['capitan', '¡Mi libro de a bordo! El Olvido lo sacudió y las hojas están cayendo al agua.'], ['capitan', 'Necesito las de 1808. Las de otros años, déjalas pasar.'], ['kuntur', '¡Al bote! Yo te cuido la orilla.']], fin: [['capitan', '¡Ya me acuerdo! En 1808 traje la peor noticia: Napoleón tenía preso al rey de España.'], ['yo', 'Entonces nadie sabía quién debía mandar.'], ['capitan', 'Exacto. Primer pedazo. Y anota: en 1809 me entregaron una queja de Santafé, llena de números.']] }),
      mapa({ quien: 'capitan', pista: 'La queja de 1809 era un papel del gobierno. Dejé una copia donde se guardan los papeles del puerto.', pide: '¿A dónde vamos por la queja?', ops: [['archivo', 1, 'En el archivo se guardan los papeles. Queda al suroriente de la plaza.'], ['fuerte', 0, 'En el fuerte vigilan la bahía. Allí guardan pólvora, no papeles.'], ['mamatoco', 0, 'Mamatoco está al sur, al otro lado del río. Iremos cuando una pista nos lleve hasta allá.']] }),
      doc('P2', [22.6, 18.6], { con: 'escribana', mira: 'S', obj: 'pergamino', op: [23.5, 18.2, 0.98], base: 'atril', luz: [24, 18, 13], guia: 'Lee la queja en el archivo', para: 'Falta el segundo pedazo: qué molestaba a la gente antes de la pelea.', dlg: [['kuntur', '¡Es doña Beatriz, con trece años menos!'], ['escribana', '¿Nos conocemos? No importa. Aquí está la queja de 1809. Léela completa.']],
        act: { modo: 'subraya', pide: 'Toca la frase que muestra que todavía se sentían parte de la monarquía.', fr: ['El Cabildo de Santafé se queja ante España: las provincias españolas envían 36 representantes al gobierno y toda América, solo 9.', 'También dice que América y España son «partes integrantes» de la misma monarquía.'], ok: [1], fb: ['Ahí está la queja. Pero la pregunta es si se sentían parte de la monarquía.', 'Exacto. Pedían igualdad sin decir que se iban.'] } }),
      decide('E1b', [12.4, 13.6], { con: 'fermin', mira: 'O', guia: 'Fermín sacó una conclusión. Escúchalo', para: 'Si su conclusión está mal, la noticia también va a salir mal.', dlg: [['fermin', '¡Hola! Soy Fermín y repito todo lo que oigo. Creo que me caí dentro del libro.'], ['fermin', 'Leí la queja y ya sé la noticia: en 1809 querían separarse del rey. ¿Cierto?']], bien: [['fermin', 'Ah… pedían que los trataran igual. No decían que se iban. Lo voy a repetir bien.']] }),
      mini('florero', [-8.9, 1.2], { con: 'jacinta', mira: 'E', pr: ['P3'], luz: [-10, 1, 13], guia: 'Ayuda a Jacinta en el mercado', para: 'Su prima vio la pelea en Santafé. En el mercado siempre se sabe qué encendió un problema.', dlg: [['jacinta', '¡Ay, mi florero! Con tanta niebla lo tumbé y se hizo pedazos.'], ['jacinta', 'Es igualito al de Santafé, el de la pelea. Ármalo y te cuento lo que pasó ese día.']], fin: [['jacinta', '¡Quedó como nuevo! Era 20 de julio de 1810, día de mercado, con la plaza llena.'], ['jacinta', 'Unos criollos pidieron prestado un florero y hubo insultos. Pero la gente ya venía molesta desde antes.'], ['yo', 'Tercer pedazo: la pelea fue la chispa.']] }),
      doc('P4', [-5.4, 19.2], { obj: 'pergamino', op: [-5.4, 20.0, 0.98], base: 'atril', luz: [-4, 19, 11], guia: 'Lee el aviso en la puerta del cabildo', para: 'La noticia habla de Santafé. Falta saber qué pasó aquí, en Santa Marta.', dlg: [['kuntur', 'Un aviso oficial. Que tenga sello no quiere decir que lo cuente todo.']],
        act: { modo: 'subraya', pide: 'Toca una frase que muestre que seguían mandando personas cercanas al rey.', fr: ['El 10 de agosto de 1810, con las noticias de Santafé, Santa Marta también formó una junta.', 'La presidió Víctor Salcedo, el gobernador del rey.', 'Los elegidos eran oficiales reales, clérigos y nobles.'], ok: [1, 2], fb: ['Esa frase cuenta qué se formó y cuándo. Busca quién mandaba.', 'Muy bien: el presidente era el hombre del rey.', 'Muy bien: ya eran personas con poder.'] } }),
      mini('hoguera', [0, -2.6], { guia: 'Enciende la hoguera de la plaza', para: 'El fuego llama a la gente. Y te ayuda a separar la leña, la chispa y el humo de esta historia.', dlg: [['kuntur', 'Las causas son como una hoguera: hay leña que se junta por años y una chispa que la enciende.'], ['kuntur', 'Recoge los leños y ponlos donde van. Ojo: también hay humo, que son las consecuencias.']] }),
      decide('E1a', [3.4, -1.6], { con: 'pregonero', mira: 'S', luz: [0, 2, 30], guia: 'Dale la noticia completa al pregonero', para: 'Ya tienes los tres pedazos. Ahora hay que unirlos en una sola frase.', dlg: [['pregonero', '¡Qué fuego! Ya llegó la gente. Me queda poquito papel: dame una sola frase.']], bien: [['pregonero', '¡Extra, extra! ¡Sin rey desde 1808, una pelea encendió la crisis!'], ['pregonero', '¡Volvió mi voz! ¡Gracias, {yo}!']] }),
      escribe(['E1c', 'E1d'], [0, 10.5], { guia: 'Escribe la página frente al cabildo', para: 'Para que la página no se vuelva a borrar, hay que escribirla con buenas razones.' }),
    ],
    cronica: 'El 20 de julio de 1810 hubo una pelea por un florero en Santafé. Pero la leña estaba lista desde antes: el rey estaba preso desde 1808 y América pedía un trato igual. En Santa Marta también hubo junta, y la presidió el gobernador del rey.',
    sorpresa: ['Que el rey estuviera preso dos años antes.', 'Que Santa Marta también tuviera una junta.', 'Que pidieran igualdad sin querer irse.'],
    mientras: 'En diciembre de 1810 los partidarios del rey tomaron el control de la Junta de Santa Marta y sacaron a quienes pedían más autonomía.', puente: 'La aguja dorada ya señala la segunda página. Huele a tinta… y sopla un viento terrible.',
  },
  {
    n: 2, t: 'El titular equivocado', anio: '1810 y 1811', hab: 'F', mom: 'mediodia', ini: [8, -4, 'N'], lugar: 'Imprenta, correo y aduana',
    frase: 'Todas las provincias rompieron con el rey el mismo día.', norte: 'Evitar que la imprenta publique una mentira: ¿qué dicen de verdad los documentos?',
    intro: [['kuntur', '¡Qué viento! Don Lucas está a punto de imprimir la frase que dejó el Olvido.'], ['kuntur', 'Si la imprime, todo el puerto va a repetir el error. La imprenta queda al sur de la plaza. ¡Corre!']],
    pasos: [
      doc('P5', [18.9, 7.6], { con: 'editor', mira: 'O', obj: 'cajon', op: [19.0, 9.3, 0], guia: 'Habla con don Lucas en la imprenta', para: 'Antes de imprimir hay que comprobar si los documentos dicen eso.', dlg: [['editor', '¡Cuidado con la tinta! Este titular apareció escrito esta mañana. ¿Suena bien, no?'], ['yo', '¿Y con qué prueba?'], ['editor', 'Mmm… En el cajón tengo el acta de Santafé. Mírala tú, que yo tengo prisa.'], ['kuntur', 'Rápido no. Completa.']],
        act: { modo: 'subraya', pide: 'Toca las palabras que muestran que todavía aceptaban al rey.', fr: ['La Junta recibe el gobierno «interinamente».', 'El acta habla de «conservar la libertad e independencia de este Reino»', 'y acepta al rey Fernando VII «siempre que venga a reinar entre nosotros».'], ok: [2], fb: ['«Interinamente» quiere decir por un tiempo. Buena pista, pero no habla del rey.', 'Esa palabra llama la atención. Sigue leyendo: la frase no termina ahí.', 'Eso es. Ponen una condición, pero no rompen con él.'] } }),
      decide('E2a', [12.4, 13.6], { con: 'fermin', mira: 'O', guia: 'Fermín encontró una palabra', para: 'Una palabra suelta puede engañar a toda una imprenta.', dlg: [['fermin', '¡Encontré la palabra «independencia» en el acta! ¡El titular está perfecto!'], ['kuntur', 'Una palabra… Veamos la frase completa.']], bien: [['fermin', 'Entonces no repito palabras: repito frases completas. ¡Es más largo, pero no meto la pata!']] }),
      mapa({ quien: 'kuntur', pista: 'El titular dice «todas». Falta el acta de Cartagena: llegó hoy por la costa, en la bolsa del correo.', pide: '¿A dónde vamos por el acta de Cartagena?', ops: [['correo', 1, 'La torre del correo está al noroccidente, sobre el mar. Allá recibe Tomás las bolsas.'], ['archivo', 0, 'En el archivo se guardan papeles viejos. Este acaba de llegar y todavía está en la bolsa.'], ['rio', 0, 'Por el río baja gente de la Sierra. Cartagena queda por la costa.']] }),
      doc('P6', [-23.4, -39.9], { con: 'tomas', mira: 'E', luz: [-24, -40, 18], guia: 'Camina hasta la torre del correo, sobre el mar', para: 'Con el acta de Cartagena se puede comparar: dos lugares, dos fechas.', dlg: [['tomas', '¡Llegó bolsa de Cartagena! Soy Tomás. Yo llevo las cartas, no las invento.'], ['tomas', 'Este papel es del 11 de noviembre de 1811. Más de un año después del de Santafé.']],
        act: { modo: 'subraya', pide: 'Toca las palabras que dicen para qué territorio vale esta acta.', fr: ['El 11 de noviembre de 1811', 'los «representantes del buen pueblo» declaran', 'que la provincia de Cartagena', 'es «Estado libre, soberano e independiente».'], ok: [2], fb: ['Esa es la fecha. Sirve, pero la pregunta es por el lugar.', 'Ahí dice quién habla. Falta saber por cuál territorio.', 'Correcto. Cartagena habla por su provincia, no por todas.', 'Esa es la decisión. ¿A qué lugar se aplica?'] } }),
      mini('tambores', [-19.6, -5.4], { con: 'lancero', mira: 'E', pr: ['P7'], luz: [-19, -4, 15], guia: 'Sigue el tambor hasta la aduana', para: 'El acta dice «buen pueblo». Falta saber quién era ese pueblo.', dlg: [['lancero', 'Vengo de Getsemaní, un barrio de artesanos de Cartagena. El acta tiene firmas, pero no están nuestros nombres.'], ['lancero', 'Toca conmigo. Con el tambor los llamo uno por uno para que nadie los olvide.']], fin: [['lancero', '¡Ahí están! Con Pedro Romero, el herrero, llenamos la plaza y exigimos la independencia.'], ['lancero', 'Nosotros empujamos y otros firmaron. Escríbelo, que no se vuelva a perder.']] }),
      doc('P8', [7.8, 18.9], { obj: 'carta', op: [7.8, 19.9, 0.98], base: 'buzon', luz: [6, 18, 12], guia: 'Revisa las dos cartas del buzón del cabildo', para: 'Ya sabes de Santafé y de Cartagena. ¿Y qué pensaba la gente de Santa Marta?', dlg: [['kuntur', 'Dos cartas de 1810 sobre esta misma ciudad. Y no se parecen en nada.']],
        act: { modo: 'clasifica', pide: '¿De quién es cada frase?', cats: ['Agustín, amigo de la Junta', 'Martínez, funcionario del rey'], it: [['Casi todos detestan al gobernador.', 0], ['Solo unos pocos amigos querían la Junta.', 1], ['Le escribe a su hermano.', 0], ['Le informa al gobierno de España.', 1]], fb: 'Cada uno escribe para alguien. Eso cambia lo que cuenta y lo que calla.' } }),
      mini('papeles', [5, -3], { con: 'editor', fijo: [6.6, -1.6, 'O'], guia: '¡El viento se llevó los volantes de don Lucas!', para: 'Si los volantes sin prueba llegan a la gente, gana el Olvido.', dlg: [['editor', '¡Mis volantes! ¡El viento se los llevó por toda la plaza!'], ['kuntur', 'Atrápalos y mira qué dice cada uno. Unos se prueban con un acta. Otros no tienen prueba.']] }),
      decide('E2d', [17.2, 3.6], { con: 'editor', mira: 'O', guia: 'Escoge el titular con don Lucas', para: 'Ya tienes tres pruebas. El titular tiene que caber en las tres.', dlg: [['editor', 'Me rindo: boto ese titular. ¿Cuál pongo?']], bien: [['editor', '¡Ese sí! Cada provincia tomó su camino. Y ahora, ¡a imprimir!']] }),
      mini('imprenta', [17.2, 3.6], { con: 'editor', mira: 'O', luz: [20, 6, 26], guia: 'Ayuda a don Lucas a imprimir', para: 'La verdad también necesita llegar a tiempo: hay que repartirla antes que el rumor.', dlg: [['editor', 'Tú pones la tinta, el papel y halas la palanca. ¡Con ritmo, que se corre la tinta!']], fin: [['editor', '¡Recién salido y sin una sola mentira! Ya puedes escribir la página.']] }),
      escribe(['E2b', 'E2c'], [0, 10.5], { guia: 'Escribe la página frente al cabildo', para: 'Un documento habla por lo que dice y también por lo que calla.' }),
    ],
    cronica: 'En 1810 el acta de Santafé aceptaba al rey con una condición. En 1811 Cartagena se declaró Estado libre, soberano e independiente, empujada por artesanos que no aparecen en las firmas. En Santa Marta, dos testigos contaron historias opuestas.',
    sorpresa: ['Que una sola palabra pueda engañar tanto.', 'Que los artesanos no aparezcan en el acta.', 'Que dos testigos cuenten lo contrario.'],
    mientras: 'En 1811 Cartagena le puso un impuesto del 12 % a lo que salía de la provincia de Santa Marta. Los dos puertos eran cada vez más rivales.', puente: 'La aguja se mueve otra vez. Se viene una tormenta, y con ella noticias de una guerra larga.',
  },
  {
    n: 3, t: 'La noticia que llegó tarde', anio: '1815 a 1819', hab: 'T', mom: 'lluvia', ini: [2, -20, 'N'], lugar: 'Fuerte, puente y río',
    frase: 'Boyacá acabó la guerra en todas partes y en un solo día.', norte: 'Lograr que la noticia de Boyacá llegue en orden: ¿qué pasó primero, qué después y dónde?',
    intro: [['kuntur', 'Pasaron los años. Es agosto de 1819 y llueve a cántaros.'], ['kuntur', 'En la calle dicen que Boyacá acabó la guerra en un día. Pero el mensajero no aparece. Averigüemos qué pasó y cuándo.']],
    pasos: [
      doc('P9', [-4.9, -21.6], { obj: 'pizarra', op: [-4.9, -20.6, 0], luz: [-4, -21, 11], guia: 'Lee la pizarra del puerto', para: 'La pizarra guarda las noticias viejas. Sirve para saber cuándo empezó esta parte de la guerra.', dlg: [['kuntur', 'Esta pizarra guarda la noticia de 1815. Cuenta los días.']],
        act: { modo: 'subraya', pide: 'Toca la frase que muestra que Cartagena resistió mucho tiempo.', fr: ['En julio de 1815 el general Pablo Morillo llega a Santa Marta con tropas del rey.', 'Luego sitia a Cartagena durante 105 días, hasta el 6 de diciembre.', 'Hay hambre y enfermedades.'], ok: [1], fb: ['Eso fue antes del sitio. Busca cuánto duró.', 'Exacto: más de tres meses. No fue «de un día para otro».', 'Eso muestra lo que sufrieron. ¿Dónde dice cuánto tiempo fue?'] } }),
      decide('E3c', [-3.2, -20.4], { con: 'pregonero', mira: 'N', guia: 'El pregonero quiere acortar la noticia', para: 'Si se borra cuánto duró, se borra lo que vivió la gente.', dlg: [['pregonero', 'Con esta lluvia nadie se detiene a oír. Voy a gritar: «¡Cartagena cayó de un día para otro!».']], bien: [['pregonero', '«Ciento cinco días resistió Cartagena». Es más largo, pero pesa más.']] }),
      mapa({ quien: 'kuntur', pista: 'Si vienen noticias de lejos, alguien tiene que verlas primero. ¿Desde dónde se ve más lejos?', pide: '¿A dónde subimos?', ops: [['fuerte', 1, 'El fuerte está al norte, en lo alto. Desde allá se ven las señales de luz.'], ['imprenta', 0, 'La imprenta publica las noticias, pero no las ve llegar.'], ['mercado', 0, 'Con esta lluvia el mercado está vacío. Nadie trajo noticias.']] }),
      mini('senales', [-54.6, 3.6], { con: 'centinela', mira: 'E', pr: ['P11'], luz: [-58, 4, 22], guia: 'Sube al fuerte y habla con el centinela', para: 'De noche y con lluvia, las noticias viajan con señales de luz.', dlg: [['centinela', '¡Alto! ¿Quién sube con esta lluvia?'], ['centinela', 'Me están mandando noticias con faroles y el Olvido me borró la memoria. Cada luz es un hecho de la guerra.'], ['centinela', 'Mira el orden y repítelo. Si lo hacemos bien, sabremos qué pasó.']], fin: [['centinela', '¡Eso era! Primero el sitio de Cartagena. Años después, el páramo y el Pantano de Vargas.'], ['centinela', 'Y la última luz dice «Boyacá». El mensajero ya viene: búscalo en el puente de madera, al sur.']] }),
      mini('correo', [38.6, 16.4], { con: 'tomas', mira: 'S', pr: ['P10', 'P12'], luz: [38, 15, 17], guia: 'Encuentra a Tomás junto al puente de madera', para: 'Tomás viene del interior. Él hizo el camino completo.', dlg: [['tomas', '¡{yo}! Traigo la noticia desde Boyacá, pero el Olvido me borró el camino.'], ['tomas', 'Si lo corremos otra vez, me acuerdo. Tú escoges por dónde. ¡Agárrate!']], fin: [['tomas', '¡Llanos, páramo de Pisba, Socha, Pantano de Vargas y Boyacá! Así fue, y en ese orden.'], ['tomas', 'En Boyacá se abrió el camino a Santafé. Pero mira el fuerte: aquí todavía ondea la bandera del rey.']] }),
      decide('E3b', [36.6, 3.4], { con: 'pregonero', mira: 'O', guia: 'El pregonero va a gritar la noticia', para: 'Tomás trajo una victoria. Falta saber si vale para todo el país.', dlg: [['pregonero', '¡Se acabó la guerra! ¡Se acabó la…! ¿Por qué me miras así?']], bien: [['pregonero', '«Boyacá abrió el camino a Santafé; aquí la guerra sigue». Listo, así la grito.']] }),
      mini('puente', [37.6, -9], { luz: [47, -9, 18], guia: 'Repara el puente del tiempo', para: 'Doña Beatriz espera la noticia al otro lado del río. Para cruzar hay que poner los hechos en orden.', dlg: [['kuntur', 'La creciente se llevó las tablas. Cada tabla es un hecho y no tiene fecha.'], ['kuntur', 'Ponlas de la más antigua a la más reciente. Si una está mal, lo sabrás… al pisarla.']] }),
      escribe(['E3a', 'E3d'], [57.2, -7.5], { guia: 'Escribe la página al otro lado del río', para: 'Quien ordena los hechos entiende por qué pasaron así.' }),
    ],
    cronica: 'Morillo llegó a Santa Marta en julio de 1815 y sitió a Cartagena 105 días. En 1819 el ejército de Bolívar cruzó el páramo, peleó en Vargas y venció en Boyacá. La capital cambió de gobierno en agosto; en Santa Marta la bandera del rey siguió más de un año.',
    sorpresa: ['Que Cartagena resistiera 105 días.', 'Que la gente de Socha regalara su ropa.', 'Que en Santa Marta siguiera la bandera del rey.'],
    mientras: 'En julio de 1815, antes de sitiar a Cartagena, Morillo premió en público al cacique Antonio Núñez, de Mamatoco.', puente: 'Paró la lluvia. La aguja señala a Mamatoco, y allí alguien tiene algo que decir sobre la palabra «traidores».',
  },
  {
    n: 4, t: 'Las dos orillas', anio: '1810 a 1820', hab: 'P', mom: 'ocaso', ini: [61, 7.6, 'E'], lugar: 'Mamatoco y el río',
    frase: 'Los que apoyaron al rey lo hicieron porque sí.', norte: 'Escuchar las razones de las dos orillas del río antes de juzgar a nadie.',
    intro: [['kuntur', 'Mira el mar: el sol se oculta por el occidente. Estamos al sur del río, en Mamatoco, un pueblo indígena con sus propias autoridades.'], ['kuntur', 'En la plaza los llaman «traidores». El Olvido les quitó sus razones. Un cronista no insulta: pregunta.']],
    pasos: [
      { tipo: 'habla', con: 'rosa', mira: 'O', en: [73.0, 5.6], luz: [73, 6, 9], guia: 'Conversa con Rosa junto al fogón', para: 'Rosa conoce la historia de su comunidad. Nadie se la ha preguntado.', dlg: [['rosa', '¿Viene a insultar o a preguntar?'], ['yo', 'A preguntar.'], ['rosa', 'Entonces empiece por la tierra. Don Manuel está más al sur, donde se perdieron los linderos.']] },
      mini('linderos', [94.6, -8.2], { con: 'labrador', mira: 'N', pr: ['P13'], luz: [97, -4, 16], guia: 'Busca a don Manuel en los linderos', para: 'Sin piedras, nadie sabe hasta dónde llega la tierra. Con ese pleito empezó esta historia.', dlg: [['labrador', 'En 1810 peleamos estos linderos ante las autoridades. El Olvido movió las piedras.'], ['labrador', 'Este papel dice dónde iban. Yo leo y usted camina con la brújula. Aquí la aguja dorada no ayuda: hay que saber los rumbos.']], fin: [['labrador', '¡La tierra volvió a tener forma! Del otro lado reclamaba el coronel Munive, que en la Junta pedía más autonomía.'], ['labrador', '¿Y sabe quién nos apoyó? Un funcionario del rey.']] }),
      mini('siembra', [69.4, -14.4], { con: 'rosa', mira: 'S', pr: ['P14'], luz: [71, -16, 14], guia: 'Ayuda a Rosa a sembrar', para: 'Quien ayuda a sembrar, escucha. Rosa tiene más que contar.', dlg: [['rosa', 'La niebla me llenó los surcos de maleza. Siembre donde vea banderín amarillo.'], ['rosa', 'El rojo es maleza: no lo toque.']], fin: [['rosa', 'Gracias. Le cuento: en 1813 Labatut llegó con tropas de Cartagena y encerró a mucha gente.'], ['rosa', 'Nuestro cacique, Antonio Núñez, lo sacó con gente de Mamatoco y de Bonda. Dos años después lo premiaron en público.']] }),
      decide('E4a', [65.6, 9.6], { con: 'fermin', mira: 'O', guia: 'Fermín repite lo que gritan en la plaza', para: 'Una sola palabra puede borrar todas las razones de un pueblo.', dlg: [['fermin', 'Yo solo repito lo que dicen en la plaza: que son unos traidores…'], ['rosa', '¿Y usted qué dice, cronista?']], bien: [['fermin', 'Tenían razones y yo ni pregunté. Perdón, señora Rosa.'], ['rosa', 'Se perdona al que pregunta.']] }),
      doc('P16', [88.2, 12.4], { obj: 'pergamino', op: [88.9, 13.2, 0.98], base: 'atril', luz: [89, 12, 12], guia: 'Lee el parte junto a la capilla', para: 'La campana suena a duelo. Falta saber qué pasó en 1820.', dlg: [['kuntur', 'Este parte es de noviembre de 1820. Léelo despacio. Aquí hubo familias que perdieron a alguien.']],
        act: { modo: 'subraya', pide: 'Toca la frase que explica por qué para muchas familias no hubo fiesta.', fr: ['El 10 de noviembre de 1820 ganaron los republicanos en Ciénaga.', 'Murieron unas 700 personas; la mayoría eran indígenas que peleaban por el rey.', 'Al día siguiente las tropas republicanas entraron a Santa Marta.'], ok: [1], fb: ['Eso dice quién ganó. ¿Quién perdió a alguien?', 'Sí. Una misma batalla puede ser fiesta y duelo.', 'Eso pasó después. Busca lo que costó.'] } }),
      doc('P15', [54.4, -3.6], { con: 'ines', mira: 'O', obj: 'tela', op: [55.4, -2.6, 0], luz: [55, -2, 11], guia: 'Conversa con Inés cerca del río', para: 'Inés y su vecina venden lo mismo y no piensan igual. Eso desmiente la frase del Olvido.', dlg: [['ines', 'Telas de Cartagena, de Jamaica y de aquí. Bueno, si es que logran pasar.'], ['ines', 'Mi vecina y yo tenemos el mismo problema y no pensamos igual. ¿Quieres saber por qué?']],
        act: { modo: 'pregunta', op: [['¿Qué espera usted y qué espera su vecina?', 1, 'Ella espera que el rey premie al puerto. Yo, que manden autoridades de aquí. Y las dos, vender.'], ['¿Verdad que todas las comerciantes quieren al rey?', 0, 'Aquí tienes una que no. ¿Ves? Ese «todas» te falló.'], ['¿Cuánto vale la tela azul?', 0, 'Te la dejo barata. Pero tu crónica sigue sin respuesta.']] } }),
      decide('E4b', [56.4, 2.6], { con: 'ines', mira: 'O', guia: 'Inés te pone a prueba', para: 'Hay que contar lo que piensan las dos vecinas sin inventar nada.', dlg: [['ines', 'A ver, cronista. ¿Qué escribirías de nosotras dos?']], bien: [['ines', 'Así es: el mismo problema y dos salidas. Se lo voy a leer a mi vecina.']] }),
      mini('balsa', [49.9, 2.6], { con: 'remero', guia: 'Baja por el río en la balsa de las dos orillas', para: 'Hay voces en las dos orillas esperando que alguien las recoja.', luz: [47, 0, 60], dlg: [['remero', 'Soy Pacho, el balsero. Bajamos hasta el mar y recogemos voces por el camino.'], ['remero', 'Yo digo una frase y tú decides en cuál orilla está quien la diría. ¡Y cuidado con los troncos!']] }),
      escribe(['E4c', 'E4d'], [0, 10.5], { guia: 'Escribe la página en la plaza', para: 'Entender a alguien no es darle la razón. Es conocer sus razones.' }),
    ],
    cronica: 'Mamatoco defendía su tierra y en 1810 un funcionario del rey apoyó su reclamo. En 1813 sacó a Labatut por sus abusos. Dos comerciantes con el mismo problema apoyaban lados distintos. En 1820, la batalla de Ciénaga fue victoria para unos y duelo para muchas familias indígenas.',
    sorpresa: ['Que la tierra fuera una razón tan fuerte.', 'Que dos vecinas pensaran distinto.', 'Que una batalla pueda ser fiesta y duelo.'],
    mientras: 'El 11 de noviembre de 1820 las tropas republicanas entraron a Santa Marta. Mira la bandera del fuerte: ya cambió.', puente: 'Queda una página. Cayó la noche y cambió la bandera… ¿cambió también la vida de María?', bandera: 'rep',
  },
  {
    n: 5, t: 'El nombre de José', anio: '1821 a 1823', hab: 'K', mom: 'noche', ini: [0, -1.5, 'N'], lugar: 'Plaza, iglesia y cabildo, de noche', bandera0: 'rep',
    frase: 'Con la República todos quedaron libres e iguales.', norte: 'Lograr que el nombre de José quede escrito en el registro del cabildo.',
    intro: [['kuntur', 'La República celebra. En la plaza gritan: «¡Todos quedamos libres e iguales!».'], ['kuntur', 'Pero junto al pozo hay una mujer que sigue trabajando a esta hora. Vamos.']],
    pasos: [
      doc('P20', [8.6, 1.4], { con: 'maria', mira: 'S', luz: [9, 2, 7], guia: 'Habla con María junto al pozo', para: 'Si todos son libres, ¿por qué ella no puede descansar?', dlg: [['maria', 'Habla bajito, que José se acaba de dormir.'], ['maria', 'El dueño dice que mi hijo nació antes de la ley. Si su nombre no queda en el registro, nadie me va a creer.'], ['yo', 'Yo le ayudo. ¿Qué cambió para ustedes con la República?'], ['maria', 'Pregunta bien. No todos te van a decir lo mismo.']],
        act: { modo: 'pregunta', op: [['¿Qué cambió para José y qué cambió para usted?', 1, 'Para él, una espera: libre a los 18. Para mí, nada todavía. Mañana lavo la misma ropa.'], ['¿Verdad que está feliz con la ley?', 0, 'Escribe lo que pasa, no lo que quieres oír. Pregunta de nuevo.'], ['¿Por qué no se va y ya?', 0, 'Porque la ley no me lo permite. No es falta de ganas.']] } }),
      doc('P17', [21.8, 18.8], { obj: 'pergamino', op: [22.6, 18.4, 0.98], base: 'atril', luz: [23, 18, 12], guia: 'Lee la ley de 1821 en el archivo', para: 'Primero hay que saber qué promete la ley y a quién.', dlg: [['kuntur', 'La ley de 1821. Léela dos veces: una pensando en José y otra pensando en María.']],
        act: { modo: 'subraya', pide: 'Toca una frase que muestre que la libertad no era completa.', fr: ['«Serán libres los hijos de las esclavas que nazcan desde el día de la publicación de esta ley».', 'Sus nombres se escribirían en el registro del municipio y en los libros de la parroquia.', 'Pero debían servir a los dueños de sus madres hasta los 18 años.', 'Las madres seguían esclavizadas.'], ok: [2, 3], fb: ['Esa es la promesa. Busca lo que la limita.', '¡Esa frase nos sirve para ayudar a José! Pero ahora busca un límite de la ley.', 'Bien: para los hijos había una espera de 18 años.', 'Bien: para las madres no cambió nada.'] } }),
      mapa({ quien: 'kuntur', pista: 'La ley vale para quienes nacieron después de 1821. Necesitamos un papel que diga cuándo nació José.', pide: '¿Dónde puede estar escrita esa fecha?', ops: [['iglesia', 1, 'En los libros de la parroquia se anotaban los bautismos. La iglesia queda al nororiente de la plaza.'], ['imprenta', 0, 'La imprenta publica noticias. Nadie anotó allí el nacimiento de José, y eso también dice algo.'], ['fuerte', 0, 'En el fuerte hay listas de soldados, no de niños.']] }),
      mini('sigilo', [-28.6, 9.8], { luz: [-14, 14, 24], guia: 'Busca el libro de bautismos en la iglesia', para: 'Ese papel prueba que José nació después de la ley.', dlg: [['kuntur', '¡Aquí está! «José, bautizado en 1822». ¡Nació después de la ley!'], ['kuntur', 'Hay que llevarlo al cabildo. Pero anda la ronda, y el dueño de María no quiere que ese papel llegue.'], ['kuntur', 'Mira para dónde alumbran y escóndete detrás de los barriles.']], fin: [['escribana', 'Queda escrito en el registro: José, nacido en 1822, libre.'], ['maria', 'Todavía tendrá que servir hasta los 18. Pero ya nadie podrá decir que no existe.']], con2: 'maria' }),
      decide('E5a', [5.6, -4.8], { con: 'pregonero', mira: 'O', guia: 'El pregonero celebra la ley', para: 'María y José acaban de mostrarte que falta algo en esa noticia.', dlg: [['pregonero', '¡Con la República todos quedaron libres! ¡Todos, todos, todos!'], ['maria', '…']], bien: [['pregonero', 'Perdón, señora María. Voy a gritar para quién sí y para quién no.']] }),
      mini('fila', [-7.8, 18.6], { con: 'escribana', fijo: [-7.8, 20.4, 'S'], pr: ['P18'], luz: [-6, 18, 14], guia: 'Reemplaza a doña Beatriz en la mesa de votación', para: 'Dicen que ahora manda todo el pueblo. Vamos a ver quién puede votar de verdad.', dlg: [['escribana', 'La Constitución de 1821 dice quién puede votar. Ponte en mi puesto y aplica la regla, aunque no te guste.']], fin: [['escribana', 'Cuenta: de ocho personas, solo tres pudieron votar.'], ['yo', 'Entonces «todo el pueblo» eran unos pocos hombres.'], ['escribana', 'Es más que antes y es muy poco. Las dos cosas son ciertas.']] }),
      decide('E5b', [-12.4, 9.4], { con: 'fermin', mira: 'E', guia: 'Fermín quiere escribir un anuncio', para: 'Fermín está aprendiendo a pensar antes de repetir.', dlg: [['fermin', 'Esta vez no voy a repetir: voy a pensar. Ayúdame con el anuncio de las votaciones.']], bien: [['fermin', '¡Mi primer anuncio con prueba! Hasta suena más importante.']] }),
      doc('P19', [-19.8, -10.4], { con: 'capitan', mira: 'E', obj: 'legajo', op: [-20.6, -11.8, 0.82], base: 'cajon', luz: [-20, -9, 13], guia: 'El capitán guarda un legajo en la aduana', para: 'La bandera cambió en 1820. ¿Cambió también lo que la gente quería?', dlg: [['capitan', 'La bandera cambió en 1820. Pero dos años después casi vuelve la del rey.'], ['capitan', 'Está todo en este legajo. Léelo hasta el final.']],
        act: { modo: 'subraya', pide: 'Toca la frase que muestra que el intento fracasó.', fr: ['El 31 de diciembre de 1822 Francisco Labarcés y otros toman el cuartel de Ciénaga y marchan a Santa Marta.', 'Nombran a un gobernador partidario del rey.', 'El 20 de enero de 1823 los republicanos los derrotan.'], ok: [2], fb: ['Así empezó. ¿Cómo terminó?', 'Eso alcanzaron a hacer. ¿Cuánto les duró?', 'Exacto. Fueron pocas semanas.'] } }),
      mini('faroles', [0, -5.4], { luz: [0, 2, 40], guia: 'Enciende el reloj de los faroles', para: 'La brújula también mira hacia adelante: ¿cuándo le llegó ese derecho a cada persona?', dlg: [['kuntur', 'Cada farol espera a una persona. Solo se enciende con el año en que ese derecho le llegó.'], ['kuntur', 'Mira cómo cambia la plaza cuando la luz le llega a cada uno.']] }),
      escribe(['E5c', 'E5d'], [0, 10.5], { guia: 'Escribe la última página frente al cabildo', para: 'La pregunta que vence al Olvido es corta: ¿cambió para quién?' }),
    ],
    cronica: 'La República trajo leyes y autoridades nuevas. Algunos hombres pudieron votar. Los hijos de mujeres esclavizadas nacían libres, pero servían hasta los 18 años, y sus madres siguieron esclavizadas hasta 1852. Las mujeres votaron por primera vez en todo el país en 1957.',
    sorpresa: ['Que María siguiera esclavizada con la República.', 'Que votaran tan pocas personas.', 'Que las mujeres votaran apenas en 1957.'],
    mientras: 'En Santa Marta, varias de las familias que mandaban en 1810 siguieron en la política y en el comercio después de la independencia.', puente: '¡Cinco páginas! Volvamos a 1823. Ya es la hora de la Gran Lectura.',
  },
  {
    n: 6, t: 'La Gran Lectura', anio: '1823', hab: 'A', mom: 'manana', ini: [0, -1.5, 'N'], lugar: 'Plaza del cabildo', bandera0: 'rep',
    frase: 'Todos querían lo mismo.', norte: NORTE,
    intro: [['kuntur', '¡Llegó la hora! Vino todo el puerto: Jacinta, Tomás, Rosa, Inés, el lancero, María…'], ['fermin', 'Yo también vine. Y no repito nada sin preguntar primero.'], ['kuntur', 'Pero el Olvido no se va a ir sin pelear. Tienes el libro lleno de pruebas: ¡úsalas!']],
    pasos: [mini('lectura', [0, 13.6], { con: 'escribana', guia: 'Lleva el Libro del Puerto a doña Beatriz', para: 'Es tu norte: responder por qué no todos querían lo mismo.', dlg: [['escribana', '¡Las cinco páginas! Sabía que podías, {yo}.'], ['escribana', 'Vamos a leer. Y si el Olvido interrumpe, respóndele con una prueba.']] })],
    cronica: '', sorpresa: [], mientras: '', puente: '',
  },
];

// Minijuegos: nombre, a quién ayuda y cómo se juega. ic: ícono · t: táctil · k: teclado
export const MINIS = {
  vientos: { n: 'Los cuatro vientos', ic: 'brujula', cap: 0, a: 'Kuntur', como: 'Corre hacia el rumbo que grita Kuntur.', t: 'Usa la palanca. Mira las letras de la brújula.' },
  aguas: { n: 'Páginas al agua', ic: 'hoja', cap: 1, a: 'El capitán', como: 'Atrapa las hojas de 1808. Deja pasar las demás.', t: 'Desliza el dedo de lado a lado para mover el bote.', k: 'Mueve el bote con las flechas.' },
  florero: { n: 'El florero roto', ic: 'florero', cap: 1, a: 'Jacinta', como: 'Pon cada pedazo en su lugar.', t: 'Arrastra los pedazos hasta la silueta.' },
  hoguera: { n: 'La hoguera de las causas', ic: 'chispa', cap: 1, a: 'El pregonero', como: 'Lleva cada leño a su lugar: leña, chispa, humo o no arde.', t: 'Camina hasta un leño y toca el botón amarillo.' },
  papeles: { n: 'Papeles al viento', ic: 'viento', cap: 2, a: 'Don Lucas', como: 'Atrapa los volantes y decide qué prueba tiene cada uno.', t: 'Corre hacia ellos: se escapan dos veces.' },
  tambores: { n: 'Tambores de Getsemaní', ic: 'tambor', cap: 2, a: 'El lancero', como: 'Toca cada tambor cuando la nota llegue al aro.', t: 'Toca los dos tambores de abajo.', k: 'Usa las teclas F y J.' },
  imprenta: { n: '¡A imprimir!', ic: 'prensa', cap: 2, a: 'Don Lucas', como: 'Tinta, papel y palanca: toca cuando la marca esté en lo verde.', t: 'Toca el botón grande.', k: 'Usa la barra espaciadora.' },
  senales: { n: 'Señales del fuerte', ic: 'farol', cap: 3, a: 'El centinela', como: 'Mira en qué orden se encienden los faroles y repítelo.', t: 'Toca los faroles en el mismo orden.' },
  correo: { n: 'El correo de Tomás', ic: 'caballo', cap: 3, a: 'Tomás', como: 'Esquiva, recoge cartas y escoge el camino correcto en cada cruce.', t: 'Desliza a los lados para cambiar de carril y hacia arriba para saltar.', k: 'Usa las flechas y la barra espaciadora.' },
  puente: { n: 'El puente del tiempo', ic: 'reloj', cap: 3, a: 'El puerto', como: 'Ordena las tablas de la más antigua a la más reciente y cruza.', t: 'Toca una tabla y luego su lugar.' },
  linderos: { n: 'Los linderos', ic: 'brujula', cap: 4, a: 'Don Manuel', como: 'Camina los pasos que dice el papel y pon cada piedra.', t: 'Mira la brújula y cuenta tus pasos arriba.' },
  siembra: { n: 'La siembra', ic: 'mata', cap: 4, a: 'Rosa', como: 'Siembra donde hay banderín amarillo. El rojo es maleza.', t: 'Toca los huecos antes de que se baje el banderín.' },
  balsa: { n: 'La balsa de las dos orillas', ic: 'balsa', cap: 4, a: 'Pacho y las seis voces', como: 'Esquiva los troncos y arrima a la orilla de quien diría la frase.', t: 'Desliza el dedo de lado a lado.', k: 'Usa las flechas.' },
  sigilo: { n: 'La ronda nocturna', ic: 'ojo', cap: 5, a: 'María y José', como: 'Llega al cabildo sin que la luz de la ronda te toque.', t: 'Camina despacio y quédate junto a los barriles para esconderte.' },
  fila: { n: 'La fila del voto', ic: 'urna', cap: 5, a: 'Doña Beatriz', como: 'Aplica la regla de 1821: ¿esta persona podía votar?', t: 'Toca un botón o desliza la ficha a un lado.', k: 'Usa las flechas izquierda y derecha.' },
  faroles: { n: 'El reloj de los faroles', ic: 'farol', cap: 5, a: 'La plaza', como: 'Enciende cada farol con el año en que llegó ese derecho.', t: 'Acércate a un farol y tócalo.' },
  lectura: { n: 'La Gran Lectura', ic: 'libreta', cap: 6, a: 'Todo el puerto', como: 'Responde a cada frase del Olvido con una prueba.', t: 'Escoge la prueba y la razón.' },
};
// Páginas al agua, florero, tambores, señales, correo, linderos, balsa y fila
export const AGUAS = { bien: 1808, otros: [1810, 1819, 1821, 1823], meta: 8 };
export const FLORERO = ['Era 20 de julio, día de mercado.', 'La plaza de Santafé estaba llena.', 'Unos criollos pidieron prestado un florero.', 'Se lo pidieron a un comerciante español.', 'Hubo insultos y gritos.', 'Pero el malestar venía de antes.'];
export const TAMBORES = ['Pedro Romero, el herrero', 'Los zapateros y los sastres', 'La gente de Getsemaní'];
export const SENALES = [{ n: 'Sitio de Cartagena', f: '1815', c: 'E4572E' }, { n: 'Páramo de Pisba', f: 'comienzos de julio de 1819', c: '4FA3E3' }, { n: 'Pantano de Vargas', f: '25 de julio de 1819', c: '57B86B' }, { n: 'Boyacá', f: '7 de agosto de 1819', c: 'FFC93C' }];
export const CORREO = [
  { b: 'llano', ini: 'Salimos de los Llanos, con el agua a las rodillas.', pide: 'Para llegar al altiplano hay que cruzar la montaña más fría.', ok: 'Páramo de Pisba', no: ['Boyacá', 'Pantano de Vargas'], mal: 'Todavía no. Primero hay que cruzar la montaña.' },
  { b: 'paramo', ini: '¡Qué frío! En el páramo murieron soldados y caballos.', pide: 'Al bajar del páramo, un pueblo regaló su ropa.', ok: 'Socha', no: ['Llanos', 'Santafé'], mal: 'Ese no es. Busca el pueblo que los ayudó al bajar.' },
  { b: 'valle', ini: 'En Socha, mujeres y hombres nos dieron ropa.', pide: 'El 25 de julio los dos ejércitos pelearon cerca de Paipa.', ok: 'Pantano de Vargas', no: ['Páramo de Pisba', 'Cartagena'], mal: 'Por ahí ya pasamos o queda muy lejos. Piensa en Paipa.' },
  { b: 'valle', ini: 'Después de Vargas la campaña siguió: faltaba cortar el camino a Santafé.', pide: 'El 7 de agosto se decidió todo junto a un puente.', ok: 'Boyacá', no: ['Socha', 'Llanos'], mal: 'Ese lugar quedó atrás. Busca el puente.' },
];
export const LINDEROS = { ini: [92.4, -10], pasos: [{ r: 'oriente', d: [0, 12], n: 12, t: 'Desde la piedra de la playa, camine 12 pasos hacia el oriente.', b: 'Ahí estaba la piedra vieja, tapada por la niebla.' }, { r: 'sur', d: [9, 0], n: 9, t: 'Ahora, 9 pasos hacia el sur.', b: 'La segunda piedra, en su sitio.' }, { r: 'occidente', d: [0, -12], n: 12, t: 'Después, 12 pasos hacia el occidente, mirando al mar.', b: 'La tercera piedra, en su sitio.' }, { r: 'norte', d: [-9, 0], n: 9, t: 'Y por último, 9 pasos hacia el norte, hasta volver al comienzo.', b: '¡Se cerró el lindero!' }] };
export const FILA = {
  regla: ['Hombre libre', 'Casado o mayor de 21 años', 'Con 100 pesos en propiedades, o con taller o negocio propio'],
  gente: [
    { n: 'Pedro', t: 'Zapatero, casado, con taller propio.', v: 1, f: 4, b: 'Tiene taller propio: cumple la regla.' },
    { n: 'Ana', t: 'Comerciante de telas, con tienda propia.', v: 0, f: 1, b: 'Tiene tienda, pero las mujeres no votaban.' },
    { n: 'Juan', t: 'Jornalero, casado, trabaja por día.', v: 0, f: 0, b: 'A los jornaleros la Constitución los dejaba por fuera.' },
    { n: 'Don Andrés', t: 'Hacendado de 40 años, con tierras.', v: 1, f: 3, b: 'Hombre libre con propiedades: podía votar.' },
    { n: 'Tomasa', t: 'Lavandera, esclavizada.', v: 0, f: 5, b: 'No era libre, y las mujeres tampoco votaban.' },
    { n: 'Luis', t: 'Sirviente en una casa grande, 30 años.', v: 0, f: 0, b: 'Los sirvientes tampoco podían votar.' },
    { n: 'Mateo', t: 'Carpintero de 25 años, con taller propio.', v: 1, f: 0, b: 'Tiene más de 21 años y taller propio.' },
    { n: 'Rafael', t: 'Soltero de 19 años, sin propiedades.', v: 0, f: 6, b: 'Era soltero, menor de 21 años y no tenía propiedades.' },
  ],
};

// Hoguera, papeles, puente, balsa y faroles
export const HOGUERA = {
  sitios: [{ id: 'lena', n: 'Leña', d: 'causas de fondo', c: '#C96F2E' }, { id: 'chispa', n: 'Chispa', d: 'lo que encendió todo', c: '#F2B63C' }, { id: 'humo', n: 'Humo', d: 'consecuencias', c: '#7C93A8' }, { id: 'fuera', n: 'No arde', d: 'no explica nada', c: '#6B7B57' }],
  lenos: [
    { t: 'El rey está preso desde 1808 y hay dudas sobre quién manda', s: 'lena', b: 'Causa de fondo: llevaba dos años ahí.' },
    { t: 'América tiene 9 representantes y España, 36', s: 'lena', b: 'Causa de fondo: el malestar venía de antes.' },
    { t: 'La pelea por el florero, el 20 de julio', s: 'chispa', b: 'Eso encendió lo que ya estaba listo para arder.' },
    { t: 'Santafé forma una junta de gobierno', s: 'humo', b: 'Vino después: es una consecuencia.' },
    { t: 'Santa Marta forma su junta el 10 de agosto', s: 'humo', b: 'Vino después de las noticias de Santafé.' },
    { t: 'El florero era de loza pintada', s: 'fuera', b: 'Es un detalle: no explica por qué cambió el gobierno.' },
  ],
  mal: { lena: 'La leña se junta desde antes. ¿Esto ya pasaba antes del 20 de julio?', chispa: 'La chispa es un solo hecho que enciende lo demás. ¿Fue este?', humo: 'El humo sale después del fuego. ¿Esto pasó después?', fuera: 'Espera: esto sí ayuda a explicar lo que pasó.' },
};
export const PAPELES = {
  cats: ['Lo prueba el acta de Santafé', 'Lo prueba el acta de Cartagena', 'No tiene prueba'],
  it: [
    { t: 'La Junta gobierna «interinamente»', s: 0, b: 'El acta de Santafé usa esa palabra: por un tiempo.' },
    { t: 'Aceptan al rey si viene a reinar aquí', s: 0, b: 'Es la condición que pone el acta de Santafé.' },
    { t: '«Estado libre, soberano e independiente»', s: 1, b: 'Lo declara Cartagena el 11 de noviembre de 1811.' },
    { t: 'Hablan los «representantes del buen pueblo»', s: 1, b: 'Así comienza la voz del acta de Cartagena.' },
    { t: 'Todas las provincias rompieron con el rey', s: 2, b: 'Ninguna de las dos actas habla por todas.' },
    { t: 'Las mujeres firmaron el acta', s: 2, b: 'No aparece en las pruebas. Su silencio también es una pista.' },
    { t: 'Toda Santa Marta apoyaba la Junta', s: 2, b: 'Las actas no dicen eso, y los dos testigos se contradicen.' },
  ],
};
export const PUENTE = [
  { t: 'Santafé forma su junta', f: '20 jul 1810', b: 'Con el rey preso, Santafé quiere gobernarse por un tiempo.' },
  { t: 'Cartagena se declara independiente', f: '11 nov 1811', b: 'Un año después de Santafé, y solo por su provincia.' },
  { t: 'Morillo sitia a Cartagena', f: 'ago 1815', b: 'Vuelve el ejército del rey.' },
  { t: 'El ejército cruza Pisba', f: 'jul 1819', b: 'De los Llanos al páramo.' },
  { t: 'Batalla de Boyacá', f: '7 ago 1819', b: 'Queda abierto el camino a Santafé.' },
  { t: 'Los republicanos entran a Santa Marta', f: '11 nov 1820', b: 'Más de un año después de Boyacá.' },
];
export const BALSA = {
  gente: { rosa: 'Rosa, de Mamatoco', ines: 'Inés, comerciante', vecina: 'La vecina de Inés', munive: 'El coronel Munive', soldado: 'Un soldado de Labatut', funcionario: 'Un funcionario del rey' },
  it: [
    { t: 'En 1810 un funcionario apoyó el reclamo por nuestra tierra.', q: 'rosa', op: ['rosa', 'ines', 'soldado'], b: 'Mamatoco confiaba en quien protegió su tierra.' },
    { t: 'Vinimos desde Cartagena a traer la independencia.', q: 'soldado', op: ['soldado', 'funcionario', 'vecina'], b: 'Ellos lo llamaban liberar. La ciudad lo vivió como una ocupación.' },
    { t: 'Un puerto leal recibirá premios del rey y venderemos más.', q: 'vecina', op: ['vecina', 'munive', 'rosa'], b: 'Su interés era el comercio, y esperaba la ayuda del rey.' },
    { t: 'Quiero autoridades elegidas aquí, que entiendan nuestro comercio.', q: 'ines', op: ['ines', 'funcionario', 'soldado'], b: 'El mismo problema de su vecina, con otra salida.' },
    { t: 'La Junta debe tener más poder. Y ese lindero también es mío.', q: 'munive', op: ['munive', 'rosa', 'funcionario'], b: 'Pedía autonomía y a la vez disputaba tierras con Mamatoco.' },
    { t: 'Mi cargo depende de la Corona. Tantas novedades me preocupan.', q: 'funcionario', op: ['funcionario', 'ines', 'munive'], b: 'Su trabajo dependía del rey. Eso ayuda a leer lo que escribía.' },
  ],
};
export const FAROLES = {
  anios: [1821, 1832, 1840, 1852, 1957],
  it: [
    { n: 'Artesano', t: 'Es casado y tiene taller propio. ¿Desde cuándo puede votar?', a: 1821, b: 'La Constitución de 1821 dejaba votar a hombres con taller propio.', pr: 'P18' },
    { n: 'José', t: 'Nació en 1822 de una madre esclavizada. Según la ley, debe servir hasta los 18 años. ¿Cuándo termina?', a: 1840, b: '1822 más 18 años: 1840. Nació libre y esperó casi toda su infancia.', pr: 'P17' },
    { n: 'Pueblo indígena', t: 'Pagaba tributo. Se eliminó en 1821, volvió en 1828 y se eliminó otra vez. ¿Cuándo fue esa segunda vez?', a: 1832, b: 'En 1832. Los cambios a veces se devuelven.', pr: null },
    { n: 'María', t: 'Sigue esclavizada después de 1821. Una ley de 1851 ordenó liberar a todas las personas desde el 1 de enero del año siguiente. ¿Cuál año?', a: 1852, b: 'En 1852. Treinta años después de que naciera José.', pr: 'P17' },
    { n: 'Las mujeres', t: 'Su derecho al voto se reconoció en 1954. ¿Cuándo votaron por primera vez en todo el país?', a: 1957, b: 'El 1 de diciembre de 1957, 136 años después de la Constitución de Cúcuta.', pr: 'P18' },
  ],
};
export const CONCEDE = ['Que las personas tomaban sus decisiones sin saber cómo iba a terminar la historia.', 'Que todavía me faltan voces: casi no hay cartas de mujeres, artesanos ni pueblos indígenas.', 'Que otra persona, con las mismas pruebas, podría darle más peso a otra razón.'];

export const PLUMAS = [[0, -59.2], [-30.4, -43.6], [-68.6, 7.2], [-29.5, 38.6], [44.2, 20.6], [96, 17.6], [79.5, 23.4], [31, -23.6], [18.4, 38.4], [58.6, -30.0]];
// Lo que se dice en la Gran Lectura y dentro de los minijuegos. Está aquí para que el texto y su voz salgan del mismo sitio.
// Los pares [título, frase] se ven en la tarjeta de arriba y se dicen seguidos.
export const LECTURA = {
  abre: [['olvido', '¿Otra vez ese libro? Yo ya escribí la única frase que hace falta: «Todos querían lo mismo».'], ['escribana', 'No le grites, {yo}. Respóndele con una prueba y di qué muestra.']],
  muestra: (t, r) => `«${t}» muestra que ${r}.`,
  pide: [['olvido', 'Está bien… no todos querían lo mismo. ¿Y por qué? Eso nadie lo ha podido responder.'], ['escribana', 'Esa es la pregunta de todo el libro, {yo}. Escoge tu respuesta y apóyala con dos pruebas.']],
  dos: (a, b) => `Lo muestran «${a}» y «${b}».`,
  dosVoz: 'Y estas dos pruebas lo muestran.',
  reconoce: (c) => 'Y reconozco algo: ' + c[0].toLowerCase() + c.slice(1),
  cae: [['olvido', 'Con tantas voces… ya no quepo aquí.']],
  fin: [['escribana', 'El puerto ya no tiene una sola frase: tiene muchas voces. Y tú las escuchaste.'], ['fermin', 'Ya aprendí: antes de repetir, pregunto.'], ['kuntur', '¡Lo lograste, {yo}! Desde hoy esta brújula también es tuya.']],
  post: [['escribana', 'Antes del paseo, cinco preguntas parecidas a las del comienzo. Tampoco tienen nota: quiero ver cómo piensas ahora.']],
};
export const DICE = {
  pagina: (n, t) => (n === 6 ? 'De vuelta en 1823. ' : `Página ${n}. `) + t + '.',
  rumbo: (t) => `¡Al ${t}!`,
  sigue: (r) => `Queda al ${r}. ¡Sigue mi luz!`,
  aqui: '¡Es aquí mismo!',
  gira: 'Gira hasta que la aguja dorada quede arriba en tu brújula. ¡Por ahí es!',
  jirones: ['¡El Olvido se aprovecha!', 'Atrapa los jirones de niebla.'],
  vientos: { norte: 'La letra N de tu brújula marca el norte.', sur: 'El sur queda al contrario de la N.', oriente: 'El oriente está del lado de la Sierra.', occidente: 'El occidente está del lado del mar.', fin: ['¡Listo!', 'Ya sabes dónde quedan los cuatro rumbos.'] },
  aguas: { otra: (a) => `Esa hoja es de ${a}. Buscas las de 1808.`, fin: ['¡Completo!', 'Ocho hojas de 1808, todavía secas.'] },
  hoguera: { fin: ['¡Arde!', 'La leña llevaba años ahí. La chispa solo la encendió.'] },
  papeles: { si: 'Sí tiene prueba. Busca en las actas.', no: 'Esa acta no dice eso. Revisa las actas.' },
  tambores: { va: (n) => `¡${n}!`, casi: 'Casi. Escucha la clave…' },
  imprenta: { pasos: ['¡Tinta!', '¡Papel!', '¡Palanca!'], sale: '¡Recién salido!' },
  senales: { otra: 'Esa luz va después. Empieza otra vez.', fin: ['¡Señal completa!', 'De 1815 a agosto de 1819.'] },
  correo: { va: (r) => `¡${r}! Por ahí fue.`, guia: (r) => `Sigue a Kuntur: el camino es ${r}.`, fin: '¡Boyacá! Se abrió el camino a Santafé.' },
  puente: { agua: ['¡Al agua! No pasa nada: así se aprende. Las tablas que aguantaron ya están bien puestas.', '¡Al agua! No pasa nada: así se aprende.', '¡Otra vez al agua! Mira cuál se rompió.'], rompe: (q) => `Se rompió «${q.t}». ${q.b} Va más adelante.`, ayuda: (m, q) => `Te ayudo: en el lugar ${m} va «${q.t}». ${q.b}` },
  linderos: { fuera: 'Te saliste del rumbo. Vuelve a la piedra y mira la brújula.', fin: ['¡Se cerró el lindero!', 'Doce pasos por nueve pasos.'] },
  siembra: { ini: ['Amarillo: siembra.', 'Rojo: maleza, no lo toques.'], fin: ['¡Surco sembrado!', 'Nueve matas de maíz.'] },
  balsa: { ini: 'La corriente nos lleva al mar. ¡Esquive los troncos!', si: '¡Esa voz sube a la balsa!', no: 'Mmm, no era.', fin: '¡Llegamos al mar! Seis voces, dos orillas.' },
  sigilo: { ini: ['Mira la ronda.', 'Son tres guardias con farol. Los barriles te esconden.'], alto: '«¡Alto! ¿Quién anda ahí?». Vuelve al último escondite.', altoVoz: '¡Alto! ¿Quién anda ahí?', vieron: 'Te vieron. Espera a que la luz mire para otro lado.', fin: ['¡Llegaste!', 'El papel está a salvo.'] },
  fila: { quien: (g) => `${g.n}. ${g.t}`, fin: (a, b) => [`Votaron ${a} de ${b}.`, 'Las demás personas quedaron por fuera.'] },
  faroles: { fin: [['kuntur', '1821, 1832, 1840, 1852, 1957. La luz no les llegó a todos al mismo tiempo.'], ['maria', 'Cuando escriba «libertad», ponga siempre para quién y desde cuándo.']] },
};
