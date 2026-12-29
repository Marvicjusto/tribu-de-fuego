"""Extract modular UI artwork from the user-approved visual mockup.
No text/numbers are baked into dynamic HUD. Fixed action labels stay on their art.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import argparse
p=argparse.ArgumentParser();p.add_argument('reference',type=Path);p.add_argument('target',type=Path);args=p.parse_args()
S=Image.open(args.reference).convert('RGB')
A=args.target/'art/v13_combat';A.mkdir(parents=True,exist_ok=True)
def cut(box):return S.crop(box)
def save(im,name):im.save(A/f'{name}.webp','WEBP',quality=96,method=6)
def tile(img,w,h):
    a=Image.new('RGB',(w,h))
    for x in range(0,w,img.width):
        for y in range(0,h,img.height):
            a.paste(img,(x,y))
    return a
def fit(i,w,h):return i.resize((w,h),Image.Resampling.NEAREST)
def alpha(img,points):
    m=Image.new('L',img.size,0);ImageDraw.Draw(m).polygon(points,fill=255);img=img.convert('RGBA');img.putalpha(m);return img
# Sample wood clean surfaces, without any icon or text.
wood=cut((123,1077,620,1087)); wood=fit(wood,497,27)
# Header retains its hanging pennants, ropes and bone corners.
hdr=cut((53,24,659,140))
hdr.paste(fit(wood,394,48),(119,29))
save(alpha(hdr,[(3,20),(24,15),(64,18),(83,5),(109,16),(525,15),(546,2),(566,17),(601,22),(601,86),(571,113),(549,100),(537,92),(110,92),(71,98),(40,112),(8,95)]),'header')
timer=cut((655,44,783,124));timer.paste(fit(wood,82,43),(22,17))
save(alpha(timer,[(6,15),(26,3),(116,3),(127,14),(127,64),(113,78),(19,78),(2,63),(0,32)]),'timer')
pause=cut((778,43,861,125))
save(alpha(pause,[(8,4),(64,2),(81,13),(82,67),(72,81),(9,79),(1,66),(0,12)]),'pause')
# The wood command strip is a separate piece with a continuous grain; no fixed counters.
board=cut((2,1055,877,1247))
texture=Image.open(args.target/'art/v12/panel_wood.webp').convert('RGB').crop((30,40,711,305))
board.paste(fit(texture,797,140),(39,27))
# preserve the hand-carved centre rune, isolated from the reference's board
rune=cut((429,1103,480,1187))
mask=Image.new('L',rune.size,0)
for y in range(rune.height):
 for x in range(rune.width):
  r,g,b=rune.getpixel((x,y));mask.putpixel((x,y),255 if r>130 and g>65 and r>g*1.48 and g>b*1.28 else 0)
board.paste(rune,(421,43),mask)
save(board,'command')
# Control icons are faithful independent crops. Numbers live as separate DOM badges.
draw=cut((175,1090,289,1204));disc=cut((304,1090,419,1204))
# Only remove numeral where baked, the counter sits below the button at runtime:
draw=draw.crop((0,0,114,92));disc=disc.crop((0,0,115,92))
save(draw,'draw');save(disc,'discard')
hand=cut((490,1087,612,1207));save(hand,'hand')
turn=cut((628,1081,855,1221));save(turn,'turn')
# Default leather mat uses exact top/footer/corners from the reference. The empty
# central field is clean leather sampled below the fanned cards.
W,H=879,550
mat=Image.new('RGB',(W,H))
base=Image.open(args.target/'art/mat_cuero.webp').convert('RGB')
fabric=base.crop((85,30,913,122));mat.paste(fit(fabric,W,H))
# top and bottom ribbons preserve the physical stitched edges, sides are clean rails
mat.paste(cut((0,1239,879,1269)),(0,0))
mat.paste(cut((0,1654,879,1790)),(0,H-136))
railL=cut((0,1694,46,1722));railR=cut((833,1694,879,1722))
mat.paste(fit(railL,46,H-166),(0,30));mat.paste(fit(railR,46,H-166),(833,30))
save(mat,'mat_cuero')
print('Wrote',len(list(A.glob('*.webp'))),'modular combat assets')
