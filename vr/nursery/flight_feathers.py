"""The adult's remiges and coverts, in the fully spread pose. Called from Blender."""
import math, random
import numpy as np
from PIL import Image
from nature_mesh import Form,surface

# Pivot groups on the ulna and hand. Each row swivels into a narrower
# bundle as the wrist folds, instead of hanging vertically like a fan.
vanes=[
    ('SecondaryA','Forearm',.355,.601,.063,.377),
    ('SecondaryB','Forearm',.435,.605,.087,.575),
    ('SecondaryC','Forearm',.514,.608,.109,.784),
    ('PrimaryA','Fan',.569,.61,.11,-.826),
    ('PrimaryB','Fan',.62,.612,.112,-.451),
    ('PrimaryC','Fan',.669,.616,.114,-.176)]

def paint():
    # From the long dark primaries to the short, barred scapular feathers.
    rng=np.random.default_rng(274)
    v,u=np.mgrid[0:1:384j,-1:1:256j]
    t=1-v
    edge=np.abs(u)
    shade=.99+.089*rng.normal(size=u.shape)+.22*np.cos(263*(t-.249*edge)+3*np.sin(u*7+t*6))
    shade*=.69+.38*np.sqrt(t)+.086*np.sin(4*u)-.17*(edge>.86)
    shaft=np.exp(-((u+.11)**2)*920)*(1-.76*t)
    bands=[]
    for a,b in [('201b20','68462c'),('242023','347288'),('17232f','416f7e'),('41241d','ba733a'),('472314','dc9a54')]:
        lo=np.array(list(bytes.fromhex(a)));hi=np.array(list(bytes.fromhex(b)))
        wash=.81*np.exp(-((t-.64)/.28)**2)+.245*np.sin(15*t-2*edge)
        if len(bands)>2:wash+=.18*np.sin(54*t-11*edge+np.sin(u*16))
        else:wash+=.139*np.sin(62*t-22*edge)-.3*np.cos(24*t+.95*np.sin(6*u))
        gate=np.clip(wash-.36*(t>.92)+.28*(edge>.87),0,1)
        color=(lo+(hi-lo)*gate[...,None])*shade[...,None]
        color+=np.array([123,94,61])*shaft[...,None]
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
        def limb(bone,spine,radii,tint=3,res=12):
            # The underwing is visible from the Jeep. Give it a humerus,
            # forearm and hand with rounded joints, even between feathers.
            start=len(feathers.vertices)
            feathers.sweep([(sign*x,y,z) for x,y,z in spine],radii,res,
                           lambda u,v:(.04+.92*u,(tint+.24+.56*v)/5))
            assignments.setdefault(side+bone,[]).extend(range(start,len(feathers.vertices)))
        limb('Wing',[(.109,.625,.197),(.149,.619,.192),(.20,.621,.151),(.262,.61,.094),
                     (.311,.601,.059),(.343,.60,.047),(.362,.599,.041)],
                    [.036,.059,.054,.043,.038,.03,.008],4)
        limb('Forearm',[(.301,.599,.047),(.329,.60,.054),(.391,.60,.065),(.463,.604,.091),
                        (.524,.608,.114),(.55,.608,.117),(.565,.61,.117)],
                       [.012,.04,.041,.032,.024,.026,.015],4)
        limb('Fan',[(.532,.609,.115),(.55,.61,.117),(.585,.61,.119),(.632,.615,.119),
                   (.689,.619,.117),(.72,.622,.117)],[.014,.026,.026,.022,.013,.006],3)
        for i in range(3):
            x=.571+.056*i
            y=.613+i*.003
            z=.128-i*.003
            length=[.076,.095,.072][i]
            limb('Fan',[(x,y,z-.013),(x+.032,y,z+.017),(x+.05,y-.004,z+.024),
                        (x+length,y-.011,z+.026)],[.01,.012,.009,.006],4,8)
            limb('Fan',[(x+length-.008,y-.01,z+.026),(x+length+.004,y-.009,z+.028),
                        (x+length+.015,y-.014,z+.027),(x+length+.023,y-.025,z+.022),
                        (x+length+.024,y-.033,z+.017)],[.005,.007,.005,.003,.0003],0,8)
        def feather(bone,p,q,width,band,bend=.018):
            start=len(feathers.vertices)
            x,y,z=p;dx,dy,dz=np.subtract(q,p)
            scale=1/math.hypot(dx,dz)
            rows=[]
            for j in range(9):
                t=j/8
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
            feather(vanes[3+min(2,i//4)][0],(.551+.135*u,.609+.009*u,.106+.012*u),
                    (.523+.442*math.sin(1.51*u),.583+.065*u,-.151+.242*u**1.69),
                    .041-.016*u,0 if i>7 else 1,.018)
        for i in range(11):
            u=i/10
            feather(vanes[min(2,i//4)][0],(.321+.226*u,.602+.012*u,.057+.061*u),
                    (.149+.365*u,.571+.01*u,-.114-.017*u),.046,rng.choice([1,2]))
        for k in range(3):
            for i in range(15):
                u=i/14
                x=.155+.491*u
                y=.618+.019*(1-u)+.006*k
                z=.064+max(.33-x,0)*.746+min(.06,max(x-.33,0)*.288)+.006*k
                rider='Wing' if x<.326 else min(vanes,key=lambda a:abs(x-a[2]))[0]
                feather(rider,(x,y,z),(x-.012+.174*u**3,y-.026,z-.194+.046*k),
                        .044-.006*k,2 if not k else rng.choice([3,4]))
        # Short overlapping scapulars wrap the rounded shoulder on both
        # surfaces. Their roots never leave the humerus during the fold.
        for bone,a,b,r0,r1,count in [
          ('Wing',(.121,.623,.212),(.336,.604,.048),.069,.039,13),
          ('Forearm',(.318,.601,.05),(.553,.611,.117),.047,.026,10)]:
            axis=np.subtract(b,a)
            across=np.cross(axis,[0,1,0]);across/=np.linalg.norm(across)
            up=np.cross(across,axis);up/=np.linalg.norm(up)
            for k in [2,1,0]:
                for i in range(count):
                    theta=math.tau*(i+.41*k+rng.uniform(-.11,.11))/count
                    tangent=up*math.cos(theta)+across*math.sin(theta)
                    cross=across*math.cos(theta)-up*math.sin(theta)
                    t0=k*.251+rng.uniform(-.057,.03)
                    length=rng.uniform(.39,.54)
                    tint=rng.choice([3,3,4])
                    start=len(feathers.vertices)
                    rows=[]
                    for j in range(6):
                        row=[]
                        v=j/5
                        t=t0+length*v
                        radius=r0+(r1-r0)*t
                        mid=a+t*axis+(.925+.211*math.sin(math.pi*v)+.106*v)*radius*tangent
                        for s in [0,.5,1]:
                            u=2*s-1
                            w=radius*(math.pi/count)*1.85*(.021+math.sin(math.pi*v)**.54)
                            p=mid+cross*(w*u)-tangent*w*.292*u*u
                            row.append(feathers.point((sign*p[0],p[1],p[2]),
                                                      (.06+.88*s,(tint+.094+v*.891)/5)))
                        rows.append(row)
                    feathers.patch(rows,sign==1)
                    assignments.setdefault(side+bone,[]).extend(range(start,len(feathers.vertices)))
    obj=feathers.finish('Wing_feathers',tex)
    obj.parent=armature
    obj.modifiers.new('Feather skin','ARMATURE').object=armature
    for name,vertices in assignments.items():
        obj.vertex_groups.new(name=name).add(vertices,1.,'REPLACE')
