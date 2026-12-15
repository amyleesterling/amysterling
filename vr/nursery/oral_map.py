"""Bake the oral tissue microrelief and colour. NumPy, SciPy and Pillow."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

rng=np.random.default_rng(9711)
out=Path(__file__).parent/'assets'
n=512
y,x=np.mgrid[0:n,0:n].astype(float)/n

def noise(radius):
    g=gaussian_filter(rng.standard_normal(x.shape),radius,mode='wrap')
    return g/g.std()

def creases(count):
    p=rng.random((count,2))
    points=np.stack([x,y],-1)
    distance=cKDTree(p,boxsize=1.).query(points,k=2)[0]
    return 1-np.exp(-105*np.square((distance[:,:,1]-distance[:,:,0])*count**.5))

# Subsurface colour mottling, capillary loops, and fine longitudinal folds.
bloom=noise(31)
vessels=creases(84)
groove=np.sin(np.pi*2*(14*x+.17*noise(24)+.105*noise(8)))
micro=creases(4100)
grain=noise(.6)
shade=1+.08*bloom+.043*noise(9)+.038*noise(1.6)+.021*grain+.098*(micro-1)+.025*groove
colour=np.stack([shade+.12+.06*vessels,shade-.05+.16*vessels,shade+.06+.09*vessels],-1)*202
Image.fromarray(np.clip(colour,0,255).astype('u1')).save(out/'lining.webp',quality=94,method=6)
height=.46*gaussian_filter(micro,1,mode='wrap')+.27*noise(4)+.13*noise(11)+.038*grain+.18*groove
a,b=np.gradient(height)
normal=np.stack([-b,a,np.ones_like(a)],-1)
normal/=np.linalg.norm(normal,axis=-1)[:,:,None]
Image.fromarray((127.5+127.5*normal).astype('u1')).save(out/'papillae.webp',quality=94,method=6)
