# Se queda con la toma más natural de cada frase: naturalidad medida por tres modelos, expresión de la voz y que se entienda todo.
# Uso: MOS="python mos.py" python3 elige.py [--pide 40]  → elegidas.json. Con --pide escribe además pide.json: las frases flojas, para que tomas.py les haga más tomas
# Sin la variable MOS (el programa que califica la naturalidad) se queda con la toma que mejor se entiende
import json, sys, os, subprocess, argparse, shlex
from pathlib import Path
import numpy as np
A = argparse.ArgumentParser(); A.add_argument('--pide', type=int, default=0); O = A.parse_args(); AQUI = Path(__file__).resolve().parent; T = AQUI / 'tomas'; M = AQUI / 'medidas.json'; MOS = shlex.split(os.environ.get('MOS', ''))
if MOS: import parselmouth
med = json.loads(M.read_text()) if M.exists() else {}; D = [json.loads(f.read_text('utf-8')) | {'id': f.stem} for f in sorted(T.glob('*.json'))]; L = [str(T / t['f']) for d in D for t in d['tomas'] if MOS and t['f'] not in med and (T / t['f']).exists()]
for i in range(0, len(L), 400):
    Path('/tmp/lista_mos.txt').write_text('\n'.join(L[i:i + 400])); subprocess.run([*MOS, '/tmp/medidas_mos.json', '@/tmp/lista_mos.txt'], capture_output=True, check=True, cwd=os.environ.get('MOS_EN') or None); R = json.loads(Path('/tmp/medidas_mos.json').read_text())
    for f, v in R.items():
        p = parselmouth.Sound(f).to_pitch(.01, 65, 500).selected_array['frequency']; p = p[p > 0]; med[os.path.basename(f)] = {k: round(float(x), 3) for k, x in v.items()} | {'exp': round(float((12 * np.log2(p / np.median(p))).std()), 2) if len(p) > 5 else 0}
    M.write_text(json.dumps(med)); print(f'medidas {min(i + 400, len(L))}/{len(L)}', flush=True)
ER = lambda t: max(t['e'], t.get('e2', 0))  # lo que se oyó mal en la toma o en el archivo terminado
def nota(t): m = med.get(t['f']); return -9 - 9 * ER(t) if not m else m['utmos'] + .7 * m['distill'] + .5 * m['nisqa'] + .1 * min(4.5, m['exp']) - 9 * max(0, ER(t) - .02) - (.6 if t['r'] > 24 or t['r'] < 6 else 0)
E = {}; flojas = []
for d in D: b = max(d['tomas'], key=nota); E[d['id']] = b['f']; flojas.append((nota(b), d['id'], d['q'], d['t'], b['e'], b['oyo']))
(AQUI / 'elegidas.json').write_text(json.dumps(E, indent=0)); flojas.sort(); N = [x[0] for x in flojas]; V = [med[f] for f in E.values() if f in med]
print(len(E), 'frases · nota media', round(float(np.mean(N)), 2), '·', ({k: round(float(np.mean([v[k] for v in V])), 2) for k in ('utmos', 'distill', 'nisqa', 'exp')} if V else 'sin medir'), '· con alguna duda al oído', sum(x[4] > .03 for x in flojas))
for x in flojas[:8]: print('  ', round(x[0], 2), x[2], x[3][:70], '→', x[5][:70], x[4])
if O.pide: (AQUI / 'pide.json').write_text(json.dumps(sorted({x[1] for x in flojas[:O.pide]} | {x[1] for x in flojas if x[4] > .03})))
