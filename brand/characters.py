"""Draws the six other looks of Himma (Moon, Flower, Falcon, Pearl, Coffee pot, Palm tree) and writes src/look-art.js.
Original drawings for Himmapod, made with code. Run: python3 brand/characters.py (needs Pillow, numpy, scipy)."""
import numpy as np, glob, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd
N=1000; rng=np.random.default_rng(7)
def mask(fn):
    im=Image.new('L',(N*2,N*2),0); d=ImageDraw.Draw(im); fn(d,lambda *p:[v*2 for v in p]); return np.asarray(im.resize((N,N),Image.LANCZOS))/255.
def ell(cx,cy,rx,ry,a=0):
    y,x=np.mgrid[0:N,0:N]; c,s=np.cos(np.radians(a)),np.sin(np.radians(a)); u=(x-cx)*c+(y-cy)*s; v=-(x-cx)*s+(y-cy)*c; return np.clip((1-np.sqrt((u/rx)**2+(v/ry)**2))*min(rx,ry)/2+.5,0,1)
def poly(pts,smooth=16):
    m=mask(lambda d,q:d.polygon([(x*2,y*2) for x,y in pts],fill=255)); m=nd.gaussian_filter(m,smooth); return np.clip((m-.5)*6+.5,0,1)
def line(pts,w,smooth=6):
    def f(d,q):
        P=[(x*2,y*2) for x,y in pts]; d.line(P,fill=255,width=w*2,joint='curve'); [d.ellipse((x-w,y-w,x+w,y+w),fill=255) for x,y in P]
    m=nd.gaussian_filter(mask(f),smooth); return np.clip((m-.5)*5+.5,0,1)
def bez(p0,p1,p2,n=24): t=np.linspace(0,1,n)[:,None]; return [tuple(v) for v in (1-t)**2*np.array(p0)+2*t*(1-t)*np.array(p1)+t*t*np.array(p2)]
class C:
    def __init__(s): s.col=np.zeros((N,N,3)); s.a=np.zeros((N,N))
    def add(s,m,c1,c2,bulge=1.,dark=(70,62,92),groove=0.):
        """one soft, round part: light from the top left, warm to the right, a thin shade at its border"""
        d=nd.distance_transform_edt(m>.5); r=max(d.max(),1); h=np.sqrt(np.clip(1-(1-np.clip(d/min(r,95),0,1))**2,0,1)); h=nd.gaussian_filter(h,7)*bulge; gy,gx=np.gradient(h*60); lit=np.clip(.99+(gx*.55+gy*.75)*.30,.56,1.16)
        y,x=np.mgrid[0:N,0:N]; k=np.clip((x-250)/520,0,1)[...,None]; base=np.array(c1)*(1-k)+np.array(c2)*k; col=base*lit[...,None]; 
        if groove: g=np.exp(-((d-r*.98)/(r*.22))**2)[...,None]*groove; col=col*(1-g)+np.array(dark)*g
        edge=np.clip(1-d/9,0,1)[...,None]*(m>.5)[...,None]*.25; col=col*(1-edge)+np.array(c1)*edge*1.05
        s.col=s.col*(1-m[...,None])+col*m[...,None]; s.a=np.maximum(s.a,m)
    def render(s,face,size=1.,seed=1,balls=True):
        rng=np.random.default_rng(seed); out=np.zeros((N,N,3)); 
        glow=nd.gaussian_filter(s.a,34)[...,None]; gc=nd.gaussian_filter(s.col*s.a[...,None],(40,40,0))/(nd.gaussian_filter(s.a,40)[...,None]+.05); out+=gc*glow*.75
        soft=nd.gaussian_filter(s.col*s.a[...,None],(5,5,0)); sa=nd.gaussian_filter(s.a,5)[...,None]; out=out*(1-sa*.8)+soft*.80
        # the grains
        ys,xs=np.nonzero(s.a>.4); n=125000; i=rng.integers(0,len(ys),n); jy=ys[i]+rng.normal(0,1.6,n); jx=xs[i]+rng.normal(0,1.6,n); far=rng.random(n)<.10; jy[far]+=rng.normal(0,9,far.sum()); jx[far]+=rng.normal(0,9,far.sum())
        c=s.col[ys[i],xs[i]]*(.74+.52*rng.random(n)[:,None])+rng.random(n)[:,None]**7*95; X=np.clip(jx,0,N-2).astype(int); Y=np.clip(jy,0,N-2).astype(int); al=.30+.45*rng.random(n)
        for dy,dx,w in ((0,0,1),(0,1,.55),(1,0,.55)):
            A=(al*w)[:,None]; out[Y+dy,X+dx]=out[Y+dy,X+dx]*(1-A)+c*A
        img=np.clip(out,0,255).astype('uint8'); alpha=np.clip(np.maximum(nd.gaussian_filter(s.a,5)*1.02,nd.gaussian_filter(s.a,30)*.50),0,1)
        im=Image.fromarray(np.dstack([img,(alpha*255).astype('uint8')]),'RGBA').resize((N*2,N*2),Image.LANCZOS); d=ImageDraw.Draw(im,'RGBA'); fx,fy,k=face; e=lambda x,y,rx,ry,c:d.ellipse(((x-rx)*2,(y-ry)*2,(x+rx)*2,(y+ry)*2),fill=c); ink=(58,34,18,255)
        for q in (-1,1): e(fx+q*62*k,fy,17*k,24*k,ink); e(fx+q*62*k+5*k,fy-9*k,6*k,6*k,(255,255,255,255)); e(fx+q*104*k,fy+40*k,24*k,14*k,(240,110,100,150))
        dn=40*k if getattr(s,'beak',0) else 0; P=[((fx+t*46*k)*2,(fy+dn+44*k+(1-t*t)*34*k)*2) for t in np.linspace(-1,1,40)]; d.line(P,fill=ink,width=int(20*k),joint='curve'); [d.ellipse((x-10*k,y-10*k,x+10*k,y+10*k),fill=ink) for x,y in (P[0],P[-1])]
        if getattr(s,'beak',0):
            b=[(fx-30*k,fy+22*k),(fx+30*k,fy+22*k),(fx+20*k,fy+52*k),(fx+3*k,fy+72*k),(fx-14*k,fy+54*k)]; b=[(x*2,y*2) for x,y in b]; d.polygon(b,fill=(246,176,64,255)); d.line(b+[b[0]],fill=(246,176,64,255),width=int(14*k),joint='curve'); d.ellipse(((fx-16*k)*2,(fy+24*k)*2,(fx-4*k)*2,(fy+34*k)*2),fill=(255,226,150,255))
        return im.resize((N,N),Image.LANCZOS)
def star():
    c=C(); t=np.linspace(0,2*np.pi,400); r=300*(1+.24*np.cos(5*t)); c.add(poly([(500+a*np.sin(b),520-a*np.cos(b)) for a,b in zip(r,t)],26),(252,220,120),(246,170,96),groove=.35); return c,(500,520,1.05)
def moon():
    c=C(); m=ell(500,500,300,300); c.add(m,(236,240,255),(172,190,238),groove=0)
    for x,y,r in ((345,360,46),(640,300,34),(690,640,52),(420,700,38),(560,740,20)): c.add(ell(x,y,r,r*.92),(196,208,244),(150,168,224),bulge=-.7)
    c.add(ell(500,500,300,300)*np.clip((ell(500,500,300,300)-ell(445,455,316,316)),0,1),(120,136,206),(108,122,196)); return c,(490,500,1.1)
def flower():
    c=C()
    for k in range(6): a=np.radians(k*60-90); c.add(ell(500+205*np.cos(a),505+205*np.sin(a),138,128,np.degrees(a)),(255,184,206),(244,128,166),groove=.0)
    c.add(ell(500,505,182,178),(255,232,150),(250,190,100)); return c,(500,495,.98)
def falcon():
    c=C(); B1,B2=(196,142,98),(160,110,78); K1,K2=(255,244,222),(244,214,174)
    c.add(poly([(430,760),(570,760),(610,925),(500,950),(390,925)],12),(150,104,74),(122,84,62))
    c.add(poly([(330,470),(120,330),(70,430),(92,560),(170,660),(300,740),(400,700)],22),B1,B2); c.add(poly([(670,470),(880,330),(930,430),(908,560),(830,660),(700,740),(600,700)],22),B1,B2)
    for q in (-1,1):
        for k,(x,y) in enumerate(((330,470),(300,560),(268,640))): c.add(line(bez((500+q*(500-x-60),y+40),(500+q*(500-x+90),y+20),(500+q*(500-x+150-k*22),y-60+k*10)),8,4),(142,96,68),(118,80,58))
    c.add(ell(500,630,196,232),K1,K2)
    for x,y in ((420,600),(500,620),(580,600),(440,682),(560,682),(500,704),(462,762),(538,762)): c.add(ell(x,y,13,23),(196,140,98),(172,118,84))
    c.add(ell(500,335,208,188),B1,B2); c.add(ell(500,395,166,120),K1,K2)
    for q in (-1,1): c.add(poly([(500+q*112,352),(500+q*150,372),(500+q*142,470),(500+q*118,488),(500+q*104,420)],9),(120,78,56),(100,66,50)); c.add(ell(500+q*70,866,48,28),(255,206,100),(246,172,76))
    c.beak=1; return c,(500,338,.92)
def pearl():
    c=C(); base=[]
    for k in range(7): a=np.radians(-162+k*24); c.add(ell(500+215*np.cos(a),560+235*np.sin(a),88,150,np.degrees(a)+90),(255,206,196),(232,160,178))
    c.add(ell(500,672,300,112),(250,186,180),(214,140,168)); c.add(ell(500,560,196,196),(255,253,246),(216,220,246)); return c,(500,560,.98)
def dallah():
    c=C(); G1,G2=(255,222,132),(232,164,80)
    c.add(line(bez((620,380),(900,360),(705,740)),26),G1,G2); c.add(poly([(330,470),(170,330),(120,350),(150,400),(230,470),(300,640)],14),G1,G2)
    c.add(ell(500,810,170,44),G1,G2); c.add(ell(500,640,232,200),G1,G2,groove=.0); c.add(poly([(395,300),(605,300),(640,520),(360,520)],16),G1,G2); c.add(ell(500,470,150,30),(255,240,190),(250,206,130)); c.add(ell(500,300,140,40),(255,236,170),(246,190,110)); c.add(poly([(400,290),(600,290),(520,170),(480,170)],20),G1,G2); c.add(ell(500,150,34,38),(120,214,200),(70,170,176)); return c,(500,620,1.02)
def palm():
    c=C(); c.add(poly([(440,900),(560,900),(545,560),(455,560)],16),(222,170,112),(184,126,84))
    for y in range(610,890,58): c.add(line([(458,y),(500,y+13),(542,y)],7,3),(170,116,76),(150,100,68))
    for a,l in ((-168,330),(-12,330),(-140,330),(-40,330),(-112,300),(-68,300),(168,270),(12,270)):
        r=np.radians(a); ex,ey=500+l*np.cos(r),400+l*np.sin(r)*.9+90; m=bez((500,400),(500+l*.6*np.cos(r),330+l*.75*np.sin(r)),(ex,ey)); 
        w=np.zeros((N,N)); 
        for i,(x,y) in enumerate(m): t=i/len(m); w=np.maximum(w,ell(x,y,12+44*np.sin(np.pi*min(1,t*.86+.12)),12+44*np.sin(np.pi*min(1,t*.86+.12))))
        c.add(w,(150,226,150),(70,172,124))
    for x,y in ((392,592),(608,592),(420,634),(580,634)): c.add(ell(x,y,26,32),(214,120,70),(178,84,56))
    c.add(ell(500,440,170,158),(176,236,160),(96,190,132)); return c,(500,430,.92)

if __name__ == '__main__':
    import base64, io, json, pathlib
    out = {}
    for key, f in (('moon', moon), ('flower', flower), ('falcon', falcon), ('pearl', pearl), ('coffee', dallah), ('palm', palm)):
        c, (fx, fy, k) = f(); a = np.clip(c.a, 0, 1)
        def uri(im, size, q): b = io.BytesIO(); im.resize((size, size), Image.LANCZOS).save(b, 'WEBP', quality=q, alpha_quality=80, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
        body = Image.fromarray(np.dstack([np.clip(c.col, 0, 255), a * 255]).astype('uint8'), 'RGBA'); out[key] = {'x': round((fx - 500) / 500, 3), 'y': round((fy - 500) / 500, 3), 'k': k, 'beak': int(bool(getattr(c, 'beak', 0))), 'body': uri(body, 256, 82), 'pic': uri(c.render((fx, fy, k), seed=3), 224, 82)}
    p = pathlib.Path(__file__).resolve().parents[1] / 'src' / 'look-art.js'; p.write_text('/* made by brand/characters.py: do not edit. body = the colours for the grains, pic = the small picture, x y k = where the face is */\nconst LOOK_ART = ' + json.dumps(out) + ';\n'); print(p.stat().st_size)
