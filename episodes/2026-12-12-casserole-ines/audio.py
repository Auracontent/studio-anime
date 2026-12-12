"""Musique + bruitages narratifs pour « La casserole d'Inès » (refuge)."""
from synth import *
DUR = 2135 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 116; beat = 60 / BPM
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
bed(0, F(1675), 0.9, 0.55)
bed(F(1711), DUR - 0.05, 1.0, 0.7)   # une seconde de silence avant « la flamme d'Hugo siffle »
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(430), 0.3)      # plant : la flamme s'éteint
place(sfx, sting(), F(1288), 0.4)    # pivot : l'explication
place(sfx, thunk(160, 0.2), F(1778), 0.35)   # la flamme d'Hugo s'éteint
place(sfx, ting(), F(1815), 0.3)     # retour du plant
place(sfx, ting(), F(2083), 0.3)     # la bouteille d'Inès
write_stems()
