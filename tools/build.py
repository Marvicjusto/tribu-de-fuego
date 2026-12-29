#!/usr/bin/env python3
"""Arma index.html metiendo los archivos de src/ dentro del HTML (el juego es un solo archivo).
uso: python3 tools/build.py   (desde la raíz del repo)

- src/game.css    -> primer bloque <style> del index.html
- src/game.js     -> último bloque <script> sin atributos (el juego)
- src/v18-*.css y src/v19-*.css -> juntos, en orden alfabético, en <style id="premium-v18"> antes de </head>
- src/v18-*.js y src/v19-*.js -> juntos, en orden alfabético, en <script id="premium-v18-js"> después del script del juego
- lib/*.min.js    -> se cargan con <script src> antes del juego (GSAP, Flip, CustomEase)
Desde la V18 src/ es la fuente de verdad: nunca edites index.html a mano.
"""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(R, *a)
read = lambda f: open(P(f), encoding='utf-8').read() if os.path.exists(P(f)) else ''
s = read('index.html')
css, js = read('src/game.css'), read('src/game.js')
import glob
V18 = lambda ext: '\n'.join('/* ==== %s ==== */\n' % os.path.basename(f) + open(f, encoding='utf-8').read() for f in sorted(glob.glob(P('src', 'v18-*.' + ext)) + glob.glob(P('src', 'v19-*.' + ext))))
pcss, pjs = V18('css'), V18('js')

a = s.index('<style>') + 7; b = s.index('</style>'); s = s[:a] + '\n' + css + '\n' + s[b:]
a = s.rindex('<script>') + 8; b = s.index('</script>', a); s = s[:a] + '\n' + js + '\n' + s[b:]

# premium css
s = re.sub(r'<style id="premium-v18">.*?</style>\n?', '', s, flags=re.S)
if pcss.strip():
    i = s.index('</head>'); s = s[:i] + '<style id="premium-v18">\n' + pcss + '\n</style>\n' + s[i:]

# premium js, después del script del juego
s = re.sub(r'\n?<script id="premium-v18-js">.*?</script>', '', s, flags=re.S)
if pjs.strip():
    a = s.rindex('<script>'); e = s.index('</script>', a) + len('</script>')
    s = s[:e] + '\n<script id="premium-v18-js">\n' + pjs + '\n</script>' + s[e:]

# librerías
libs = ''.join('<script src="lib/%s"></script>' % f for f in ('gsap.min.js', 'Flip.min.js', 'CustomEase.min.js') if os.path.exists(P('lib', f)))
s = re.sub(r'<!--libs-->.*?<!--/libs-->\n?', '', s, flags=re.S)
if libs:
    i = s.index('<script id="artsz"'); s = s[:i] + '<!--libs-->' + libs + '<!--/libs-->\n' + s[i:]

open(P('index.html'), 'w', encoding='utf-8').write(s)
print('index.html listo')
