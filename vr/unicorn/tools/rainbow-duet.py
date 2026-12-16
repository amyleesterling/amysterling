"""Render Dawn and Dusk's original two-part air, 36 seconds in 6/8.

Start on the first visible wing stroke, 3.6 seconds after a rainbow is
called. The passes at 10.5, 22.1 and 34.3 seconds fall on the flute's
first high A, the brass answer and the combined flourish. No samples.
"""
import numpy as np
from scipy.signal import butter, sosfilt

from chamber import orchestra

note, place, render, rng, rate = orchestra(36, 916)
# A root, its support, the three string voices and the colour in the harp.
chords = [
    (38, 45, 54, 57, 62, 66), (35, 42, 50, 54, 59, 62),
    (31, 43, 50, 55, 59, 62), (38, 45, 50, 54, 57, 64),
    (37, 45, 52, 57, 61, 64), (35, 42, 50, 54, 57, 62),
    (31, 43, 50, 55, 59, 64), (33, 45, 52, 55, 61, 64),
    (38, 45, 50, 54, 57, 62), (35, 42, 50, 54, 59, 66),
    (40, 47, 52, 55, 59, 62), (30, 42, 52, 58, 61, 66),
    (35, 42, 50, 54, 59, 62), (31, 43, 50, 55, 59, 62),
    (33, 45, 52, 55, 61, 64), (38, 45, 54, 57, 62, 66),
    (33, 45, 52, 57, 61, 64), (38, 45, 50, 54, 57, 62),
]
# 0 sustains a note. A dash in the score is a breath.
dawn = [
    [-1, 0, 0, 69, 74, 76], [78, 0, 0, 76, 74, 71],
    [74, 0, 71, 67, 69, 71], [78, 0, 0, 81, 0, 78],
    [76, 0, 73, 69, 0, 76], [78, 0, 74, 71, 0, 69],
    [67, 0, 0, 71, 74, 76], [73, 0, 0, -1, 0, 0],
    [-1, 0, 0, 66, 69, 74], [71, 0, 0, 74, 0, 0],
    [-1, 0, 0, 71, 74, 76], [73, 0, 0, -1, 76, 78],
    [78, 0, 74, 71, 73, 74], [79, 0, 0, 78, 74, 71],
    [73, 0, 69, 71, 73, 76], [78, 0, 81, 86, 0, 81],
    [76, 0, 0, 73, 0, 69], [74, 0, 0, 0, 0, 0]
]
dusk = [
    [], [], [], [], [], [],
    [55, 0, 0, 59, 0, 0], [57, 0, 0, 61, 64, 67],
    [66, 0, 0, 62, 0, 64], [66, 0, 71, 69, 66, 62],
    [59, 0, 0, 55, 0, 59], [61, 0, 64, 66, 0, 70],
    [71, 0, 66, 62, 0, 59], [62, 0, 0, 67, 0, 0],
    [64, 0, 0, 67, 0, 64], [66, 0, 69, 74, 0, 69],
    [64, 0, 0, 61, 0, 57], [62, 0, 0, 0, 0, 0]
]
for bar, chord in enumerate(chords):
    beat = 2*bar + .12
    strength = [.36, .59, .84, 1., .96, .84, .72, .79, .93, 1., .87, .74,
                .67, .82, .93, 1., .86, .72][bar]
    last = bar == 17
    for j, (h, gain, pan) in enumerate([(1,.114,-.08), (2,.096,-.33), (3,.071,.18), (4,.082,.43)]):
        note(beat-.077+j*.015, chord[h], 2.71, gain*strength, pan, 'strings')
    note(beat, chord[0], 2.42, .156*strength, -.11, 'pluck')
    if not last:
        note(beat+1, chord[1], 1.34, .087*strength, .13, 'pluck')
    for j,h in enumerate([1,3,4,5,4,3]):
        if last and j > 3:
            break
        t = beat + j/3 + rng.uniform(-.012, .012)
        note(t, chord[h]+(0 if h < 4 else 12), 1.84,
             strength*(.206 if j%3 == 0 else .104), -.28+.105*j, 'harp')
    for score, voice, shift, level in [(dawn,'flute',-.28,.116), (dusk,'horn',.18,.149)]:
        part = score[bar]
        for j,key in enumerate(part):
            if key <= 0:
                continue
            k = next((k for k in range(j+1,6) if part[k]),6)
            length = (k-j)/3
            pan = shift + .14*np.sin(.97*bar+.4*j)
            note(beat+j/3, key, length+.209, level*strength, pan, voice)
            if voice == 'flute' and (j == 0 or (j == 3 and bar in [3,15])):
                note(beat+j/3+.035, key+12, 1.96, .037*strength, pan+.23, 'bell')
    if bar in [2, 8, 14]:
        for i,k in enumerate(chord[1:]):
            note(beat+1.19+i*.139, k+12, 1.43, .104, -.55+.22*i, 'harp')
for i,k in enumerate([50,57,62,66,69,74,78,81,86]):
    note(34.14+i*.096, k, 1.76, .138 if i<6 else .068, -.55+.14*i, 'harp' if i<7 else 'bell')

# A soft rush to either side follows each close pass.
for centre, side in [(6.87,-1), (18.56,1), (30.43,-1), (31.19,1)]:
    seconds = 3.26
    t = np.arange(round(rate*seconds))/rate-seconds*.5
    buf = rng.normal(size=len(t))
    air = sosfilt(butter(3, [145,1340], btype='bandpass', fs=rate, output='sos'),buf)
    swell = np.exp(-1.65*t**2) * (.71+.29*np.cos(4.3*t))
    for bank in [-1,1]:
        pan = bank*.86
        amp = np.sqrt(.5-bank*side*.48*np.tanh(t*1.86))
        place(centre-seconds*.5, air*swell*amp, .129, pan, .31)

render('assets/rainbow-duet.mp3')
