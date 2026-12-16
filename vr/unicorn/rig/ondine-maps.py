"""Generate the scales, caustic fluting, fin rays and relief for Ondine."""
from pathlib import Path
import numpy as np
from PIL import Image
from sys import argv

folder = Path(argv[1])
folder.mkdir(parents=True,exist_ok=True)
pi = np.pi
sin,cos = np.sin,np.cos

def smooth(t, a, b):
    v = np.clip((t-a)/(b-a),0,1)
    return v*v*(3-2*v)

def mix(a,b,f):
    a,b=np.asarray(a,'f'),np.asarray(b,'f')
    return a+(b-a)*f[...,None]

def save(name,array):
    Image.fromarray(np.clip(array,0,255).astype('u1')).save(folder/(name+'.webp'),quality=95,method=5)

def relief(name,values,strength):
    dy,dx=np.gradient(values)
    n=np.dstack((-dx*strength,-dy*strength,np.ones_like(dx)))
    n/=np.linalg.norm(n,axis=2,keepdims=True)
    save(name,(n+1)*127.5)

def scales():
    # The seam runs through the pale belly. The radius and spacing of
    # each ring decrease towards the last vertebra at the fluke.
    u,v=np.meshgrid(np.arange(2048,dtype='f')/2047,np.arange(1536,dtype='f')/1536)
    a=v*2*pi
    belly=smooth(cos(a),-.14,1)
    sky=smooth(-cos(a),.08,1)
    around=v*22
    rows=31*u+15*u**3+.28*cos(a)
    owner=np.floor(rows-1)
    def lateral(n):
        return (around+n*.5+.5)%1-.5
    # Evaluate a series of overlapping rounded shingles and find the
    # foremost trailing margin at this texel.
    for _ in range(2):
        x=lateral(owner)
        end=1.13*np.sqrt(1-(x/.59)**2)
        owner+=(rows-owner>end)
    x=lateral(owner)
    edge=owner+1.13*np.sqrt(1-(x/.59)**2)-rows
    tip=np.exp(-(edge/.074)**2)
    root=np.exp(-((edge-.12)/.078)**2)
    iden=np.floor(around+owner*.5+.5)%22
    rand=sin(1.783*iden+5.198*owner)*cos(2.646*owner-2.043*iden)
    # Pink nacre at the chest, an azure back and a milky belly.
    dye=u+.04*rand+.07*cos(a)
    pearl=mix([232,191,199],[246,203,224],smooth(dye,.01,.16))
    body=mix(pearl,[76,224,219],smooth(dye,.06,.43))
    body=mix(body,[19,160,208],smooth(dye,.4,.86))
    body=mix(body,[118,232,237],smooth(dye,.78,1.03)*.42)
    body=mix(body,[90,89,192],.44*sky*smooth(u,.05,.34))
    body=mix(body,[255,239,219],.64*belly)
    glow=(.5+.5*sin(39*u-4*cos(a)+2.5*sin(a*2.0)))**3
    body=mix(body,[201,162,248],glow*(.102+.22*sky))
    iridescence=.33*(.5+.5*rand)**3*smooth(u,0,.5)
    body=mix(body,[158,255,244],iridescence)
    fine=sin(2*pi*(rows*11+1.1*x*x+.2*sin(a*17)))+cos(85*edge)
    shadow=(.99-.29*root-.18*(2*x)**4+.088*rand+.014*fine+.061*sin(edge*5))
    base=mix(body*shadow[...,None],[255,226,182],.53*tip)
    glint=np.exp(-((x-.27-.05*rand)/.115)**2-((edge-.203)/.123)**2)
    base=mix(base,[255,255,255],glint*(.43+.32*rand))
    amount=smooth(u,-.044,.111)
    base=mix([222,198,199],base,amount)
    save('Opaline',base)
    h=(.71*tip-.37*root+.32*cos(edge*3.2)-.64*x*x+.025*fine)*amount
    relief('PearlRelief',h,2.43)
    rough=.304-.132*glint+.06*root+.041*rand
    metal=.11+.21*smooth(u,.02,.54)+.145*tip
    save('ScaleFinish',255*np.dstack((np.ones_like(x),rough,metal)))

def fins():
    # A thin film in the channels between the rays. Coordinates point
    # from the base to the scalloped edge and across the fan.
    u,v=np.meshgrid(np.arange(1536,dtype='f')/1535,np.arange(1024,dtype='f')/1023)
    flow=v+.031*sin(9*u+v*6)+.024*sin(13*v+3*u)+.052*sin(u*3.9)
    wide=sin(9*flow+3.3*u+.42*cos(11*u-8*v))
    stria=sin(2*pi*flow*59)+.73*sin(2*pi*(137*flow-u))+.55*cos(2*pi*(89*flow+2*u))
    veins=(v+.012*sin(2*pi*u+v*6)+.004*sin(u*11+v*5))*14
    rays=np.exp(-((veins-np.round(veins))/.123)**2)
    branch=np.exp(-((veins*3+u*.4-np.round(veins*3+u*.4))/.22)**2)
    silk=sin(7*flow+5*u+.43*sin(u*6)+.27*cos(u*10-v*5))
    base=mix([143,131,229],[252,162,221],.5+.5*silk)
    base=mix(base,[78,236,251],smooth(wide,-.6,.91)*(.49+.39*sin(3*u)))
    base=mix(base,[255,195,204],1-smooth(u,0,.25))
    gleam=.177*rays+.057*stria+.33*branch**3*glint_pattern(u,v)
    base*= (.934+.041*cos(veins*3.65)+.035*cos(47*u+12*v))[...,None]
    base=mix(base,[255,246,233],gleam)
    # Interference glints and fine pearl flecks in each ray channel.
    grain=np.random.default_rng(37).random(u.shape,dtype=np.float32)
    stars=smooth(grain,.992,.999)*smooth(glint_pattern(u,v),.36,.9)
    base=mix(base,[255,254,232],.72*stars)
    film=.664+.146*rays+.043*stria+.129*(1-smooth(u,0,.3))+.079*wide
    save('SilkenVeins',np.dstack((base,255*film)))
    relief('FinRelief',.98*rays+.16*branch+.063*stria,1.12)

def glint_pattern(u,v):
    return (.5+.5*sin(103*u+29*v+sin(u*200+v*105)))**3

if __name__=='__main__':
    scales()
    fins()
