#!/usr/bin/env python3
"""Saca el arma o el equipo: compara héroe base y héroe con objeto (ya convertidos, misma grilla, sin recortar).
uso: capa.py base.png con_objeto.png salida.png"""
import sys
from PIL import Image
b=Image.open(sys.argv[1]).convert('RGBA');o=Image.open(sys.argv[2]).convert('RGBA')
if b.size!=o.size:o=o.resize(b.size,Image.NEAREST)
bp,opx=b.load(),o.load();out=Image.new('RGBA',b.size,(0,0,0,0));p=out.load()
for y in range(b.height):
    for x in range(b.width):
        if opx[x,y][3] and (not bp[x,y][3] or opx[x,y][:3]!=bp[x,y][:3]):p[x,y]=opx[x,y]
out.save(sys.argv[3])
