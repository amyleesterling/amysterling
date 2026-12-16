"""Render the short original workshop sounds. Requires numpy, scipy and ffmpeg.
Output goes under ./rendered-market/. Review before copying to voices/sounds/.
"""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.ndimage import gaussian_filter1d

out = Path('rendered-market')
out.mkdir(exist_ok=True)
rate = 24000
rng = np.random.default_rng(1127)
rand = rng.uniform


def record(name, samples):
    samples *= .72 / np.max(np.abs(samples))
    samples[-360:] *= np.linspace(1, 0, 360)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1',
                    '-i', '-', '-b:a', '72k', str(out / (name + '.mp3'))],
                   check=True, input=samples.astype('<f4').tobytes())


def base(duration):
    return np.zeros(round(rate * duration))


def noise(time, low, high):
    return sosfilt(butter(2, [low, high], btype='bandpass', fs=rate, output='sos'),
                   rng.standard_normal(len(time)))


def strike(track, at, frequency, sustain, intensity, modes):
    """A short contact click and damped modes of a struck object."""
    target = track[round(rate * at):round(rate * (at + sustain * 6))]
    t = np.arange(len(target)) / rate
    partials = np.zeros_like(t)
    for ratio, weight in modes:
        partials += (weight * np.sin(2 * np.pi * frequency * ratio * t) *
                     np.exp(-t * ratio ** .66 / sustain))
    target += intensity * (1 - np.exp(-t * 3000)) * (
        partials + .65 * noise(t, 540, 6200) * np.exp(-320 * t))


def scrape(track, start, length, level, low, high):
    target = track[round(start * rate):round((start + length) * rate)]
    t = np.arange(len(target))
    texture = gaussian_filter1d(rng.random(len(t) // 64 + 1), 1.8)
    target += (level * noise(t, low, high) * np.interp(t / 64, np.arange(len(texture)), texture)
               * np.sin(np.pi * t / len(t)) ** 1.6)


# Unglazed jars bump twice, then settle onto a worn plank.
clay = base(1.06)
pots = [(1, 1), (1.72, .6), (2.37, .38), (3.47, .28), (4.3, .12)]
scrape(clay, 0, .185, .58, 480, 3840)
strike(clay, .172, 602, .066, .69, pots)
strike(clay, .273, 869, .092, .48, pots)
strike(clay, .49, 208, .055, .89, [(1, 1), (2.42, .3), (4.32, .28)])
strike(clay, .513, 492, .061, .42, pots)
record('clay', clay)

beads = base(1.07)
for i in range(27):
    strike(beads, .12 + rng.beta(1.4, 3.4) * .855, rand(1250, 2920), rand(.004, .022),
           rand(.1, .47), [(1, 1), (1.81, .5), (2.43, .31)])
scrape(beads, 0, .7, .23, 860, 4700)
record('beads', beads)

# Individual grains fall into a scoop in a short irregular cascade.
grain = base(1.67)
for i in range(1550):
    at = .174 + rng.beta(1.6, 2.2) * 1.27
    strike(grain, at, rand(1150, 6400), rand(.0007, .003),
           rand(.016, .114) * (1.3 - .56 * at), [(1, 1)])
scrape(grain, .02, .36, .49, 160, 980)
scrape(grain, .17, 1.04, .29, 1100, 8900)
strike(grain, 1.275, 330, .041, .22, pots)
record('grain', grain)

cloth = base(1.42)
for start, length, level in [(0, .38, .52), (.24, .28, .34), (.5, .626, .27), (.58, .287, .41)]:
    scrape(cloth, start, length, level, 315, 2940)
    scrape(cloth, start, length, level * .34, 1430, 7700)
scrape(cloth, .63, .29, .79, 90, 325)
record('linen', cloth)

wood = base(1.8)
for start, duration, f in [(.05, .419, 152), (.551, .38, 115), (1.278, .166, 224)]:
    t = np.arange(int(duration * rate)) / rate
    w = np.sin(np.pi * t / duration)
    p = np.cumsum(2 * np.pi * f * (1 + .26 * w + .023 * np.sin(65 * t) + .052 * rng.normal(size=len(w))) / rate)
    tone = np.sin(p) + .5 * np.sin(p * 2) + .25 * np.sin(p * 5)
    wood[round(rate * start):round(rate * start)+len(t)] += .31 * tone * w ** 2
strike(wood, 1.16, 123, .089, .64, [(1, 1), (2.1, .22), (5.4, .44)])
scrape(wood, .21, 1.49, .44, 285, 1820)
record('timber', wood)

tray = base(1.75)
for at, freq, strength in [(.023, 1364, .36), (.114, 1790, .22), (.265, 1195, .35)]:
    strike(tray, at, freq, .196, strength, [(1, .76), (1.009, .46), (1.77, .31), (2.81, .16)])
record('metal', tray)

oven = base(2.25)
scrape(oven, 0, 2.1, .54, 112, 667)
for i in range(19):
    strike(oven, rand(.15, 1.94), rand(420, 2145), rand(.001, .007), rand(.045, .53),
           [(1, .46), (1.34, .43), (2.16, .17)])
record('oven', oven)
