"""Musique + bruitages narratifs pour « Le cadeau en papier journal » (salon de fête)."""
from synth import *
DUR = 2095 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]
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
bed(0, F(1112), 0.9, 0.6)
bed(F(1130), F(1376), 0.6, 0.4)      # l'explication, plus douce
bed(F(1376), DUR - 0.05, 1.0, 0.75)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(300), 0.3)      # plant : le carré
place(sfx, ting(), F(1960), 0.3)     # retour du plant : le cadre
place(sfx, sting(), F(1118), 0.4)    # pivot : l'explication
place(sfx, ting(), F(1300), 0.3)     # le ticket
place(sfx, thunk(150, 0.2), F(1876), 0.3)
write_stems()
