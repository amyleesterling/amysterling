"""Synthesize tileable feather detail in quill coordinates. NumPy and Pillow."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image


def smooth(t, a, b):
    x = np.clip((t-a)/(b-a), 0, 1)
    return x*x*(3-2*x)


def mix(start, end, f):
    start, end = np.array(start, np.float32), np.array(end, np.float32)
    return start+(end-start)*f[..., None]


def tile(j, rng):
    """Signed width across vane and length along rachis, with an atlas gutter."""
    x, y = np.meshgrid((np.arange(512, dtype='f')-255.5)/243, (np.arange(1024, dtype='f')-14)/995)
    flight = j < 4
    down = j == 6
    muscle = j == 7
    a = np.abs(x)
    u = np.clip(y, 0, 1)
    # A noisy, arced family of barbs. Clumps near the root are looser
    # and longer. Each side of the rachis has its own spacing.
    flow = (.12+.065*(1-u)) if flight else (.31-.11*u)
    curve = a*(1-.38*a+.14*a**2)
    seed = (j+1)*2.1
    d = y-curve*flow*(1+.14*np.sin(9*y+seed)+.07*x)
    d += .0018*np.cos(52*y+seed+6*x)*a+.003*np.sin(23*x-6*y)*a*a
    if down:
        d += .015*np.sin(x*8+14*y)*a
    index = np.clip(((d+.33)*384).astype(int), 0, 638)
    comb = rng.normal(0, 1, 640).astype('f')
    strands = comb[index]
    depth = .41*np.sin(d*1377)+.24*np.sin(d*1019+np.sign(x))+.18*np.cos(d*471)
    depth += .4*strands+.19*np.sin(d*256)*a+.14*rng.normal(0, 1, d.shape)
    scratches = np.sin(147*d)*np.sin(79*d+seed)
    # A few vanes part towards the edge, and the down at the base is
    # frayed. The actual wing outline is in the 3D surface.
    edge = .97 if flight else .94
    erosion = .009*depth*(2-u)+.006*scratches
    if down:
        erosion *= 2.5
    mask = edge - erosion - (1-smooth(u, .05, .35))*.12
    if not muscle:
        for side in [-1, 1]:
            for f in rng.uniform(.13, .89, 13 if flight else 8):
                reach = rng.uniform(.08, .56) if flight else rng.uniform(.06, .35)
                cut = np.abs(d-f)
                width = rng.uniform(.0014, .008)*smooth(side*x, .94-reach, 1)
                mask -= np.where(cut < width, 1., 0.)
    shaft_width = .018+.046*(1-u)**.67
    if not flight:
        shaft_width *= .69
    pin = a/shaft_width
    calamus = (1-smooth(pin, .15, 1.23))*(1-smooth(u, .72, .985))
    shaft = .83*calamus+.23*np.exp(-((pin-.18)/.29)**2)
    barbs = 1.4*depth*(1-.8*calamus)
    filigree = np.cos(d*59+seed)*a**2
    occ = (1-.22*(1-smooth(u, .04, .74))-.135*a**3-.095*np.exp(-((pin-1.12)/.56)**2))
    occ += .086*barbs+.052*filigree+.010*np.sin(42*d)*x
    # Smoother colour and finer fibres around the carpal mounds.
    if muscle:
        occ = .9+.017*depth
        shaft *= 0
    alpha = np.full(y.shape, 255) if muscle else 255*smooth(mask-a, -.014, .008)
    images = []
    for warm in [True, False]:
        base = (232, 165, 121) if warm else (149, 126, 210)
        body = (255, 242, 222) if warm else (238, 239, 255)
        outer = (255, 156, 151) if warm else (178, 132, 248)
        ink = (255, 252, 217) if warm else (246, 245, 255)
        color = mix(base, body, smooth(u+.17*curve, -.17, .64))
        if flight:
            halo = (255, 206, 139) if warm else (163, 191, 250)
            color = mix(color, halo, .81*smooth(u+.05*a+.008*depth,.22,.72))
        wash = smooth(u+.055*a+.013*depth, .58, 1.02)
        wash *= (.99-.061*j) if flight else .19
        color = mix(color, outer, wash)
        # Pearl edging, a quill glint and soft occlusion below each row.
        rim = smooth(u-.066*(1-a)+.009*scratches, .931, .982)
        color = mix(color*occ[..., None], ink, np.maximum(.46*rim, .97*shaft))
        images.append(np.dstack((color, alpha)))
    height = .36*depth+.05*scratches+.34*filigree+8.1*calamus
    if muscle:
        height = .09*depth
    dy, dx = np.gradient(height)
    normal = np.dstack((-.51*dx, -.33*dy, np.ones_like(dx)))
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    images.append((normal+1)*127.5)
    return [np.clip(img, 0, 255).astype('uint8') for img in images]


def silk(destination):
    rng = np.random.default_rng(8601)
    y, x = np.mgrid[0:512, 0:256]
    comb = x+2*np.sin(11*y/512+x*.081)+3*np.cos(7*y/512-x*.043)
    thread = .26*np.sin(comb*2.11)+.39*np.sin(comb*1.53)+.42*np.sin(comb*.47)
    thread += .72*np.cos(comb*.161)+.21*rng.normal(size=x.shape)
    fiber = np.clip(220+38*thread, 0, 255).astype('uint8')
    Image.fromarray(fiber).convert('RGB').save(destination/'tress.webp', quality=94)

def main(destination):
    rng = np.random.default_rng(4739)
    destination.mkdir(exist_ok=True)
    silk(destination)
    atlas = [Image.new(mode, (2048, 2048)) for mode in ['RGBA', 'RGBA', 'RGB']]
    for i in range(8):
        for image, data in zip(atlas, tile(i, rng)):
            image.paste(Image.fromarray(data), ((i % 4)*512, (i // 4)*1024))
    for image, name in zip(atlas, ['dawn', 'dusk', 'relief']):
        image.save(destination/(name+'.webp'), quality=91 if name != 'relief' else 84, method=5)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
