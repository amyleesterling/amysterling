"""Surface workshop for menagerie.py. Run in Blender, never at runtime.

Each patch is an unrolled section of the original loft. A shared parameter
grid carries the colour and tangent-space relief through the skinning and
wing folds. The same maps are embedded in the GLB and the Blender file.
"""
import os, tempfile
from math import pi, sqrt, sin, cos
from pathlib import Path

import bpy
import numpy as np
from PIL import Image
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# Atlas layout in 2048ths. Leave a swatch of unpatterned material in the
# corner for teeth, eyes, eyelid rims, nails and the smallest appendages.
sea = dict(
    flank=(0,0,2048,798), cranium=(0,798,1280,1499),
    throat=(0,1499,1280,2048), fluke=(1280,798,2048,1410),
    fin=(1280,1410,2048,1742),
    roof=(1280,1742,2048,1869), pad=(1280,1869,2048,2010))
air = dict(
    wing=(0,0,2048,626), mantle=(0,626,2048,1248),
    beak=(0,1248,1260,1628), bill=(0,1628,1260,2048),
    crest=(1260,1248,2048,1742),
    roof=(1260,1742,2048,1869), pad=(1260,1869,2048,2010))

def ease(a,b,v):
    x=np.clip((v-a)/(b-a),0,1)
    return x*x*(3-2*x)

def field(rng,p,frequency):
    """Low-amplitude continuous warp, sampled on the *rest* shape."""
    seed=rng.standard_normal((64,64,64),dtype='f')
    q=p*frequency
    i=np.floor(q).astype('i')
    d=q-i
    j=(d*d*(3-2*d)).astype('f')
    x,y,z=(i[k]%64 for k in range(3))
    u,v,w=j
    a=seed[x,y,z]*(1-u)+seed[(x+1)%64,y,z]*u
    b=seed[x,(y+1)%64,z]*(1-u)+seed[(x+1)%64,(y+1)%64,z]*u
    c=seed[x,y,(z+1)%64]*(1-u)+seed[(x+1)%64,y,(z+1)%64]*u
    d=seed[x,(y+1)%64,(z+1)%64]*(1-u)+seed[(x+1)%64,(y+1)%64,(z+1)%64]*u
    return ((a*(1-v)+b*v)*(1-w)+(c*(1-v)+d*v)*w)*1.55

def cells(rng,u,v):
    """Slightly staggered keeled scales. Use the two closest centres
    so a fine incision continues around each plate even on the throat."""
    a,b=np.floor(u).astype('i'),np.floor(v).astype('i')
    i,j=u-a,v-b
    table=rng.uniform(-1,1,(256,256,3)).astype('f')
    near=np.full(i.shape,101,'f')
    far=near.copy()
    value=near.copy()
    for dx in (-1,0,1):
        for dy in (-1,0,1):
            idx=(a+dx)%256
            idy=(b+dy)%256
            g,h,k=table[idx,idy].transpose(2,0,1)
            x=(i-.5-dx+.41*g+.22*(idy%2-.5)).astype('f')
            y=(j-.5-dy+.34*h).astype('f')
            r=x*x+y*y
            value=np.where(r<near,k,value)
            far=np.minimum(far,np.maximum(near,r))
            near=np.minimum(near,r)
    edge=np.sqrt(far)-np.sqrt(near)
    return ease(.004,.18,edge),value,np.sqrt(near)

def dye(patch,p,rng,sky,ple):
    x,y,z=p
    H,W=x.shape
    v,u=np.indices((H,W),dtype='f')
    u=(u+.5)/W;v=(v+.5)/H
    face=patch in ('throat','cranium')
    size=(3.03 if ple else 1.) if face else 1.
    cloud=field(rng,p,2.5*size)
    lace=field(rng,p,9.3*size)
    pocks=field(rng,p,30.5*size)
    sand=rng.standard_normal((H,W),dtype='f')
    grit=field(rng,p,77*size)
    warm=np.zeros_like(x)
    if patch in ('roof','pad'):
        # Long nerves of the bill follow the rim. Transverse folds on
        # the roof, softer nodules and a midline on the tongue.
        d=abs(v-.5+.011*lace)
        gum=ease(.26,.43,d)
        loops=np.sin(2*pi*(u*(18 if sky else 24) - 2.7*d+.06*lace))
        folds=(.5+.5*loops)**2
        grain=np.maximum(.0,1-cells(rng,107*u+.42*lace,24*v+.2*grit)[2])**2
        midline=np.exp(-np.square(18*d))
        rib=folds*ease(.0,.084,d) if patch=='roof' else grain-.6*midline
        curl=np.sin(2*pi*(18*d+.26*cloud+.065*pocks))
        tone=.875+.075*cloud+.053*lace+.031*pocks+.025*grit+.03*sand
        tone+=.157*rib*(1-gum)+.061*gum*curl
        warm=.067*lace+.091*grain+.079*gum
        height=.82*rib+.4*curl*gum+.11*grit+.14*pocks+.081*sand+.135*lace
    elif patch=='wing':
        # Actinofibrils in small bundles, punctuated by a fainter,
        # branching pattern of vessels radially behind the wrist.
        rays=45*(u-.111*v*(.64-u)+.004*cloud)+.079*lace
        rib=abs((rays+.5)%1-.5)
        major=1-ease(.0,.072,rib)
        branch=1-ease(.0,.13,abs((rays*3-.44*v+.093*pocks+.32)%1-.5))
        vein=(.67*major+.23*branch*ease(-.3,1.6,lace))*ease(.96,.65,v)
        bundle=np.sin(2*pi*rays*5+.47*pocks)
        pleat=np.sin(88*v+11*u+2.5*cloud+.54*lace)
        tissue=.12*cloud+.074*lace+.028*grit+.049*pocks
        tone=.906+tissue+.032*pleat+.056*bundle-.481*vein+.024*sand
        height=1.29*vein+.44*bundle+.57*pleat+.29*pocks+.14*grit+.06*sand
        warm=.44*vein+.061*cloud
    elif patch=='mantle':
        # Longitudinal pycnofibres cross the collar and overlap in tufts.
        direction=v+.0035*np.sin(u*23+v*13)+.0018*cloud+.00113*lace+.00052*pocks
        strands=np.cos(2110*direction+.48*grit)+.65*np.cos(1571*direction-.3*pocks)
        clumps=np.cos(382*direction+2*cloud+.54*lace)
        tone=.912+.064*cloud+.069*lace+.096*strands+.085*clumps+.074*grit+.033*sand
        height=.568*strands+.59*clumps+.19*grit+.143*pocks+.066*sand
        warm=.044*lace
    elif sky:
        # Keratin growth grooves on the crest and fine longitudinal
        # lamellae, worn at the tip of the bill.
        # z here includes the .87 m lengthening of the neck.
        a=np.arctan2(z-3.08,y-.107) if patch=='crest' else v
        line=np.cos((437 if patch=='crest' else 671)*a+.58*cloud+.47*lace+.27*pocks)
        sweep=np.sin(143*a+3.2*cloud+1.62*lace+.51*pocks)
        worn=1-ease(.0,.23,abs(np.sin(127*u+1.7*pocks+cloud)))
        tone=.916+.049*cloud+.044*lace+.03*pocks+.06*sweep+.054*line+.04*grit+.039*sand-.079*worn
        height=.398*line+.318*sweep+.16*pocks+.124*grit+.077*sand-.371*worn
        warm=.042*lace
    else:
        grid={'flank':(232,155),'fin':(106,103),'fluke':(124,109),
              'cranium':(150,115),'throat':(124,78)}
        a,b=grid[patch]
        uv=u*a+.52*cloud+.155*lace+.05*pocks
        vv=v*b+.29*lace+.33*cloud+.06*grit
        rind,k,r=cells(rng,uv,vv)
        crest=np.maximum(0,1-r)**2
        dent=1-rind
        # Organic lichen-like broken margins on the banding.
        freckles=ease(1.11,2.45,lace+.54*pocks+.32*k+.17*grit)
        ink=ease(.35,1.5,cloud+.44*lace+.25*pocks+.16*k)
        h=(1.15+np.sin((137*z+43*y)*size+1.48*cloud+.68*lace+.31*pocks))**2*.22
        zone=ease(.41,-.12,y) if face else ease(1.9,3.46,z)
        crease=(1-ease(.04,.33,h))*zone
        tone=.926+.06*cloud+.049*lace+.051*pocks+.034*grit+.07*k+.044*sand
        tone+=.09*crest-.185*dent-.11*crease-.19*ink+.194*freckles
        if patch=='flank':
            tone+=.053*lace-.143*ease(.65,1.76,cloud+.13*k)
            tone+=.108*ease(.75,1.97,-.65*cloud+.43*lace+.14*k)
        height=.41*crest+.18*k-.78*dent+.123*grit+.129*pocks+.06*sand-.42*crease
        warm=.09*cloud+.122*freckles+.087*lace
    coat=np.stack([tone+warm*.67,tone+warm*.034,tone-warm*.59],-1)
    dy,dx=np.gradient(height)
    # Blender +Y (the atlas is specified from its top left).
    normal=np.stack([-dx*.42,dy*.42,np.ones_like(dx)],-1)
    normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
    return np.clip(coat*255,0,255).astype('B'),((1+normal)*127.5+.5).astype('B')

def occlude(mesh,animal):
    """Bake short-range crevice shadows only. The scene lights still move."""
    tree=BVHTree.FromPolygons(animal.vertices,animal.faces,all_triangles=False)
    rng=np.random.default_rng(341)
    count=int(os.getenv('AO_RAYS',24))
    if not count:return
    # Sample a cosine-weighted hemisphere at each smooth vertex.
    up=Vector((0.,0.,1.))
    rays=[]
    for k in range(count):
        r=sqrt((k+.5)/count)
        rays.append(Vector((r*cos(k*2.4),r*sin(k*2.4),sqrt(1-r*r))))
    distance=.165 if animal.name=='quetzal' else .31
    for i,vert in enumerate(mesh.vertices):
        n=vert.normal
        if n.length<.1:continue
        pos=vert.co+n*.0013
        look=up.rotation_difference(n)
        ao=0.
        for d in rays:
            hit=tree.ray_cast(pos,look@d,distance)[3]
            if hit is not None:ao+=1-hit/distance
        rate=max(.236,1-.998*ao/count)
        for c in range(3):animal.dyes[i*4+c]*=rate
    mesh.color_attributes['Skin'].data.foreach_set('color',animal.dyes)

def atlas(mesh,animal):
    if not animal.patches or os.getenv('BARE'):return []
    sky=animal.name=='quetzal'
    size=int(os.getenv('ATLAS',2048))
    uv=mesh.uv_layers.new(name='Pelt')
    layout=air if sky else sea
    uvgrid=np.zeros((len(animal.faces),4,2),'f')
    uvgrid[:]=[[.986,.011],[.994,.011],[.994,.006],[.986,.006]]
    color=np.full((size,size,3),255,'B')
    normal=np.empty_like(color)
    normal[:]=[128,128,255]
    filled=set()
    # UVs are assigned per face loop. Vertices on the seam continue
    # to share a normal, a bind position and weights.
    for patch,v0,f0,n,m,loop,flip in animal.patches:
        X,Y,X1,Y1=[round(d*size/2048) for d in layout[patch]]
        margin=max(4,round(10*size/2048))
        x0,y0=X+margin,Y+margin
        w,h=X1-x0-margin,Y1-y0-margin
        j,k=np.indices((m,n))
        seam=n//4 if loop else 0
        t=(k+seam)%n
        quad=np.array([[0,0],[1,0],[1,1],[0,1]])
        if flip:quad=quad[[0,3,2,1]]
        U=(t.reshape(-1,1)+quad[None,:,0])/n
        V=(j.reshape(-1,1)+quad[None,:,1])/m
        longitudinal=loop or patch in ('cranium','throat','roof','pad','bill','beak')
        if longitudinal:U,V=V,U
        uvgrid[f0:f0+n*m,:,0]=(x0+U*w)/size
        uvgrid[f0:f0+n*m,:,1]=1-(y0+V*h)/size
        if patch in filled:continue
        filled.add(patch)
        vcount=n+int(not loop)
        points=np.asarray(animal.vertices[v0:v0+vcount*(m+1)],dtype='f')[:,[0,2,1]]
        points[:,2]*=-1
        points=points.reshape(m+1,vcount,3)
        if loop:
            points=np.roll(points,seam,axis=1)
            points=np.concatenate([points,points[:,:1]],axis=1)
        if longitudinal:points=points.transpose(1,0,2)
        v,u=np.indices((h,w),dtype='f')
        a=(points.shape[1]-1)*(u+.5)/w
        b=(points.shape[0]-1)*(v+.5)/h
        i=a.astype('i')
        j=b.astype('i')
        du,dv=(a-i)[...,None],(b-j)[...,None]
        p=((1-du)*((1-dv)*points[j,i]+dv*points[j+1,i])+du*((1-dv)*points[j,i+1]+dv*points[j+1,i+1]))
        maps=dye(patch,p.astype('f').transpose(2,0,1),np.random.default_rng(140882+len(filled)),sky,animal.name=='elasmo')
        for image,pixels in zip((color,normal),maps):
            image[Y:Y1,X:X1]=np.pad(pixels,((margin,margin),(margin,margin),(0,0)),mode='edge')
    uv.data.foreach_set('uv',uvgrid.ravel())
    occlude(mesh,animal)
    result=[]
    with tempfile.TemporaryDirectory() as folder:
        for data,name in [(color,'Pigmentation'),(normal,'Relief')]:
            path=Path(folder)/(animal.name+' '+name+'.png')
            Image.fromarray(data).save(path,compress_level=1)
            image=bpy.data.images.load(str(path))
            if name=='Relief':image.colorspace_settings.name='Non-Color'
            image.pack()
            result.append(image)
    return result

def enamel(material,images,attribute):
    tree=material.node_tree
    shader=tree.nodes.get('Principled BSDF')
    base,bump=[tree.nodes.new('ShaderNodeTexImage') for _ in range(2)]
    base.image,bump.image=images
    attribute.location=(-670,515)
    base.location=(-670,225);bump.location=(-670,-190)
    rgb=tree.nodes.new('ShaderNodeMixRGB');rgb.blend_type='MULTIPLY';rgb.inputs[0].default_value=1.
    rgb.location=(-300,330)
    tree.links.new(attribute.outputs[0],rgb.inputs[1])
    tree.links.new(base.outputs['Color'],rgb.inputs[2])
    tree.links.new(rgb.outputs[0],shader.inputs['Base Color'])
    relief=tree.nodes.new('ShaderNodeNormalMap')
    relief.location=(-295,-130)
    relief.inputs[0].default_value=.83
    tree.links.new(bump.outputs['Color'],relief.inputs['Color'])
    tree.links.new(relief.outputs[0],shader.inputs['Normal'])
