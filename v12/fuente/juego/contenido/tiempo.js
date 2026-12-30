// Hechos para «El puente del tiempo». Van en orden. La fecha solo se enciende cuando se pisa bien. pi: pista de relación (nunca la respuesta).
// [id, tema, año con decimales para ordenar, fecha, hecho, explicación, pista, fuentes]
const L = [
  ['E01', 1, 1808.4, '1808', 'Napoleón encierra al rey', 'Con el rey preso, todos se preguntaban quién mandaba.', 'Pasó cuando todavía no había juntas ni actas.', ['bnc']],
  ['E02', 1, 1809.9, '1809', 'Santafé se queja ante España', 'Pedía un trato igual: 36 representantes contra 9.', 'Todavía no se había roto ningún florero.', ['memorial']],
  ['E03', 1, 1810.51, 'Primeros días de julio de 1810', 'Cali y Socorro forman juntas', 'Fue unos días antes que en Santafé.', 'Pasó días antes de la pelea del florero.', ['juntas']],
  ['E04', 1, 1810.55, '20 de julio de 1810', 'Santafé forma su junta', 'Ese día fue la pelea del florero.', 'Fue el mismo día de la pelea del florero.', ['acta10', 'florero']],
  ['E05', 1, 1810.61, '10 de agosto de 1810', 'Santa Marta forma su junta', 'Con las noticias de Santafé, tres semanas después.', 'Llegaron las noticias de Santafé, y entonces…', ['viloria']],
  ['E06', 4, 1811.15, 'Febrero de 1811', 'Cartagena cobra un impuesto a Santa Marta', 'Un 12 % que hizo crecer la rivalidad.', 'Los dos puertos todavía no eran enemigos de guerra.', ['saether']],
  ['E07', 2, 1811.86, '11 de noviembre de 1811', 'Cartagena se declara independiente', 'Más de un año después de la junta de Santafé.', 'Fue antes de que Cartagena mandara tropas a su vecina.', ['acta11']],
  ['E08', 4, 1813.04, 'Enero de 1813', 'Labatut ocupa Santa Marta', 'Llegó con tropas de Cartagena.', 'Primero ocupan una ciudad; después los pueden expulsar.', ['viloria']],
  ['E09', 4, 1813.2, 'Marzo de 1813', 'Mamatoco y Bonda expulsan a Labatut', 'Dos meses después de la ocupación.', 'Pasó antes de que volviera el ejército del rey.', ['viloria', 'nunez']],
  ['E10', 3, 1815.55, 'Julio de 1815', 'Morillo llega a Santa Marta', 'Traía tropas del rey.', 'Pasó antes de que sitiara a Cartagena.', ['viloria']],
  ['E11', 3, 1815.93, '6 de diciembre de 1815', 'Termina el sitio de Cartagena', 'La ciudad resistió 105 días.', 'Fue el mismo año en que llegó Morillo.', ['viloria', 'sitio']],
  ['E12', 3, 1819.51, 'Julio de 1819', 'El ejército cruza el páramo de Pisba', 'Venía de los Llanos hacia el altiplano.', 'Había que subir la montaña antes de pelear en el altiplano.', ['pisba']],
  ['E13', 3, 1819.56, '25 de julio de 1819', 'Batalla del Pantano de Vargas', 'Después de Vargas la guerra aún no se decidía.', 'Ya habían cruzado el páramo, pero Santafé seguía lejos.', ['vargas']],
  ['E14', 3, 1819.6, '7 de agosto de 1819', 'Batalla de Boyacá', 'Abrió el camino a Santafé.', 'Fue la batalla que abrió el camino a Santafé.', ['boyaca']],
  ['E15', 4, 1820.86, '10 de noviembre de 1820', 'Batalla de Ciénaga', 'Más de un año después de Boyacá.', 'Pasó un día antes de que cambiara el gobierno en Santa Marta.', ['viloria']],
  ['E16', 3, 1820.87, '11 de noviembre de 1820', 'Los republicanos entran a Santa Marta', 'Un día después de la batalla de Ciénaga.', 'Pasó al día siguiente de la batalla de Ciénaga.', ['viloria']],
  ['E17', 5, 1821.55, '21 de julio de 1821', 'Ley: los hijos nacen libres', 'Las madres seguían esclavizadas.', 'Ya no mandaba el rey, y se escribían leyes nuevas.', ['partos']],
  ['E18', 5, 1822.99, '31 de diciembre de 1822', 'Rebelión a favor del rey en Ciénaga', 'Dos años después de 1820 todavía había lealtad al rey.', 'La bandera ya había cambiado, pero no todos estaban de acuerdo.', ['viloria']],
  ['E19', 5, 1832.5, '1832', 'Se acaba el tributo indígena', 'Lo habían quitado en 1821 y había vuelto en 1828.', 'Antes de esto, el cobro ya se había quitado y había vuelto.', ['tributo']],
  ['E20', 5, 1852.0, '1 de enero de 1852', 'Se acaba la esclavitud en el país', 'Treinta y un años después de la ley de 1821.', 'Pasó en vida de quienes nacieron con la ley de 1821.', ['ley51']],
  ['E21', 5, 1957.9, '1 de diciembre de 1957', 'Votan las mujeres en todo el país', 'Fueron 136 años después de la Constitución de 1821.', 'Tal vez alguna bisabuela tuya lo vivió.', ['voto']],
];
export const HECHOS = L.map(([id, tema, a, y, q, por, pi, f]) => ({ id, tema, h: 'T', d: 2, a, y, q, por, pi, f, k: 'e' }));
