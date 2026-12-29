"""Technical sprite slicing of the approved mockup; source pixels, no image recreation."""
from pathlib import Path
from PIL import Image
base=Path(__file__).resolve().parents[1]; ref=base.parents[1]/'generated_images/exec-fd8ac67d-5260-4b56-83a1-61ca1db1e28c.png'; im=Image.open(ref).convert('RGBA')
assert im.size==(879,1790)
out=base/'art/v12';out.mkdir(exist_ok=True)
def put(n,crop):crop.save(out/(n+'.webp'),lossless=True,method=5)
# The full scene is disjoint, not a screenshot used as a clickable facade.
# These tiles include the buildings and their immediately adjacent vegetation;
# the background file has the corresponding transparent holes.
Y=136
bbox={
 'choza':(14,381,343,606),
 'totem':(356,337,552,568),
 'taller':(583,395,879,611),
 'muro':(10,607,266,817),
 'hoguera':(295,575,495,783),
 'hero':(495,575,598,768),
 'despensa':(600,616,879,827),
}
plate={
 'choza':(132,383,220,435),
 'totem':(408,339,497,391),
 'taller':(675,399,764,450),
 'muro':(116,607,208,661),
 'hoguera':(375,727,477,779),
 'despensa':(704,616,794,669),
}
scene=im.crop((0,Y,879,908))
for key,box in bbox.items():
 tile=im.crop(box)
 put('scene_'+key,tile)
 x1,y1,x2,y2=box
 scene.paste((0,0,0,0),(x1,y1-Y,x2,y2-Y))
put('scene',scene)
# Static graphic labels and actions from the approved design, independent assets.
for n,box in {
 'header_bg':(0,0,879,137),'header_title':(10,16,269,140),'settings':(750,12,873,135),
 'nav_eq':(23,1613,302,1736),'nav_tree':(308,1613,575,1736),'nav_mat':(578,1613,852,1736),
 'hunt':(37,1456,845,1598),'world_b':(25,1287,309,1440),'world_t':(311,1290,577,1438),'world_v':(580,1290,851,1438),
 'flame':(92,942,173,1018),'foot':(0,1737,879,1790),
 'icon_meat':(300,53,356,96),'icon_log':(414,50,463,94),'icon_stone':(518,52,569,95),'icon_bone':(638,52,686,97)
}.items():put(n,im.crop(box))
# Build blank image-backed skins by preserving the original pixel-art borders and
# filling the text-bearing interior with a clean patch sliced from the same material.
def blanks(n,box,dest,patch):
 crop=im.crop(box); w=dest[2]-dest[0];h=dest[3]-dest[1]
 crop.paste(im.crop(patch).resize((w,h),Image.Resampling.NEAREST),dest[:2]);put(n,crop)
blanks('level_idle',(132,383,220,436),(12,12,76,40),(145,397,151,421))
blanks('level_selected',(375,727,477,779),(13,11,89,39),(390,744,394,763))
# Outer panel frame + separate clean material texture from the original.
panel=im.crop((13,902,865,1289));put('panel_frame',panel)
put('panel_wood',im.crop((73,1012,805,1025)).resize((732,348),Image.Resampling.NEAREST))
# Source HUD frame remains, its live data area is deliberately blank.
blanks('head_res',(272,37,749,125),(27,17,450,69),(391,57,404,105))
# blanked button texture with stone edge, from matching actual V11 asset on CSS
