"""Bake both original PBR maps used by the rigged mouths.

Run from this directory with NumPy, Pillow and SciPy. The 2×2 unwrapped
surface atlas uses a single draw for all four tissues, even on Quest.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree

size = 384
out = Path(__file__).resolve().parent / 'assets'
seed = np.random.default_rng(820629)
v, u = np.mgrid[:size, :size].astype('f') / (size - 1)
x = (u - .5) * 2
pi = np.pi
sat = lambda a: np.clip(a, 0, 1)

def field(radius):
    f = gaussian_filter(seed.normal(size=u.shape), radius, mode='wrap')
    return f / f.std()

def cells(count):
    centers = cKDTree(seed.random((count, 2)), boxsize=1.)
    d = centers.query(np.stack([u, v], -1), k=2)[0] * np.sqrt(count)
    return d[:, :, 0], d[:, :, 1] - d[:, :, 0]

def tissue(index):
    fine = field(.65)
    stain = field(14)
    wrinkles = field(3.8)
    capillaries = np.exp(-np.square(cells(36)[1] * 22))
    red = capillaries * (.45 + .39 * sat(stain))
    base = .93 + .029 * stain + .02 * wrinkles + .014 * fine
    bumps = .12 * wrinkles + .031 * fine + .19 * stain
    if index == 0:  # palate, with chevron-shaped rugae and central raphe
        axis = np.abs(x + field(36) * .016)
        rugae = np.sin(2*pi*(13*v - 1.74*axis + .046*stain))
        roll = np.clip((rugae+.75)*.57, 0, 1)**2 * sat(8*axis)
        seam = np.exp(-np.square(17*axis))
        base += .124*roll + .055*seam - .038
        bumps += 1.31*roll + 1.55*seam
    elif index == 1:  # gums and elastic corner of the cheek
        folds = np.sin(2*pi*(13*u + .28*np.sin(v*3*pi)+.096*stain))
        sill = np.sin(2*pi*(4*v + .08*stain))
        base += .042*folds + .04*sill
        bumps += .52*folds + .65*sill
    elif index == 2:  # papillae become finer toward the tip
        pits, edges = cells(3176)
        buds = np.exp(-np.square(pits*1.96)) * sat(9*edges)
        midline = np.exp(-np.square(13*(x+.018*stain))) * sat(2.1-2.2*v)
        base += .127*buds - .107*midline - .034
        bumps += .66*buds - 1.03*midline
        red *= .67
    else:  # root to tip, fine longitudinal enamel fluting
        flute = np.sin(2*pi*(13*u + .054*stain))
        base = .758+.225*sat(v*2.3)+.018*flute+.009*fine+.019*stain
        bumps = .29*flute+.051*wrinkles+.014*fine
        red = .57*sat(.7-v*1.9)
    colour = np.stack([base, base-.104*red, base-.086*red], -1)
    dy, dx = np.gradient(bumps)
    normal = np.stack([-dx, -dy, np.ones_like(dx)], -1)
    normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
    return colour, .5+.5*normal

def bake():
    patches = [tissue(i) for i in range(4)]
    for idx, name in enumerate(['oral-colour', 'oral-relief']):
        square = np.vstack([np.hstack([patches[i][idx], patches[i+1][idx]])
                            for i in [0, 2]])
        pixels = np.rint(sat(square[::-1])*255).astype('uint8')
        Image.fromarray(pixels).save(out/(name+'.webp'), quality=93, method=6)

if __name__ == '__main__':
    bake()
