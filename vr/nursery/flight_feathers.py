"""The adult's remiges and coverts, in the fully spread pose. Called from Blender."""
import math, random
import numpy as np
from PIL import Image
from nature_mesh import Form,surface

def paint():
    # From the long dark primaries to the short, barred scapular feathers.
    rng=np.random.default_rng(274)
    v,u=np.mgrid[0:1:256j,-1:1:128j]
    t=1-v
    edge=np.abs(u)
    shade=.89+.041*rng.normal(size=u.shape)+.083*np.cos(267*(t-.189*edge)+2*np.sin(u*7+t*6))
    shade*=.69+.38*np.sqrt(t)+.086*np.sin(4*u)-.17*(edge>.86)
    shaft=np.exp(-((u+.11)**2)*920)*(1-.76*t)
    bands=[]
    for a,b in [('201b20','68462c'),('242023','347288'),('17232f','416f7e'),('47312c','a26836'),('5c3626','ce934c')]:
        lo=np.array(list(bytes.fromhex(a)));hi=np.array(list(bytes.fromhex(b)))
        wash=.73*np.exp(-((t-.64)/.28)**2)+.23*np.sin(15*t-2*edge)
        gate=np.clip(wash-.36*(t>.92)+.28*(edge>.87),0,1)
        color=(lo+(hi-lo)*gate[...,None])*shade[...,None]
        color+=np.array([97,68,45])*shaft[...,None]
        color+=np.array([66,48,34])*np.clip((t-.92)*11,0,1)[...,None]
        bands.append(color)
    return Image.fromarray(np.uint8(np.clip(np.vstack(bands[::-1]),0,255)))

def build_remiges(armature):
    rng=random.Random(8721)
    tex=surface('Barred remiges',paint(),.78)
    tex.use_backface_culling=False
    feathers=Form()
    assignments={}
    for side,sign in [('L',-1),('R',1)]:
        def feather(bone,p,q,width,band,bend=.018):
            start=len(feathers.vertices)
            x,y,z=p;dx,dy,dz=np.subtract(q,p)
            scale=1/math.hypot(dx,dz)
            rows=[]
            for j in range(12):
                t=j/11
                row=[]
                for k in range(5):
                    s=k/4
                    u=s*2-1
                    w=width*(math.sin(math.pi*t**1.38)**.52+.007)
                    lateral=w*u*(1+.137*u)+.012*math.sin(t*math.pi)
                    # The shaft bows along the vane, and tapers to a rounded tip.
                    px=x+dx*t-dz*scale*lateral
                    pz=z+dz*t+dx*scale*lateral
                    py=y+dy*t+bend*math.sin(math.pi*t)-w*(.18*u*u+.135*u)
                    row.append(feathers.point((px*sign,py,pz),(s*.98+.01,(band+.017+.967*t)/5)))
                rows.append(row)
            feathers.patch(rows,sign==1)
            assignments.setdefault(side+bone,[]).extend(range(start,len(feathers.vertices)))
        # Overlapping outer primaries attach to the hand. The inside vanes
        # sweep back along the forearm as a second, shorter row.
        for i in range(11):
            u=i/10
            feather('Fan',(.56+.044*u,.613+.011*u,.092+.078*u),
                    (.522+.435*math.sin(1.48*u),.559+.097*u,-.207+.329*u**1.79),
                    .044-.011*u,0 if i>7 else 1,.026)
        for i in range(11):
            u=i/10
            feather('Forearm',(.312+.246*u,.602+.018*u,.086+.073*u),
                    (.187+.363*u,.52+.064*u,-.112-.1*u),.049,rng.choice([1,2]))
        for k in range(3):
            for i in range(15):
                u=i/14
                x=.146+.475*u
                y=.623+.017*u+.013*k
                z=.156+.041*math.cos(7*u)+.013*k
                feather('Wing' if x<.326 else 'Forearm' if x<.555 else 'Fan',
                        (x,y,z),(x-.03+.206*u**3,y-.058-.006*k,z-.282+.078*k),
                        .044-.007*k,2 if not k else rng.choice([3,4]))
    obj=feathers.finish('Wing_feathers',tex)
    obj.parent=armature
    obj.modifiers.new('Feather skin','ARMATURE').object=armature
    for name,vertices in assignments.items():
        obj.vertex_groups.new(name=name).add(vertices,1.,'REPLACE')
