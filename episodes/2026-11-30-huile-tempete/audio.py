"""Musique + bruitages narratifs pour « Une cuillère d'huile sur l'étang » (Franklin)."""
from synth import *
DUR = 2193 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (45, [57, 60, 64])]
def bed(t0, t1, gain=1.0, minor=False, bright=0.5):
    bar = 0; tt = t0
    while tt < t1:
        root, ch = prog[bar % 4]
        if minor: ch = [c - 1 if i == 1 else c for i, c in enumerate(ch)]
        for b in range(4):
            tb = tt + b * beat
            if tb >= t1: break
            if b in (0, 2): place(music, pluck(midi(root), 0.6, 0.4), tb, 0.3 * gain)
            place(music, pluck(midi(ch[b % 3] + 12), 0.4, bright), tb, 0.12 * gain)
        bar += 1; tt += beat * 4
bed(0, F(1300), 0.9, False, 0.5)
bed(F(1325), F(1783), 0.7, False, 0.3)      # l'explication, plus douce
bed(F(1783), DUR - 0.05, 1.0, False, 0.7)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, pop(), F(40), 0.4)                # la cuillère verse : goutte d'huile
place(sfx, sting(), F(1243), 0.6)            # le pari du chapeau
place(sfx, ting(), F(1809), 0.3)             # le calme atteint l'autre rive
place(sfx, thud(), F(1976), 0.4)             # le chapeau tombe dans l'eau
place(sfx, ting(), F(2175), 0.3)
write_stems()
