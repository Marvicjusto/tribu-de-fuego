from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[3]; OUT=ROOT/'tribu-movil/visual-v13-premios/art/v13-premios';OUT.mkdir(parents=True,exist_ok=True)
def opened(n):return Image.open(ROOT/'generated_images'/n).convert('RGBA')
def clipped(im,n,box,pts=None):
    if pts:
        mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon(pts,fill=255)
        im=im.copy();im.putalpha(mask)
    im=im.crop(box);im.save(OUT/(n+'.webp'),lossless=True,method=6)
c=opened('exec-57892730-8bde-419e-995b-934a004f6bb0.png')
g=opened('exec-bc348619-b54d-4eda-b4e4-7eed54a3ddb2.png')
d=opened('exec-742dea56-dcae-4f98-b055-ab069bdfcebf.png')
# Art and separate fixed-label buttons from approved mockups (no fabricated or frozen dynamic data).
clipped(c,'title_cards',(67,46,828,312),[(74,178),(100,150),(184,132),(284,117),(290,100),(365,106),(421,60),(461,49),(501,72),(540,121),(625,113),(657,134),(745,143),(788,154),(824,187),(825,229),(790,275),(754,296),(688,304),(621,298),(612,268),(289,268),(278,299),(173,301),(112,272),(76,216)])
clipped(c,'altar',(18,921,882,1187))
clipped(c,'btn_add',(130,1358,771,1549),[(151,1403),(203,1377),(284,1360),(652,1360),(709,1372),(754,1408),(770,1444),(740,1495),(704,1531),(638,1548),(251,1540),(185,1523),(132,1480),(130,1430)])
clipped(g,'title_item',(58,25,825,317),[(62,161),(99,132),(175,109),(202,87),(280,88),(352,70),(365,46),(403,26),(466,26),(511,39),(533,67),(588,80),(677,88),(715,115),(773,127),(818,172),(826,215),(807,250),(756,287),(721,308),(704,270),(610,267),(507,253),(453,315),(409,286),(382,253),(300,255),(201,257),(161,294),(119,315),(94,279),(75,230)])
# Stat decoration icons individually, no number and no stat label included.
clipped(d,'stat_victory',(125,927,250,1004),[(130,977),(148,945),(173,927),(197,935),(241,948),(249,986),(223,1004),(160,1003)])
clipped(d,'stat_steps',(384,923,495,1007),[(392,980),(420,962),(424,938),(451,924),(482,938),(467,964),(493,991),(485,1005),(390,1005)])
clipped(d,'stat_cards',(654,919,762,1002),[(655,966),(658,933),(691,922),(745,918),(760,967),(751,984),(715,1001),(673,1001)])
clipped(d,'title_loot',(180,1130,719,1197),[(187,1160),(216,1133),(688,1133),(718,1167),(689,1210),(215,1213),(181,1189)])
clipped(d,'btn_home',(82,1581,796,1732),[(86,1628),(125,1597),(195,1580),(701,1581),(767,1609),(796,1653),(778,1690),(739,1718),(667,1730),(196,1728),(125,1713),(82,1682)])
# Continuous dark pixel wood sampled from mockup; frameless tile for dynamic labels.
clipped(d,'wood_tile',(265,912,348,948))
# Plain victory/defeat headers can reuse actual existing art, not generated mock data.
w=opened('exec-ee50ebc3-46eb-4258-9232-2614211ebf0c.png')
# Crop actual narrative images separately from all dynamic information.
clipped(w,'win_scene',(0,0,w.width,457))
clipped(d,'lose_scene',(0,100,d.width,661))
clipped(w,'win_title',(10,440,w.width-8,637),[(22,556),(84,507),(163,497),(209,466),(325,452),(443,444),(574,455),(659,463),(699,492),(776,507),(829,550),(858,600),(855,648),(21,648)])
clipped(d,'lose_title',(2,645,d.width-2,801),[(12,709),(80,671),(149,656),(214,650),(686,650),(764,650),(838,682),(876,730),(867,780),(806,799),(89,798),(10,767)])
clipped(w,'unlock_frame',(5,880,w.width-5,1140))
bg=opened('exec-a55678c1-c28f-4b5f-92a9-7acd39eeeb04.png')
bg.thumbnail((900,1200))
bg.save(OUT/'sanctuary.webp',quality=94,method=6)
