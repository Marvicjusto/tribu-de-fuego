"""Slice the two approved pixel-art reference sheets into independent graphic assets."""
from pathlib import Path
from PIL import Image
from collections import deque
base=Path(__file__).resolve().parents[1]; refs=base.parents[1]/'generated_images'; out=base/'art/v13-ald-ui';out.mkdir(exist_ok=True)
def put(n,im):im.save(out/(n+'.webp'),lossless=True,method=4)
im=Image.open(refs/'exec-ea461ee8-19ff-4736-8284-5d0198f40f3a.png').convert('RGBA');assert im.size==(879,1790)
tiles={'title_logo':(60,0,818,361),'title_resources':(90,345,782,454),'title_hero':(320,672,522,1039),
'title_vill':(26,1105,437,1275),'title_hunt':(439,1105,850,1275),'title_equipment':(24,1273,438,1444),'title_tree':(438,1267,857,1445),
'title_play':(59,1450,823,1662),'title_reset':(309,1673,572,1730)}
bg=im.copy()
for n,r in tiles.items():
 cut=im.crop(r)
 if n=='title_resources':
  for x1,x2 in [(243,277),(383,419),(535,588),(691,725)]:
   dest=(x1-r[0],376-r[1],x2-r[0],421-r[1]);cut.paste(im.crop((278,376,298,421)).resize((dest[2]-dest[0],dest[3]-dest[1]),Image.Resampling.NEAREST),dest[:2])
 if n=='title_play':
  cont=cut.copy();cont.paste(im.crop((665,1500,697,1593)).resize((338,93),Image.Resampling.NEAREST),(271,50));put('title_continue',cont)
 put(n,cut)
 x1,y1,x2,y2=r;bg.paste((0,0,0,0),(x1+3,y1+3,x2-3,y2-3))
put('title_bg',bg)
# The atlas is a compositional asset sheet with isolated silhouettes. Cut each sprite
# and remove only the connected outer near-black backdrop to preserve its outline.
atlas=Image.open(refs/'exec-f384b5e1-ac77-4c6e-b89b-fa59f8f0c122.png').convert('RGBA')
assert atlas.size==(1536,1024)
parts={'header_equipment':(10,92,383,249),'header_tree':(393,77,767,248),'header_mats':(773,92,1146,248),'header_settings':(1155,92,1532,248),
'wood_panel':(21,390,381,591),'medallion_idle':(449,362,715,623),'medallion_on':(830,360,1092,623),'slot':(1183,341,1494,632),
'spirit':(47,641,340,960),'sacred_tree':(397,652,763,960),'satchel':(783,670,1109,950),'check_altar':(1157,642,1509,956)}
for n,r in parts.items():
 cut=atlas.crop(r); pix=cut.load();w,h=cut.size
 seen=set();q=deque([(x,0) for x in range(w)]+[(x,h-1) for x in range(w)]+[(0,y) for y in range(h)]+[(w-1,y) for y in range(h)])
 while q:
  x,y=q.popleft()
  if not(0<=x<w and 0<=y<h) or (x,y) in seen:continue
  seen.add((x,y));rr,gg,bb,aa=pix[x,y]
  if max(rr,gg,bb)<38 and rr<30 and gg<23:
   pix[x,y]=(rr,gg,bb,0);q.extend(((x-1,y),(x+1,y),(x,y-1),(x,y+1)))
 put(n,cut)
# Distinct marks, no live data embedded.
put('check',atlas.crop((1269,790,1398,901)))
