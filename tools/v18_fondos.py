#!/usr/bin/env python3
"""V18 fondos: genera las versiones de fondo que faltaban, sin tocar los originales.
uso: python3 tools/v18_fondos.py   (desde la raíz del repo)

Salida en art/v18/ (nombres nuevos, nunca pisa lo existente):
- aldea_v18_ext.webp   escena de la aldea (art/v12/scene.webp) con los edificios ya puestos
                       en sus huecos y un margen de 128 px por lado: una franja corta reflejada
                       de la orilla y luego oscurecida por escalones hasta la noche. Va detrás
                       de la escena (::before) para que nunca se vean franjas vacías.
"""
import os
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(R, 'art', *p)
OUT = A('v18'); os.makedirs(OUT, exist_ok=True)

# ---------- aldea ----------
MX, MY = 128, 128          # margen generado (px de la escena)
BX, BT, BB = 48, 36, 44    # franja que se refleja: lados, arriba (sin llegar a la luna), abajo
BASE = (0, 136)  # la escena es el recorte (0,136,879,908) del diseño de referencia
TILES = {'choza': [14, 381, 343, 606], 'totem': [356, 337, 552, 568], 'taller': [583, 395, 879, 611],
         'muro': [10, 607, 266, 817], 'hoguera': [295, 575, 495, 783], 'hero': [495, 575, 598, 768],
         'despensa': [600, 616, 879, 827]}
scene = Image.open(A('v12', 'scene.webp')).convert('RGBA')
W, H = scene.size
full = Image.new('RGBA', (W, H), (27, 17, 27, 255))
full.alpha_composite(scene)
for k, (x, y, x2, y2) in TILES.items():
    t = Image.open(A('v12', 'scene_%s.webp' % k)).convert('RGBA').resize((x2 - x, y2 - y), Image.NEAREST)
    full.alpha_composite(t, (x - BASE[0], y - BASE[1]))
full = full.convert('RGB')
T0, T1 = 3, H - 6          # filas útiles: arriba y abajo la escena trae una línea oscura de recorte

EW, EH = W + 2 * MX, H + 2 * MY
ext = Image.new('RGB', (EW, EH))
ext.paste(full, (MX, MY))
src = full.load(); px = ext.load()
def refl(d, band):  # d = distancia hacia afuera (1..); reflejo que va y vuelve dentro de la franja
    m = (d - 1) % (2 * band)
    return m if m < band else 2 * band - 1 - m
for y in range(EH):
    for x in range(EW):
        if MX <= x < MX + W and MY <= y < MY + H: continue
        sx = x - MX; sy = y - MY
        if sx < 0: sx = refl(-sx, BX)
        elif sx >= W: sx = W - 1 - refl(sx - W + 1, BX)
        if sy < T0: sy = T0 + refl(T0 - sy, BT)
        elif sy > T1: sy = T1 - refl(sy - T1, BB)
        px[x, y] = src[sx, sy]
# la escena también pierde su línea oscura de recorte
for y in list(range(MY, MY + T0)) + list(range(MY + T1 + 1, MY + H)):
    for x in range(MX, MX + W):
        sy = T0 + (T0 - (y - MY)) if y < MY + T0 else T1 - ((y - MY) - T1)
        px[x, y] = src[x - MX, sy]

# oscurecer hacia afuera en escalones de 4 px (sigue siendo pixel art, no un degradado liso)
NIGHT_TOP, NIGHT_BOT = (24, 15, 34), (27, 17, 27)
STEP = 4
def k_of(d, band, m, top=.82):
    if d <= 0: return 0
    q = top * d / band if d <= band else top + (1 - top) * (d - band) / max(1, m - band)
    return min(1, int(q * 10) / 10)
for y in range(0, EH, STEP):
    for x in range(0, EW, STEP):
        dx = max(MX - x, x + STEP - 1 - (MX + W - 1), 0)
        dt = max(MY - y, 0); db = max(y + STEP - 1 - (MY + H - 1), 0)
        k = 1 - (1 - k_of(dx, BX, MX, .9)) * (1 - max(k_of(dt, BT, MY), k_of(db, BB, MY)))
        if k <= 0: continue
        tgt = NIGHT_TOP if dt > 0 else NIGHT_BOT
        for yy in range(y, min(EH, y + STEP)):
            for xx in range(x, min(EW, x + STEP)):
                r, g, b = px[xx, yy]
                px[xx, yy] = (round(r + (tgt[0] - r) * k), round(g + (tgt[1] - g) * k), round(b + (tgt[2] - b) * k))
import random
rnd = random.Random(18)
d = ImageDraw.Draw(ext)
for _ in range(26):
    x = rnd.randrange(MX // 2, EW - MX // 2) // 4 * 4; y = rnd.randrange(4, int(MY * .7)) // 4 * 4
    d.rectangle([x, y, x + 3, y + 3], fill=(255, 238, 205) if rnd.random() < .75 else (255, 196, 128))
ext.save(os.path.join(OUT, 'aldea_v18_ext.webp'), quality=90, method=6)
print('aldea_v18_ext.webp', ext.size, 'margen', MX, MY)

print('listo')

# ---------- premio (altar) en horizontal ----------
# art/reward_altar.webp es cuadrado (1024x1024). En PC/horizontal las cartas van a la derecha
# (~64 % del ancho), así que se extiende a 2:1 con el altar en el 64 %: con
# background-position 64% el altar cae siempre bajo las cartas, sea cual sea el recorte.
alt = Image.open(A('reward_altar.webp')).convert('RGB')
AW, AH = alt.size
L, Rr = 799, 225
pw = AW + L + Rr
pr = Image.new('RGB', (pw, AH))
pr.paste(alt, (L, 0))
sa = alt.load(); pp = pr.load()
for y in range(AH):
    for x in range(pw):
        if L <= x < L + AW: continue
        if x < L: sx = refl(L - x, AW)
        else: sx = AW - 1 - refl(x - (L + AW) + 1, AW)
        pp[x, y] = sa[sx, y]
DARK = (17, 16, 22)
for y in range(0, AH, STEP):
    for x in range(0, pw, STEP):
        d_out = (L - x) / L if x < L else (x + STEP - 1 - (L + AW - 1)) / Rr if x >= L + AW else 0
        if d_out <= 0: continue
        ramp = min(1, d_out * 3.2)          # entra suave desde la unión
        k = min(1, .12 + .8 * d_out) * ramp
        # la parte baja del reflejo trae la piedra del altar: se hunde en sombra para no duplicarlo
        if y > AH * .5: k = max(k, min(1, .5 + (y - AH * .5) / (AH * .25)) * ramp)
        k = int(k * 10) / 10
        for yy in range(y, min(AH, y + STEP)):
            for xx in range(x, min(pw, x + STEP)):
                r, g, b = pp[xx, yy]
                pp[xx, yy] = (round(r + (DARK[0] - r) * k), round(g + (DARK[1] - g) * k), round(b + (DARK[2] - b) * k))
pr.save(os.path.join(OUT, 'premio_v18_horizontal.webp'), quality=88, method=6)
print('premio_v18_horizontal.webp', pr.size)

# ---------- portada vertical ----------
# art/v13-ald-ui/title_bg.webp (879x1790) es el diseño de referencia con huecos (alfa) donde van
# logo, botones y héroe. En V17 se estiraba a 100% 100% (en un iPhone real con barras, hasta un
# 20 % de deformación). Ahora la portada mantiene su proporción y este margen generado rellena
# lo que sobre a los lados o arriba/abajo. Lados: franja reflejada solo hasta el primer hueco de
# cada fila; arriba: el cielo sigue hacia la noche con estrellas; abajo: reflejo del follaje.
tb = Image.open(A('v13-ald-ui', 'title_bg.webp')).convert('RGBA')
TW, TH = tb.size
TMX, TMY = 300, 220
ta = tb.getchannel('A').load()
# los huecos quedan del color de fondo que ya tenía la portada (#160e1d), igual que en V17
trgb = Image.new('RGBA', tb.size, (22, 14, 29, 255)); trgb.alpha_composite(tb); trgb = trgb.convert('RGB'); ts = trgb.load()
def band_l(y):
    for x in range(0, 140):
        if ta[x, y] < 200: return max(12, x - 2)
    return 140
def band_r(y):
    for x in range(TW - 1, TW - 141, -1):
        if ta[x, y] < 200: return max(12, TW - 1 - x - 2)
    return 140
BL = [band_l(y) for y in range(TH)]; BR = [band_r(y) for y in range(TH)]
TEW, TEH = TW + 2 * TMX, TH + 2 * TMY
te = Image.new('RGB', (TEW, TEH)); te.paste(trgb, (TMX, TMY)); tp = te.load()
SKY = [ts[x, 0] for x in range(TW)]
BB2 = 60
for y in range(TEH):
    sy = y - TMY
    for x in range(TEW):
        sx = x - TMX
        if 0 <= sx < TW and 0 <= sy < TH: continue
        yy = min(TH - 1, max(0, sy))
        if sy >= TH: yy = TH - 1 - refl(sy - TH + 1, BB2)
        if sx < 0: xx = refl(-sx, BL[yy])
        elif sx >= TW: xx = TW - 1 - refl(sx - TW + 1, BR[yy])
        else: xx = sx
        tp[x, y] = SKY[min(TW - 1, max(0, xx))] if sy < 0 else ts[xx, yy]
NT, NB = (22, 13, 32), (20, 14, 22)
for y in range(0, TEH, STEP):
    for x in range(0, TEW, STEP):
        dx = max(TMX - x, x + STEP - 1 - (TMX + TW - 1), 0)
        dt = max(TMY - y, 0); db = max(y + STEP - 1 - (TMY + TH - 1), 0)
        kx = min(1, int(min(1, dx / 110) * .88 * 10) / 10 + (.12 if dx > 110 else 0))
        kt = int(min(1, dt / TMY) * .9 * 10) / 10
        kb = int(min(1, db / 90) * 10) / 10
        k = 1 - (1 - kx) * (1 - max(kt, kb))
        if k <= 0: continue
        tgt = NT if dt > 0 else NB
        for yy in range(y, min(TEH, y + STEP)):
            for xx in range(x, min(TEW, x + STEP)):
                r, g, b = tp[xx, yy]
                tp[xx, yy] = (round(r + (tgt[0] - r) * k), round(g + (tgt[1] - g) * k), round(b + (tgt[2] - b) * k))
d = ImageDraw.Draw(te); rnd = random.Random(7)
for _ in range(60):
    x = rnd.randrange(4, TEW - 4) // 4 * 4; y = rnd.randrange(4, TMY + 380) // 4 * 4
    if TMX - 8 < x < TMX + TW + 8 and y > TMY - 6: continue
    d.rectangle([x, y, x + 3, y + 3], fill=(255, 236, 200) if rnd.random() < .75 else (255, 190, 120))
te.save(os.path.join(OUT, 'portada_v18_ext.webp'), quality=88, method=6)
print('portada_v18_ext.webp', te.size)
