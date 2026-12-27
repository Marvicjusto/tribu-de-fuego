from PIL import Image;import numpy as np
def detect(a,bmin=6,bmax=40):
    rgb=a[...,:3].astype(int);al=a[...,3]
    out=[]
    for ax in (1,0):
        d=(np.abs(np.diff(rgb,axis=ax)).sum(2)>60)|(np.diff(al.astype(int),axis=ax)!=0)
        sig=d.sum(1-ax).astype(float)
        best=(0,0,0)
        for b in np.arange(bmin,bmax,0.05):
            z=(sig*np.exp(2j*np.pi*np.arange(len(sig))/b)).sum()/sig.sum()
            if abs(z)>best[0]:best=(abs(z),b,np.angle(z))
        s,b,ang=best;ph=(ang/(2*np.pi)*b)%b  # edge positions ~ ph + k*b
        out.append((b,ph))
    return out  # [(bx,phx),(by,phy)]
def down(a,b=None,ph=None,keepbg=False):
    H,W=a.shape[:2]
    if b is None:(bx,px),(by,py)=detect(a)
    else:bx=by=b;px,py=ph if ph else (0,0)
    # cell k spans [ph+k*b, ph+(k+1)*b) where edges at ph (edge between i and i+1 → boundary at ph+0.5)
    x0=(px+0.5)%bx;y0=(py+0.5)%by
    nx=int((W-x0)//bx);ny=int((H-y0)//by)
    out=np.zeros((ny,nx,4),np.uint8)
    for j in range(ny):
        for i in range(nx):
            cx0=int(x0+i*bx+bx*.3);cx1=int(x0+i*bx+bx*.7)+1;cy0=int(y0+j*by+by*.3);cy1=int(y0+j*by+by*.7)+1
            blk=a[cy0:cy1,cx0:cx1].reshape(-1,4)
            if keepbg:op=blk
            else:
                op=blk[blk[:,3]>128]
                if len(op)<len(blk)*.5:continue
            c=np.median(op[:,:3],axis=0).astype(np.uint8);out[j,i,:3]=c;out[j,i,3]=255
    return out,(bx,by)
def pix(path,b=None,colors=40,crop=True):
    im=Image.open(path).convert('RGBA');a=np.asarray(im)
    if b is None:
        (bx,_),(by,_)=detect(a);b=(bx+by)/2 if abs(bx-by)<2 else None
    if crop:
        al=im.getchannel('A').point(lambda v:255 if v>128 else 0);bb=al.getbbox();im=im.crop(bb)
    w,h=max(1,round(im.width/b)),max(1,round(im.height/b))
    # premultiply to avoid dark fringes
    arr=np.asarray(im).astype(float);al=arr[...,3:]/255
    pm=Image.fromarray(np.concatenate([arr[...,:3]*al,arr[...,3:]],2).astype(np.uint8))
    sm=np.asarray(pm.resize((w,h),Image.BOX)).astype(float)
    A=sm[...,3];rgb=np.where(A[...,None]>0,sm[...,:3]/np.maximum(A[...,None],1)*255,0)
    rgbim=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8)).quantize(colors=colors,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
    out=np.dstack([np.asarray(rgbim),np.where(A>110,255,0).astype(np.uint8)])
    return Image.fromarray(out),b
