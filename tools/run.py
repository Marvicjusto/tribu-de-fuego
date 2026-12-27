# Proceso usado el 27 dic 2026 para convertir el arte de ChatGPT. Las rutas de abajo (U, OUT) son de la sesión original: cámbialas a assets/originales/ y art/ antes de usarlo.
import sys,glob,json,re;sys.path.insert(0,'/home/user/conv');from px import *
U='/mnt/user-data/uploads/';f=lambda k:glob.glob(U+k+'*')[0]
OUT='/home/user/tribu4/art/';NEW={}  # name -> (w,h,u)
html=open('/home/user/tribu4/index.html').read()
OLD=json.loads(re.search(r'<script id="artsz" type="application/json">(.*?)</script>',html,re.S).group(1))
def save(name,im,u):im.save(OUT+name+'.png');NEW[name]=[im.width,im.height,round(u,4)]
# ---------- hero set (common block 19, common canvas) ----------
HS={'hero':'da2c1bd1','hero_garrote':'b9ffd1bb','hero_hacha':'2b83dac1','hero_hueso':'13a850d3','hero_lanza':'02b6607c',
    'X_craneo':'f730653c','X_plumas':'29803e0d','X_cuernos':'60f851a6','X_lobo':'d039f5b9','X_oso':'b555f29e','X_costillas':'ea9cad9d','X_colmillos':'4937198c','X_ambar':'46dc5be1','X_sol':'687fc71c'}
G={k:np.asarray(pix(f(v),19,48,crop=False)[0]) for k,v in HS.items()}
base=G['hero'];H,W=base.shape[:2]
def shift(a,dx,dy):
    o=np.zeros_like(a);ys=slice(max(0,dy),H+min(0,dy));yd=slice(max(0,-dy),H+min(0,-dy));xs=slice(max(0,dx),W+min(0,dx));xd=slice(max(0,-dx),W+min(0,-dx))
    o[ys,xs]=a[yd,xd];return o
ab=base[...,3]>0;bb=np.argwhere(ab);y0,y1=bb[:,0].min(),bb[:,0].max();legs=slice(int(y0+(y1-y0)*.55),y1+1)
for k in list(G):
    if k=='hero':continue
    best=None
    for dy in range(-8,9):
        for dx in range(-8,9):
            s=shift(G[k],dx,dy);m=(s[legs,:,3]>0);t=ab[legs]
            iou=(m&t).sum()/max(1,(m|t).sum())
            if best is None or iou>best[0]:best=(iou,dx,dy)
    G[k]=shift(G[k],best[1],best[2]);print(k,'align',best)
# layers by diff
REG={'craneo':(0,.5),'plumas':(0,.5),'cuernos':(0,.5),'colmillos':(.25,.62),'ambar':(.25,.68),'sol':(.25,.68),'lobo':(.15,.75),'oso':(.15,.75),'costillas':(.2,.7)}
from scipy import ndimage
for k,(r0,r1) in REG.items():
    a=G['X_'+k].astype(int);d=(a[...,3]>0)&((base[...,3]==0)|(np.abs(a[...,:3]-base[...,:3].astype(int)).sum(2)>70))
    ry0=int(y0+(y1-y0)*r0);ry1=int(y0+(y1-y0)*r1);d[:ry0]=0;d[ry1:]=0
    if k in('ambar','sol'):
        ry0=int(y0+(y1-y0)*.3);ry1=int(y0+(y1-y0)*.62);d[:ry0]=0;d[ry1:]=0
        xs=np.argwhere(base[...,3]>0)[:,1];cx=int(np.median(xs));d[:,:cx-6]=0;d[:,cx+7:]=0
    lab,n=ndimage.label(d);
    if n:
        sz=ndimage.sum(d,lab,range(1,n+1));keep=[i+1 for i,s in enumerate(sz) if s>=max(6,sz.max()*.08)];d=np.isin(lab,keep)
    d=ndimage.binary_closing(d,iterations=1)&(a[...,3]>0)
    lay=np.zeros_like(base);lay[d]=a[d];G['L_'+k]=lay
# common crop
names=['hero','hero_garrote','hero_hacha','hero_hueso','hero_lanza']+['L_'+k for k in REG]
al=np.zeros((H,W),bool)
for n in names:al|=G[n][...,3]>0
yy,xx=np.argwhere(al)[:,0],np.argwhere(al)[:,1];cy0,cy1,cx0,cx1=yy.min(),yy.max()+1,xx.min(),xx.max()+1
hh=y1-y0+1;uH=44/hh*1.0  # keep old display height of body
for n in names:save(n,Image.fromarray(G[n][cy0:cy1,cx0:cx1]),uH)
print('hero canvas',cx1-cx0,cy1-cy0,'u',uH)
# hero front (title / village)
fr,_=pix(f('38974184'),19,48);save('hero_frente',fr,uH*1.0)
# ---------- enemies & buildings (target height) ----------
def tgt(name,k,th,disp_h=None,disp_w=None,colors=48):
    im0=Image.open(f(k)).convert('RGBA');bb=im0.getchannel('A').point(lambda v:255 if v>128 else 0).getbbox();h=bb[3]-bb[1]
    im,_=pix(f(k),h/th,colors)
    o=OLD.get(name,[im.width,im.height]);u=(disp_h/im.height) if disp_h else (disp_w or o[0])/im.width
    save(name,im,u)
tgt('jefe','1df10c14',96,disp_h=58)
for n,k in [('lanzador','8302e365'),('chaman','96a12648'),('guerrero','99ea4b55'),('guerreroF','72910859'),('guerreroB','43e4a990')]:tgt(n,k,64,disp_h=40)
tgt('escarabajo','a0fa1b1e',52,disp_w=38);tgt('escarabajoF','4689f8a7',52,disp_w=38);tgt('b_hut','bf3d78b3',60,disp_w=48);tgt('b_rack','2fbb0422',56,disp_w=40);tgt('b_fire','b4c834c3',44,disp_w=32)
for n,k,th in [('jabaliF','121b93ef',50),('jabali','81110b29',50),('loboB','0552ded5',50),('lobo','38fc19dd',50),('mono','5a2459f4',56),('murcielago','f13b109a',46),('murcielagoB','5a230264',46),('oso','f6200ddb',64),('osoB','d001de98',64),('tigre','2ab2cacd',52),('tigreF','050df021',50),('vibora','821e17b9',50),('viboraB','dc88efe0',50)]:tgt(n,k,th,disp_w=OLD[n][0]*1.08)
tgt('mamut','04ad2109',90,disp_w=OLD['mamut'][0]*1.1);tgt('mamutL','0dc8f14b',90,disp_w=OLD['mamutL'][0]*1.1)
tgt('b_wall','63221955',52,disp_w=OLD['b_wall'][0]);tgt('b_forge','d8970a8a',60,disp_w=OLD['b_forge'][0]);tgt('b_totem','4fba16cc',64,disp_h=OLD['b_totem'][1])
# ---------- icons ----------
for SHEET,IC in [('353f460d',['sun','feather','horn','log','neck','paint','pelt','wind','up','chest','cave','crown']),('f1a3b0a8',['club','axe','spear','stone','bone','claw','shield','trap','flame','poison','heart','herb','meat','drum','eye','skull'])]:
  ic=Image.open(f(SHEET)).convert('RGBA');A=np.asarray(ic)[...,3]>100
  lab,n=ndimage.label(ndimage.binary_dilation(A,iterations=6));objs=ndimage.find_objects(lab)
  boxes=[o for o in objs if (o[0].stop-o[0].start)>ic.height/16]
  rowh=ic.height/round(ic.height/max(o[0].stop-o[0].start for o in boxes)) if boxes else 1
  boxes=sorted(boxes,key=lambda s:(int((s[0].start+s[0].stop)/2//(ic.height/ (4 if len(IC)==16 else 4))),s[1].start))
  print('icons found',SHEET,len(boxes))
  for nme,s in zip(IC,boxes):
    cell=ic.crop((s[1].start,s[0].start,s[1].stop,s[0].stop));h=max(cell.size)
    tmp='/tmp/ic.png';cell.save(tmp);im,_=pix(tmp,h/24,32)
    c=Image.new('RGBA',(24,24),(0,0,0,0));c.paste(im,((24-im.width)//2,(24-im.height)//2));save('i_'+nme,c,16/24)
# ---------- backgrounds ----------
for n,k in [('bg_bosque','0c946307'),('bg_tundra','a1dc88f7'),('bg_volcan','a394c0d1'),('bg_aldea','0e21f48b')]:
    im=Image.open(f(k)).convert('RGB').resize((192,128),Image.BOX).quantize(64,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
    im.save(OUT+n+'.png');NEW[n]=[192,128,1]
json.dump(NEW,open('/home/user/conv/new.json','w'))
print(json.dumps(NEW))
# hand-drawn amulets (too close to skin color to cut out cleanly)
def amulet(name,ring,core,hi):
    L=np.zeros_like(G['hero'][cy0:cy1,cx0:cx1]);H_,W_=L.shape[:2]
    m=np.argwhere(G['hero'][cy0:cy1,cx0:cx1,3]>0);cx=int(np.median(m[:,1]));ty=int(m[:,0].min()+(m[:,0].max()-m[:,0].min())*.53)
    O=(24,20,37,255)
    pts=[]
    for yy in range(-3,4):
        for xx in range(-3,4):
            r2=xx*xx+yy*yy
            if r2<=10:L[ty+yy,cx+xx]=O
            if r2<=5:L[ty+yy,cx+xx]=ring+(255,)
            if r2<=2:L[ty+yy,cx+xx]=core+(255,)
    L[ty-1,cx-1]=hi+(255,)
    if name=='sol':
        for dx,dy in [(0,-4),(0,4),(-4,0),(4,0),(-3,-3),(3,-3),(-3,3),(3,3)]:L[ty+dy,cx+dx]=ring+(255,)
    # cord going up
    for yy in range(ty-8,ty-3):L[yy,cx]=(115,62,57,255)
    Image.fromarray(L).save(OUT+'L_'+name+'.png')
amulet('ambar',(247,118,34),(254,174,52),(254,231,97))
amulet('sol',(254,174,52),(254,231,97),(255,255,255))
