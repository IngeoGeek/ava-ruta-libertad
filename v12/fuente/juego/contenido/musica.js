// Música original del juego, escrita nota por nota. La tocan instrumentos grabados (src/banda.js).
// Cada sección: ac = un acorde por compás (dos si van con «/») y las voces que la cantan.
// Notas: «A4:2» dura dos semicorcheas; si no se dice la duración, sigue la anterior. «-» es silencio. «|» separa compases.
// bpm = pulsos por minuto. tern = compás de 6/8 (doce pasos en vez de dieciséis). forma = orden de las secciones.
export const MUSICA = {
  // la portada y los menús: cumbia de gaitas, tranquila
  orilla: { bpm: 94, mz: { A: 4.73, B: 1.2, C: 3.12, ba: 0.86, ar: 1.17, me: 2.14, ex: 1.1 }, rit: 'gaitas', aire: 0.9, forma: 'ABADAB', sec: {
    A: { ac: 'Am Am G Am Am C G Am', ga: '-:2 A4 C5 E5:4 D5:2 C5 D5 | E5:2 D5 C5 A4:6 -:4 | -:2 G4 B4 D5:4 C5:2 B4 C5 | D5:2 C5 B4 A4:6 -:4 | -:2 A4 C5 E5:4 G5:2 E5 G5 | A5:4 G5:2 E5 G5:4 E5:2 D5 | B4:2 D5 G5:4 E5:2 D5 C5 B4 | A4:8 -:8' },
    B: { ac: 'F C G Am F C E Am', ga: 'C5:2 F5:4 E5:2 F5 A5:4 G5:2 | G5:6 E5:2 C5:4 -:4 | B4:2 D5:4 C5:2 D5 G5:4 F5:2 | E5:6 C5:2 A4:4 -:4 | C5:2 F5:4 E5:2 F5 A5:4 G5:2 | G5:4 A5:2 G5 E5:4 C5 | E5:2 D5 B4 G#4 B4 D5 F5 E5 | A4:4 E5 A5:4 -', fl: '-:16 | -:8 E5:2 G5 C6:4 | -:16 | -:8 C5:2 E5 A5:4 | A4:16 | G4:16 | G#4:8 B4 | C5:8 A4' },
    D: { ac: 'Am Am Am Am', solo: 1, ga: 'A5:1 G5 E5:2 -:12 | -:16 | A5:1 G5 E5 D5 E5:4 -:8 | E5:2 D5 C5 B4 A4:8' },
  } },
  // cumbia con acordeón y trompetas: la fiesta de la bahía
  fiesta: { bpm: 104, mz: { A: 2.37, B: 1.01, C: 2.12, ba: 0.79, ar: 1.28, me: 1.55, ex: 1.1 }, rit: 'cumbia', forma: 'AABACB', sec: {
    A: { ac: 'Am Dm/E Am/F E/Am F/G C/Am Dm/E Am', ac_: 1, aco: 'A4:2 C5 E5 C5 D5 C5 A4:4 | F5:2 E5 D5 A4 B4:4 G#4:2 B4 | C5:2 E5 A5 G5 F5 A5 G5 F5 | E5:2 D5 B4 G#4 A4:6 -:2 | A5:3 G5:1 F5:2 A5 G5:3 F5:1 D5:4 | E5:2 G5 C6 G5 E5:4 C5 | D5:2 F5 A5 F5 E5 G#5 B5 G#5 | A5:4 E5:2 C5 A4:4 -' },
    B: { ac: 'Am G F E Am G F/E Am', tp: 'E5:3 E5:1 E5:2 C5 E5:4 - | D5:3 D5:1 D5:2 B4 D5:4 - | C5:3 C5:1 C5:2 A4 C5 D5 E5 C5 | B4:4 G#4:2 B4 E5:4 - | E5:3 E5:1 E5:2 G5 A5:4 - | G5:3 F5:1 E5:2 D5 B4:4 - | A4:2 C5 F5 A5 G#5 E5 D5 B4 | A4:4 -:2 A4 A4:4 -', tb: 'C4:3 C4:1 C4:2 A3 C4:4 - | B3:3 B3:1 B3:2 G3 B3:4 - | A3:3 A3:1 A3:2 F3 A3:8 | G#3:4 E3:2 G#3 B3:4 - | C4:3 C4:1 C4:2 E4 E4:4 - | D4:3 D4:1 D4:2 B3 G3:4 - | A3:8 G#3 | A3:4 -:2 A3 A3:4 -', aco: '-:12 A5:1 G5 E5 C5 | -:12 G5:1 F5 D5 B4 | -:16 | -:12 E5:1 G#5 B5 D6 | -:12 C6:1 B5 A5 E5 | -:12 D6:1 B5 G5 D5 | -:16 | -:12 E5:1 G5 A5 C6' },
    C: { ac: 'Am Dm G C F Dm E Am', aco: 'A4:1 C5 E5 A5 G5:2 E5 A4:1 C5 E5 A5 G5:2 E5 | D5:1 F5 A5 D6 C6:2 A5 F5:1 A5 D6 F6 E6:2 D6 | B5:2 G5 D5 G5 B5:1 C6 B5 A5 G5:2 F5 | E5:2 G5 C6 G5 E5:4 - | F5:1 A5 C6 F6 E6:2 C6 A5:1 C6 A5 F5 C5:2 F5 | D5:2 F5 A5 F5 D5:1 E5 F5 G5 A5:2 F5 | G#5:2 B5 E6 B5 G#5 E5 D5 B4 | C5:2 B4 A4:4 E5:2 A5:6' },
  } },
  // la torre de vidrio: marimba que no se queda quieta y tambores que empujan
  torre: { bpm: 112, mz: { A: 4.57, B: 0.75, C: 1.64, ba: 0.71, ar: 1.16, me: 1.6, ex: 1.1 }, rit: 'mapale', ost: 1, forma: 'AABAB', sec: {
    A: { ac: 'Dm Dm Bb A Dm F Gm A', cl: 'D4:6 F4:2 E4:4 D4 | A4:6 G4:2 F4:4 E4 | D4:4 F4 Bb4:6 A4:2 | A4:4 G4:2 F4 E4:4 C#4 | D4:6 F4:2 A4:4 D5 | C5:4 A4:2 F4 C5:8 | G4:4 Bb4 D5:6 C5:2 | C#5:4 E5 A4:8' },
    B: { ac: 'Dm C Bb A Dm C Bb A', tp: 'D5:2 - D5:1 D5 E5:2 F5:4 E5:2 D5 | C5:2 - C5:1 C5 D5:2 E5:4 D5:2 C5 | Bb4:2 - Bb4:1 Bb4 C5:2 D5:4 F5 | E5:4 C#5:2 A4 C#5:4 - | D5:2 - D5:1 D5 E5:2 F5:4 E5:2 D5 | E5:2 - E5:1 E5 F5:2 G5:4 E5:2 C5 | F5:4 D5:2 F5 Bb5:4 A5:2 G5 | A5:8 -', tb: 'D3:4 F3 A3:8 | C3:4 E3 G3:8 | Bb3:4 F3 D3:8 | A3:4 E3 C#4:8 | D3:4 F3 A3:8 | C3:4 E3 G3:8 | Bb3:4 D4 F4:8 | E4:4 C#4 A3:8' },
  } },
  // el puente de vidrio: paseo vallenato
  tiempo: { bpm: 98, mz: { A: 2.48, B: 1.25, C: 2.63, ba: 0.85, ar: 1.08, me: 1.51, ex: 1.1 }, rit: 'paseo', forma: 'AABAB', sec: {
    A: { ac: 'G G D D D D G G', aco: '-:2 D5 G5 B5 A5 G5 B5 A5 | G5:2 B5 D6:6 B5:2 G5:4 | -:2 F#5 A5 C6 B5 A5 C6 B5 | A5:2 F#5 D5:8 -:4 | -:2 F#5 A5 D6 C6 A5 F#5 A5 | C6:4 B5:2 A5 F#5:4 D5:2 E5 | D5:2 G5 B5 D6 B5 G5 A5 B5 | G5:8 -' },
    B: { ac: 'C G D G C G D G', aco: 'E5:2 G5 C6:4 B5:2 C6 E6:4 | D6:4 B5:2 G5 B5:6 -:2 | A5:2 C6 F#5 A5 C6:4 B5:2 A5 | B5:4 G5:2 A5 B5:4 D6 | E6:2 D6 C6 B5 C6 G5 E5 G5 | D6:2 B5 G5 D5 G5 B5 D6 B5 | C6:2 A5 F#5 D5 F#5 A5 C6 F#5 | G5:4 B4:2 D5 G5:4 -', gu: '-:16 | -:8 D4:2 G4 B4 D5 | -:16 | -:8 D5:2 B4 A4 G4 | -:16 | -:16 | -:16 | -:8 G4:2 A4 B4 D5' },
  } },
  // ¡al color!: champeta con guitarra picada
  colores: { bpm: 128, mz: { A: 3.93, B: 0.8, C: 1.42, ba: 0.77, ar: 1.35, me: 1.2, ex: 1.1 }, rit: 'champeta', forma: 'AABAB', sec: {
    A: { ac: 'D/G A/G D/G A/D Bm/G D/A Bm/G A/D', el: 'D5:2 F#5:1 A5:2 F#5:1 D5:2 G5 B5:1 G5:2 D5:1 B4:2 | E5:2 A5:1 C#6:2 A5:1 E5:2 B5 G5 D5 G5 | F#5:2 A5:1 D6:2 A5:1 F#5:2 G5 D5:1 B4:2 D5:1 G5:2 | A5:2 E5:1 C#5:2 E5:1 A5:2 F#5:3 E5:1 D5:4 | B5:2 F#5 A5 F#5 G5:3 F#5:1 D5:4 | F#5:2 A5 F#5:1 E5 D5:2 E5:4 C#5:2 A4 | B4:2 D5 F#5 B5 G5 B5:1 G5 D5:4 | E5:2 C#5 E5 A5 F#5 E5 D5:4' },
    B: { ac: 'D D A A G G A A', fuerte: 1, el: 'A5:1 A5 F#5:2 A5:1 A5 D5:2 A5:1 A5 F#5:2 E5 D5 | A5:1 A5 F#5:2 A5:1 B5 A5:2 F#5 E5 D5 - | C#6:1 C#6 A5:2 C#6:1 C#6 E5:2 C#6:1 C#6 A5:2 G5 E5 | C#6:1 C#6 A5:2 C#6:1 D6 C#6:2 A5 G5 E5 - | B5:1 B5 G5:2 B5:1 B5 D5:2 B5:1 B5 G5:2 F#5 D5 | B5:1 B5 G5:2 B5:1 C#6 B5:2 G5 F#5 D5 - | A5:2 C#6 E6 C#6 A5 C#6 E6 C#6 | D6:1 C#6 A5:2 G5:1 F#5 E5:2 C#5 E5 A5 -', tp: 'D5:2 -:14 | -:12 A4:2 D5 | E5:2 -:14 | -:12 A4:2 E5 | G5:2 -:14 | -:12 D5:2 G5 | E5:2 - E5 - E5 - E5 - | E5:8 -' },
  } },
  // el gran balancín: clarinetes que se ríen y trombón que se ladea
  balancin: { bpm: 112, mz: { A: 3.09, B: 1.12, C: 1.88, ba: 0.8, ar: 1.29, me: 1.15, ex: 1.1 }, rit: 'palitiao', forma: 'AABAB', sec: {
    A: { ac: 'C G G C F C G C', cl: 'E5:1 F5 E5 D5 C5:2 G4 C5 E5 G5 E5 | D5:1 E5 D5 C5 B4:2 G4 B4 D5 G5 D5 | F5:1 G5 F5 E5 D5:2 B4 D5 F5 A5 F5 | E5:2 G5 C6 G5 E5:4 - | A5:1 Bb5 A5 G5 F5:2 C5 F5 A5 C6 A5 | G5:1 A5 G5 F5 E5:2 C5 E5 G5 C6 G5 | F5:2 D5 B4 G4 A4 B4 D5 F5 | E5:2 D5 C5:4 G4:2 C5:6', tb: 'C3:4 G3 E3:4 G3 | B2:4 G3 D3:4 G3 | G2:4 F3 B2:4 D3 | C3:4 E3 G3:2 E3 D3 C3 | F2:4 C3 A2:4 C3 | C3:4 G3 E3:4 G3 | G2:4 D3 F3:4 B2 | C3:4 G2 C3:8' },
    B: { ac: 'Am Em F C Dm G C/A D/G', tp: 'A4:2 C5 E5:4 D5:2 C5 A4:4 | B4:2 E5 G5:4 F#5:2 E5 B4:4 | C5:2 F5 A5:4 G5:2 F5 C5:4 | E5:2 G5 C6:4 B5:2 G5 E5:4 | D5:2 F5 A5 F5 D5 E5 F5 D5 | B4:2 D5 G5 D5 B4 C5 D5 B4 | C5:2 E5 G5 C6 C#6 A5 G5 E5 | F#5:2 A5 D6 C6 B5 G5 F5 D5', tb: 'A2:8 E3 | E3:8 B2 | F3:8 C3 | C3:8 G3 | D3:8 A2 | G2:8 D3 | C3:8 A2 | D3:8 G2' },
  } },
  // las canoas: cumbia de río, con clarinete y gaita
  canoas: { bpm: 100, mz: { A: 2.29, B: 1.02, C: 2.16, ba: 0.87, ar: 1.21, me: 1.04, ex: 1.1 }, rit: 'cumbia', agua: 1, forma: 'AABAB', sec: {
    A: { ac: 'Em Em Am Em C G B Em', cl: '-:2 B4 E5 G5:4 F#5:2 E5 G5 | F#5:2 E5 B4:8 -:4 | -:2 C5 E5 A5:4 G5:2 E5 C5 | B4:2 E5 G5:4 E5:8 | -:2 G5 E5 C5 E5 G5 C6 B5 | B5:4 A5:2 G5 D5:4 G5 | F#5:2 A5 B5 A5 F#5 D#5 B4 D#5 | E5:8 -' },
    B: { ac: 'G D Am Em G D B Em', ga: 'D5:4 G5 B5:6 A5:2 | A5:4 F#5 D5:6 E5:2 | E5:4 A5 C6:6 B5:2 | B5:4 G5 E5:8 | D5:2 G5 B5 D6 B5:4 G5 | A5:2 F#5 D5 F#5 A5:4 D6 | D#6:4 B5:2 A5 F#5:4 D#5 | E5:4 B4 E5:4 -', cl: '-:8 G4:2 B4 D5 G5 | -:8 F#5:2 D5 A4 D5 | -:8 A4:2 C5 E5 A5 | -:8 G5:2 E5 B4 E5 | G4:8 B4 | A4:8 F#4 | B4:8 D#5 | G5:2 E5 B4 G4 E4:4 -' },
  } },
  // el mapa gigante: guitarra y marimba para andar curioseando
  mapa: { bpm: 106, mz: { A: 2.24, B: 1.22, C: 2.6, ba: 0.82, ar: 0.95, me: 1.64, ex: 1.1 }, rit: 'paseo', forma: 'AABAB', sec: {
    A: { ac: 'F C C F Bb F C F', ma: 'F4:2 A4 C5 F5 E5:4 C5 | G4:2 Bb4 E5 G5 E5:4 C5 | Bb4:2 C5 E5 G5 Bb5 A5 G5 E5 | F5:4 C5:2 A4 F4:4 - | D5:2 F5 Bb5 F5 D5:4 F5 | C5:2 F5 A5 F5 C5:4 A4 | G4:2 C5 E5 G5 Bb5 G5 E5 C5 | F5:4 A5:2 C6 F5:4 -' },
    B: { ac: 'Dm Am Bb C Dm Am Bb/C F', cl: 'A4:2 D5 F5:4 E5:2 D5 F5 A5 | G5:4 E5:2 C5 E5:8 | F5:2 D5 Bb4 D5 F5 G5 A5 Bb5 | G5:4 E5:2 G5 C6:8 | A5:2 F5 D5:4 F5:2 A5 D6:4 | C6:4 A5:2 G5 E5:8 | D5:2 F5 Bb5 F5 E5 G5 C6 E5 | F5:8 -', ma: 'D4:2 A4 F4 A4 D4 A4 F4 A4 | C4:2 A4 E4 A4 C4 A4 E4 A4 | D4:2 Bb4 F4 Bb4 D4 Bb4 F4 Bb4 | E4:2 C5 G4 C5 E4 C5 G4 C5 | D4:2 A4 F4 A4 D4 A4 F4 A4 | C4:2 A4 E4 A4 C4 A4 E4 A4 | D4:2 Bb4 F4 Bb4 E4 C5 G4 C5 | F4:2 C5 A4 C5 F4:4 -' },
  } },
  // las puertas del Rumor: fandango a toda banda
  puertas: { bpm: 120, mz: { A: 5.56, B: 1.08, C: 1.55, ba: 0.77, ar: 1.29, me: 1.15, ex: 1.1 }, rit: 'fandango', tern: 1, forma: 'AABAB', sec: {
    A: { ac: 'Am E E Am Am Dm E Am', cl: 'A4:1 C5 E5 A5 E5 C5 A4 C5 E5 A5:3 | G#4:1 B4 D5 E5 D5 B4 G#4 B4 D5 E5:3 | E5:1 F5 E5 D5 C5 B4 D5 E5 D5 C5 B4 G#4 | A4:3 C5 A4:6 | E5:1 A5 C6 B5 A5 G5 E5 A5 C6 A5:3 | F5:1 A5 D6 C6 A5 F5 D5 F5 A5 D6:3 | B5:1 G#5 E5 D5 B4 G#4 B4 D5 E5 G#5 B5 D6 | C6:2 B5:1 A5:3 A4 -' },
    B: { ac: 'Am E E Am F C E Am', tp: 'E5:2 E5:1 E5:3 C5 A4 | D5:2 D5:1 D5:3 B4 G#4 | B4:2 C5:1 D5:3 E5:2 D5:1 B4:3 | C5:3 E5 A5:6 | A5:2 A5:1 A5:3 F5 C5 | G5:2 G5:1 G5:3 E5 C5 | E5:1 F5 E5 D5 C5 B4 G#4 B4 D5 E5:3 | A4:3 E5 A5 -', tb: 'A3:3 E3 C4:6 | B3:3 G#3 E3:6 | E3:3 G#3 B3:6 | A3:3 C4 E4:6 | A3:3 C4 F3:6 | G3:3 C4 E3:6 | G#3:6 B3 | A3:3 E3 A3 -' },
  } },
  // la final en el faro: puya apurada
  puya: { bpm: 146, mz: { A: 2.79, B: 0.66, C: 1.3, ba: 0.75, ar: 1.24, me: 2.06, ex: 1.1 }, rit: 'puya', forma: 'AABAB', sec: {
    A: { ac: 'Dm Gm/A Dm/Bb A/Dm Dm Gm/A Dm/Bb A/Dm', ga: 'D5:2 F5 D5 A4 D5 F5 A5:4 | G5:2 F5 D5 Bb4 C#5 E5 A4:4 | D5:2 F5 A5 Bb5 A5 F5 D5 F5 | E5:2 C#5 E5 G5 F5 E5 D5:4 | A5:2 F5 D5 F5 A5 D6 C6:4 | Bb5:2 G5 D5 G5 E5 C#5 A4:4 | D5:2 A5 F5 A5 Bb5 F5 D5 F5 | E5:2 G5 C#5 E5 D5:4 -' },
    B: { ac: 'Dm Dm Gm Dm Bb F A Dm', fuerte: 1, tp: 'A4:2 D5 F5:4 E5:2 D5 A4:4 | D5:2 F5 A5:4 G5:2 F5 D5:4 | Bb5:4 A5:2 G5 D5:4 G5 | F5:2 A5 D5 F5 A5:4 - | Bb4:2 D5 F5:4 D5:2 F5 Bb5:4 | A5:4 F5:2 A5 C6:8 | C#5:2 E5 A5 E5 C#5 E5 A5 C#6 | D6:8 -', tb: 'D3:4 A3 F3:8 | D3:4 F3 A3:8 | G3:4 Bb3 D4:8 | D3:4 A3 D4:8 | Bb2:4 F3 D4:8 | F3:4 A3 C4:8 | A2:4 E3 C#4:8 | D4:2 A3 F3 A3 D3:4 -', ga: '-:16 | -:12 A5:1 F5 D5 A4 | -:16 | -:12 D5:1 F5 A5 D6 | -:16 | -:16 | -:16 | -:8 D5:1 F5 A5 D6 A5 F5 D5 A4' },
  } },
  // el podio y los resultados: porro de banda
  porro: { bpm: 112, mz: { A: 5.63, B: 1.03, C: 1.66, ba: 0.79, ar: 2.85, me: 1.06, ex: 1.1 }, rit: 'porro', forma: 'ABAC', sec: {
    A: { ac: 'G/D Em/C G/D C/G C/G Am/D C/G D/G', tp: 'D5:2 G5 B5 G5 A5:4 F#5:2 D5 | E5:2 G5 B5 G5 C6:4 G5 | B5:3 A5:1 G5:4 A5:2 F#5 D5:4 | E5:2 G5 C6 B5 G5:6 -:2 | C6:2 C6 B5 C6 B5:4 G5 | A5:2 A5 G5 A5 F#5:4 D5 | E5:2 G5 C6 G5 B5 G5 D5:4 | F#5:2 A5 D6 A5 G5:6 -:2', tb: 'B3:8 A3 | G3:8 C4 | B3:8 A3 | G3:8 B3 | E4:8 D4 | C4:8 A3 | G3:8 B3 | A3:8 B3:6 -:2', cl: '-:16 | -:16 | -:16 | -:10 G5:1 A5 B5 A5 G5 D5 | -:16 | -:16 | -:16 | -:10 B5:1 A5 G5 D5 B4 D5' },
    B: { ac: 'G G D D D D G G', cl: 'G5:1 A5 G5 F#5 G5:2 D5 B4 D5 G5 B5 | A5:1 B5 A5 G5 F#5:2 G5 D5:4 - | F#5:1 G5 F#5 E5 F#5:2 D5 A4 D5 F#5 A5 | G5:1 A5 G5 F#5 E5:2 F#5 D5:4 - | A5:2 C6:1 A5 F#5:2 A5 C6 B5 A5 F#5 | E5:2 F#5 G5 A5 F#5 E5 D5 C5 | B4:2 D5 G5 B5 D6 B5 G5 D5 | G5:4 -:2 G5 G5:4 -', tp: '-:16 | -:12 D5:2 D5 | -:16 | -:12 D5:2 D5 | -:16 | -:16 | -:16 | B4:4 -:2 B4 B4:4 -' },
    C: { ac: 'C G D G C G D G', tp: 'G5:4 E5:2 G5 C6:4 B5:2 A5 | B5:4 G5:2 B5 D6:4 - | A5:2 C6 A5 F#5 D5 F#5 A5 C6 | B5:2 D6 B5 G5 D5:4 - | G5:4 E5:2 G5 C6:4 B5:2 A5 | B5:4 G5:2 B5 D6:4 - | A5:2 F#5 D5 F#5 A5 C6 B5 A5 | G5:4 -:2 G5 G5:4 -', cl: 'E5:8 G5 | D5:8 G5 | F#5:8 D5 | D5:8 B4 | E5:8 G5 | D5:8 G5 | F#5:8 D5 | B4:4 -:2 D5 D5:4 -', tb: 'C4:8 E4 | B3:8 D4 | A3:8 C4 | B3:8 G3 | C4:8 E4 | B3:8 D4 | A3:8 C4 | B3:4 -:2 B3 G3:4 -' },
  } },
};
// canciones de afuera: si aquí se pone «orilla: 'can_orilla.mp3'» y el archivo está en voces/ con ese nombre, suena esa en lugar de la banda
export const CANCIONES = {};
