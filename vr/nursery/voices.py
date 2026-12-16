"""Rebuild the zoo's imagined calls with NumPy, SciPy and ffmpeg.

The voiced component and the breath pass through bands that move with the
gape. These are designed for the animation, not measured animal sounds.
"""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.interpolate import PchipInterpolator

RATE = 44100
DEST = Path(__file__).parent / 'assets' / 'calls'


def unit(x):
    return x / (1e-9 + np.sqrt(np.mean(x**2)))


def band(x, a, b):
    return unit(sosfilt(butter(3, [a,b], fs=RATE, btype='bandpass', output='sos'),x))


def contour(t, *nodes):
    a, b = np.array(nodes).reshape(-1,2).T
    return PchipInterpolator(a,b)(np.clip(t,a[0],a[-1]))


def tract(signal, frequency, width):
    r = np.exp(-np.pi * width / RATE)
    q = 2*r*np.cos(2*np.pi*frequency/RATE)
    y = np.zeros_like(signal)
    for i in range(2,len(signal)):
        y[i] = signal[i] + q[i]*y[i-1] - r*r*y[i-2]
    return unit(y)


def write(key,x,peak=.86):
    # Small diffuse tail with no delayed repeat of the attack.
    t = np.arange(len(x))/RATE
    rng = np.random.default_rng(1)
    room = band(rng.normal(size=len(t)),180,3200)*np.exp(-7*t)*(t>.034)
    reflected = fftconvolve(x,room)[:len(t)]
    y = x + .151*unit(reflected)*np.std(x)
    y *= contour(t,0,0,.013,1,t[-1]-.078,1,t[-1],0)
    y *= peak/np.max(abs(y))
    print(key,len(t)/RATE,round(20*np.log10(np.std(y)),2),'dB RMS')
    if not np.isfinite(y).all():
        raise ValueError(key)
    DEST.mkdir(exist_ok=True)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(RATE),
                    '-ac','1','-i','-','-b:a','128k',str(DEST/(key+'.mp3'))],
                   input=y.astype('<f4').tobytes(),check=True)


def bellow(key,duration,pitch,level,seed,roughness,scale):
    t = np.arange(round(duration*RATE))/RATE
    rng = np.random.default_rng(seed)
    noise = lambda lo,hi: band(rng.normal(size=len(t)),lo,hi)
    u = t/duration
    shape = np.maximum(0.,contour(u,*level))
    air = contour(u,0,0,.04,.81,.11,.21,.21,0,.55,.035,.86,.48,.97,0)
    frequency = contour(u,*pitch) * (1 + .025*noise(4,14)+.032*roughness*noise(18,74))
    ph = np.cumsum(frequency)/RATE
    # Two mildly detuned pulse trains. A slight subharmonic and irregular
    # airflow give the low call some weight on small loudspeakers.
    def flutter(p, duty):
        span = (p%1.)/duty
        flow = np.where(span<1,np.sin(np.pi*span)**2,0.)
        return unit(np.diff(flow,prepend=0.))
    q = np.cumsum(frequency*(.49+.041*noise(3,13)))/RATE
    voiced = flutter(ph,.37)+.37*roughness*flutter(q,.315)
    voiced = voiced*(1+.24*roughness*noise(5,23))+.168*roughness*noise(150,2800)
    gap = np.sqrt(shape)
    chest = band(.78*voiced+.18*noise(50,120),42,174)
    f1 = tract(voiced,(114+157*gap)*scale,83)
    f2 = tract(voiced,(322+185*gap)*scale,139)
    f3 = tract(voiced,(654+398*gap)*scale,224)
    upper = tract(voiced,(1189+530*gap)*scale,496)
    presence = chest*.57+1.02*f1+.72*f2+.39*f3+.17*upper
    breath = noise(105,519)+.56*noise(427,1570)+.29*noise(1460,3550)
    y = presence*shape+.33*air*breath
    y += roughness*(.17*noise(184,750)+.091*noise(1190,2900))*shape
    write(key,band(np.tanh(y*.61),35,7300))


def chick(key,duration,steps,seed):
    t = np.arange(round(duration*RATE))/RATE
    rng = np.random.default_rng(seed)
    noise = lambda lo,hi: band(rng.normal(size=len(t)),lo,hi)
    y = np.zeros_like(t)
    for at,span,a,b,c,weight in steps:
        u = np.clip((t-at)/span,0,1)
        f = contour(u,0,.77*a,.14,a,.4,b,.84,c,1,c*.81)
        f *= 1+.014*noise(11,32)+.036*np.sin(2*np.pi*(19*u+6)*u*span)
        p = 2*np.pi*np.cumsum(f)/RATE
        env = contour(u,0,0,.07,.47,.2,1,.39,.85,.61,.73,.89,.13,1,0)
        tone = np.sin(p+.07*noise(100,260))+.41*np.sin(2*p+.6)+.15*np.sin(3*p)
        # A soft croaky onset at half frequency beneath the brighter whistle.
        tone += .36*(1-u)*np.sin(p*.502)+.078*noise(1760,4500)
        throat = noise(780,2570)*(.28*np.exp(-11*u)+.061)
        y += weight*env*(tone+throat)*(1+.08*noise(9,40))
    write(key,np.tanh(y*1.07),.82)


if __name__=='__main__':
    # Greet is 1.73 s at the forest nest. The open beach call is longer.
    bellow('greet',1.73,[0,43,.21,69,.33,94,.47,82,.71,58,.92,39],
           [0,0,.061,.02,.19,.54,.31,1,.47,.83,.55,.68,.67,.57,.9,.06,.982,0],34,.96,1.02)
    bellow('amber',2.32,[0,48,.14,63,.27,81,.45,79,.56,53,.68,65,.86,40,.99,32],
           [0,0,.055,.01,.16,.43,.29,1,.41,.84,.56,.61,.65,.74,.8,.431,.92,.05,1,0],39,1.21,.96)
    bellow('croon',1.49,[0,45,.25,73,.52,64,.87,38],
           [0,0,.13,.04,.26,.71,.48,.96,.63,.54,.84,.26,.985,0],1,.62,.78)
    chick('cinnamon',.64,[(0,.203,595,997,644,.9),(.225,.352,711,1250,617,1)],32)
    chick('pepper',.56,[(0,.412,497,921,435,1),(.375,.134,572,718,480,.53)],61)
    chick('honey',.6,[(0,.164,853,1351,1071,.9),(.211,.132,1035,1477,1086,.74),
                     (.381,.181,728,1329,922,.8)],72)
