#!/usr/bin/env python3
"""Pasa una imagen de ChatGPT (1024 px aprox, 'pixel art' a ojo) a pixel art real del juego.
uso: convertir.py entrada.png salida.png --grid 64 [--fondo] [--hoja 4x4 --nombres a,b,c...]
- quita fondo (transparente, color plano o tablero gris/blanco falso)
- muestrea cada bloque en su centro (mediana) -> grilla exacta
- fuerza la paleta de 32 colores y recorta al contenido"""
import sys,argparse,statistics
from PIL import Image
PAL=[tuple(int(h[i:i+2],16) for i in (0,2,4)) for h in "181425 262b44 3a4466 5a6988 8b9bb4 c0cbdc ffffff 3e2731 733e39 a22633 e43b44 be4a2f d77643 f77622 feae34 fee761 ead4aa e4a672 b86f50 c28569 e8b796 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 68386c b55088 f6757a ff0044".split()]
def near(c):
    r,g,b=c[:3];best=None;bd=1e9
    for p in PAL:
        rm=(r+p[0])/2;d=(2+rm/256)*(r-p[0])**2+4*(g-p[1])**2+(2+(255-rm)/256)*(b-p[2])**2
        if d<bd:bd=d;best=p
    return best
def bgmask(im,tol=40):
    W,H=im.size;px=im.load()
    if any(px[x,y][3]<200 for x,y in [(0,0),(W-1,0),(0,H-1),(W-1,H-1)]):
        return lambda x,y:px[x,y][3]<128
    seeds=set()
    for x,y in [(0,0),(W-1,0),(0,H-1),(W-1,H-1),(W//2,0),(0,H//2),(W-1,H//2)]:
        seeds.add(px[x,y][:3])
    # tablero falso: tomar tonos frecuentes del borde
    edge=[px[x,0][:3] for x in range(0,W,7)]+[px[0,y][:3] for y in range(0,H,7)]+[px[x,H-1][:3] for x in range(0,W,7)]
    for c in edge:seeds.add(c)
    seeds=list(seeds)
    def isbg(c):return any(abs(c[0]-s[0])+abs(c[1]-s[1])+abs(c[2]-s[2])<tol for s in seeds)
    # flood fill desde el borde para no comerse colores internos parecidos
    from collections import deque
    bg=bytearray(W*H);q=deque()
    for x in range(W):q.append((x,0));q.append((x,H-1))
    for y in range(H):q.append((0,y));q.append((W-1,y))
    while q:
        x,y=q.popleft();i=y*W+x
        if bg[i] or not isbg(px[x,y]):continue
        bg[i]=1
        for nx,ny in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0<=nx<W and 0<=ny<H and not bg[ny*W+nx]:q.append((nx,ny))
    return lambda x,y:bg[y*W+x]==1
def convert(im,grid,keepbg=False):
    im=im.convert('RGBA');W,H=im.size
    gw=grid;gh=round(grid*H/W);bx=W/gw;by=H/gh;px=im.load()
    isbg=(lambda x,y:False) if keepbg else bgmask(im)
    out=Image.new('RGBA',(gw,gh),(0,0,0,0));op=out.load()
    for j in range(gh):
        for i in range(gw):
            xs=[int(i*bx+bx*f) for f in (.3,.4,.5,.6,.7)];ys=[int(j*by+by*f) for f in (.3,.4,.5,.6,.7)]
            samp=[(x,y) for x in xs for y in ys if x<W and y<H]
            fg=[px[x,y] for x,y in samp if not isbg(x,y)]
            if len(fg)<len(samp)*.5:continue
            c=tuple(statistics.median(v[k] for v in fg) for k in range(3))
            op[i,j]=near(c)+(255,)
    return out
def trim(im):
    b=im.getbbox();return im.crop(b) if b else im
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('src');a.add_argument('dst');a.add_argument('--grid',type=int,default=64)
    a.add_argument('--fondo',action='store_true',help='es un fondo: no quitar el fondo ni recortar')
    a.add_argument('--hoja',default=None,help='CxF, ej 4x4');a.add_argument('--nombres',default='')
    o=a.parse_args();im=Image.open(o.src)
    if o.hoja:
        c,f=map(int,o.hoja.split('x'));W,H=im.size;names=[n for n in o.nombres.split(',') if n]
        for k,n in enumerate(names):
            cell=im.crop(((k%c)*W//c,(k//c)*H//f,(k%c+1)*W//c,(k//c+1)*H//f))
            trim(convert(cell,o.grid)).save(o.dst.replace('*',n))
    else:
        r=convert(im,o.grid,o.fondo);(r if o.fondo else trim(r)).save(o.dst)
