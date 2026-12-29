from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[3]
OUT=ROOT/'tribu-movil/visual-v14-premios/art/v14-premios';OUT.mkdir(exist_ok=True)
def op(n):return Image.open(ROOT/'generated_images'/n).convert('RGBA')
def crop(im,n,b,pts=None):
    if pts:
        mask=Image.new('L',im.size,0);ImageDraw.Draw(mask).polygon(pts,fill=255)
        im=im.copy();im.putalpha(mask)
    im=im.crop(b)
    im.save(OUT/(n+'.webp'),lossless=True,method=6)
r=op('exec-cd2811b2-26bb-4f58-8378-e27670ce8a1e.png')
s=op('exec-f703286f-f9f9-411d-ab3a-6ab0bbdd3b0a.png')
# Fixed written artwork (never stats or reward contents).
crop(r,'victoria_titulo',(127,3,728,202),[(128,131),(141,103),(186,87),(214,82),(265,65),(277,47),(327,54),(366,24),(403,20),(423,3),(448,19),(468,31),(507,49),(553,49),(579,62),(612,79),(665,79),(701,98),(728,127),(720,171),(701,198),(670,198),(179,198),(153,192),(128,169)])
crop(r,'elige_titulo',(114,428,738,618),[(113,547),(137,520),(177,503),(224,490),(268,480),(285,457),(331,484),(363,452),(413,429),(440,430),(476,451),(516,477),(571,458),(609,482),(650,492),(698,510),(725,532),(737,563),(718,593),(684,607),(646,617),(188,617),(150,602),(119,580)])
crop(r,'add_button',(124,1435,729,1592),[(128,1511),(144,1479),(181,1452),(225,1435),(627,1435),(668,1444),(698,1461),(726,1495),(729,1535),(707,1560),(664,1580),(624,1592),(216,1592),(173,1578),(142,1558),(124,1534)])
crop(r,'ver_button',(85,1597,307,1718),[(100,1630),(139,1614),(174,1603),(204,1597),(238,1609),(277,1620),(294,1640),(303,1683),(285,1718),(104,1718),(86,1693)])
crop(r,'compare_button',(312,1597,536,1718),[(318,1640),(360,1621),(385,1598),(426,1596),(469,1610),(507,1621),(532,1648),(534,1690),(514,1718),(331,1718),(313,1696)])
crop(r,'skip_button',(544,1597,767,1718),[(548,1644),(582,1624),(626,1618),(635,1600),(660,1598),(685,1616),(729,1623),(757,1648),(767,1686),(746,1718),(561,1718),(545,1696)])
# Empty-center border slices: dynamic text never baked, frames' exterior only.
crop(r,'stat_frame',(239,191,614,249))
crop(r,'loot_frame',(287,304,568,423))
crop(r,'bonus_frame',(289,242,567,301))
crop(r,'caption_frame',(91,1294,766,1432))
crop(r,'count_frame',(253,1720,604,1802))
# Exact vegetation and stones from reference as optional footer.
crop(r,'reward_footer',(0,1800,852,1846))
# Inspection controls and caption: arrow symbols rendered in art.
crop(s,'prev_button',(142,890,248,968),[(145,916),(160,899),(228,895),(246,918),(245,948),(229,964),(160,962),(144,946)])
crop(s,'next_button',(395,889,502,969),[(397,918),(414,898),(481,895),(500,918),(501,948),(481,965),(416,966),(398,949)])
crop(s,'options_button',(158,1106,484,1191),[(160,1131),(177,1111),(462,1109),(481,1133),(484,1167),(465,1186),(174,1186),(158,1167)])
# The mock inspection's plaque border, with text in center unused for variable contents.
crop(s,'inspect_plate',(74,765,563,886))
# Cueva scene illustration, independent title and header from right mock.
crop(s,'cave_scene',(650,119,1268,650))
crop(s,'cave_title_frame',(667,625,1252,782))
crop(s,'cave_header_frame',(731,14,1190,119))
crop(s,'cave_action_frame',(673,834,1241,978))
crop(s,'cave_footer',(651,1116,1268,1230))
# Clean unlettered timber/deep cave colors sampled as image textures.
crop(r,'wood',(332,1335,367,1375))
crop(s,'cave_wood',(663,783,699,831))
# Existing original assets stay available and are reused for all variant events.
