"""Arma motor/src/main.js uniendo las partes de motor/partes en orden (comparten un mismo ámbito).
Desde la versión 5 no se necesita el repositorio del piloto: sus partes quedaron en p1, p2b, p4, p4c y p9d."""
import os
AVA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'motor')
ORDEN = ['p1_base', 'p2_config', 'p2b_colores', 'p3_base', 'p3b_modelos', 'p4_personajes', 'p4b_pjextra', 'p4c_pista', 'p5_puente', 'p6_ruta', 'p6b_diorama', 'p7a_estado', 'p7c_menu', 'p7b_ruta',
         'p8_juegos', 'p9_minijuegos', 'p9b_cierre', 'p8b_retos', 'p8c_aventura', 'p9c_museo_vista', 'p9d_museo', 'p10_loop']
out = '\n'.join(open(os.path.join(AVA, 'partes', n + '.js'), encoding='utf-8').read().rstrip('\n') for n in ORDEN)
open(os.path.join(AVA, 'src', 'main.js'), 'w', encoding='utf-8').write(out + '\n')
print('main.js', len(out), 'bytes')
