"""Musique + bruitages narratifs pour « Nollet et le ballon » (électricité, 1746)."""
from synth import *
DUR = 2258 / 30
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
bed(0, F(900), 0.9, False, 0.5)
bed(F(960), F(1375), 0.9, True, 0.35)      # coupe une seconde avant les sauts, repart plus fort
bed(F(1375), F(1801), 0.7, False, 0.3)
bed(F(1801), DUR - 0.05, 1.0, False, 0.7)
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, crackle(), F(180), 0.3)           # l'eau se courbe
place(sfx, sting(), F(1024), 0.6)            # le pari
for f in (944, 1870, 2019):                  # les sauts : choc électrique
    place(sfx, pop(), F(f), 0.5); place(sfx, thud(), F(f + 12), 0.3)
place(sfx, crackle(), F(1698), 0.4)          # le bocal les lâche d'un coup
place(sfx, pop(), F(1750), 0.4)              # la claque sur la poignée
place(sfx, ting(), F(2174), 0.3)
write_stems()
