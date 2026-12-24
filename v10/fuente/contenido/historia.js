// Guion de los seis expedientes. Posiciones en el plano [este, norte]. Los diálogos son recreaciones didácticas.
// act.modo: subraya (tocar la frase), pregunta (escoger la mejor pregunta), clasifica (repartir frases), objeto (girar y buscar marcas)
const p = (pr, en, x) => ({ tipo: 'prueba', pr, en, ...x });
const c = (id, en, x) => ({ tipo: 'caso', id, en, ...x });

export const CAPS = [
  {
    n: 1, t: 'El rey está preso', anio: '1808 a 1810', hab: 'C', mom: 'alba', ini: [0, -55, 'N'], lugar: 'Muelle y plaza',
    rumor: 'Un florero bastó para cambiar el gobierno.',
    meta: 'Averigua qué había detrás de la pelea del florero.',
    intro: [['kuntur', '¡Despierta, {yo}! Llegaste a Santa Marta. Es 1810 y el puerto está lleno de noticias.'], ['kuntur', 'El cabildo busca cronista. Aquí el puesto no se compra ni se hereda: se gana pensando bien.'], ['kuntur', 'En la plaza gritan que «un florero bastó para cambiar el gobierno». ¿Será verdad? Vamos por pruebas.']],
    pasos: [
      { tipo: 'grupo', pasos: [
        p('P1', [4.4, -49.2], { con: 'capitan', mira: 'E', obj: 'libro', op: [5.35, -48.2, 0.82], base: 'cajon', guia: 'Habla con el capitán en el muelle', dlg: [['capitan', 'Traigo noticias viejas que todavía hacen ruido. Mire mi libro de a bordo.'], ['yo', '¿De qué año son?'], ['capitan', 'De 1808. Dos años antes del famoso florero. Lea con calma.']],
          act: { modo: 'subraya', pide: 'Toca la frase que explica por qué había dudas sobre el gobierno.', fr: ['Napoleón invadió España y obligó al rey Fernando VII a dejar el trono.', 'En los puertos de América corrió la misma pregunta: si el rey está preso, ¿quién tiene derecho a mandar?'], ok: [0], fb: ['Eso es: sin rey en su trono, nadie sabía quién debía mandar.', 'Esa es la duda. ¿Cuál frase dice de dónde salió?'] } }),
        p('P3', [-8.9, 1.2], { con: 'jacinta', mira: 'E', guia: 'Busca a Jacinta en el mercado', dlg: [['jacinta', '¡Fruta fresca y noticias frescas! ¿Qué le sirvo, joven cronista?'], ['yo', 'Quiero saber del florero.'], ['jacinta', 'Mi prima vende en Santafé y lo vio todo. Pero escoja bien la pregunta, que tengo clientes.']],
          act: { modo: 'pregunta', op: [['¿Qué tenía molesta a la gente antes de la pelea?', 1, 'Llevaban meses preguntándose quién debía mandar con el rey preso. La pelea fue la chispa, no la leña.'], ['¿De qué color era el florero?', 0, 'Era de loza pintada, muy bonito. Pero ese dato no le explica nada a su crónica.'], ['¿Quién tuvo la culpa de todo?', 0, 'Con esa pregunta usted ya decidió que hay un solo culpable. Pruebe con otra.']] } }),
      ] },
      c('E1a', [3.4, -1.6], { con: 'pregonero', mira: 'S', guia: 'Ayuda al pregonero con su noticia', dlg: [['pregonero', '¡Extra, extra! Necesito la noticia y me queda un pedacito de papel.']] }),
      { tipo: 'grupo', pasos: [
        p('P2', [22.6, 18.6], { con: 'escribana', mira: 'S', obj: 'pergamino', op: [23.5, 18.2, 0.98], base: 'atril', guia: 'Lee la queja en el archivo', dlg: [['escribana', 'Soy Beatriz, la escribana. Este papel se escribió en 1809 y habla de números.'], ['escribana', 'Un buen cronista no lee por encima. Lee lo que dice y lo que no dice.']],
          act: { modo: 'subraya', pide: 'Toca la frase que muestra que todavía se sentían parte de la monarquía.', fr: ['El Cabildo de Santafé se queja ante España: las provincias españolas envían 36 representantes al gobierno y toda América, solo 9.', 'También dice que América y España son «partes integrantes» de la misma monarquía.'], ok: [1], fb: ['Ahí está la queja, pero la pregunta es si se sentían parte de la monarquía.', 'Exacto. Pedían igualdad sin decir que se iban.'] } }),
        p('P4', [-5.4, 19.2], { obj: 'pergamino', op: [-5.4, 20.0, 0.98], base: 'atril', guia: 'Mira el aviso en la puerta del cabildo', dlg: [['kuntur', 'Un aviso oficial. Acuérdate: que tenga sello no quiere decir que lo cuente todo.']],
          act: { modo: 'subraya', pide: 'Toca una frase que muestre que seguían mandando personas cercanas al rey.', fr: ['El 10 de agosto de 1810, con las noticias de Santafé, Santa Marta también formó una junta.', 'La presidió Víctor Salcedo, el gobernador del rey.', 'Los elegidos eran oficiales reales, clérigos y nobles.'], ok: [1, 2], fb: ['Esa frase cuenta qué se formó y cuándo. Busca quién mandaba.', 'Muy bien: el presidente era el hombre del rey.', 'Muy bien: ya eran personas con poder.'] } }),
      ] },
      c('E1b', [12.4, 13.6], { con: 'fermin', mira: 'O', guia: 'Fermín tiene una conclusión. Escúchalo', dlg: [['fermin', '¡Hola! Soy Fermín y también quiero ser cronista. Yo soy más rápido que tú.'], ['fermin', 'Ya leí el papel de 1809 y tengo mi conclusión. ¿La oyes?']] }),
      { tipo: 'reto', id: 'hoguera', en: [0, -2.6], guia: 'Enciende la hoguera de las causas en la plaza', dlg: [['kuntur', 'Las causas son como una hoguera: hay leña que se junta por años y una chispa que la enciende.'], ['kuntur', 'Recoge los leños de la plaza y ponlos donde van. Ojo: también hay humo, que son las consecuencias.']] },
      { tipo: 'mesa', casos: ['E1c', 'E1d'], en: [0, 16.9], guia: 'Presenta tu examen de mérito ante doña Beatriz', dlg: [['escribana', 'Buena hoguera. Ahora quiero ver cómo razona. Son dos casos y los puede pensar con calma.']] },
    ],
    cronica: 'El 20 de julio de 1810 hubo una pelea por un florero en Santafé. Pero la leña estaba lista desde antes: el rey estaba preso desde 1808 y América pedía un trato igual. En Santa Marta también hubo junta, y la presidió el gobernador del rey.',
    sorpresa: ['Que el rey estuviera preso dos años antes.', 'Que Santa Marta también tuviera una junta.', 'Que pidieran igualdad sin querer irse.'],
    mientras: 'En diciembre de 1810 los partidarios del rey tomaron el control de la Junta de Santa Marta y sacaron a quienes pedían más autonomía.', puente: 'En la imprenta hay dos actas. Dicen que cuentan lo mismo… ¿seguro?',
  },
  {
    n: 2, t: 'Dos actas, dos rumbos', anio: '1810 y 1811', hab: 'F', mom: 'mediodia', ini: [8, -4, 'N'], lugar: 'Imprenta y torre del correo',
    rumor: 'Todas las provincias rompieron con el rey el mismo día.',
    meta: 'Compara las dos actas y descubre qué dice cada una.',
    intro: [['kuntur', '¡Qué viento! Don Lucas, el editor, tiene un titular casi listo: «Todas las provincias rompieron con el rey el mismo día».'], ['kuntur', 'Si lo imprime y está mal, todo el puerto va a repetir el error. Busquemos las actas.']],
    pasos: [
      { tipo: 'grupo', pasos: [
        p('P5', [18.9, 7.6], { con: 'editor', mira: 'O', obj: 'cajon', op: [19.0, 9.3, 0], guia: 'Pide el acta de Santafé en la imprenta', dlg: [['editor', '¡Cuidado con la tinta! Soy Lucas y hoy imprimo el titular del siglo.'], ['yo', '¿Puedo ver el acta primero?'], ['editor', 'Está en el cajón. Léala rápido, que el papel no espera.'], ['kuntur', 'Rápido no. Completa.']],
          act: { modo: 'subraya', pide: 'Toca las palabras que muestran que todavía aceptaban al rey.', fr: ['La Junta recibe el gobierno «interinamente».', 'El acta habla de «conservar la libertad e independencia de este Reino»', 'y acepta al rey Fernando VII «siempre que venga a reinar entre nosotros».'], ok: [2], fb: ['«Interinamente» quiere decir por un tiempo. Buena pista, pero no habla del rey.', 'Esa palabra llama la atención. Sigue leyendo: la frase no termina ahí.', 'Eso es. Ponen una condición, pero no rompen con él.'] } }),
        p('P6', [-23.4, -39.9], { con: 'tomas', mira: 'E', guia: 'Camina hasta la torre del correo, sobre el mar', dlg: [['tomas', '¡Llegó bolsa de Cartagena! Soy Tomás. Yo llevo las cartas, no las invento.'], ['tomas', 'Este papel es del 11 de noviembre de 1811. Más de un año después del de Santafé.']],
          act: { modo: 'subraya', pide: 'Toca las palabras que dicen para qué territorio vale esta acta.', fr: ['El 11 de noviembre de 1811', 'los «representantes del buen pueblo» declaran', 'que la provincia de Cartagena', 'es «Estado libre, soberano e independiente».'], ok: [2], fb: ['Esa es la fecha. Sirve, pero la pregunta es por el lugar.', 'Ahí dice quién habla. Falta saber por cuál territorio.', 'Correcto. Cartagena habla por su provincia, no por todas.', 'Esa es la decisión. ¿A qué lugar se aplica?'] } }),
      ] },
      c('E2a', [-3.2, -20.4], { con: 'fermin', mira: 'N', guia: 'Fermín encontró una palabra', dlg: [['fermin', '¡Encontré la palabra «independencia»! ¡Gané!'], ['kuntur', 'Una palabra… Veamos la frase completa.']] }),
      { tipo: 'grupo', pasos: [
        p('P7', [-19.6, -5.4], { con: 'lancero', mira: 'E', guia: 'Conversa con el lancero junto a la aduana', dlg: [['lancero', 'Vengo de Getsemaní, un barrio de artesanos de Cartagena.'], ['lancero', 'Usted lee el acta y ve firmas. Yo estuve en la plaza. Pregúnteme bien.']],
          act: { modo: 'pregunta', op: [['¿Quiénes estaban en la plaza y no aparecen en el acta?', 1, 'Herreros, zapateros, sastres. Gente negra y parda de Getsemaní. Nosotros empujamos; otros firmaron.'], ['¿Verdad que todos en Cartagena querían lo mismo?', 0, 'Con esa pregunta ya me puso la respuesta en la boca. Intente otra vez.'], ['¿Cuánto mide su lanza?', 0, 'Más que usted. Pero eso no va en la crónica.']] } }),
        p('P8', [7.8, 18.9], { obj: 'carta', op: [7.8, 19.9, 0.98], base: 'buzon', guia: 'Revisa las dos cartas del buzón del cabildo', dlg: [['kuntur', 'Dos cartas de 1810 sobre esta misma ciudad. Y no se parecen en nada.']],
          act: { modo: 'clasifica', pide: '¿De quién es cada frase?', cats: ['Agustín, amigo de la Junta', 'Martínez, funcionario del rey'], it: [['Casi todos detestan al gobernador.', 0], ['Solo unos pocos amigos querían la Junta.', 1], ['Le escribe a su hermano.', 0], ['Le informa al gobierno de España.', 1]], fb: 'Cada uno escribe para alguien. Eso cambia lo que cuenta y lo que calla.' } }),
      ] },
      c('E2b', [17.2, 3.6], { con: 'editor', mira: 'O', guia: 'Don Lucas no sabe a cuál testigo creerle', dlg: [['editor', '¡Un testigo dice blanco y el otro dice negro! ¿A cuál le creo?']] }),
      { tipo: 'reto', id: 'papeles', en: [5, -3], guia: 'El viento se llevó los volantes. ¡Atrápalos!', dlg: [['editor', '¡Mis volantes! ¡El viento se los llevó por toda la plaza!'], ['kuntur', 'Atrápalos y mira qué dice cada uno. Unos se prueban con un acta. Otros no tienen prueba.']] },
      { tipo: 'mesa', casos: ['E2c', 'E2d'], en: [0, 16.9], guia: 'Presenta tu examen de mérito ante doña Beatriz', dlg: [['escribana', 'Un documento habla por lo que dice y también por lo que calla. Veamos si lo aprendió.']] },
    ],
    cronica: 'En 1810 el acta de Santafé aceptaba al rey con una condición. En 1811 Cartagena se declaró Estado libre, soberano e independiente, empujada por artesanos que no aparecen en las firmas. En Santa Marta, dos testigos contaron historias opuestas.',
    sorpresa: ['Que una sola palabra pueda engañar tanto.', 'Que los artesanos no aparezcan en el acta.', 'Que dos testigos cuenten lo contrario.'],
    mientras: 'En 1811 Cartagena le puso un impuesto del 12 % a lo que salía de la provincia de Santa Marta. Los dos puertos eran cada vez más rivales.', puente: 'Se viene una tormenta. Y con ella, soldados y noticias de una guerra larga.',
  },
  {
    n: 3, t: 'El camino a Boyacá', anio: '1815 a 1819', hab: 'T', mom: 'lluvia', ini: [2, -20, 'N'], lugar: 'Fuerte, río y puente',
    rumor: 'Boyacá terminó la guerra en todas partes y en un solo día.',
    meta: 'Ordena los hechos y mira qué pasaba en cada lugar.',
    intro: [['kuntur', 'Pasaron los años. Es 1819, llueve y llega un grito: «¡Boyacá acabó la guerra en un día!».'], ['kuntur', 'Un cronista no solo pregunta qué pasó. También pregunta cuándo, dónde y cuánto duró.']],
    pasos: [
      { tipo: 'grupo', pasos: [
        p('P9', [-4.9, -21.6], { obj: 'pizarra', op: [-4.9, -20.6, 0], guia: 'Lee la pizarra del puerto', dlg: [['kuntur', 'Esta pizarra guarda la noticia de 1815. Cuenta los días.']],
          act: { modo: 'subraya', pide: 'Toca la frase que muestra que Cartagena resistió mucho tiempo.', fr: ['En julio de 1815 el general Pablo Morillo llega a Santa Marta con tropas del rey.', 'Luego sitia a Cartagena durante 105 días, del 26 de agosto al 6 de diciembre.', 'Hay hambre y enfermedades.'], ok: [1], fb: ['Eso fue antes del sitio. Busca cuánto duró.', 'Exacto: más de tres meses. No fue «de un día para otro».', 'Eso muestra lo que sufrieron. ¿Dónde dice cuánto tiempo fue?'] } }),
        p('P11', [-54.6, 3.6], { con: 'centinela', mira: 'E', guia: 'Sube al fuerte y habla con el centinela', dlg: [['centinela', '¡Alto! ¿Quién sube con esta lluvia?'], ['yo', 'Aprendiz de cronista. Busco noticias de la guerra.'], ['centinela', 'Tengo este parte de julio. Desde aquí se ve toda la bahía, pero no se ve Boyacá.']],
          act: { modo: 'subraya', pide: 'Toca una parte que muestre que la guerra todavía no terminaba.', fr: ['El 25 de julio de 1819 los dos ejércitos pelean cerca de Paipa.', 'La campaña continúa:', 'a los patriotas todavía les falta cortar el camino de las tropas del rey hacia Santafé.'], ok: [1, 2], fb: ['Eso dice cuándo y dónde pelearon. Busca qué faltaba.', 'Bien: «continúa» es la palabra clave.', 'Bien: todavía les faltaba algo para vencer.'] } }),
      ] },
      c('E3a', [-19.8, -21.8], { con: 'fermin', mira: 'E', guia: 'A Fermín se le mojaron las noticias', dlg: [['fermin', '¡Se me borraron las fechas! Sin fechas no se puede ordenar nada.'], ['kuntur', '¿Seguro? Mira los lugares.']] }),
      { tipo: 'grupo', pasos: [
        p('P10', [35.6, 11.9], { obj: 'alforja', op: [34.7, 11.3, 0], guia: 'Revisa la alforja junto al puente de madera', dlg: [['kuntur', 'Una alforja mojada. Adentro hay noticias de la montaña.']],
          act: { modo: 'subraya', pide: 'Toca la frase que dice de dónde a dónde iba el ejército.', fr: ['A comienzos de julio de 1819 el ejército de Bolívar sube de los Llanos al páramo de Pisba.', 'Mueren soldados y caballos por el frío.', 'En Socha, mujeres y hombres del pueblo les dan ropa.'], ok: [0], fb: ['Eso es: de los Llanos al páramo. El camino también ordena los hechos.', 'Eso muestra lo duro que fue. Busca el camino.', 'Eso pasó al bajar. ¿Dónde empezó el viaje?'] } }),
        p('P12', [38.6, 16.4], { con: 'tomas', mira: 'S', guia: 'Tomás acaba de llegar por el puente', dlg: [['tomas', '¡Vengo desde el interior! ¡Vencimos junto al puente de Boyacá!'], ['yo', '¿Y entonces ya terminó la guerra?'], ['tomas', 'Mmm… Pregúnteme mejor.']],
          act: { modo: 'pregunta', op: [['¿Qué cambió en Santafé y qué sigue igual aquí?', 1, 'Allá entró un gobierno nuevo. Aquí el gobernador todavía es del rey. Mismo mes, dos historias.'], ['¿Por qué Santa Marta es tan lenta?', 0, '¿Lenta? Las noticias van a caballo y en barco. No la juzgue por eso.'], ['¿Su caballo corre mucho?', 0, 'Corre, y aun así la noticia tardó días. Eso sí le sirve.']] } }),
      ] },
      c('E3b', [36.6, 3.4], { con: 'pregonero', mira: 'O', guia: 'El pregonero quiere gritar la noticia', dlg: [['pregonero', '¡Se acabó la guerra! ¡Se acabó la…! ¿Por qué me mira así?']] }),
      { tipo: 'reto', id: 'puente', en: [37.6, -9], guia: 'Repara el puente del tiempo', dlg: [['kuntur', 'La creciente se llevó las tablas. Cada tabla es un hecho y no tiene fecha.'], ['kuntur', 'Ponlas de la más antigua a la más reciente. Si una está mal, lo sabrás… al pisarla.']] },
      { tipo: 'mesa', casos: ['E3c', 'E3d'], en: [70.5, 11.2], rancho: true, guia: 'Doña Beatriz te espera bajo el rancho de Mamatoco', dlg: [['escribana', 'Aquí no nos mojamos. En Mamatoco siempre le hacen campo a quien viene de lejos.'], ['escribana', 'Dos casos sobre el tiempo. No corra: piense en el lugar y en la fecha.']] },
    ],
    cronica: 'Morillo llegó a Santa Marta en julio de 1815 y sitió a Cartagena 105 días. En 1819 el ejército de Bolívar cruzó el páramo, peleó en Vargas y venció en Boyacá. La capital cambió de gobierno en agosto; en Santa Marta la bandera del rey siguió más de un año.',
    sorpresa: ['Que Cartagena resistiera 105 días.', 'Que la gente de Socha regalara su ropa.', 'Que en Santa Marta siguiera la bandera del rey.'],
    mientras: 'En julio de 1815, antes de sitiar a Cartagena, Morillo premió en público al cacique Antonio Núñez, de Mamatoco.', puente: 'Ya paró la lluvia. En Mamatoco alguien tiene algo que decir sobre la palabra «traidores».',
  },
  {
    n: 4, t: 'Las dos orillas', anio: '1810 a 1820', hab: 'P', mom: 'ocaso', ini: [61, 7.6, 'E'], lugar: 'Mamatoco y el río',
    rumor: 'Los que apoyaron al rey lo hicieron porque sí.',
    meta: 'Descubre las razones de cada grupo antes de juzgarlo.',
    intro: [['kuntur', 'Mira qué atardecer. Mamatoco es un pueblo indígena con sus propias autoridades.'], ['kuntur', 'En la plaza los llaman «traidores». Un cronista no insulta: pregunta por las razones.']],
    pasos: [
      { tipo: 'grupo', pasos: [
        p('P13', [62.4, -24.6], { con: 'labrador', mira: 'N', obj: 'mojon', guia: 'Busca el mojón, cerca de la playa', dlg: [['labrador', 'Bienvenido. Esta piedra marca hasta dónde llega nuestra tierra.'], ['labrador', 'Las piedras también hablan. Dele la vuelta y mire.']],
          act: { modo: 'objeto', pide: 'Gira la piedra y encuentra las tres marcas.', pz: 'mojon', alto: 1.0, esc: 0.62, pts: [{ p: [0, 0.78, 0.25], t: 'La marca del pueblo: hasta aquí llega la tierra de Mamatoco.' }, { p: [0.27, 0.95, 0], t: 'Del otro lado reclamaba el coronel José Francisco Munive, que en la Junta pedía más autonomía.' }, { p: [0, 0.6, -0.23], t: '1810: un funcionario del rey, Martínez de Aparicio, apoyó a la comunidad.' }] } }),
        p('P14', [73.0, 5.6], { con: 'rosa', mira: 'O', guia: 'Conversa con Rosa junto al fogón', dlg: [['rosa', 'Siéntese. Mi abuela decía que las historias se cuentan con fuego.'], ['rosa', 'Le voy a hablar de 1813 y de nuestro cacique, Antonio Núñez. Pero primero, su pregunta.']],
          act: { modo: 'pregunta', op: [['¿Qué hizo Labatut para que ustedes lo sacaran?', 1, 'Encerró gente y quitó bienes. ¿Usted cuidaría a quien le hace daño?'], ['¿Por qué no querían la libertad?', 0, '¿Quién le dijo eso? Cuidar nuestra tierra también es ser libres. Cambie la pregunta.'], ['¿La cinta del cacique era de seda?', 0, 'Era roja. Lo importante es que se la dieron delante de todos.']] } }),
      ] },
      c('E4a', [65.6, 9.6], { con: 'fermin', mira: 'O', guia: 'Fermín repite lo que gritan en la plaza', dlg: [['fermin', 'Yo solo repito lo que dicen en la plaza: que son unos traidores…'], ['rosa', '¿Y usted qué dice, cronista?']] }),
      { tipo: 'grupo', pasos: [
        p('P15', [54.4, -3.6], { con: 'ines', mira: 'O', obj: 'tela', op: [55.4, -2.6, 0], guia: 'Inés vende telas cerca del río', dlg: [['ines', 'Telas de Cartagena, de Jamaica y de aquí. Bueno, si es que logran pasar.'], ['ines', 'Mi vecina y yo tenemos el mismo problema y no pensamos igual. ¿Quiere saber por qué?']],
          act: { modo: 'pregunta', op: [['¿Qué espera usted y qué espera su vecina?', 1, 'Ella, que el rey premie al puerto. Yo, que manden autoridades de aquí. Y las dos, vender.'], ['¿Verdad que todas las comerciantes quieren al rey?', 0, 'Aquí tiene una que no. ¿Ve? Ese «todas» le falló.'], ['¿Cuánto vale la tela azul?', 0, 'Se la dejo barata. Pero su crónica sigue sin respuesta.']] } }),
        p('P16', [88.2, 12.4], { obj: 'pergamino', op: [88.9, 13.2, 0.98], base: 'atril', guia: 'Lee el parte junto a la capilla', dlg: [['kuntur', 'Este parte es de noviembre de 1820. Léelo despacio. Aquí hubo familias que perdieron a alguien.']],
          act: { modo: 'subraya', pide: 'Toca la frase que explica por qué para muchas familias no hubo fiesta.', fr: ['El 10 de noviembre de 1820 ganaron los republicanos en Ciénaga.', 'Murieron unas 700 personas; la mayoría eran indígenas que peleaban por el rey.', 'Al día siguiente las tropas republicanas entraron a Santa Marta.'], ok: [1], fb: ['Eso dice quién ganó. ¿Quién perdió a alguien?', 'Sí. Una misma batalla puede ser fiesta y duelo.', 'Eso pasó después. Busca lo que costó.'] } }),
      ] },
      c('E4b', [56.4, 2.6], { con: 'ines', mira: 'O', guia: 'Inés te pone un caso', dlg: [['ines', 'A ver, cronista. ¿Qué escribiría de nosotras dos?']] }),
      { tipo: 'reto', id: 'balsa', en: [49.9, 2.6], guia: 'Cruza el río en la balsa de las dos orillas', dlg: [['remero', 'Soy Pacho, el balsero. Esta balsa no se mueve con remos: se mueve con razones.'], ['remero', 'Yo le digo una frase y usted me dice quién la diría. Si acierta, avanzamos.']] },
      { tipo: 'mesa', casos: ['E4c', 'E4d'], en: [0, 16.9], guia: 'Presenta tu examen de mérito ante doña Beatriz', dlg: [['escribana', 'Entender a alguien no es darle la razón. Es conocer sus razones. Vamos con dos casos.']] },
    ],
    cronica: 'Mamatoco defendía su tierra y en 1810 un funcionario del rey apoyó su reclamo. En 1813 sacó a Labatut por sus abusos. Dos comerciantes con el mismo problema apoyaban lados distintos. En 1820, la batalla de Ciénaga fue victoria para unos y duelo para muchas familias indígenas.',
    sorpresa: ['Que la tierra fuera una razón tan fuerte.', 'Que dos vecinas pensaran distinto.', 'Que una batalla pueda ser fiesta y duelo.'],
    mientras: 'El 11 de noviembre de 1820 las tropas republicanas entraron a Santa Marta. Mira la bandera del fuerte: ya cambió.', puente: 'Cayó la noche. Cambió la bandera… ¿cambió también la vida de María?', bandera: 'rep',
  },
  {
    n: 5, t: '¿Libres todos?', anio: '1821 a 1823', hab: 'K', mom: 'noche', ini: [0, -7, 'N'], lugar: 'Plaza y archivo, de noche', bandera0: 'rep',
    rumor: 'Con la República todos quedaron libres e iguales.',
    meta: 'Averigua para quién cambió la vida y para quién no.',
    intro: [['kuntur', 'La República celebra. En la plaza dicen: «¡Todos quedamos libres e iguales!».'], ['kuntur', 'La pregunta de esta noche es corta y difícil: ¿todos?']],
    pasos: [
      { tipo: 'grupo', pasos: [
        p('P20', [8.6, 1.4], { con: 'maria', mira: 'S', guia: 'Habla con María junto al pozo', dlg: [['maria', 'Buenas noches. Hable bajito, que José se acaba de dormir.'], ['yo', 'Quiero contar lo que cambió con la República.'], ['maria', 'Entonces pregunte bien. No todos le van a decir lo mismo.']],
          act: { modo: 'pregunta', op: [['¿Qué cambió para José y qué cambió para usted?', 1, 'Para él, una espera: libre a los 18. Para mí, nada todavía. Mañana lavo la misma ropa.'], ['¿Verdad que está feliz con la ley?', 0, 'Escriba lo que pasa, no lo que quiere oír. Pregunte de nuevo.'], ['¿Por qué no se va y ya?', 0, 'Porque la ley no me lo permite. No es falta de ganas.']] } }),
        p('P17', [21.8, 18.8], { obj: 'pergamino', op: [22.6, 18.4, 0.98], base: 'atril', guia: 'Lee la ley en el archivo', dlg: [['kuntur', 'La ley de 1821. Léela dos veces: una pensando en José y otra pensando en María.']],
          act: { modo: 'subraya', pide: 'Toca una frase que muestre que la libertad no era completa.', fr: ['«Serán libres los hijos de las esclavas que nazcan desde el día de la publicación de esta ley».', 'Pero debían servir a los dueños de sus madres hasta los 18 años.', 'Las madres seguían esclavizadas.'], ok: [1, 2], fb: ['Esa es la promesa. Busca lo que la limita.', 'Bien: para los hijos había una espera de 18 años.', 'Bien: para las madres no cambió nada.'] } }),
      ] },
      c('E5a', [5.6, -4.8], { con: 'pregonero', mira: 'O', guia: 'El pregonero celebra la ley', dlg: [['pregonero', '¡Con la República todos quedaron libres! ¡Todos, todos, todos!'], ['maria', '…']] }),
      { tipo: 'grupo', pasos: [
        p('P18', [-7.8, 18.6], { obj: 'abierto', op: [-7.8, 19.4, 0.98], base: 'atril', guia: 'Consulta la Constitución en el cabildo', dlg: [['kuntur', 'La Constitución de 1821. Miremos quién podía votar.']],
          act: { modo: 'clasifica', pide: '¿Quién podía votar en 1821?', cats: ['Podía votar', 'No podía votar'], it: [['Un artesano casado, con taller propio', 0], ['Un jornalero que trabaja por día', 1], ['Una comerciante de telas', 1], ['Un hacendado de 40 años', 0]], fb: 'El voto llegó, pero solo para algunos hombres con propiedades o taller propio.' } }),
        p('P19', [-19.8, -10.4], { con: 'capitan', mira: 'E', obj: 'legajo', op: [-20.6, -11.8, 0.82], base: 'cajon', guia: 'El capitán guarda un legajo en la aduana', dlg: [['capitan', 'La bandera cambió en 1820. Pero dos años después casi vuelve la del rey.'], ['capitan', 'Está todo en este legajo. Léalo hasta el final.']],
          act: { modo: 'subraya', pide: 'Toca la frase que muestra que el intento fracasó.', fr: ['El 31 de diciembre de 1822 Francisco Labarcés y otros toman el cuartel de Ciénaga y marchan a Santa Marta.', 'Nombran a un gobernador partidario del rey.', 'El 20 de enero de 1823 los republicanos los derrotan.'], ok: [2], fb: ['Así empezó. ¿Cómo terminó?', 'Eso alcanzaron a hacer. ¿Cuánto les duró?', 'Exacto. Fueron pocas semanas.'] } }),
      ] },
      c('E5b', [-12.4, 9.4], { con: 'fermin', mira: 'E', guia: 'Fermín quiere escribir un anuncio', dlg: [['fermin', 'Esta vez voy a pensar antes de hablar. Creo que estoy aprendiendo de ti.'], ['fermin', 'Ayúdame con este anuncio, ¿sí?']] }),
      { tipo: 'reto', id: 'faroles', en: [0, -5.4], guia: 'Enciende el reloj de los faroles', dlg: [['kuntur', 'Cada farol espera a una persona. Solo se enciende con el año en que ese derecho le llegó.'], ['kuntur', 'Mira cómo cambia la plaza cuando la luz le llega a cada uno.']] },
      { tipo: 'mesa', casos: ['E5c', 'E5d'], en: [0, 16.9], guia: 'Presenta tu examen de mérito ante doña Beatriz', dlg: [['escribana', 'Los últimos dos casos antes de la audiencia. Pregunte siempre: ¿cambió para quién?']] },
    ],
    cronica: 'La República trajo leyes y autoridades nuevas. Algunos hombres pudieron votar. Los hijos de mujeres esclavizadas nacían libres, pero servían hasta los 18 años, y sus madres siguieron esclavizadas hasta 1852. Las mujeres votaron por primera vez en todo el país en 1957.',
    sorpresa: ['Que María siguiera esclavizada con la República.', 'Que votaran tan pocas personas.', 'Que las mujeres votaran apenas en 1957.'],
    mientras: 'En Santa Marta, varias de las familias que mandaban en 1810 siguieron en la política y en el comercio después de la independencia.', puente: 'Mañana es la audiencia. El cabildo va a escuchar todas las voces. Y tú vas a hablar.',
  },
  {
    n: 6, t: 'El cabildo de las voces', anio: 'La audiencia', hab: 'A', mom: 'manana', ini: [0, -6, 'N'], lugar: 'Plaza del cabildo', bandera0: 'rep',
    rumor: '¿Por qué en la independencia no todos querían lo mismo?',
    meta: 'Responde a cinco afirmaciones y defiende tu tesis.',
    intro: [['kuntur', '¡Llegó el día! Vino todo el puerto: Jacinta, Tomás, Rosa, Inés, el lancero, María…'], ['kuntur', 'Cinco personas van a decir algo que suena bien, pero tiene una trampa. Tú tienes un morral lleno de pruebas.'], ['fermin', 'Yo no me presento al puesto. Vine a aplaudirte. ¡Dale, {yo}!']],
    pasos: [{ tipo: 'reto', id: 'cabildo', en: [0, 13.6], guia: 'Preséntate ante el cabildo', dlg: [['escribana', 'Se abre la audiencia. La pregunta es una sola: ¿por qué en la independencia no todos querían lo mismo?'], ['escribana', 'Descubra la trampa, muestre la prueba y diga la razón que las une.']] }],
    cronica: '', sorpresa: [], mientras: '', puente: '',
  },
];

// Retos de acción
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
