"""Musique + bruitages narratifs pour « Le facteur qui n'a pas sonné » (palier d'immeuble)."""
from synth import *
DUR = 2439 / 30
music, sfx = init(DUR); N = len(music)
F = lambda f: f / 30
BPM = 112; beat = 60 / BPM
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
bed(0, F(1940), 0.9, 0.55)
bed(F(1983), DUR - 0.05, 1.0, 0.75)   # un temps de silence : « toc, toc » puis la porte s'ouvre
music[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
place(sfx, ting(), F(418), 0.3)       # plant : le tabouret
place(sfx, sting(), F(1360), 0.4)     # pivot : derrière la porte
for f in (1487, 1512): place(sfx, thunk(300, 0.08), F(f), 0.25)   # pas de canne
place(sfx, thunk(160, 0.2), F(1625), 0.3)                         # elle trébuche
for f in (1952, 1966): place(sfx, thunk(420, 0.06), F(f), 0.35)   # toc, toc
place(sfx, ting(), F(2345), 0.3)      # retour du plant
write_stems()
