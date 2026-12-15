"""Six original, seamlessly circulating scenes for Sophie's Egypt.
Contemporary music for the Egyptian time travel tour.
Rebuild with Python, SciPy and ffmpeg. Uses no sample libraries.
"""
import argparse
import json
import math
import subprocess
import tempfile
import numpy as np
from scipy.signal import butter,sosfilt,oaconvolve,iirpeak,lfilter
from scipy.io.wavfile import write
from pathlib import Path
R=32000
pi=math.pi
s=np.sin
def array(d):return np.arange(int(R*d),dtype='f')/R
def wind(t,lo,hi):
    return sosfilt(butter(2,[lo,hi],'band',fs=R,output='sos'),gen.standard_normal(len(t)).astype('f')).astype('f')
def curve(t,d,attack=.043,release=.16):
    return s(np.clip(t/attack,0,1)*1.571)**2*s(np.clip((d-t)/release,0,1)*1.571)**2
def norm(a):return a/(np.max(np.abs(a))+1e-6)
def place(at,y,pan,velocity):
    i=round((at+gen.normal(0,.004))*R)%len(out)
    vel=velocity*gen.uniform(.91,1.08)
    p=(np.clip(pan+gen.normal(0,.039),-1,1)+1)*pi/4
    both=y[:,None]*np.array([math.cos(p)*vel,math.sin(p)*vel],'f')
    m=min(len(out)-i,len(y))
    out[i:i+m]+=both[:m]
    if len(y)>m:out[:len(y)-m]+=both[m:]
# Body resonances of a small open-backed wooden soundbox, with variable
# contact point, inharmonic stretching and small beating at each pluck.
def string(at,note,v,pan=-.31,life=1.0,damp=False):
    f=hz(note)*gen.uniform(.9986,1.0014)
    d=min(4.3,3.2*(219/f)**.243)*life
    t=array(d);phi=t*(2*pi*f)
    y=np.zeros(len(t),'f');finger=gen.uniform(.134,.249)
    for i in range(1,14):
        if f*i>=10300:break
        gain=s(i*pi*finger)/(i**1.37)*(.75+.26*math.cos(f*i/86.05-2.19))
        if damp:gain*=math.exp(-.211*i)
        a=phi*(i*math.sqrt(1+i**2*.000074))
        env=np.exp(-t/d*(4.68+.36*(i-1)**1.29))
        y+=gain*env*(s(a)+.267*s(a*1.0023))
    y*=1-np.exp(-t*320)
    body=wind(t,380,2310)*np.exp(-t*63)*.109
    y+=body
    for freq,q,strength in [(124,19,.67),(237,11,.52),(464,7,.37),(911,5,.31)]:
        y+=lfilter(*iirpeak(freq,q,fs=R),y)*strength
    place(at,norm(y)*curve(t,d,.0011,.19*life),pan,v*(231/f)**.143)
def reed(at,note,d,v,pan=.241,grace=0,airy=False):
    f=hz(note)*gen.uniform(.998,1.0022)
    d=max(.153,d+gen.uniform(-.029,.029))
    t=array(d+.16)
    vib=gen.uniform(4.5,5.63)
    vibr=s(t*2*pi*vib+.31*s(t*10)+gen.random()*6)*np.clip((t-.18)*2.12,0,1)
    flutter=np.interp(t,np.linspace(0,d+.161,int(20*d)+1),gen.normal(0,.0021,int(20*d)+1))
    bend=grace*curve(t,.108,.011,.07) if grace else 0
    cents=1-.019*np.exp(-t*29)+bend+.0032*vibr+flutter-.009*np.clip((t-d+.053)*6,0,1)**2
    p=np.cumsum(cents)*(2*pi*f/R)
    breath=wind(t,470,6820)
    w=np.interp(t,np.linspace(0,d+.161,int(6*d)+3),gen.uniform(.84,1,int(6*d)+3))+.035*vibr
    y=s(p)+(.098 if airy else .227)*s(2*p+.18)*w+.145*s(p*3+.094)+.038*s(4*p-.422)+.014*s(p*5+.334)
    air=.63*lfilter(*iirpeak(f*1.01,12,fs=R),breath)+.16*breath+.64*lfilter(*iirpeak(1960,9,fs=R),breath)
    y=y*w+.036*breath+(.676 if airy else .391)*air*(.59+2.73*np.exp(-t*19))
    y*=curve(t,d+.16,.058 if not airy else .119,.185 if not airy else .328)
    place(at+.011,norm(y),pan,v*(360/f)**.22)
def frame(at,v,rim=False,pan=.1):
    t=array(.63 if not rim else .27)
    f=gen.uniform(83,87)*(2.37 if rim else 1)
    y=np.zeros_like(t)
    for i,ratio in enumerate([1,1.594,2.131,2.259,2.63,3.144,4.20]):
        phase=2*pi*f*ratio*(t-.00635*np.exp(-62*t))
        y+=s(phase)*np.exp(-t*(8.47+3.94*i)*(1.97 if rim else 1))/(i+1)**.83
    y+=wind(t,860 if rim else 182,5300)*(.971 if rim else .38)*np.exp(-t*56)
    place(at,norm(y)*curve(t,t[-1],.00083,.06),pan,v)
def seed(at,v,pan= .4):
    d=gen.uniform(.051,.137)
    t=array(d)
    y=wind(t,3500,9890)*curve(t,d,d*.54,d*.69)
    for i in range(6):
        tt=t-gen.uniform(.012,.57*d)
        y+=np.where(tt>0,s(tt*gen.uniform(16000,38100))*np.exp(-np.abs(tt)*378),0)*gen.uniform(.12,.67)
    place(at-.032,norm(y),pan,v)
def chime(at,note,v,pan=0):
    t=array(5.433);y=np.zeros_like(t)
    f=hz(note)
    for ratio,g,r in [(1,1,.84),(.9986,.451,1.03),(2.001,.33,1.64),(2.72,.16,2.64),(5.21,.15,3.83),(7.33,.084,8.2)]:
        y+=s(2*pi*f*ratio*t)*np.exp(-r*t)*g
    place(at,norm(y)*curve(t,5.43,.008,.68),pan,v)
def horizon(at,note,d,v,pan=-.08):
    t=array(d)
    y=np.zeros_like(t)
    f=hz(note)
    for ratio,vol in [(1,.629),(.9976,.737),(1.0023,.237),(2,.377),(3.002,.199),(3.998,.1),(6,.054)]:
        y+=vol*s(2*pi*f*ratio*t+.62*s(t*3.131+gen.random()*pi))
    air=wind(t,192,3700)
    y+=lfilter(*iirpeak(2*f,19,fs=R),air)
    place(at,norm(y)*curve(t,d,d*.31,d*.41),pan,v)
def hz(n):return 440*2**((n-69)/12)
def start(seedval,seconds):
    global gen,out
    gen=np.random.default_rng(seedval)
    out=np.zeros((round(R*seconds),2),'f')
def finish(name,rt,amount):
    # Convolve the soundfield on a circle, with crossfeed between ears.
    m=out.mean(1)
    t=array(rt)
    for k in range(2):
        impulse=wind(t,103,5690)*np.exp(-t/rt*7.24)*curve(t,rt,.062,.21)
        impulse*=.95/np.linalg.norm(impulse)
        for delay,level in [(.023,.351),(.0382,-.213),(.069,.22),(.091,-.103),(.118,.137)]:
            impulse[round((delay+gen.random()*.012)*R)]+=level
        wet=oaconvolve(m*.75+.25*out[:,k],impulse)
        wet[:len(impulse)-1]+=wet[len(out):]
        out[:,k]+=amount*wet[:len(out)]
    stereo=sosfilt(butter(2,[46,12300],'band',fs=R,output='sos'),out,axis=0)
    stereo=np.tanh(stereo*.168/np.std(stereo))
    wave = staging / (name+'.wav')
    write(wave,R,np.int16(norm(stereo)*29500))
    encode(name,wave)
    print(name,round(len(out)/R,3),np.std(stereo),flush=True)
# Notation is scale degrees over a G# minor tonal centre. Each tuple gives
# onset and a duration in beats, plus degree. Silences are part of the melody.
steps=[0,2,3,5,7,8,10]
def N(i):return 56+12*(i//7)+steps[i%7]
def phrase(at,b,notes,v=.143,**opt):
    for pos,length,n,*extras in notes:
        reed(at+pos*b,N(n),length*b,v*(.93+.14*gen.random()),grace=extras[0] if extras else 0,**opt)

def market():
    # Morning at the Bread Stalls, 6/8, hand-drum accents with a triplet pickup.
    b=60/94
    start(19412,b*160)
    phrases=[
     [(.635,.237,4),(1,.824,7),(2,.506,8),(2.676,.233,9),(3,.698,8),(4,1.023,7),(5.33,.45,4),(6,.666,3),(6.661,1.02,4)],
     [(.09,1.21,7), (1.68,.267,9),(2,.688,11,-.096),(3.019,.514,9),(3.682,.251,8),(4,1.147,7),(5.66,.203,6),(6,1.43,7)],
     [(0,.947,9), (1.33,.369,8),(2,.451,7),(2.669,.279,4),(3,.862,3),(4,.91,4),(5.328,.506,6),(6,.331,7),(6.396,.879,8)],
     [(.666,.322,8),(1,.995,9,-.127),(2.307,.54,11),(3,.826,9),(4.35,.381,8),(5,1.89,7)],
     [(0,1.36,11), (1.688,.231,10), (2,.883,9), (3,.818,8,-.09),(4,1.028,7),(5.397,.466,8),(6.087,1.233,6)],
     [(.666,.39,4),(1.346,.287,7),(2,1.53,8), (4,.622,7),(4.67,.221,6),(5,.673,4),(6,1.011,7,.093)]]
    for bar in range(40):
        section,j=divmod(bar,8)
        at=bar*4*b
        root,third,fifth,ext=[(0,2,4,8), (0,2,4,7),(-1,1,3,6),(-3,-1,1,4),(-2,0,2,5),(-4,-2,0,3),(-3,0,1,4),(0,2,4,7)][j]
        if section==2 and j<4:root,third,fifth,ext=[(-2,0,2,5),(-1,1,3,6),(0,2,4,7),(1,3,4,8)][j]
        bass=N(root-7)
        string(at,bass,.31,.15,1.04)
        if j!=7:
            string(at+b*2.018,N(fifth-7),.213,.08,.62)
            if j%2==0 and section in [1,3]:string(at+3.654*b,N(root-7),.153,.13,.46)
        patterns=[
          [(0,0),(.665,2),(1.317,1),(1.659,3),(2.336,2),(2.666,1),(3.34,2)],
          [(0,0),(.35,1),(.662,2),(1.662,1),(2,2),(2.68,3),(3.342,2),(3.69,1)],
          [(0,0),(.657,1),(1.017,2),(2.013,1),(2.657,2),(3,3)],
          [(.004,0),(.351,1),(.682,2),(1.333,3),(2,2),(3.311,1)]]
        for pos,idx in patterns[(bar+section)%4]:
            v=(.19 if idx!=3 else .149)*(.78 if section==2 and j<4 else 1)
            string(at+b*pos,N([root,third,fifth,ext][idx]),v,-.42,.94 if not section==2 else 1.12)
        if section!=2 or j>=3:
            for pos,v in [(0,.321),(1.633,.126),(2,.229),(3.668,.141)]:
                if j==7 and pos>2:continue
                frame(at+pos*b,v*.84,pos%1>.3)
            for p in [1,2.668,3] if j%2 else [1,3]:
                frame(at+p*b,.106,True,-.14)
        if (bar>0 and bar<39) and not (section==2 and j<2):
            for i in range(12):
                if i%3==1 and gen.random()<.59:continue
                seed(at+b*(i/3+.035),.071 if i%3==0 else .038)
        if j%2==0:
            code=[[-1,0,2,1],[0,2,4,3],[-1,-1,5,1],[4,5,2,3],[0,2,5,-1]][section][j//2]
            if code>=0:phrase(at,b,phrases[code],.129,pan=.294)
        if (j in [1,5] and section!=2) or section==2 and j<4:
            for k,n in enumerate([ext,fifth,third,fifth]):
                string(at+(2+k/3)*b,N(n+7),.096,.339,.76)
        if j==0 or j==6 and section==2:chime(at,N(fifth+7),.097,.265)
    finish('market',1.59,.281)
def palace():
    # Sun on the Throne, four-beat stately processional, answering reed phrases.
    b=60/72
    start(2842,144*b)
    calls=[
     [(0,2.273,7,-.08),(2.484,.351,8),(3,.672,9),(4,2.771,11,-.151)],
     [(0,1.307,9),(1.5,.37,8),(2,1.13,7),(3.421,.27,6),(4,1.98,4),(6.49,.56,6)],
     [(.56,1.36,4),(2,2.01,7,-.093),(4.363,.368,9),(5,1.167,8),(6.5,.32,6),(7,.739,4)],
     [(0,1.83,9,.055),(2.023,1.677,11),(4,1.17,12),(5.494,.301,11),(6,1.48,9)],
     [(0,1.39,11),(1.63,.275,12),(2,1.319,11),(4,1.103,9),(5.5,.397,8),(6,1.452,7)],
     [(.549,.387,9),(1,.521,8),(2,1.697,7),(4,.864,4),(5,2.675,7,-.141)]]
    for j in range(36):
        at=j*4*b
        r,k,h,l=[(0,2,4,8),(-2,0,2,5),(-1,1,3,6),(-3,0,1,4),(0,2,4,7),(-4,-2,0,3),(-2,0,2,5),(-3,-1,1,4)][j%8]
        if j>=32:r,k,h,l=[(-2,0,2,5),(-1,1,3,6),(-3,0,1,4),(0,2,4,7)][j-32]
        string(at,N(r-7),.308,-.019,1.35)
        horizon(at-b,N(r-7),6.42*b,.121,.184)
        horizon(at-.62*b,N(h-7),4.44*b,.072,-.22)
        for pos,n in [(0,r),(.38,k),(.77,h),(1.5,l),(2,h),(2.722,k),(3,h)] if j%2==0 else [(0,r),(.56,h),(.981,l),(1.46,h),(2.53,k),(3.018,r)]:
            string(at+b*pos,N(n),.185,-.341,1.28)
        if j%4==0 or j in [30,33,35]:
            notes=[r,k,h,l,r+7,k+7,h+7]
            if j%8==4:notes.reverse()
            for m,n in enumerate(notes):string(at+.063*m,N(n),.119,.45,1.39)
            chime(at+.38,N(h+7),.067,.351)
        if j%2==0:
            code=[-1,0,1,2, 3,4,0,1, -1,2,-1,3, 0,1,3,4, 5,-1][j//2]
            if code>=0:phrase(at,b,calls[code],.123,pan=.284)
            if code in [-1,4]:
                for pos,n,v in [(0,4,.15),(.768,7,.09),(1.527,8,.107),(2,9,.112),(3.03,11,.164),(4.492,9,.091),(4.983,8,.159),(5.967,7,.125)]:
                    string(at+pos*b,N(n),v,.273,1.07)
        if j<34 and (j<16 or j>19):
            frame(at,.31)
            frame(at+b*2,.164)
            if j%2:frame(at+b*3.479,.128)
            for offset in [1,1.533,3,3.75]:
                seed(at+b*offset,.039,.43)
                if offset==3 or j%4==3 and offset>1:frame(at+b*offset,.069,True,-.29)
    finish('palace',3.24,.477)

def pyramid():
    # A Thread of Light, quiet five-beat phrases and long-room reflections.
    b=60/56
    start(3182,b*120)
    for j in range(24):
        at=5*j*b
        r,h,k=[(0,4,8),(0,4,9),(-2,2,7),(-2,2,5),(-4,0,6),(-1,3,6),(-3,1,4),(-3,1,7)][j%8]
        horizon(at-2.3*b,N(r-7),10.339*b,.123,-.122)
        horizon(at-b,N(h-7),7.73*b,.149,.234)
        if j%4==0:chime(at,N(h),.131,-.171)
        if j%3!=1:
            for pos,n,vel in [(0,r-7,.16),(.236,r,.125),(2.42,h,.076),(3.091,k,.13)]:
                string(at+b*pos,N(n),vel,.35 if j%4==0 else -.32,1.68,True)
        if j%2==0:
            notes=[[(.555,2.606,4),(3.379,2.924,7,-.091)],[(.846,2.258,9),(3.113,1.056,8),(4.554,2.32,7)],[(1,3.531,6),(5.166,1.92,4)]][j//2%3]
            if j not in [0,8,12,22]:phrase(at,b,notes,.069,pan=.15,airy=True)
        if j%4==2 or j==7:
            for i,n in enumerate([h,k,h+7]):
                chime(at+b*(.81+i*1.78),N(n),.059,.43-.419*i)
        if j%8==0:
            for i,n in enumerate([4,7,9,8,7]):
                string(at+5.83*b+i*.411,N(n),.077,.125,1.47)
    finish('pyramid',5.61,.644)
def sphinx():
    # Lion of the Horizon, a gentle three-beat sway and a spare circling refrain.
    b=60/68
    start(4731,b*132)
    calls=[
     [(.437,.451,7),(1,1.25,8),(2.552,.373,9),(3,1.217,11,-.09),(4.523,.231,9),(5,.82,8),(6,2.715,7)],
     [(0,2.31,9,-.11),(2.687,.248,8),(3,1.39,7),(4.62,.296,4),(5,.793,3),(6,2.351,4),(9,.958,6),(10,1.531,7)],
     [(0,2.21,7),(2.51,.379,9),(3,2.122,8),(5.5,.291,7),(6.05,1.172,6),(7.492,2.422,4)],
     [(0,2.071,11),(2.466,.281,12),(3,1.536,11,.083),(4.995,.74,9),(6,1.743,7),(8.064,.712,8),(9,1.824,9)]]
    for j in range(44):
        at=3*b*j
        r,k,h=[(0,2,4),(-1,1,3),(-2,0,2),(-3,-1,1),(-4,-2,0),(-2,0,2),(-1,1,3),(0,2,4)][j%8]
        if j>=40:r,k,h=[(-2,0,2),(-1,1,3),(-3,-1,1),(0,2,4)][j-40]
        horizon(at-b,N(r-7),5.7*b,.129,0)
        if j%4==0:
            code=[0,1,0,2,-1,3,1,2,0,3,-1][j//4]
            if code>=0:phrase(at,b,calls[code],.136,airy=True)
            chime(at,N(h+7),.076,-.273)
            horizon(at-2*b,N(0),10*b,.064,.236)
        for m,(pos,n) in enumerate([(0,r-7),(.454,h-7),(1,r),(1.528,k),(2.047,h),(2.487,k)]):
            if j%4==3 and m>3:break
            string(at+b*pos,N(n),.218 if m==0 else .139,-.32,1.34)
        if j%2==0:
            for i,n in enumerate([h,h+3,k+7,r+7,h]):
                string(at+b*(.723+i*.754),N(n),.115,.421,1.12)
        if 3<j<39 and not 16<=j<20:
            frame(at,.16)
            for p in [1,1.346,2.5]:seed(at+p*b,.038,.38)
    finish('sphinx',2.94,.479)



def garden():
    # Shade of the Vines. Five 8-bar breaths in 3/4, two answering harps,
    # a few distant low reed calls and occasional ceramic harmonics.
    b=60/48
    start(346292,120*b)
    song=[
     [(0,1.58,7,-.046),(2.15,.64,8),(3,1.71,9),(5,.43,8),(6.1,2.63,7)],
     [(.04,.85,4),(1.46,2.16,6),(4.05,.577,8),(5,.51,7),(5.96,3.55,4)],
     [(0,1.23,4),(1.52,2.02,7,-.073),(4.16,.478,9),(4.85,1.47,8),(6.98,2.58,6)],
     [(.15,1.67,9),(2.15,.65,11),(3.28,2.27,9),(5.95,1.106,8),(7.5,2.691,7,-.038)],
     [(.041,2.48,2),(3,2.39,4),(6.17,.97,6),(7.641,2.79,7)]
    ]
    for i in range(40):
        row=i%8
        section=i//8
        at=i*3*b
        root,third,fifth,extra=[(0,2,4,8),(0,2,4,6),(-2,0,2,4),(-2,0,2,5),(-4,-2,0,6),(-1,1,3,4),(-3,0,1,4),(-3,-1,1,6)][row]
        if section in [2,3] and row<4:
            root,third,fifth,extra=[(-2,0,2,5),(-4,-2,0,6),(0,2,4,9),(0,2,4,7)][row]
        if i==39:root,third,fifth,extra=0,2,4,8
        if i%2==0:
            horizon(at-.865,N(root-7),7.44*b,.131,-.183)
            horizon(at-1.68,N(fifth-7),8.57*b,.079,.279)
        if i%4==0:
            code=[-1,1,0,-1,3,4,2,1,0,4][i//4]
            if code>=0:
                phrase(at+.28,b,song[code],v=.072 if section<3 else .086,pan=.151,airy=True)
        string(at,N(root-7),.208,-.246,1.72,True)
        for offset,n,v in [(0,root,.125),(.477,third,.131),(1.02,fifth,.145),(1.533,extra,.116),(2.021,fifth,.103),(2.476,third,.079)]:
            if i%3==2 and offset==2.476:continue
            if section==4 and offset>1.47:continue
            string(at+b*offset,N(n),v,-.467,1.629,True)
        if i in (1,5,10,14,19,24,28,32,35):chime(at+b*.945,N(fifth+7),.038,.8)
        if i%4==0 or row in (3,7) and section<4:
            for j,n in enumerate([extra+7,third+7,fifth+7,extra,third+7,root+7]):
                string(at+b*(1.55+.211*j),N(n),.069-.0058*j,.51,1.52,True)
        elif section in [0,1,3]:
            for offset,n in [(.486,root+7),(1.487,fifth+7),(1.985,third+7)]:
                string(at+b*offset,N(n),.068,.59,1.67)
    finish('garden',4.139,.534)

def wood(at,v,pan=.289,muted=True):
    t=array(.26 if muted else .53)
    f=gen.uniform(211,239) if muted else gen.uniform(132,145)
    y=np.zeros_like(t)
    for i,ratio in enumerate([1,1.41,1.717,2.307,3.994,6.378,8.119]):
        phase=2*pi*f*ratio*t
        y+=s(phase)*np.exp(-t*(21+4.17*i)*(1.89 if muted else .83))/(i+1)**.546
    y+=wind(t,437,6070)*(.78 if muted else .35)*np.exp(-t*117)
    place(at,norm(y)*curve(t,t[-1],.00088,.047),pan,v)

def bakery():
    # Bread for the Journey. The drum / worktop pattern returns every 14s,
    # the same length as one complete knead-shape-bake-present demonstration.
    b=.875
    start(1143,128*b)
    motifs=[
      [(.22,.612,7),(1.013,.317,9),(1.519,.866,8),(2.616,.278,7),(3.012,1.55,4),(5,.64,7),(6.09,.79,9)],
      [(.046,.331,11),(.5,.412,9),(1.06,.694,7),(2.02,1.616,4),(3.92,.396,6),(4.51,.254,7),(5.086,1.459,8)],
      [(0,1.115,4),(1.443,.453,6),(2,.86,7,-.073),(3,.754,9),(4.103,.664,8),(4.978,1.948,7)],
      [(0,.35,7),(.466,.288,6),(1.014,.343,4),(1.47,1.082,2),(3.03,1.667,4),(4.962,.678,6),(5.962,.911,4)]
    ]
    for i in range(32):
        at=i*b*4
        k=i%4
        section=i//4
        r,q,h,l=[(0,2,4,7),(-2,0,2,5),(-1,1,3,6),(-3,0,1,4),(0,2,4,9),(-4,-2,0,3),(-3,0,1,4),(0,2,4,7)][i%8]
        if k in (0,2):
            phraseIndex=[-1,3,0,2, 1,3,0,2, -1,-1,3,1, 1,3,0,2][i//2]
            if phraseIndex>=0:phrase(at,b,motifs[phraseIndex],v=.099,pan=.171,airy=False)
        for p,n,v in [(0,r-7,.271),(.504,h,.129),(1.011,r,.182),(1.74,q,.148),(2,h-7,.234),(2.492,h,.128),(2.976,r,.166),(3.56,q,.082)]:
            string(at+b*p,N(n),v,-.33 if n>r-7 else -.04,1 if p in (0,2) else .642,True)
        for j in range(4):
            if k!=3 or j!=3:
                frame(at+b*j,.201 if j%2==0 else .084,j%2==1,-.094)
            if j%2==1 or k in (0,2):wood(at+b*(j+.507),.104,.382)
            for delay in [.028,.266,.506,.78]:
                if section==4 and delay<.48:continue
                seed(at+b*(j+delay),.022 if delay!=.506 else .059,.48)
        if section in (2,3,5,6):
            for p in [0,1.752,2.747]:wood(at+b*p,.118,-.49,False)
        if k==3:
            for p in [3.052,3.316,3.644]:frame(at+b*p,.113,True,-.17)
        if section in (0,4) or k in [1,3]:
            for j,n in enumerate(([h,l,q+7,h+7,q+7,l,h] if k%2==0 else [l,q+7,h+7,q+7,l,r+7,h])):
                string(at+b*(.515*j+.095),N(n),.149 if j in (0,3) else .109,.269,.94)
        if k==0:chime(at+b*.492,N(h+7),.034,-.421)
    finish('bakery',1.392,.255)

songs = {
    "market": (market, "Morning at the Bread Stalls"),
    "palace": (palace, "Sun on the Throne"),
    "garden": (garden, "Shade of the Vines"),
    "sphinx": (sphinx, "Lion of the Horizon"),
    "pyramid": (pyramid, "A Thread of Light"),
    "bakery": (bakery, "Bread for the Journey"),
}


def encode(name, wave):
    """Two-pass EBU loudness matching preserves dynamics across stops."""
    source = ["ffmpeg", "-hide_banner", "-i", str(wave)]
    base = "loudnorm=I=-16:LRA=12:TP=-1.77"
    meter = subprocess.run(
        source + ["-af", base + ":print_format=json", "-f", "null", "-"],
        check=True, capture_output=True, text=True
    )
    data = json.loads(meter.stderr[meter.stderr.rfind("{"):meter.stderr.rfind("}") + 1])
    values = ("measured_I={input_i}:measured_LRA={input_lra}:measured_TP={input_tp}:"
              "measured_thresh={input_thresh}:offset={target_offset}").format(**data)
    subprocess.run(
        source + [
            "-loglevel", "error", "-af", base + ":" + values + ":linear=true",
            "-ar", str(R), "-codec:a", "libmp3lame", "-q:a", "3",
            "-metadata", "artist=Sophie’s Time Machine",
            "-metadata", "album=Ancient Egypt",
            "-metadata", "title=" + songs[name][1],
            "-y", str(destination / (name + ".mp3")),
        ], check=True
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tracks", nargs="*", help=", ".join(songs))
    parser.add_argument("--output", type=Path, default=Path("rendered-score"))
    args = parser.parse_args()
    if set(args.tracks) - songs.keys():
        parser.error("Choose from " + ", ".join(songs))
    destination = args.output
    destination.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as tmp:
        staging = Path(tmp)
        for key in args.tracks or songs.keys():
            songs[key][0]()
