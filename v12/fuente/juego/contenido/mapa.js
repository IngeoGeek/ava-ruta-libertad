// «El mapa gigante». Lugares con su posición real (latitud, longitud) y lo que pasó allí.
export const LUGARES = {
  smr: { n: 'Santa Marta', la: 11.24, lo: -74.21 }, ctg: { n: 'Cartagena', la: 10.42, lo: -75.55 }, cuc: { n: 'Cúcuta', la: 7.89, lo: -72.5 }, soc: { n: 'Socorro', la: 6.47, lo: -73.26 }, scha: { n: 'Socha', la: 5.99, lo: -72.69 }, boy: { n: 'Puente de Boyacá', la: 5.45, lo: -73.43 }, sfe: { n: 'Santafé', la: 4.6, lo: -74.08 }, lla: { n: 'Los Llanos', la: 5.3, lo: -71.3 }, cal: { n: 'Cali', la: 3.45, lo: -76.53 },
};
// [id, tema, habilidad, pregunta, lugar, explicación, fuentes]
const L = [
  ['G01', 1, 'C', '¿Dónde fue la pelea del florero?', 'sfe', 'Fue en Santafé, la Bogotá de hoy.', ['florero']],
  ['G02', 1, 'T', 'Formó su junta en agosto de 1810, con el gobernador del rey.', 'smr', 'La junta de Santa Marta fue el 10 de agosto.', ['viloria']],
  ['G03', 1, 'T', 'Formó su junta antes que Santafé y hoy queda en Santander.', 'soc', 'Socorro formó su junta en los primeros días de julio de 1810.', ['juntas']],
  ['G04', 1, 'T', 'Formó junta antes que Santafé y queda al occidente, cerca del Pacífico.', 'cal', 'Cali formó su junta a comienzos de julio de 1810.', ['juntas']],
  ['G05', 2, 'F', 'Esta provincia se declaró independiente el 11 de noviembre de 1811.', 'ctg', 'Fue Cartagena, y habló solo por su provincia.', ['acta11']],
  ['G06', 2, 'F', 'Aquí escribieron un acta que aceptaba al rey con una condición.', 'sfe', 'Fue el acta de Santafé, el 20 de julio de 1810.', ['acta10']],
  ['G07', 2, 'P', 'Aquí queda Getsemaní, el barrio de los artesanos.', 'ctg', 'De allí salió el herrero Pedro Romero con los artesanos.', ['getsemani']],
  ['G08', 3, 'T', 'Resistió 105 días de sitio en 1815.', 'ctg', 'Por eso la llaman «la Heroica».', ['sitio']],
  ['G09', 3, 'T', 'A este puerto llegó Morillo con tropas del rey en 1815.', 'smr', 'De Santa Marta siguió a sitiar a Cartagena.', ['viloria']],
  ['G10', 3, 'T', 'De aquí salió el ejército de Bolívar hacia la cordillera en 1819.', 'lla', 'Subió desde los Llanos al páramo de Pisba.', ['pisba']],
  ['G11', 3, 'P', 'Este pueblo le dio ropa al ejército que bajó del páramo.', 'scha', 'Las mujeres y los hombres de Socha ayudaron.', ['socha']],
  ['G12', 3, 'T', 'Batalla del 7 de agosto de 1819.', 'boy', 'Fue junto al puente de Boyacá, al norte de Santafé.', ['boyaca']],
  ['G13', 3, 'C', 'Ganaron en Boyacá. ¿A qué ciudad se abrió el camino?', 'sfe', 'Las tropas republicanas llegaron tres días después.', ['boyaca']],
  ['G14', 4, 'P', 'Muy cerca de aquí queda Mamatoco.', 'smr', 'Era un pueblo indígena aparte. Hoy es un barrio de Santa Marta.', ['viloria', 'mamatoco']],
  ['G15', 4, 'P', 'De este puerto salieron las tropas de Labatut en 1813.', 'ctg', 'Fueron de Cartagena a ocupar Santa Marta.', ['viloria', 'saether']],
  ['G16', 4, 'T', 'Después de Boyacá, en este puerto seguía mandando el rey.', 'smr', 'Allí el cambio llegó en noviembre de 1820.', ['viloria']],
  ['G17', 5, 'K', 'Aquí escribieron la Constitución de 1821.', 'cuc', 'El congreso se reunió en la Villa del Rosario de Cúcuta.', ['const21']],
  ['G18', 5, 'T', 'Los republicanos entraron aquí el 11 de noviembre de 1820.', 'smr', 'Un día después de la batalla de Ciénaga.', ['viloria']],
  ['G19', 3, 'T', 'Desde Santafé camina hacia el norte, hasta la ciudad de la costa que queda más al oriente.', 'smr', 'Santa Marta queda al norte. Cartagena está más al occidente.', ['crea']],
  ['G20', 4, 'T', 'Desde Santa Marta, sigue la costa hacia el suroccidente.', 'ctg', 'Cartagena queda al suroccidente de Santa Marta.', ['crea']],
];
export const SITIOS = L.map(([id, tema, h, q, l, por, f]) => ({ id, tema, h, d: 2, q, l, por, f, k: 'g' }));
