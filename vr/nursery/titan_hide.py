"""Finish the three sculpts from titans.py before running standalone.mjs.

python titan_hide.py <Blender output folder> assets/rigs [patago ...]
The split vertices at a UV seam need the same shading normal. Bake scales,
folds and larger markings in the resculpted animal's rest coordinates so
they don't grow into long streaks down the neck or slide while it moves.
No procedural work, extra samplers or shaders on the headset.
"""
from pathlib import Path
import io
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

from mobile_uv import Model, raster, normal, sample, interp


# Underparts, flanks, back, irregular saddle marks, flecks and warm accents.
HIDES = {
    'patago': ('d3ad7b','ae7147','733f2c','502d25','edc485','be5d39'),
    'argentino': ('cdb586','998367','536d61','344a45','dfc590','b26641'),
    'dread': ('c2aa83','907458','595456','363742','cdb995','c08759')
}


def ease(x,a,b):
    f = np.clip((x-a)/(b-a),0.,1.)
    return f*f*(3-2*f)


def mix(a,b,f):
    return a+(b-a)*f[:,None]


def reunite(mesh):
    # The original UV chart boundaries survive Blender's transform.
    # Compute the area-weighted normals on the continuous surface.
    _,idx = np.unique(mesh.p,axis=0,return_inverse=True)
    idx = idx.ravel()
    f = idx[mesh.f]
    points = mesh.p[mesh.f]
    n = np.cross(points[:,1]-points[:,0],points[:,2]-points[:,0])
    summed = np.zeros_like(mesh.p)
    for k in range(3):
        np.add.at(summed,f[:,k],n)
    normals = normal(summed[idx])
    assert np.isfinite(normals).all()
    mesh.update(mesh.attr['NORMAL'],normals)


def contour(p,points):
    # Follow the top of the neck and tail. Ignore the feet below the
    # belly when estimating the thickness of the animal's trunk.
    count = 221
    x,y,z = points.T
    to_bin = lambda v: np.clip((v-p[:,2].min())/np.ptp(p[:,2]),0,1)*(count-1)
    i = np.rint(to_bin(p[:,2])).astype(int)
    roof = np.full(count,-1.)
    floor = np.full(count,2.)
    np.maximum.at(roof,i,p[:,1])
    np.minimum.at(floor,i,p[:,1])
    def curve(a,ok):
        at = np.arange(count)
        values = np.interp(at,at[ok],a[ok])
        return np.interp(to_bin(z),at,ndimage.gaussian_filter1d(values,2))
    high = curve(roof,roof>0)
    low = curve(floor,(floor<1.5)&(floor>.19*roof.max()))
    return 2*(y-low)/np.maximum(high-low,.026)-1


def pigment(name,points,h,photo,seed):
    x,y,z = points.T
    # All three animals have an identical physical scale, ten metres per unit.
    def noise(freq,key):
        field=np.random.default_rng(seed+key).normal(size=(56,56,56)).astype('f')
        return ndimage.map_coordinates(field,(points*freq).T,mode='grid-wrap',order=1)*1.73
    cream,hide,ridge,umber,sand,russet = np.array(
        [[int(q[i:i+2],16) for i in (0,2,4)] for q in HIDES[name]],float)
    cloud = noise(6,0)
    lace = noise(17,1)
    tuft = noise(53,2)
    pore = noise(220,3)
    scale = noise(87,4)
    rind = h+.13*lace+.057*tuft+.019*scale
    dorsal = ease(rind,-.13,.96)
    tint = mix(cream,hide,ease(rind,-1.35,-.08))
    tint = mix(tint,ridge,dorsal)
    # The pigments break up differently on each species. Wrap them around
    # the whole volume instead of aligning them with the texture axes.
    linear = 1.7*z+.6*y+.052*cloud+.017*lace
    if name=='patago':
        saddle = .73*np.sin(23*linear-.63*h)+.58*cloud+.32*lace
        blush = ease(rind,.1,.6)*(1-ease(rind,.69,.96))
    elif name=='argentino':
        saddle = .56*np.cos(18*linear+1.2*h)+cloud+.48*lace
        blush = 1-ease(np.abs(rind-.113+.14*cloud),.023,.26)
    else:
        saddle = .42*np.cos(29*linear)+.45*cloud+.92*lace
        blush = ease(rind,.45,1.16)
    saddle += .136*tuft+.071*scale
    theta = ease(rind,-.81,.42)
    tint = mix(tint,russet,.50*blush)
    tint = mix(tint,umber,.84*ease(saddle,-.056,.87)*theta)
    necklace = 1-ease(abs(saddle+.367),.025,.27)
    tint = mix(tint,sand,.213*theta*necklace)
    tint = mix(tint,sand,(.145+.223*theta)*ease(tuft+.34*scale+.31*pore,1.22,2.67))
    # Creasing across the throat follows its rise. Fine pebbling and
    # small darker scales add texture between the larger pigment patches.
    fold = np.cos(167*z+94*y+1.64*cloud+.64*lace+.35*tuft)
    wrinkles = ease(z,.22,.67)*(1-ease(rind,.28,.72))
    groove = ease(fold,.51,1.)*wrinkles
    relief = .72*pore+.32*scale+.25*tuft-.69*groove
    dark = .05*cloud+.037*lace+.034*tuft+.087*relief-.09*groove
    tint *= (1+dark)[:,None]
    # Preserve the fine original muzzle, toes and local wrinkles. Keep only
    # a little of the old baked lighting over the resculpted body.
    light = photo.mean(1)
    chin = ease(z,points[:,2].max()*.875,points[:,2].max()*.942)
    limbs = 1-ease(y,.094,.34)
    keep = np.maximum(limbs*.87,chin)
    detail = .153*(light/113.-1)+.076*np.tanh((light-131)/48)
    coat = mix(tint*(1+detail)[:,None],photo,keep)
    return coat,relief,keep


def finish(folder,dest,name):
    mesh = Model(folder/(name+'.glb'))
    reunite(mesh)
    # Markings are in the albedo now. No vertex tint or runtime boost.
    del mesh.attr['COLOR_0']
    res = 1536
    y,x,tri,bary = raster(mesh.uv,mesh.f,res)
    points = interp(mesh.p[mesh.f[tri]],bary).astype('f')
    height = contour(mesh.p,points)
    missing = np.ones((res,res),bool)
    missing[y,x] = False
    fill = ndimage.distance_transform_edt(missing,return_distances=False,return_indices=True)
    def spread(values):
        out = np.zeros((res,res)+values.shape[1:],values.dtype)
        out[y,x] = values
        return out[tuple(fill)]
    def read(k):
        raw = mesh.blobs[mesh.targets[k]['bufferView']]
        return sample(Image.open(io.BytesIO(raw)),np.column_stack([x+.5,y+.5])/res)
    def save(k,values,width=0):
        out = spread(np.clip(values+.5,0,255).astype(np.uint8))
        im = Image.fromarray(out)
        if width:
            im = im.resize((width,width),Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf,format='JPEG',quality=93 if k==0 else 88,subsampling=0)
        mesh.blobs[mesh.targets[k]['bufferView']] = buf.getvalue()
    coat,relief,keep = pigment(name,points,height,read(0),410+list(HIDES).index(name))
    # Retain the fine original scales (high frequency only), without
    # reintroducing their long pre-sculpt colour bands.
    grain = spread(read(0).mean(1))
    detail = grain-ndimage.gaussian_filter(grain,2.5)
    coat += .91*(1-keep[:,None])*detail[y,x,None]
    save(0,coat)
    # Preserve relief around the face and feet. Keep scale normals small
    # enough for the mip chain to soften the skin at distance.
    dy,dx = np.gradient(ndimage.gaussian_filter(spread(relief),.53))
    facets = np.stack([-dx[y,x]*.297,dy[y,x]*.297,np.ones(len(y))],1)
    blended = mix(facets,read(1)/127.5-1,.433+.567*keep)
    save(1,127.5*(normal(blended)+1),1024)
    mra = read(2)
    mra[:,1] = 230-8*np.tanh(relief)
    mra[:,2] = 0
    save(2,mra,512)
    mesh.save(dest/(name+'.glb'))
    print('Finished',name,len(points),'texels')


if __name__=='__main__':
    dest = Path(sys.argv[2])
    dest.mkdir(parents=True,exist_ok=True)
    for key in sys.argv[3:] or HIDES:
        finish(Path(sys.argv[1]),dest,key)
