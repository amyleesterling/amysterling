"""Make the repeating surface data used by the pond and coastal shallows.

Python 3 with NumPy and ffmpeg. No photographs or painted reflections are
baked in. R/G are signed slopes, B is a small-scale crest breakup mask.
"""
from pathlib import Path
import subprocess
import numpy as np

def slopes(n=512):
    fft=np.fft
    rng=np.random.default_rng(211)
    x,y=np.meshgrid(fft.fftfreq(n)*n,fft.fftfreq(n)*n)
    k=np.sqrt(x*x+y*y)
    k[0,0]=1
    # A directional wind spectrum. Cut off gravity waves larger than the
    # tile, and capillary waves finer than the texture can reproduce.
    wind=(.89*y+.455*x)/k
    energy=np.exp(-(6.4/k)**2-(k/107)**2)*(.054+wind**4)/k**4.21
    h=fft.fft2(rng.normal(size=k.shape))*np.sqrt(energy)
    h[0,0]=0
    def channel(d):
        v=fft.ifft2(d).real
        return .5+.183*v/v.std()
    foam=fft.fft2(rng.normal(size=k.shape))
    fb=channel(foam*np.exp(-(3.4/k)**2-(k/166)**2)/k**1.11)
    return (np.clip(np.stack([channel(1j*x*h),channel(1j*y*h),fb],axis=2),0,1)*255+.5).astype('uint8')

if __name__=='__main__':
    p=Path(__file__).with_name('assets')/'currents.webp'
    a=slopes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-s','512x512',
         '-pixel_format','rgb24','-i','pipe:0','-frames:v','1','-c:v','libwebp',
         '-lossless','1','-compression_level','5',str(p)],input=a.tobytes(),check=True)
