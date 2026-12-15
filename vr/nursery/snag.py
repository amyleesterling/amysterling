"""Build the breakable dead conifer. Run blender -b -t 2 -P snag.py -- /tmp/props."""
import sys,random
from pathlib import Path
from math import cos,sin,tau,pi
sys.path.insert(0,str(Path(__file__).resolve().parent))
import numpy as np
from PIL import Image
from nature_mesh import clear, Form, surface, export, ROOT

clear()
R=random.Random(429).uniform
N=48
cut=1.035
top=3.85
bark=surface('Rough bark', Image.open(ROOT.parent/'cretaceous/assets/bark_brown_02.jpg').convert('RGB'),.93)
def exposed():
    y,x=np.mgrid[-1:1:256j,-1:1:256j]
    a=np.arctan2(y,x)
    d=np.hypot(x,y)*(1+.031*np.sin(4*a)+.02*np.sin(8*a))
    c=.94+.04*np.sin(117*d)-.146*(np.cos(114*d)>.81)-.11*d
    c+=np.random.default_rng(24).normal(0,.069,d.shape)
    return Image.fromarray(np.uint8(np.clip(c[:,:,None]*np.array([218,166,106]),0,255)))
inner=surface('Heartwood',exposed(),.92)
hinge=(0,cut,0)

def center(y):
    t=(y-cut)/(top-cut)
    return -.062*sin(4.33*t)+t*t*.182, .08*sin(5*t)-.092*t

def radius(y,a):
    r=.215-.044*(y-cut)-.014*max(0,y-2)
    r+=.094*max(0,1-y/.76)**2*(1.2+.63*sin(5*a)+.54*cos(7*a))
    return r*(1+.027*sin(7*a+.3*y)+.047*cos(4*a-.48*y)+.023*sin(19*a))

def shell(a,y,w=1):
    x,z=center(y)
    r=radius(y,a)*w
    return x+r*cos(a),y,z+r*sin(a)

fracture=[cut+R(-.082,.074)+.044*sin(3*tau*k/N)+(.116 if k%7==3 else 0) for k in range(N)]
tip=[top+R(-.085,.12)+.14*sin(3*tau*k/N) for k in range(N)]

def bole(upper):
    raw,wood=Form(),Form()
    rings=[fracture,1.31,1.52,1.83,2.12,2.44,2.8,3.16,3.5,tip] if upper else [-.14,0,.09,.184,.415,.63,.819,fracture]
    rows=[]
    for h in rings:
        row=[]
        for k in range(N+1):
            a=tau*k/N
            y=h[k%N] if isinstance(h,list) else h
            row.append(raw.point(shell(a,y),(k/N+.014*sin(y*1.9),y*.764)))
        rows.append(row)
    raw.patch(rows)
    def scar(lengths,down):
        # The exposed ends meet exactly along the same torn edge.
        rows=[]
        for w in [1,.925,.81,.55,.23,.042]:
            row=[]
            for k in range(N+1):
                a=tau*k/N
                h=lengths[k%N]
                y=h if w==1 else (cut if lengths is fracture else top)+(h-(cut if lengths is fracture else top))*(w**3)+(.02 if down else -.02)*(1-w)
                row.append(wood.point(shell(a,y,w),(.5+.48*w*cos(a),.5+.48*w*sin(a))))
            rows.append(row)
        wood.patch(rows,flip=down)
        wood.faces.append(rows[-1][:-1] if down else rows[-1][-2::-1])
    scar(fracture,upper)
    if upper:
        scar(tip,False)
        for index in range(12):
            h=1.52+index*.182
            a=index*2.4+R(-.26,.26)
            x,z=center(h)
            dx,dz=cos(a),sin(a)
            reach=R(.52,.96) if index in (2,5,7,9,11) else R(.17,.41)
            rad=R(.034,.069)
            dy=R(.23,.77)
            def at(f,bow):
                r=radius(h,a)*.72+reach*f
                return x+dx*r-dz*bow,h+dy*(.14*f+.86*f**1.8),z+dz*r+dx*bow
            raw.sweep([at(0,0),at(.13,.02),at(.4,-.02),at(.73,.067),at(1,.041)],
                       [rad*1.71,rad,rad*.79,rad*.44,rad*.22],10,lambda u,v:(u*.28,v*.61))
            if reach>.51:
                x0,y0,z0=at(.4,-.02)
                raw.sweep([(x0,y0,z0),(x0+.1*dx,y0+.18,z0+.083*dz),
                           (x0+.24*dx+.12*dz,y0+.41,z0+.15*dz-.12*dx)],
                          [rad*.63,rad*.36,rad*.047],7,lambda u,v:(.6+.21*u,v*.31))
    else:
        for i in range(11):
            a=tau*i/11+R(-.14,.14)
            w=R(.071,.149)
            r=R(.59,1.01)
            raw.sweep([(.193*cos(a),R(.3,.67),.193*sin(a)),
                       (.297*cos(a),.235,.297*sin(a)),(.473*cos(a+.12),.087,.473*sin(a+.12)),
                       (.77*r*cos(a+.092),.041,.77*r*sin(a+.092)),(r*cos(a+.22),-.063,r*sin(a+.22))],
                      [w*.49,w,w*.73,w*.37,.004],10,lambda u,v:(u*.41,v*.66))
    pivot=hinge if upper else (0,0,0)
    name='Crown' if upper else 'Roots'
    raw.finish(name,bark,pivot)
    wood.finish(name+'_grain',inner,pivot)
bole(False)
bole(True)
export('snag',sys.argv[sys.argv.index('--')+1])
