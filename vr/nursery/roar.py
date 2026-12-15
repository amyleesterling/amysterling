"""Synthesize Cobalt's imaginary call. Run with NumPy, SciPy and ffmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.interpolate import PchipInterpolator

def roar():
    rate=44100
    n=round(rate*4.2)
    t=np.arange(n)/rate
    rng=np.random.default_rng(4120)
    def shape(*values):
        x,y=np.reshape(values,(-1,2)).T
        return PchipInterpolator(x,y)(np.clip(t,x[0],x[-1]))
    def norm(y):
        return y/np.sqrt(np.mean(y*y)+1e-12)
    def band(source,lo,hi):
        return norm(sosfilt(butter(3,(lo,hi),fs=rate,btype='bandpass',output='sos'),source))
    def noise(low,high):
        return band(rng.normal(size=n),low,high)

    # The intake starts on the approach. The two calls crest at beach times
    # 34.85 and 35.83. Slow, irregular pulses drop down into a rolling growl.
    breath=shape(0,0,.18,.2,.41,1,.53,.6,.64,0)
    jaw=shape(0,0,.48,.06,.63,.29,.94,1,1.28,.93,1.66,.53,1.97,.88,
              2.24,.78,2.68,.31,3.06,.09,3.28,0)
    pulse=shape(0,0,.42,0,.65,.55,.91,1,1.4,.89,1.68,.59,1.93,.94,2.15,.89,
                2.43,.54,2.81,.37,3.13,.018,3.32,0)
    rumble=shape(0,0,.12,.28,.45,.54,.63,.92,1.06,.73,1.62,.99,2.14,.79,
                 2.68,.74,3.06,.45,3.38,.08,3.57,0)
    pitch=shape(0,29,.44,34,.68,57,.9,73,1.22,62,1.6,41,1.88,61,
                2.13,57,2.42,43,2.89,31,3.26,25)
    f=pitch*(1+.036*noise(3,11)+.067*noise(16,47))
    phase=np.cumsum(f)/rate
    flutter=.76+.18*noise(3,21)+.12*noise(30,63)
    # Paired vibrating membranes periodically fall out of phase and lock
    # into a subharmonic. Filter that uneven airflow through throat and mouth.
    def growl(u):
        a=(u%1.)/.47
        pressure=np.where(a<1.,np.sin(np.pi*a)**2,.0)
        return norm(np.diff(pressure,prepend=0.))
    secondary=np.cumsum(.49*f*(1+.16*noise(6,37)))/rate
    source=growl(phase)+.64*growl(secondary)+.32*noise(70,3300)
    source*=flutter
    def formant(hz,width):
        # Time-varying damped resonator.
        z=np.zeros(n)
        r=np.exp(-np.pi*width/rate)
        a=2*r*np.cos(2*np.pi*hz/rate)
        for i in range(2,n):z[i]=source[i]+a[i]*z[i-1]-r*r*z[i-2]
        return norm(z)
    low=band(.63*growl(secondary)+.36*noise(35,125),33,164)
    voice=formant(103+95*jaw,74)+.78*formant(292+217*jaw,135)
    voice+=.46*formant(547+330*jaw,188)+.28*formant(1007+520*jaw,337)
    voice+=.2*formant(1810+475*jaw,451)
    rasp=noise(320,1060)+.48*noise(1270,3100)+.17*noise(2900,6000)
    dry=.83*rumble*low+1.19*voice*pulse+(.33*pulse*flutter+.26*breath)*rasp
    dry+=.34*noise(67,261)*rumble+.28*breath*noise(183,533)
    dry=np.tanh(dry*.44)
    # Reflections off the far headlands. Delay only the diffuse tail.
    room=noise(125,2300)*np.exp(-5.38*t)*(t>.085)
    echo=fftconvolve(dry,room)[:n]
    y=band(dry+.19*norm(echo),30,7200)*shape(0,0,.031,1,3.66,1,4.2,0)
    return rate,.84*y/np.max(np.abs(y))

if __name__=='__main__':
    rate,wave=roar()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(rate),
                    '-ac','1','-i','-','-b:a','128k',str(Path(__file__).parent/'assets/cobalt-call.mp3')],
                   input=wave.astype('<f4').tobytes(),check=True)
