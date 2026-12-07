"""Musique + bruitages narratifs pour « Les avocats d'Idriss »."""
from synth import *
DUR = 1704 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 120; beat = 60 / BPM
prog = [(45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62]), (45, [57, 60, 64])]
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
bed(0, F(875), 1.0, 0.6)          # accroche, moqueries : rythmé
bed(F(875), F(1219), 0.6, 0.35)   # explication : plus doux
bed(F(1219), DUR - 0.05, 1.0, 0.65)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, thud(), F(10), 0.3)      # l'avocat tombe dans le sac
place(sfx, pop(), F(405), 0.3)      # la banane glisse au fond (plant)
place(sfx, sting(), F(875), 0.35)   # « En fait, »
place(sfx, ting(), F(1181), 0.3)    # les avocats mûrissent
place(sfx, bonk(), F(1262), 0.4)    # l'avocat dur rebondit
place(sfx, pop(), F(1395), 0.3)     # la banane ressort (retour)
place(sfx, ting(), F(1450), 0.3)    # l'avocat cède, vert et crémeux
write_stems()
