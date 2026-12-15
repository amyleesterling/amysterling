"""Amber's forest clutch. Build with blender -b -t 2 -P rookery.py -- /tmp/props.
A natural-history interpretation, not a claim about a known T. rex nest.
"""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from math import sin,cos,exp,tau,pi,sqrt
import random
import numpy as np
from PIL import Image, ImageDraw
from nature_mesh import clear,Form,surface,export,ROOT

clear()
random.seed(713)
R=random.uniform
rng=np.random.default_rng(31415)
def grain(width,height,scale,stretch=1):
    noise=rng.normal(128,35,(max(2,height//(scale*stretch)),width//scale))
    return (np.asarray(Image.fromarray(np.uint8(noise)).resize((width,height),Image.Resampling.BICUBIC),float)-128)/35

def finish(a):return Image.fromarray(np.uint8(np.clip(a,0,255)))
def litter_map():
    # Eight strips of bark, dried reed, damp fern and curled ochre leaves.
    w,h=512,128
    result=[]
    for i,tint in enumerate([(67,46,32),(100,67,43),(137,99,65),(183,134,67),
                            (174,143,78),(130,73,35),(109,116,47),(89,73,40)]):
        v,u=np.mgrid[0:1:h*1j,0:1:w*1j]
        shade=.93+.115*grain(w,h,1)+.11*grain(w,h,6)+.096*grain(w,h,18)
        if i<4:
            fiber=grain(w,h,2,11)
            shade+=.153*fiber-.28*(fiber<-.95)
            shade+=.08*np.cos(104*u+1.8*v+.85*grain(w,h,16))
            shade*=.68+.32*np.sin(pi*u)
        else:
            rib=np.abs(u-.5)
            vein=np.mod((v-.8*rib+.43*rib**2)*9,1)
            shade+=.22*(vein>.89)-.15*(vein<.19)+.3*(rib<.018)
            shade*=1-.17*abs(u-.5)-.36*(1-v)**2
        result.append(shade[...,None]*np.array(tint))
    return finish(np.concatenate(result[::-1],axis=0))

def eggshell():
    w,h=512,400
    y,x=np.mgrid[0:1:h*1j,0:1:w*1j]
    shade=1+.035*grain(w,h,28)+.026*grain(w,h,7)+.032*grain(w,h,1)
    # Contact occlusion at the base. Denser freckles near the broad pole.
    shade*=1-.56*y**2.4
    base=shade[...,None]*np.array((229,207,164))
    image=finish(base)
    d=ImageDraw.Draw(image,'RGBA')
    for i in range(3700):
        x,y=R(0,w),R(.1,.99)*h
        r=R(.16,1.22)*(2.5 if i%17==2 else 1)
        k=random.randrange(54,125)
        d.ellipse((x-1.26*r,y-r,x+1.26*r,y+r),(k,int(.61*k),int(.29*k),random.randrange(19,149)))
    return image

plant=surface('Cycad litter',litter_map(),.89)
shell=surface('Freckled shell',eggshell(),.62)
earth=surface('Damp humus',Image.open(ROOT/'assets/soil.webp').convert('RGB').resize((512,512)).point(lambda v:v*.61),.94)
# An uneven depression with a low rim. The sloping ground continues
# underneath the sticks, which cross over each other around the outside.
def diameter(a):
    return 1+.052*sin(3*a-.46)+.05*sin(5*a+.5)+.022*cos(9*a)

def height(a,r):
    bump=exp(-((r-.574)/.207)**2)
    return (.131-.216*max(0,(r-.48)/.55)**1.06+.106*bump
            +(.037*sin(2*a+.1)+.023*sin(6*a)+.011*cos(11*a))*bump)
def polar(a,r,y):
    rr=r*diameter(a)
    return rr*cos(a)*1.04,y,rr*sin(a)*.947
base=Form()
rows=[]
for j in range(18):
    row=[]
    for i in range(77):
        a=tau*i/76
        r=.0001+j/17*1.06
        x,y,z=polar(a,r,height(a,r)+R(-.009,.009)*sin(a*.5))
        row.append(base.point((x,y,z),(.5+x*.83,.5+z*.81)))
    rows.append(row)
base.patch(rows,True)
base.finish('Hollow',earth)
wood=Form()
def bark(i,u,v):
    return (u,.125*(i+.035+.93*v))
for i in range(148):
    a=R(0,tau)
    r=R(.43,.908)
    span=R(.37,1.29)
    lean=R(-.23,.23)
    thick=R(.006,.018) if i>33 else R(.019,.034)
    band=random.choices([0,1,2,3],[3,4,3,1])[0]
    n=8 if i<45 else 5
    trail=[];radii=[]
    bend=R(-.069,.065)
    high=R(.004,.044)+thick*.44
    for j in range(n):
        f=j/(n-1)
        s=a+span*f
        d=r+lean*(f-.5)+bend*sin(pi*f)+R(-.016,.016)
        y=height(s,d)+high+R(-.013,.013)
        trail.append(polar(s,d,y))
        radii.append(thick*R(.84,1.28)*(1-.6*f))
    wood.sweep(trail,radii,n=6 if i<45 else 4,uv=lambda u,v:bark(band,u,v))
    if i%4==0:
        fork=[trail[2]]
        for k in [1,2]:
            t=a+span*(2+k)/(n-1)
            d=r+.066*k
            fork.append(polar(t,d,height(t,d)+high+.032*k))
        wood.sweep(fork,[thick*.6,thick*.38,.001],n=4,uv=lambda u,v:bark(band,u,v))

# Folded leaf blades, with central ribs and faded veins. The last layer
# spills onto the surrounding soil to break up the outline at ground level.
for i in range(377):
    a=R(0,tau);r=R(.34,.817) if i<295 else R(.84,1.055)
    length=R(.11,.39)
    width=R(.02,.055) if i%3 else R(.007,.015)
    band=random.choices([4,5,6,7],[4,4,2,6])[0]
    tilt=R(-.98,.98)
    top=R(.014,.076) if i<295 else R(.008,.041)
    curl=R(.012,.083)
    rows=[]
    for j in range(6):
        f=j/5
        row=[]
        for u in (0,.5,1):
            side=(2*u-1)*width*(sin(pi*f)**.76+.029)
            q=a+(length*cos(tilt)*(f-.45)-side*sin(tilt))/r
            d=r+length*sin(tilt)*(f-.45)+side*cos(tilt)
            h=max(.003,height(q,d))+top+curl*sin(pi*f)-.38*abs(side)-.18*side+R(-.006,.006)
            row.append(wood.point(polar(q,d,h),bark(band,u,f)))
        rows.append(row)
    wood.patch(rows)
plant.use_backface_culling=False
# Thin fibres, seed stalks and hanging fern pinnae break up the broad leaves.
for i in range(274):
    a=R(0,tau)
    r=R(.399,.994)
    band=random.choice([2,3,4,4,7])
    span=R(.19,.68);dr=R(-.23,.21);high=R(.034,.109)
    rows=[]
    for j in range(5):
        f=j/4
        q=a+span*f
        d=r+dr*(f-.5)
        y=max(-.026,height(q,d))+high+.029*sin(pi*f)+R(-.009,.009)
        row=[wood.point(polar(q,d+(u-.5)*(.013-.011*f),y+u*.002),bark(band,u,f)) for u in [0,1]]
        rows.append(row)
    wood.patch(rows)
for i in range(19):
    a=R(0,tau)
    r=R(.55,.905)
    length=R(.22,.46); dr=R(-.21,.21)
    band=random.choice([5,6,6,7]); path=[]
    for j in range(10):
        f=j/9
        s=a+length/r*f
        d=r+dr*f
        h=max(0,height(s,d))+.071+.037*sin(pi*f)
        path.append(polar(s,d,h))
        for side in [-1,1]:
            size=side*(.041+.057*sin(pi*f))*(1-.52*f)
            rows=[]
            for t in (0,.35,.68,1):
                q=s+length/r*(.156*t)
                width=.023*(sin(pi*t)+.03)
                rows.append([wood.point(polar(q+u*width/r,d+size*t,h+.027*sin(t*3.14)-.026*t*t),bark(band,u,t)) for u in (0,1)])
            wood.patch(rows)
    wood.sweep(path,[.0038-.00028*k for k in range(10)],4,uv=lambda u,v:bark(4,u,v))
wood.finish('Branches_and_fronds',plant)
# Irregular clutch. Put the pipping egg a little forward, where its broken
# top can tumble clear of the others. Both halves share the same fracture.
def egg(form,c,rx,ry,rz,angle,split=None):
    rows=[]
    n=38 if split else 23
    jagged=fracture if split else [0]*(n+1)
    for j in range(11 if split else 17):
        f=j/(10 if split else 16)
        row=[]
        for i in range(n+1):
            u=i/n
            t=jagged[i]
            h=t+(.499*pi-t)*f if split=='top' else -.499*pi+(t+.499*pi)*f if split else (f-.5)*.998*pi
            ring=cos(h)*(1-.088*sin(h))
            x=rx*ring*cos(tau*u)
            z=rz*ring*sin(tau*u)
            y=ry*sin(h)
            row.append(form.point((c[0]+cos(angle)*x-sin(angle)*y,c[1]+sin(angle)*x+cos(angle)*y,c[2]+z),(u,h/pi+.5)))
        rows.append(row)
    form.patch(rows)
    if split:
        rim=rows[0 if split=='top' else -1]
        points=[form.vertices[i] for i in rim]
        inner=[form.point((x*.94,y*.96,z*.94),form.uv[i]) for i,(x,y,z) in zip(rim,points)]
        form.patch([rim,inner],split=='top')
        # Inward-facing natural shell wall, visible after breaking.
        lined=[[form.point(tuple(v*.94 for v in form.vertices[i]),form.uv[i]) for i in row] for row in rows]
        form.patch(lined,True)
clutch=Form()
for x,z,lean in [(-.291,.114,.2),(-.272,-.134,.45),(-.042,-.191,.14),(.195,-.19,-.22),(.294,.027,-.31),(.177,.254,-.28)]:
    rx=R(.102,.118);ry=R(.141,.176)
    egg(clutch,(x,.156+ry*.94,z),rx,ry,.113,lean)
clutch.finish('Clutch',shell)
fracture=[R(-.132,.124)+.066*sin(k*1.3)+.101*cos(k*tau/19)-.034 for k in range(38)]
fracture.append(fracture[0])
for side in ('top','bottom'):
    part=Form()
    egg(part,(0,0,0),.137,.194,.137,0,side)
    part.finish('Shell_'+side,shell)
export('rookery',sys.argv[-1])
