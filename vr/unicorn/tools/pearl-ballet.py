"""Ondine's 32-second dance, in E flat, 3/4. Each two seconds is one bar.

The viola enters alone from behind the arch. A celesta answers at the bow.
The two instruments exchange parts as the flukes turn, then settle on the
sixth together. All parts are synthesized locally with chamber.py.
"""
import numpy as np
from scipy.signal import butter, sosfilt
from chamber import orchestra

note, place, render, rng, rate = orchestra(32, 6419)
pi = np.pi
beat = 2/3


def curve(x):
    x = np.clip(x, 0, 1)
    return x*x*(3-2*x)


def bow(at, key, length, gain, pan, approach=0):
    """A single bow with light pressure noise and changing vibrato depth."""
    duration = length + .13
    t = np.arange(round(duration*rate))/rate
    f = 440*2**((key-69)/12)
    breath = rng.uniform(-pi, pi)
    vibrato = .0046*np.sin(2*pi*t*(5.12+.12*t)+breath)*curve(t/.32)
    slide = approach*.037*np.exp(-21*t)
    tone = 2*pi*f/rate*np.cumsum(1+vibrato+slide)
    y = np.zeros_like(t)
    arc = np.sin(pi*t/duration)
    # Harmonic envelope of the wooden body, with the bow nearer the
    # fingerboard on longer notes. Individual attacks have different phases.
    for h in range(1, 15):
        body = .9+.35*np.exp(-((f*h-610)/240)**2)+.23*np.exp(-((f*h-2050)/500)**2)
        a = body*np.sin(pi*h*.236)/(h**1.21)*np.exp(-h*(.158-.089*arc))
        y += a*np.sin(h*tone+.21*h+breath)
    noise = sosfilt(butter(2, [970, 4050], btype='bandpass', fs=rate, output='sos'),
                    rng.normal(size=len(t)))
    y += noise*(.014+.087*np.exp(-27*t))
    y *= curve(t/min(.091,duration*.21))*curve((duration-t)/min(.229,duration*.44))
    place(at, y*(.76+.24*arc), gain, pan, .57)


# Bass and three inner voices. A-flat over C leads both returns to the tonic.
harmony = [
    (39, 51, 55, 58, 65), (41, 51, 56, 60, 67), (43, 50, 55, 58, 65), (36, 51, 55, 58, 67),
    (32, 48, 51, 55, 63), (43, 51, 55, 58, 65), (41, 48, 51, 56, 63), (34, 50, 53, 56, 60),
    (36, 48, 51, 55, 62), (32, 51, 55, 60, 63), (38, 50, 53, 58, 65), (43, 53, 59, 62, 67),
    (36, 51, 55, 58, 63), (32, 48, 51, 55, 62), (34, 50, 53, 56, 60), (39, 51, 55, 58, 60)
]
for n, (root, lo, m, hi, top) in enumerate(harmony):
    start = n*2+.033
    gain = 1 + .16*np.sin((n+.16)*pi/4)
    note(start, root, 2.6, .246*gain, -.046, 'pluck')
    note(start+.02, lo, 2.42, .076*gain, -.24, 'strings')
    note(start+.05, m, 2.29, .059*gain, .31, 'strings')
    if n in [3, 7, 11, 13, 14]:
        notes = [lo, m, hi, top, hi+12, top+12]
    else:
        notes = [lo, hi, m+12, top+12, hi+12, m+12]
    for k, key in enumerate(notes):
        if n == 15 and k > 3:
            continue
        pan = -.61+.125*k if n % 2 == 0 else .61-.125*k
        note(start+beat*k*.5, key, 1.45, gain*(.109+.049*(k%2==0)), pan, 'harp')

# One dancer. The answer at the top of each phrase echoes her open hand.
melody = [
    [(67, 1.5), (70, .5), (75, 1)], [(74, 2), (72, 1)],
    [(70, .75), (67, .75), (65, .5), (62, 1)], [(63, 2.5)],
    [(72, 1), (75, 1), (79, 1)], [(77, 1.5), (75, .5), (70, 1)],
    [(68, 1.5), (67, .5), (65, 1)], [(62, 2), (58, 1)],
    [(63, 1.5), (67, .5), (70, 1)], [(72, 2), (75, 1)],
    [(74, .75), (70, .75), (69, .5), (65, 1)], [(67, 1), (71, 1), (74, 1)],
    [(79, 2.5), (77, .5)], [(75, 1.5), (72, .5), (67, 1)],
    [(65, 1), (68, 1), (62, 1)], [(63, 2.4)]
]
prior = 67
for bar, phrase in enumerate(melody):
    at = bar*2+.117
    for key, pulses in phrase:
        pan = -.34*np.sin((at-.52)*pi/5)
        gain = .42+.036*np.cos(pi*bar/2)
        if 8 <= bar < 12:
            note(at, key+12, pulses*beat+.73, .165, -pan, 'bell')
            bow(at+.018, key-12, pulses*beat, gain*.74, pan, np.sign(prior-key))
        else:
            bow(at, key, pulses*beat, gain, pan, np.sign(prior-key))
            if bar in [3, 4, 12, 13, 15]:
                note(at+.048, key+12, pulses*beat+.92, .082, -pan, 'bell')
        prior = key
        at += pulses*beat


def pearl(at, key, pan):
    # A rising water drop. Keep the answer very soft under the viola.
    t = np.arange(round(.39*rate))/rate
    f = 440*2**((key-69)/12)
    y = np.sin(2*pi*f*(t-.0017*(1-np.exp(-160*t))))
    place(at, y*np.exp(-25*t)*curve(t/.005), .078, pan, .81)


for bar, keys in [(0, [75, 79, 82, 87]), (3, [79, 82, 87, 91]),
                  (7, [74, 77, 80, 84]), (11, [74, 79, 83, 86]),
                  (15, [75, 79, 84, 87])]:
    for i, key in enumerate(keys):
        pearl(2*bar+.61+i*.215, key, (1 if bar%2 else -1)*(.76-.32*i))
        note(2*bar+.612+i*.215, key, 1.19, .051+.005*i, .38, 'bell')

render('assets/pearl-ballet.mp3')
