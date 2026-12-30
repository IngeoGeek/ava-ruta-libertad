// Ficha de «Ayúdanos a mejorar» a partir de las frases que usa el juego. Uso: node encuesta_md.mjs salida.md
import fs from 'fs'; import { DIM, ESCALA, ABIERTAS } from './contenido/encuesta.js';
const n = DIM.reduce((s, d) => s + d.it.length, 0), t = DIM.flatMap((d) => d.it.map(([k, f, na]) => `| ${k} | ${d.n} | ${f} | ${na ? 'Sí' : ''} |`)).join('\n'), e = ESCALA.map((x, i) => `| ${i + 1} | ${x} |`).join('\n'); if (n !== 17) throw new Error('El texto dice diecisiete frases y hay ' + n);
fs.writeFileSync(process.argv[2] || 'ENCUESTA.md', `# Encuesta «Ayúdanos a mejorar» · Ruta de la Libertad, versión 12

Ficha del instrumento que viene dentro del juego.

## Propósito

La encuesta recoge la opinión de quien usa el juego sobre su entorno, su practicidad y su funcionalidad, y agrega una sección corta sobre lo que la persona siente que aprendió. Sirve para decidir qué arreglar y qué conservar. No mide el aprendizaje, asunto que corresponde a las cinco preguntas de entrada, las cinco de salida y los instrumentos propios de la investigación.

## Qué cambió frente a la versión 11

Catorce frases conservan su intención y su código. Las tres restantes preguntaban por la Santa Marta de otra época, la brújula y los minijuegos de la historia, que esta versión no tiene. En su lugar hay tres frases nuevas con código propio (E5, P5 y A5), por lo que no se deben comparar con E4, P3 y A3. En E1, E3 y P2 se ajustó la redacción para hablar de los juegos y no de la historia.

## Cuándo se responde

El botón «Ayúdanos a mejorar» está en la portada y en la pausa, de modo que se puede abrir en cualquier momento. Al terminar un festival puede aparecer una invitación a responder, que la docente quita en «Opciones». Si alguien cierra la encuesta a medias, las respuestas quedan guardadas y puede continuar después. Son diecisiete frases y dos preguntas abiertas, y se calcula que toman unos tres minutos.

## Escala

Se usa una escala de acuerdo de cinco opciones, con las mismas palabras de la «Evaluación del ambiente» de la versión 5 del proyecto. Cada opción se muestra con una carita, y al tocarla aparece su nombre.

| Valor | Opción |
|---|---|
${e}
| NA | Todavía no lo he probado |

La opción NA solo aparece en las frases que dependen de haber usado cierta parte del juego. No entra en los promedios.

## Frases

| Código | Dimensión | Frase | Admite NA |
|---|---|---|---|
${t}

Las dos preguntas abiertas son opcionales: ${ABIERTAS.map((x) => `«${x[1]}»`).join(' y ')}.

## Qué guarda y qué no

Cada respuesta incluye la fecha, el código del grupo, quién responde (estudiante, docente, familia u otra persona), el tipo de dispositivo, la cantidad de juegos jugados y los minutos de uso. No incluye el apodo: en su lugar lleva una clave al azar, que permite saber cuál es la última respuesta de una misma persona sin saber de quién se trata. La pantalla de las preguntas abiertas pide no escribir nombres, teléfonos ni direcciones.

Los datos se quedan en el dispositivo hasta que la persona los envía o la docente comparte los resultados. Si las respuestas se van a usar en el trabajo de grado, se requieren la autorización de los acudientes y el asentimiento de los estudiantes, por tratarse de menores de edad.

## Cómo leer los resultados

En el panel docente se ve el promedio de cada dimensión, la distribución de las respuestas y el porcentaje de personas que marcaron «De acuerdo» o «Muy de acuerdo» en cada frase. Si una persona respondió varias veces, el panel cuenta solo su última respuesta, mientras que la tabla para Excel las conserva todas y marca la última.

Cada dimensión se lee por separado, ya que se refiere a un aspecto distinto, y no se calcula un puntaje total (Hernández Sampieri et al., 2014). Conviene mirar primero la distribución y después el promedio, pues un 3 puede significar que a todos les dio igual o que el grupo se dividió en dos. Como criterio de trabajo, que el equipo debe confirmar, se propone revisar cualquier frase con menos del 70 % de acuerdo y atender de inmediato las de funcionalidad que bajen del 50 %, porque una falla técnica afecta la opinión sobre todo lo demás.

## En qué se apoya

La separación entre facilidad de uso y experiencia de quien juega sigue el modelo MEEGA+, que evalúa juegos educativos con esos dos factores (Petri et al., 2019), y su versión para edades de 8 a 14 años, que emplea veintiséis frases con una escala de cinco opciones (Gresse von Wangenheim et al., 2020). Las frases de esta encuesta se escribieron para este juego y no son una traducción de esos instrumentos, por lo que la confiabilidad que ellos reportan no se puede atribuir a este.

En la redacción se atendieron dos recomendaciones. Cada frase expresa una sola idea y tiene menos de veinte palabras, y todas comparten las mismas opciones de respuesta (Hernández Sampieri et al., 2014). Además, están escritas en positivo, dado que la redacción negativa, el número de opciones y el punto medio inciden en la calidad de las respuestas de niños y adolescentes (Borgers et al., 2004).

## Límites y lo que falta

La encuesta no se ha validado. Antes de usarla como instrumento de la investigación se necesita que personas expertas revisen la pertinencia y la claridad de cada frase, y que un grupo pequeño de estudiantes la responda y explique qué entendió. En esa prueba piloto se debe revisar toda frase en la que una cuarta parte o más de las personas marque el punto medio (Hernández Sampieri et al., 2014). Con suficientes respuestas se podrá estimar la consistencia interna de cada dimensión.

Quien responde suele querer quedar bien, sobre todo si la docente está presente. Por ello se recomienda aplicarla sin mirar las pantallas, aclarar que no tiene nota y leer los comentarios junto con las caritas. Las frases en positivo también pueden inclinar las respuestas hacia el acuerdo, razón por la cual las preguntas abiertas piden de manera expresa algo que cambiar.

## Referencias

Borgers, N., Sikkel, D. y Hox, J. (2004). Response effects in surveys on children and adolescents: The effect of number of response options, negative wording, and neutral mid-point. *Quality & Quantity, 38*(1), 17-33. https://doi.org/10.1023/B:QUQU.0000013236.29205.a6

Gresse von Wangenheim, C., Petri, G. y Borgatto, A. F. (2020). MEEGA+KIDS: A model for the evaluation of games for computing education in secondary school. *Revista Novas Tecnologias na Educação, 18*(1). https://seer.ufrgs.br/renote/article/download/105938/57810

Hernández Sampieri, R., Fernández Collado, C. y Baptista Lucio, M. P. (2014). *Metodología de la investigación* (6.ª ed.). McGraw-Hill.

Petri, G., Gresse von Wangenheim, C. y Borgatto, A. F. (2019). MEEGA+: Um modelo para a avaliação de jogos educacionais para o ensino de computação. *Revista Brasileira de Informática na Educação, 27*(3), 52-81. https://doi.org/10.5753/rbie.2019.27.03.52
`); console.log('ficha lista');
