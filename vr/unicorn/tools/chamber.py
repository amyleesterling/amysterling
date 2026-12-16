"""Small deterministic stereo synthesizer for the music in the royal garden."""
import numpy as np
import subprocess
from scipy.signal import butter, sosfilt, fftconvolve


def orchestra(seconds, seed):
    rng = np.random.default_rng(seed)
    rate = 48000
    size = round(seconds * rate)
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
        elif voice == 'horn':
            # A rounded, stopped tone with a little bite in the second
            # harmonic as the player leans into each note.
            breath = fade(t/.14) * fade((duration-t)/.27)
            swell = .67 + .27*np.sin(pi*t/duration)
            p = phase + .16*np.sin(31*t+w)*fade(t/.45) + .62*np.exp(-18*t)
            a = np.sin(p) + .48*swell*np.sin(2*p+.39) + .29*swell*np.sin(3*p+.58)
            a += .14*np.sin(4*p+.1) + .11*np.sin(5*p+w*.23)
            place(at, np.tanh(a*1.067) * breath * swell, level, pan, .61)
        elif voice == 'pluck':
            # Felted bass string. A slightly sharper pluck falls into tune.
            a = np.zeros_like(t)
            for h in range(1, 6):
                p = h*(phase-.24*np.exp(-44*t))*(1+.00021*h*h)
                a += np.sin(p+.29*h) * (h**-1.2) * np.exp(-(.84+.61*h)*t)
            a *= fade(t/.016) * fade((duration-t)/.44)
            place(at, a, level, pan, .34)
        elif voice == 'strings':
            # A bowed, gently detuned pair, with the bow changes staggered.
            for k in [-1, 1]:
                p = phase*(1+k*(.0018+.0004*np.sin(2.1*t+w))) + .072*np.sin((31.+k)*t+w)
                a = np.zeros_like(t)
                for h in range(1, 9):
                    timbre = np.cos(.86*h) * h**-1.35
                    a += timbre*np.sin(p*h+.2*h+w)
                a *= fade(t/.56)*fade((duration-t)/.64)*(.86+.11*np.sin(3.3*t+w))
                place(at+.012*k, a, level, pan+.18*k, .52)

    def render(filename):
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

        dry[:] *= fade(np.arange(size,0,-1)/(.93*rate))[:,None]
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                        '-af','loudnorm=I=-18:TP=-2:LRA=8','-ar','44100','-c:a','libmp3lame','-b:a','160k',
                        '-map_metadata','-1',filename],input=dry.astype('<f4').tobytes(),check=True)

    return note, place, render, rng, rate
