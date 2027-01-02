// Los cinco temas de la carrera y sus tarjetas «Aprende en un minuto». Todo sale de las fuentes de base.js, ya usadas en las versiones 10 y 11.
export const TEMAS = [
  { k: 1, n: 'La chispa', q: '¿Por qué empezó todo?', h: 'C', c: '#FF8A3D', ic: 'chispa',
    antes: 'En 1808 Napoleón encerró al rey de España. América se preguntaba quién debía mandar. La pelea del florero encendió un malestar que venía de antes.',
    tar: [
      ['¿Qué pasó en 1808?', 'Napoleón invadió España y el rey Fernando VII perdió el trono. En los puertos de América corrió la misma pregunta: si el rey está preso, ¿quién manda?', ['bnc']],
      ['¿De qué se quejaban en 1809?', 'España tenía 36 representantes en el gobierno y toda América, solo 9. El Cabildo de Santafé pidió un trato igual. Todavía no pedía separarse.', ['memorial']],
      ['¿El florero lo causó todo?', 'No. La pelea del 20 de julio de 1810 fue la chispa. La leña se juntaba desde antes: un rey preso y un malestar de años.', ['florero']],
      ['¿Solo pasó en Santafé?', 'No. Cali, Pamplona y Socorro formaron juntas unos días antes. Santa Marta formó la suya el 10 de agosto.', ['juntas', 'viloria']],
      ['¿Quién mandaba en la junta de Santa Marta?', 'La presidió Víctor Salcedo, el gobernador del rey. Había oficiales, curas y nobles. La gente del mercado no quedó en esa junta.', ['viloria', 'saether']],
    ] },
  { k: 2, n: 'Juntas y actas', q: '¿Qué dicen los papeles y qué no?', h: 'F', c: '#4FA3E3', ic: 'pluma',
    antes: 'En 1810, el acta de Santafé aceptaba al rey con una condición. En 1811, Cartagena rompió con él. Un papel con sello no lo cuenta todo: hay que leerlo y compararlo.',
    tar: [
      ['¿Qué decía el acta de Santafé?', 'Que la Junta gobernaba «interinamente», por un tiempo. Y aceptaba al rey «siempre que venga a reinar entre nosotros».', ['acta10']],
      ['¿Qué decía el acta de Cartagena?', 'El 11 de noviembre de 1811 declaró a su provincia «Estado libre, soberano e independiente». Hablaba solo por su provincia.', ['acta11']],
      ['¿Quiénes llenaron la plaza?', 'Artesanos de Getsemaní, con el herrero Pedro Romero. Pidieron independencia absoluta. Sus nombres no están en el acta.', ['getsemani']],
      ['¿Y si dos testigos se contradicen?', 'En Santa Marta, en 1810, un amigo de la Junta y un funcionario del rey contaron lo contrario. Eso muestra una ciudad dividida.', ['saether']],
      ['¿Cómo se lee una fuente?', 'Tres preguntas: ¿quién la hizo?, ¿cuándo?, ¿qué le convenía decir? Después se compara con otra.', ['crea']],
    ] },
  { k: 3, n: 'El camino largo', q: '¿Qué pasó antes y qué pasó después?', h: 'T', c: '#FFC93C', ic: 'reloj',
    antes: 'En 1815 volvió el ejército del rey y sitió a Cartagena. En 1819 los patriotas cruzaron el páramo y ganaron en Boyacá. En Santa Marta el cambio llegó en 1820.',
    tar: [
      ['¿Qué pasó en 1815?', 'El general Pablo Morillo llegó a Santa Marta con tropas del rey. Luego sitió a Cartagena, que resistió 105 días con hambre y enfermedades.', ['viloria', 'sitio']],
      ['¿Por dónde pasó el ejército en 1819?', 'Subió de los Llanos al páramo de Pisba. El frío mató a soldados y caballos. En Socha, el pueblo les dio ropa.', ['pisba', 'socha']],
      ['¿Qué cambió con Boyacá?', 'La batalla del 7 de agosto de 1819 abrió el camino a Santafé. La guerra siguió en otros lugares.', ['boyaca']],
      ['¿Cuándo cambió Santa Marta?', 'El 11 de noviembre de 1820, un día después de la batalla de Ciénaga y más de un año después de Boyacá.', ['viloria']],
      ['¿Fue en un solo día?', 'No. Entre la junta de Santafé y la entrada de los republicanos a Santa Marta pasaron más de diez años.', ['viloria', 'acta10']],
    ] },
  { k: 4, n: 'Santa Marta y Mamatoco', q: '¿Por qué no todos querían lo mismo?', h: 'P', c: '#B07CE8', ic: 'ojo',
    antes: 'Mamatoco apoyó al rey porque un funcionario del rey lo ayudó a defender su tierra y porque rechazaba los abusos de 1813. Tenía sus razones.',
    tar: [
      ['¿Qué defendía Mamatoco?', 'Su tierra. En 1810 tuvo un pleito por los linderos, y un funcionario del rey apoyó su reclamo.', ['viloria']],
      ['¿Qué pasó en 1813?', 'Labatut ocupó Santa Marta con tropas de Cartagena y encerró a mucha gente. En marzo, Mamatoco y Bonda lo sacaron.', ['viloria', 'nunez']],
      ['¿Por qué rivalizaban los dos puertos?', 'Cartagena manejaba el gran comercio. En 1811 cobró un 12 % a lo que salía de Santa Marta.', ['saether']],
      ['¿Cómo se vivió 1820?', 'Para unas familias fue fiesta. Para otras, duelo: en Ciénaga murieron unas 700 personas, la mayoría indígenas que peleaban por el rey.', ['viloria']],
      ['¿Cómo se entiende a alguien del pasado?', 'Preguntando qué quería cuidar. No sirve juzgarlo con lo que sabemos hoy.', ['crea']],
    ] },
  { k: 5, n: '¿Qué cambió?', q: 'Libertad, ¿para quién?', h: 'K', c: '#57B86B', ic: 'espiral',
    antes: 'El rey dejó de mandar, pero la vida no cambió igual para todos. En 1821 votaban algunos hombres, y las madres esclavizadas seguían sin libertad.',
    tar: [
      ['¿Qué hizo la ley de 1821?', 'Declaró libres a los hijos de mujeres esclavizadas que nacieran después. Debían servir hasta los 18 años, y sus madres seguían esclavizadas.', ['partos']],
      ['¿Cuándo se acabó la esclavitud?', 'Una ley de 1851 ordenó liberar a todas las personas desde el 1 de enero de 1852.', ['ley51']],
      ['¿Quién podía votar en 1821?', 'Hombres libres, casados o mayores de 21 años, con propiedades o taller propio. No votaban mujeres, jornaleros ni sirvientes.', ['const21']],
      ['¿Un cambio se puede devolver?', 'Sí. El tributo de los indígenas se quitó en 1821, volvió en 1828 y se quitó otra vez en 1832.', ['tributo']],
      ['¿Y las mujeres?', 'Votaron por primera vez en todo el país el 1 de diciembre de 1957.', ['voto']],
    ] },
];
// Preguntas sobre hambre, muertes, abusos o esclavitud. El juego las trata con calma: el acierto dice «Correcto», sin saltos ni confeti, y el Rumor no se ríe de quien se equivoca.
// láminas que hablan de muertes, hambre o esclavitud (tema + posición): al ganarlas no hay fiesta
export const LAM_SERIAS = ['30', '31', '43', '50', '51'];
export const SOBRIAS = ['M301', 'M307', 'M402', 'M407', 'M501', 'M502', 'M506', 'M511', 'M512', 'R302', 'R407', 'R501', 'R502', 'R508', 'E11', 'E15', 'E17', 'E20', 'S5c', 'S6h', 'S7c', 'S7e'];
export const TEMA = Object.fromEntries(TEMAS.map((t) => [t.k, t]));
