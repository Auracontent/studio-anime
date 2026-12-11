"""Musique + bruitages narratifs pour « La fissure de l'Atlantique » (labo, océan)."""
from synth import *
DUR = 2134 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 118; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [60, 64, 67]), (43, [55, 59, 62])]
def bed(t0, t1, gain=1.0, bright=0.5):
    bar = 0; tt = t0
    while tt < t1:
        root, ch = prog[bar % 4]
        for b in range(4):
            tb = tt + b * beat
            if tb >= t1: break
            if b in (0, 2): place(music, pluck(midi(root), 0.6, 0.4), tb, 0.3 * gain)
            place(music, pluck(midi(ch[b % 3] + 12), 0.4, bright), tb, 0.12 * gain)
        bar += 1; tt += beat * 4
bed(0, F(1195), 0.95, 0.6)
bed(F(1222), F(1640), 0.8, 0.5)
bed(F(1665), DUR - 0.05, 0.95, 0.75)   # coupée un instant avant l'impact des punaises, repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(500), 0.35)             # plant : le V
place(sfx, thunk(150, 0.2), F(720), 0.4)     # « bavardages de filles ! »
place(sfx, ting(), F(830), 0.3)              # le V est toujours là
place(sfx, sting(), F(1198), 0.4)            # pivot : l'explication
place(sfx, thunk(110, 0.3), F(1365), 0.45)   # l'écorce s'écarte
place(sfx, thunk(150, 0.2), F(1583), 0.35)
place(sfx, thunk(150, 0.2), F(1650), 0.4)    # les punaises tombent
place(sfx, ting(), F(1900), 0.35)            # les falaises, même cadre
write_stems()
