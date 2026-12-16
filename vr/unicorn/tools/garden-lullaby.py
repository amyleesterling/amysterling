"""Render the garden's 26 second music box. Run from vr/unicorn with
Python, NumPy, SciPy and FFmpeg. No recorded instruments are required.

Maribel's tune returns in D major at the close of the walk. Six notes
per bar under a rocking waltz, with an extra breath before the cadence.
"""
import numpy as np
import subprocess
from scipy.signal import butter, sosfilt, fftconvolve

rng = np.random.default_rng(308)
rate = 48000
size = 26 * rate
dry = np.zeros((size, 2))
hall = np.zeros_like(dry)
pi = np.pi


def fade(x):
    h = np.minimum(1, np.maximum(0, x))
    return h * h * (3 - 2 * h)


def place(t, signal, level, pan, room):
    a = int(rate * t)
    b = min(size, a + len(signal))
    stereo = signal[:b - a, None] * np.sqrt([.5 - .5*pan, .5 + .5*pan])
    dry[a:b] += level * stereo
    hall[a:b] += level * room * stereo


def note(at, key, duration, level, pan, voice):
    f = 440 * 2 ** ((key - 69) / 12)
    t = np.arange(round(rate * duration)) / rate
    phase = 2*pi*f*t
    w = rng.uniform(0, 2*pi)
    if voice == 'bell':
        # A steel music-box tine and its shorter-lived upper partials.
        p = phase + .008 * np.sin(38*t + w)
        a = (.84*np.sin(p) + .23*np.sin(p*1.0019)) * np.exp(-2.45*t)
        a += .1 * np.sin(p*2.73) * np.exp(-6.8*t) + .042*np.sin(p*5.39)*np.exp(-19*t)
        a += rng.normal(size=len(t)) * .021 * np.exp(-145*t)
        a *= fade(t/.003) * fade((duration-t)/.31)
        place(at, a, level, pan, .63)
    elif voice == 'harp':
        a = np.zeros_like(t)
        for h in range(1, 11):
            pitch = h*(1+.00013*h*h)
            decay = (.88+.0023*f) * (.74+.31*h)
            a += (np.sin(.64*h)/h**1.37) * np.sin(phase*pitch) * np.exp(-decay*t)
        a *= fade(t/.005) * fade((duration-t)/.26)
        place(at, a, level, pan, .37)
    elif voice == 'flute':
        # Breath introduces the note before the stronger first overtone.
        p = phase + .104 * np.sin(30.4*t+w)*fade(t/.36) + .58*np.exp(-43*t)
        air = sosfilt(butter(2, [530, 1960], btype='bandpass', fs=rate, output='sos'),
                      rng.normal(size=len(t)))
        a = np.sin(p) + .18*np.sin(2*p+.4) + .032*np.sin(3*p) + .066*air
        a *= (.87+.11*np.sin(30.4*t+w))*fade(t/.082)*fade((duration-t)/.24)
        place(at, a, level, pan, .55)
    else:
        # A bowed, gently detuned pair, with the bow changes staggered.
        for k in [-1, 1]:
            p = phase*(1+k*(.0018+.0004*np.sin(2.1*t+w))) + .072*np.sin((31.+k)*t+w)
            a = np.zeros_like(t)
            for h in range(1, 9):
                timbre = np.cos(.86*h) * h**-1.35
                a += timbre*np.sin(p*h+.2*h+w)
            a *= fade(t/.56)*fade((duration-t)/.64)*(.86+.11*np.sin(3.3*t+w))
            place(at+.012*k, a, level, pan+.18*k, .52)


# Bass, harp and bowed notes. The high part quotes the royal flight.
changes = [
    [38, 45, 54, 57, 62, 66], [35, 42, 50, 54, 57, 62],
    [31, 43, 50, 55, 59, 62], [33, 45, 52, 57, 61, 64],
    [38, 45, 54, 57, 62, 66], [37, 45, 52, 57, 61, 64],
    [35, 42, 50, 54, 59, 62], [31, 43, 50, 55, 59, 62],
    [40, 47, 52, 55, 59, 62], [33, 45, 52, 57, 61, 64],
    [38, 45, 54, 57, 62, 66], [38, 50, 54, 57, 62, 69],
]
tune = [
    [69, 0, 74, 0, 76, 78], [76, 0, 0, 0, 74, 0],
    [71, 0, 74, 0, 69, 0], [73, 0, 0, 0, 0, 69],
    [74, 0, 78, 0, 81, 0], [80, 0, 0, 76, 0, 73],
    [78, 0, 76, 0, 74, 0], [71, 0, 69, 0, 67, 0],
    [67, 0, 71, 0, 74, 0], [76, 0, 74, 0, 73, 0],
    [74, 0, 0, 69, 0, 66], [62, 0, 0, 0, 0, 0],
]
for i, pitch in enumerate([74, 81, 86]):
    note(.36+.42*i, pitch, 2.4, .046, -.45+i*.32, 'bell')
at = 2.15
for bar, chord in enumerate(changes):
    beat = [.294, .298, .292, .309, .293, .293, .286, .302, .303, .316, .361, .39][bar]
    last = bar == 11
    level = .72 + .21*np.sin(bar*pi/12)
    note(at-.21, chord[0]+12, 6*beat+.84, .118*level, -.18, 'strings')
    note(at-.17, chord[4], 6*beat+.86, .067*level, .35, 'strings')
    if 3 <= bar < 10:
        note(at-.16, chord[3], 6*beat+.6, .056, -.39, 'strings')
    for j, h in enumerate([0, 1, 3, 4, 5, 3]):
        if last and j > 3:
            break
        t = at + j*beat + rng.uniform(-.014, .014)
        note(t, chord[h] + (12 if h == 0 else 0), 2.86, [.26,.18,.165,.12,.11,.09][j]*level, -.31+.091*j, 'harp')
        pitch = tune[bar][j]
        if pitch:
            note(t+.018, pitch+12, 2.32, (.11 if j%2==0 else .081)*level, .24, 'bell')
            note(t, pitch, 2.74, .2*level, -.16, 'harp')
            if bar in range(2,11):
                end = next((k for k in range(j+1, 6) if tune[bar][k]), 6)
                note(t+.014, pitch-12, (end-j)*beat+.23, .089*level, -.18, 'flute')
    if last:
        for j, k in enumerate([57,62,66,69,74,78,86]):
            note(at+.024+j*.107, k, 2.65, .105, -.5+.15*j, 'harp' if k<78 else 'bell')
    at += 6*beat

# Stereo early reflections and a band-limited tail. Keep the attack clear.
for channel in range(2):
    t = np.arange(2*rate)/rate
    ir = sosfilt(butter(2, [190, 4800], btype='bandpass', fs=rate, output='sos'),
                 rng.normal(size=len(t))) * np.exp(-4.36*t)*fade((t-.031)/.07)
    ir *= .72/np.linalg.norm(ir)
    for dt, v in [(.063,.26),(.081,.17),(.119,.105),(.284,.132)]:
        ir[int((dt+channel*.009)*rate)] += v
    send = hall[:,channel]+.34*hall[:,1-channel]
    dry[:,channel] += fftconvolve(send, ir)[:size]

dry *= fade(np.arange(size,0,-1)/(.93*rate))[:,None]
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                '-af','loudnorm=I=-18:TP=-2:LRA=8','-ar','44100','-c:a','libmp3lame','-b:a','160k',
                '-map_metadata','-1','assets/garden-lullaby.mp3'],input=dry.astype('<f4').tobytes(),check=True)
