"""Corta el mockup aprobado y el atlas de tres biomas. Ningún texto dinámico queda incrustado."""
from pathlib import Path
from PIL import Image,ImageDraw
import sys
base=Path(__file__).resolve().parents[1]
art=base/'art/v13map';art.mkdir(exist_ok=True)
workspace=base.parents[1]
mock=Image.open(workspace/'generated_images/exec-8089b623-0ff9-4d77-b4a4-ff664e289efb.png').convert('RGB')
atlas=Image.open(workspace/'generated_images/exec-f79e5d7b-d4a5-4ae5-8436-f149bdd24b27.png').convert('RGB')
def crop(name,box,alpha=False,r=10):
    im=mock.crop(box)
    if alpha:
        mask=Image.new('L',im.size,0);ImageDraw.Draw(mask).rounded_rectangle((2,2,im.width-3,im.height-3),radius=r,fill=255)
        im.putalpha(mask)
    im.save(art/(name+'.webp'),quality=92,method=6)
# Pixel assets: fixed texts on nav, frames cut around dynamic labels, illustrated title signs.
crop('pause',(42,134,132,225),True,18)
crop('equipo',(143,135,374,225),True,24)
crop('mazo',(377,135,587,225),True,24)
crop('rutas',(596,135,850,224),True,23)
crop('stage_frame',(160,5,716,135),True,25)
crop('title_frame',(21,241,396,373),True,18)
# Suppress original mock text: retain only the wooden rope frame for dynamic stage geography.
fr=Image.open(art/'title_frame.webp').convert('RGBA');ImageDraw.Draw(fr).rectangle((35,35,346,103),fill=(0,0,0,0));fr.save(art/'title_frame.webp',quality=92,method=6)
crop('heart_frame',(734,70,874,132),True,16)
crop('mini_frame',(716,241,872,426),True,11)
crop('hero_tag',(357,1286,502,1352),True,14)
crop('dest_title',(210,1377,673,1451),True,12)
crop('dest_frame',(19,1457,427,1667),True,26)
crop('bag_title',(41,1708,203,1776),True,16)
crop('bag_frame',(8,1679,871,1790),True,18)
crop('banner',(58,8,149,129),True,10)
crop('wood_bg',(246,110,274,118))
# Dirt/grass contact pad, from the exposed ground under the snake's clearing.
# The paths themselves are graph-driven; no baked routes or nodes.
for i,name in enumerate(['bosque','tundra','volcan']):
    w,h=atlas.size; im=atlas.crop((round(i*w/3),0,round((i+1)*w/3),h))
    im.save(art/('terrain_'+name+'.webp'),quality=86,method=6)
print('Piezas recortadas:',len(list(art.glob('*.webp'))))
