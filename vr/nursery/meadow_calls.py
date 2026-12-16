"""Imagined calls for the tour's final drive. Run with python meadow_calls.py."""
import numpy as np
from voices import band, bellow, chick, contour, tract, unit, write, RATE


def resonance(key,seconds,pitch,seed,hoarse):
    """A long sigh with a low voiced centre and moving harmonics."""
    rng = np.random.default_rng(seed)
    t = np.arange(round(RATE*seconds))/RATE
    u = t/seconds
    noise = lambda lo,hi: band(rng.normal(size=len(t)),lo,hi)
    note = contour(u,*pitch)
    pressure = contour(u,0,0,.034,.021,.18,.64,.34,.99,.51,.82,.62,.95,.8,.38,.95,.033,1,0)
    vibrato = .017*np.sin(t*(26+2*t))+.016*noise(2,12)+.024*hoarse*noise(15,66)
    phase = np.cumsum(note*(1+vibrato))*2*np.pi/RATE
    # Open the second formant as the throat lengthens. A subharmonic
    # flickers at the onset, developing into a broad, rounded vowel.
    f0 = np.sin(phase)+.34*np.sin(2*phase+.39)+.16*np.sin(3*phase)
    rasp = np.sin(.498*phase+.17*noise(1,10))+.045*noise(36,750)
    source = f0+.53*hoarse*rasp+.184*np.tanh(9*f0)
    vowel = tract(source,117+pressure*84,91)+.48*tract(source,245+pressure*224,110)
    air = .39*noise(61,194)+.2*noise(291,724)+.064*noise(860,1666)
    out = (.63*unit(source)+.66*vowel+.171*air)*pressure*(1+.05*noise(6,25))
    out += air*contour(u,0,0,.082,.53,.34,.1,.66,.24,.87,.55,1,0)
    write(key,band(np.tanh(out*.72),33,3100),.84)


def downdraft():
    rng = np.random.default_rng(24)
    t = np.arange(round(2.45*RATE))/RATE
    air = rng.standard_normal(len(t))
    envelope = .37*np.exp(-((t-.68)/.39)**2)+.84*np.exp(-((t-1.29)/.39)**2)
    closer = band(air,68,245)+.58*band(air,244,656)+.17*band(air,622,2170)
    flutter = 1+.115*band(air,6,18)+.065*np.sin(t*81)
    write('wings',closer*envelope*flutter,.69)


if __name__=='__main__':
    resonance('patago',3.26,[0,39,.21,53,.47,67,.7,51,.85,45,1,30],231,.51)
    resonance('delta',2.86,[0,55,.2,74,.39,79,.68,62,.8,66,.96,38],532,.84)
    resonance('dread',2.53,[0,50,.21,86,.44,70,.71,87,1,42],341,.36)
    downdraft()
    chick('sky',1.28,[(0,.935,358,554,215,.92),(.834,.27,291,371,236,.64)],18)
    chick('flock',.79,[(0,.2,478,609,260,.79),(.24,.21,541,781,343,1),
                       (.472,.31,677,995,488,.76)],68)
    chick('trill',.62,[(0,.31,233,427,177,1),(.349,.245,218,321,179,.87)],185)
    bellow('frill',1.37,[0,65,.23,124,.4,121,.67,88,.91,68,1,48],
           [0,0,.16,.48,.31,.95,.53,1,.77,.65,.945,.04,1,0],133,.96,1.69)
    bellow('rumble',1.11,[0,43,.23,85,.45,54,.65,76,.91,58,1,36],
           [0,0,.11,.4,.28,1,.47,.64,.71,.85,.93,.14,1,0],172,1.49,.97)
    resonance('stego',1.87,[0,96,.32,167,.65,121,.9,99,1,65],302,.71)
    chick('pip',.58,[(0,.18,462,615,509,.71),(.16,.39,562,771,323,.83)],252)
    chick('squeak',.43,[(0,.4,478,932,369,.92)],45)
    chick('coo',.82,[(0,.265,282,386,305,.68),(.24,.51,374,488,273,.925)],341)
