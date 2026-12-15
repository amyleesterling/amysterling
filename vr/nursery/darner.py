"""Original darner for Little Giants. Run blender -b -t 2 -P darner.py -- /tmp/props.
Sculpt the insect in mm. Each pair of wings has separate venation and a
separate pair of shoulder pivots for counter-stroking and folding.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from math import cos,sin,tau,pi,exp
import random
import numpy as np
from PIL import Image,ImageDraw
from nature_mesh import clear,Form,surface,export

clear()
random.seed(74)
rng=np.random.default_rng(9)
clip=lambda x:np.clip(x,0,1)
def pigment(hexcode):
    return np.array(tuple(bytes.fromhex(hexcode)),np.float32)
def mix(a,b,u):
    return a+(b-a)*clip(u)[...,None]

# Chitin atlas. Each band wraps around one distinct body region. Fine
# markings and dark suture lines continue onto the underside of the model.
def markings():
    v,u=np.mgrid[0:1:1024j,0:1:512j]
    band=np.floor(v*8)
    y=v*8-band
    x=np.minimum(u,1-u)*2
    noise=rng.normal(0,1,u.shape)
    a=2*pi*u
    black=pigment('112128')
    gold=pigment('e4b94d')
    blue=pigment('23bce3')
    color=np.broadcast_to(black,(*x.shape,3)).copy()
    def paint(b,p):
        mask=band==b
        color[mask]=p[mask]
    # The long abdomen alternates bright saddle patches, narrow yellow
    # side dashes, satin-black joints and a pale stripe along the belly.
    for i,ink in enumerate([blue,pigment('13b5ae'),pigment('316d96')]):
        mark=(x<.48+.12*np.cos(5*y))&(x>.039+.08*(y**4))&(y>.075+.09*x)&(y<.91-.39*x*x)
        hue=mix(ink,pigment('87fbe3'),.41*np.exp(-((x-.24)/.13)**2))
        inked=mix(black,hue,mark)
        inked=mix(inked,gold,((x-.67)/.086)**2+((y-.32)/.215)**2<1)
        inked=mix(inked,pigment('74946d'),(x>.88)&(y>.15)&(y<.96))
        inked=mix(inked,pigment('86e7b5'),(y>.92)&(y<.946))
        paint(i,inked)
    # A green thorax with swept lateral stripes.
    green=mix(pigment('16887b'),pigment('b3ed69'),clip(x*1.3+.17*np.cos(16*y)))
    torso=mix(black,green,(x>.05)&(x<.91)&(abs(x-.24*y-.17)>.04)&(abs(x-.26*y-.47)>.054)&(abs(x-.18*y-.69)>.026))
    paint(3,mix(torso,gold,(x>.72)&(y>.15)&(y<.23)))
    # Facets, pseudopupil, sea-green dorsal and pale lower portions of the eyes.
    q=y*83
    cells=np.cos(2*pi*q)+np.cos(2*pi*(u*86+np.floor(q)*.5))
    fac=mix(pigment('222c31'),pigment('32afa1'),clip(1.1-x*1.64+.48*y))
    fac=mix(fac,pigment('8cda54'),.5*np.exp(-((x-.6)/.22)**2))
    pupil=np.exp(-(((x-.316)/.157)**2+((y-.67)/.157)**2)*1.9)
    fac=mix(fac,pigment('06121f'),pupil)
    paint(4,fac*(.94+.092*cells[...,None]))
    paint(5,mix(black,pigment('b8e8a1'),(x<.57)&(y>.11)&(y<.87)))
    paint(6,mix(black,pigment('5c3721'),.26+.4*x))
    paint(7,mix(black,gold,(x<.44)&(y>.1)&(y<.92)))
    shade=.87+.12*np.cos(a)+.05*noise+.035*np.cos(38*y)*np.cos(a*14)
    result=np.clip(color*shade[...,None],0,255).astype('uint8')
    return Image.fromarray(result[::-1])

def uv(b):
    return lambda u,v:(.004+.992*u,(b+.022+.956*v)/8)
atlas=markings()
shell=surface('Darner lacquer',atlas,.34,.13)
eyes=surface('Compound lenses',Image.fromarray(np.array(atlas)[384:512]),.17,.36)

bug=Form()
lens=Form()
def spindle(obj,center,r,b,n=14,h=9):
    x,y,z=center
    rx,ry,rz=r
    arc=[-.499*pi+.998*pi*i/h for i in range(h+1)]
    obj.sweep([(x,y,z+rz*sin(a)) for a in arc],[(rx*cos(a),ry*cos(a)) for a in arc],n,b)

# Swollen first two abdominal segments, slim middle, wider terminal club.
base=7.4
for j,(length,r) in enumerate([(2.6,2.11),(4.1,2.15),(7.1,1.31),(7.8,1.13),(7.95,1.06),
        (7.9,1.08),(7.3,1.18),(5.1,1.46),(3.4,1.35),(1.94,1.05)]):
    tail=base-length
    stations=[(0,.78),(.08,.93),(.23,1),(.74,1),(.88,.965),(.96,.79),(1,.78)]
    bug.sweep([(0,.17-.021*z+.0004*z*z,z) for u,_ in stations for z in [tail+u*length]],
              [(r*.93*k,r*k) for u,k in stations],16,uv(1 if j<2 else 2 if j in (6,9) else 0))
    base=tail+.08
for sign in [-1,1]:
    bug.sweep([(sign*.56,2.23,base+.5),(sign*.94,2.42,base-1.31),(sign*.59,2.72,base-2.65)],
              [.43,.32,.061],7,uv(6))

# The thorax is deep under the wing bases. The head is wider and has
# two forward-facing compound eyes, a short labrum and three ocelli.
torso=[(6,-.08,1.45,1.27),(7.1,-.15,2.6,2.63),(8,-.28,2.95,3.04),(10.5,-.4,3.24,3.67),
       (13,.06,3.47,3.93),(14.7,.23,3.19,3.3),(16,.18,2.4,2.42),(16.52,.19,1.78,1.68)]
bug.sweep([(0,y,z) for z,y,_,_ in torso],[(rx,ry) for z,y,rx,ry in torso],24,uv(3))
spindle(bug,(0,.23,16.73),(2.09,2.04,1.54),uv(6))
spindle(bug,(0,.51,19.74),(3.68,3.15,2.8),uv(5),20,10)
spindle(bug,(0,-1.29,21.72),(2.14,1.1,1.26),uv(7),16,8)
for s in [-1,1]:
    spindle(lens,(2.08*s,1.57,19.83),(2.63,3.01,2.78),lambda u,v:(u,v),26,14)
    spindle(bug,(1.44*s,-1.84,21.36),(.91,.63,.99),uv(6))
    bug.sweep([(.82*s,2.42,22),(.98*s,2.94,22.91),(1.37*s,3.41,23.49),(1.76*s,3.6,24.18)],
              [.135,.119,.07,.021],6,uv(6))
    # Three pairs of jointed legs fold forward to form a basket in flight.
    for j,(z,knee,ankle) in enumerate([(14.9,(3.8,-4.63,18.43),(2.39,-5.65,21.7)),
                                       (12.5,(5.3,-4.86,16.62),(3.13,-6.91,20.3)),
                                       (9.8,(6.26,-4.92,13.31),(3.68,-7.36,18.01))]):
        def side(p):return (s*p[0],p[1],p[2])
        foot=side((ankle[0]-.93,ankle[1]-.11,ankle[2]+.81))
        k,a=side(knee),side(ankle)
        bug.sweep([side((1.65,-2.2,z)),side((2.61,-3.54,z+.31)),k,a,foot,
                   (foot[0]-.41*s,foot[1]+.54,foot[2]+.61)],[.64,.46,.32,.185,.128,.025],8,uv(6))
        spindle(bug,k,(.35,.33,.36),uv(7),8,5)
        for m in range(5):
            f=(m+1)/6
            p=tuple(a0+(a1-a0)*f for a0,a1 in zip(k,a))
            bug.sweep([p,(p[0]-.55*s,p[1]-.38,p[2]-.29)],[.089,.014],4,uv(6))
    for j in range(2):
        spindle(bug,(1.83*s,2.36+j*.74,9.87+3*j),(1.03,.75,1.43),uv(3),12,7)
for x in [-.41,0,.41]:
    spindle(bug,(x,2.85-abs(x)*.43,21.39),(.173,.184,.171),uv(6),8,6)
bug.finish('Aeshna',shell,scale=.001)
lens.finish('Ommatidia',eyes,scale=.001)

# Veins branch at the arculus and the nodus. Bake the fine cells into the
# film so four translucent articulated wings cost only four draw calls.
def membrane(hind):
    w,h=2048,512
    y,x=np.mgrid[0:1:512j,0:1:2048j]
    wash=np.exp(-x*(6 if hind else 11))
    col=mix(pigment('c1e9ed'),pigment('ed9a39'),1.14*wash)
    col+=np.sin(x*33-y*8)[...,None]*np.array([16,4,9])
    alpha=clip(.16+.34*wash+.1*np.cos(9*y+2*x)**4)
    image=Image.fromarray(np.clip(np.dstack([col,255*alpha]),0,255).astype('uint8'))
    draw=ImageDraw.Draw(image)
    dark=(48,36,20,244);vein=(53,57,45,205)
    def line(points,ink,width):
        draw.line([(round(x*(w-1)),round(y*(h-1))) for x,y in points],ink,width,'curve')
    def bands(x):
        return [0,.077+.017*sin(x*9),.17+.03*x,.255+.11*x,
                .31+.20*x+.057*sin(x*8),.37+.28*x+.073*sin(x*7),
                .44+.34*x+.07*sin(x*6),.54+.31*x+.047*sin(8*x),
                .65+.24*x+.042*sin(x*7),.77+.16*x-.03*sin(x*6),
                .885+.076*x-.018*sin(x*4),1]
    for b in range(11):
        pos=0
        while pos<1:
            pos+=random.uniform(.013,.026)*(.84 if hind else 1)
            p=min(1,pos);r=min(1,p+random.uniform(-.005,.016))
            a,c=bands(p)[b],bands(r)[b+1]
            line([(p,a),((p+r)/2+random.uniform(-.006,.006),(a+c)/2),(r,c)],vein,3 if b>1 else 4)
    for j in range(12):
        line([(x,bands(x)[j]) for x in np.linspace(0,1,160)],dark if j<4 else vein,
             [18,9,7,6,6,6,6,4,4,4,4,10][j])
    for j in range(9 if hind else 5):
        f=.08+.037*j
        line([(.035,.52),(.73*f,.71),(f,1)],dark,3)
    # Pterostigma, long costal brace and an amber nodus.
    draw.polygon([(int(x*w),int(y*h)) for x,y in [(.808,0),(.91,0),(.896,.105),(.798,.081)]],fill=(109,59,15,249))
    line([(.81,.02),(.90,.02)],(247,151,60,255),6)
    line([(.48,0),(.495,.224)],dark,6)
    line([(0,.009),(.443,.01)],(184,106,35,255),4)
    return image.resize((1024,256),Image.Resampling.LANCZOS).transpose(Image.Transpose.FLIP_TOP_BOTTOM)

for hind in [False,True]:
    material=surface('Hindwing' if hind else 'Forewing',membrane(hind),.26,.12,True)
    for side in [-1,1]:
        span=42.4 if hind else 44.6
        origin=(side*1.93,2.76 if hind else 3.45,9.42 if hind else 12.86)
        wing=Form();rows=[]
        for k in range(32):
            u=.5-.5*cos(k*pi/31)
            x=side*(1.93+u*span)
            if hind:
                width=.53+12.5*(1-exp(-u*14))*(1-u**1.44)**.57
                offset=-.6-5.6*u-5.22*(1-exp(-u*9))
            else:
                width=.47+7.72*(1-exp(-u*5))*(1-u**3.7)**.54
                offset=.56+6.8*u-.29*sin(2*pi*u)
            row=[]
            for j in range(8):
                v=j/7
                y=origin[1]+.68*sin(u*pi)+.48*sin(v*pi)-.36*u*u+(.17 if j%2 else 0)*sin(v*pi)
                z=origin[2]+offset+width*(.5-v)-.41*sin(u*tau)
                row.append(wing.point((x,y,z),(u,v)))
            rows.append(row)
        wing.patch(rows,side<0)
        wing.finish(('Hind' if hind else 'Fore')+('L' if side<0 else 'R'),material,origin,.001)
export('darner',sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp')
