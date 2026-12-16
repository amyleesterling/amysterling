"""Render the garden's 26 second music box. Run from vr/unicorn with
Python, NumPy, SciPy and FFmpeg. No recorded instruments are required.

Maribel's tune returns in D major at the close of the walk. Six notes
per bar under a rocking waltz, with an extra breath before the cadence.
"""
import numpy as np

from chamber import orchestra

note, _, render, rng, _ = orchestra(26, 308)
pi = np.pi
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

render('assets/garden-lullaby.mp3')
