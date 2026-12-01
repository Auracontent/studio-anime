"""Musique + bruitages narratifs pour « Lina et les lanternes »."""
from synth import *
DUR = 2357 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 116; beat = 60 / BPM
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
bed(0, F(1100), 0.9, False, 0.55)          # jour -> soir : rythmé
bed(F(1130), F(1425), 0.6, True, 0.3)      # nuit : plus sombre
bed(F(1830), DUR - 0.05, 1.0, False, 0.65) # lanternes : repart plus fort
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
for f in (150, 156, 162, 168, 174, 180): place(sfx, pop(), F(f), 0.25)   # les lanternes apparaissent
place(sfx, swish(), F(2), 0.3)
place(sfx, step_tap(), F(530), 0.25)
place(sfx, step_tap(), F(540), 0.25)
place(sfx, pop(), F(640), 0.3)                       # rubans
place(sfx, pop(), F(884), 0.3)                       # cailloux
place(sfx, sting(), F(1108), 0.8)                    # le courant saute
place(sfx, thud(), F(1345), 0.5)                     # la racine
place(sfx, gasp(), F(1930), 0.3)                     # Hugo lève la tête
for f in (1690, 1745, 1840, 1880, 1925, 1975, 2030): place(sfx, crackle(), F(f), 0.25)
place(sfx, ting(), F(2200), 0.3)
write_stems()
