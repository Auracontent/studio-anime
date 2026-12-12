"""Musique + bruitages narratifs pour « Le paratonnerre de Saint-Omer »."""
from synth import *
DUR = 2057 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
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
bed(0, F(1409), 0.9, 0.55)
bed(F(1425), F(1807), 0.8, 0.4)          # l'explication : plus calme
bed(F(1830), DUR - 0.05, 1.0, 0.7)       # le résultat repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(210), 0.3)          # la pointe vissée
place(sfx, thunk(160, 0.2), F(838), 0.35)   # le juge ordonne
place(sfx, sting(), F(1409), 0.4)        # pivot : l'explication
place(sfx, thunder(), F(1666), 0.4)      # la foudre frappe le toit
place(sfx, thunder(), F(1722), 0.35)     # la foudre suit le fil
place(sfx, ting(), F(1759), 0.3)         # dans la terre
place(sfx, ting(), F(1900), 0.3)         # la tige retrouve sa cheminée
write_stems()
