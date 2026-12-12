"""Genera las cápsulas de resumen en video (plantillas/capsulas/mN.mp4) a partir de las estaciones de cierre
de plantillas/independencia.json. Voz: Kokoro (em_alex, español), diapositivas: PIL, video: ffmpeg.
Uso: python3 tools/capsulas.py [m1 m2 ...]"""
import json, os, subprocess, sys, tempfile, textwrap
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'plantillas', 'capsulas'); os.makedirs(OUT, exist_ok=True)
TTS = '/tmp/tts'
W, H = 640, 360
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
COL = {'m1': (30, 42, 120), 'm2': (124, 45, 18), 'm3': (20, 83, 45), 'm4': (124, 58, 237), 'm5': (12, 74, 110)}
ACENTO = (255, 200, 61)

def font(f, n): return ImageFont.truetype(f, n)
def envolver(d, txt, f, ancho):
    pal = txt.split(); lineas = []; cur = ''
    for p in pal:
        t = (cur + ' ' + p).strip()
        if d.textlength(t, font=f) <= ancho: cur = t
        else: lineas.append(cur); cur = p
    if cur: lineas.append(cur)
    return lineas

def fondo(c):
    im = Image.new('RGB', (W, H), c); d = ImageDraw.Draw(im)
    for y in range(H):  # degradado suave
        k = y / H; d.line([(0, y), (W, y)], fill=tuple(int(v * (1 - 0.35 * k)) for v in c))
    d.ellipse((W - 220, -140, W + 120, 200), fill=tuple(min(255, v + 25) for v in c))
    d.rectangle((0, H - 10, W, H), fill=ACENTO)
    return im, d

def portada(mod, n):
    im, d = fondo(COL[mod['id']])
    d.text((36, 40), 'CÁPSULA DE RESUMEN', font=font(FB, 20), fill=ACENTO)
    d.text((36, 70), f'Módulo {n}', font=font(FR, 24), fill=(226, 232, 240))
    y = 120
    for ln in envolver(d, mod['titulo'], font(FB, 38), W - 72): d.text((36, y), ln, font=font(FB, 38), fill='white'); y += 48
    d.text((36, H - 50), 'Ruta de la Libertad · Independencia de Colombia', font=font(FR, 16), fill=(203, 213, 225))
    return im

def tarjeta(mod, k, tot, titulo, texto):
    im, d = fondo(COL[mod['id']])
    d.rounded_rectangle((24, 24, W - 24, H - 34), 22, fill=(255, 255, 255))
    d.rounded_rectangle((24, 24, 24 + 64, 24 + 64), 22, fill=ACENTO); d.text((56, 56), str(k), font=font(FB, 30), fill=(17, 21, 54), anchor='mm')
    d.text((W - 44, 48), f'{k} / {tot}', font=font(FR, 16), fill=(100, 116, 139), anchor='ra')
    y = 104
    for ln in envolver(d, titulo, font(FB, 30), W - 100): d.text((50, y), ln, font=font(FB, 30), fill=COL[mod['id']]); y += 38
    y += 10; f = font(FR, 24)
    for ln in envolver(d, texto, f, W - 100): d.text((50, y), ln, font=f, fill=(30, 41, 59)); y += 32
    return im

def ideas(mod, lista):
    im, d = fondo(COL[mod['id']])
    d.text((36, 30), 'PARA RECORDAR', font=font(FB, 22), fill=ACENTO)
    y = 72
    for x in lista:
        d.rounded_rectangle((30, y, W - 30, y + 80), 16, fill=(255, 255, 255))
        d.text((48, y + 12), x['t'].upper(), font=font(FB, 17), fill=COL[mod['id']])
        yy = y + 36
        for ln in envolver(d, x['d'], font(FR, 17), W - 96)[:2]: d.text((48, yy), ln, font=font(FR, 17), fill=(30, 41, 59)); yy += 20
        y += 92
    return im

def final(mod):
    im, d = fondo(COL[mod['id']])
    d.text((W // 2, 140), '¡Ahora te toca a ti!', font=font(FB, 40), fill='white', anchor='mm')
    for i, ln in enumerate(envolver(d, 'Voltea las tarjetas de ideas clave y repasa las preguntas que fallaste.', font(FR, 22), W - 120)):
        d.text((W // 2, 200 + i * 30), ln, font=font(FR, 22), fill=(226, 232, 240), anchor='mm')
    return im

KOKORO = None
def voz(txt, wav):
    global KOKORO
    if KOKORO is None:
        from kokoro_onnx import Kokoro; KOKORO = Kokoro(os.path.join(TTS, 'kokoro-v1.0.onnx'), os.path.join(TTS, 'voices-v1.0.bin'))
    a, sr = KOKORO.create(txt, voice='em_alex', speed=0.95, lang='es')
    a = np.concatenate([np.zeros(int(sr * 0.35), np.float32), a, np.zeros(int(sr * 0.6), np.float32)])
    sf.write(wav, a, sr); return len(a) / sr

def segmento(img, wav, out, tmp):
    png = out + '.png'; img.save(png)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).decode())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-loop', '1', '-framerate', '15', '-i', png, '-i', wav, '-t', f'{dur:.2f}',
                    '-vf', f'fade=in:st=0:d=0.3,fade=out:st={max(0, dur - 0.3):.2f}:d=0.3,format=yuv420p',
                    '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'stillimage', '-crf', '30', '-r', '15',
                    '-c:a', 'aac', '-b:a', '32k', '-ac', '1', '-ar', '24000', out], check=True)

def capsula(mod, n, est):
    tmp = tempfile.mkdtemp(prefix='caps_'); partes = []
    escenas = [(portada(mod, n), f'Cápsula de resumen. Módulo {n}: {mod["titulo"]}.')]
    D = est['diapositivas']
    for k, x in enumerate(D, 1): escenas.append((tarjeta(mod, k, len(D), x['titulo'], x['texto']), f'{x["titulo"]}. {x["texto"]}'))
    escenas.append((ideas(mod, est['ideas']), 'Para recordar. ' + ' '.join(f'{x["t"]}: {x["d"]}' for x in est['ideas'])))
    escenas.append((final(mod), '¡Ahora te toca a ti! Voltea las tarjetas de ideas clave y repasa las preguntas que fallaste.'))
    for i, (img, txt) in enumerate(escenas):
        wav = os.path.join(tmp, f'{i:02d}.wav'); voz(txt, wav)
        out = os.path.join(tmp, f'{i:02d}.mp4'); segmento(img, wav, out, tmp); partes.append(out)
    lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in partes))
    dst = os.path.join(OUT, mod['id'] + '.mp4')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', dst], check=True)
    for i, (img, _) in enumerate(escenas[:2]): img.save(os.path.join(OUT, f'{mod["id"]}_{i}.png'))
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]).decode())
    print(mod['id'], f'{dur:.1f} s', os.path.getsize(dst) // 1024, 'KB')

cfg = json.load(open(os.path.join(ROOT, 'plantillas', 'independencia.json'), encoding='utf-8'))
pedir = sys.argv[1:]
for n, mod in enumerate(cfg['modulos'], 1):
    est = next((e for e in mod['estaciones'] if e['tipo'] == 'cierre'), None)
    if est and str(est.get('video', '')).startswith('capsula:') and (not pedir or mod['id'] in pedir): capsula(mod, n, est)
